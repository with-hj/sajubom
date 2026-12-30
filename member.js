/* =========================================================================
   사주봄 — v110 · 카카오 로그인(리다이렉트) · 1:1 문의 · 리포트 발송 대기 계산
   -------------------------------------------------------------------------
   config.js 의 kakao.jsKey 와 supabase.url/anonKey 가 채워지면 카카오 로그인이
   켜진다. 비어 있으면 로그인 없이 예전처럼 이 기기 저장 모드로 동작한다.

   - 로그인: 카카오 JS SDK v2 `Kakao.Auth.authorize({ redirectUri, state })` 로
     카카오 동의 화면으로 이동 → 돌아온 ?code= 를 Edge Function `kakao-login` 이
     (REST API 키로) access_token 으로 바꾸고 회원(sajubom_members)을 만들고 돌려준다.
     돌려받은 회원 정보는 이 기기에 남겨 두고, 결제 화면이 미로그인 상태면
     #loginModal 게이트를 먼저 띄운다. 로그인 전에 결제하던 화면(테마 결과·리포트
     신청)은 의도를 sessionStorage 에 남겨 두었다가 돌아왔을 때 이어서 연다.
   - 문의: Edge Function `submit-inquiry` 로 이메일·내용을 보낸다. 서버가 없으면
     폼 아래 안내로 복사할 수 있게 대신해 준다.
   - 발송 대기: 인생사주 리포트는 결제 후 30분(설정값) 뒤 열린다.
     status 가 'paid' 이고 실제로 열려면 unlocked_at <= 지금 (또는 sent_at 존재).
   ========================================================================= */
(function(){
'use strict';
var C = window.SAJUBOM_CONFIG || {};
var SB_URL = String((C.supabase && C.supabase.url) || '').replace(/\/+$/,'');
var SB_KEY = String((C.supabase && C.supabase.anonKey) || '');
var SERVER_ON = !!(SB_URL && SB_KEY);
var KAKAO_KEY = String((C.kakao && C.kakao.jsKey) || '');
var WAIT_MIN = Number(C.reportWaitMinutes || 30);
var WAIT_MS = WAIT_MIN * 60000;
var MKEY = 'sajubom_member_v1';
var KSTATE_KEY = 'sajubom_kakao_state_v1';
var KINTENT_KEY = 'sajubom_login_intent_v1';

function $(s,r){ try{ return (r||document).querySelector(s); }catch(e){ return null; } }
function $$(s,r){ try{ return Array.prototype.slice.call((r||document).querySelectorAll(s)); }catch(e){ return []; } }
function esc(s){ return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
function toast(txt){
  try{
    var el=document.createElement('div');
    el.textContent=txt;
    el.style.cssText='position:fixed;left:50%;bottom:26px;transform:translateX(-50%);z-index:400;max-width:86vw;padding:10px 16px;border-radius:12px;background:#3A2C1A;color:#FCF8EE;font-size:12.5px;line-height:1.5;box-shadow:0 8px 22px rgba(0,0,0,.25);text-align:center';
    document.body.appendChild(el);
    setTimeout(function(){ try{ el.parentNode.removeChild(el); }catch(e){} }, 2200);
  }catch(e){}
}
function copyText(txt,btn){
  function done(ok){
    if(!btn) return;
    var t=btn.textContent; btn.textContent=ok?'복사했어요':'복사가 안 되면 길게 눌러 선택하세요';
    setTimeout(function(){ try{ btn.textContent=t; }catch(e){} }, 1600);
  }
  try{
    if(navigator.clipboard&&navigator.clipboard.writeText){
      navigator.clipboard.writeText(txt).then(function(){ done(true); },function(){ fallback(); });
    } else fallback();
  }catch(e){ fallback(); }
  function fallback(){
    try{
      var ta=document.createElement('textarea'); ta.value=txt; ta.style.position='fixed'; ta.style.opacity='0';
      document.body.appendChild(ta); ta.select(); var ok=document.execCommand('copy'); document.body.removeChild(ta); done(ok);
    }catch(e){ done(false); }
  }
}

/* ---------------- 회원 상태 ---------------- */
function getMember(){
  try{ var m=JSON.parse(localStorage.getItem(MKEY)||'null'); return (m&&m.id)?m:null; }catch(e){ return null; }
}
function setMember(m){
  try{ if(m) localStorage.setItem(MKEY,JSON.stringify(m)); else localStorage.removeItem(MKEY); }catch(e){}
}
function isLoggedIn(){ return !!getMember(); }
function logout(){ setMember(null); toast('로그아웃되었습니다.'); try{ if(window.SJ_REFRESH_DRAWER) window.SJ_REFRESH_DRAWER(); }catch(e){} }
function accountHTML(){
  var m=getMember();
  if(m){
    var nm=m.nickname||'카카오 회원';
    var ch=String(nm).slice(0,1);
    return '<div class="mp-acct">'+
      '<span class="av" aria-hidden="true">'+esc(ch)+'</span>'+
      '<span class="who"><b>'+esc(nm)+' <span style="font-size:10px;color:#9A7B3E;font-weight:600">카카오</span></b>'+
      '<span>'+esc(m.email||'이메일 없음')+'</span></span>'+
      '<button type="button" class="auth-btn ghost" data-mp-logout>로그아웃</button>'+
    '</div>';
  }
  if(kakaoConfigured()){
    return '<div class="mp-acct">'+
      '<span class="av" aria-hidden="true">K</span>'+
      '<span class="who"><b>아직 로그인 전입니다</b><span>카카오로 1초 로그인 · 구매 사주 평생 보관</span></span>'+
      '<button type="button" class="auth-btn kakao" data-mp-login>카카오 로그인</button>'+
    '</div>';
  }
  return '<div class="mp-acct">'+
    '<span class="av" aria-hidden="true">K</span>'+
    '<span class="who"><b>로그인 준비 중</b><span>이 기기에 내역이 저장돼요</span></span>'+
    '<button type="button" class="auth-btn ghost" data-mp-login>로그인 안내</button>'+
  '</div>';
}

/* ---------------- 카카오 로그인 ---------------- */
function kakaoConfigured(){ return !!(KAKAO_KEY && SERVER_ON); }
var kakaoLoading=null;
function loadKakao(){
  if(window.Kakao&&window.Kakao.init) return Promise.resolve(window.Kakao);
  if(kakaoLoading) return kakaoLoading;
  kakaoLoading = new Promise(function(res,rej){
    var s=document.createElement('script');
    s.src='https://t1.kakaocdn.net/kakao_js_sdk/2.7.4/kakao.min.js';
    s.async=true;
    s.onload=function(){
      try{ if(window.Kakao&&!window.Kakao.isInitialized()) window.Kakao.init(KAKAO_KEY); res(window.Kakao); }
      catch(e){ rej(e); }
    };
    s.onerror=function(){ rej(new Error('카카오 SDK를 불러오지 못했습니다.')); };
    document.head.appendChild(s);
  });
  return kakaoLoading;
}
function redirectURI(){
  var u=String(C.siteUrl||'').trim() || 'https://with-hj.github.io/sajubom/';
  if(u.charAt(u.length-1)!=='/') u+='/';
  return u;
}
function saveIntent(kind, extra){
  try{
    var o={kind:kind||'general', at:Date.now()};
    if(extra&&typeof extra==='object'){ for(var k in extra){ if(extra.hasOwnProperty(k)) o[k]=extra[k]; } }
    sessionStorage.setItem(KINTENT_KEY, JSON.stringify(o));
  }catch(e){}
}
function takeIntent(){
  try{ var raw=sessionStorage.getItem(KINTENT_KEY); sessionStorage.removeItem(KINTENT_KEY); return raw?JSON.parse(raw):null; }catch(e){ return null; }
}
/* v110 · 카카오 JS SDK v2 는 리다이렉트 방식만 남아 있다 (Kakao.Auth.login 은 v1 API 로 제거됨) */
function kakaoLogin(intent, extra){
  if(!kakaoConfigured()) return Promise.reject(new Error('not_configured'));
  if(intent){ gateIntent=intent; gateExtra=extra||null; }
  return loadKakao().then(function(K){
    if(!K||!K.Auth||typeof K.Auth.authorize!=='function') throw new Error('카카오 SDK를 사용할 수 없습니다.');
    var st='sj'+Math.random().toString(36).slice(2,10)+Date.now().toString(36);
    try{ sessionStorage.setItem(KSTATE_KEY, st); }catch(e){}
    saveIntent(gateIntent, gateExtra);
    K.Auth.authorize({ redirectUri:redirectURI(), state:st });
    /* 카카오 동의 화면으로 이동한다 — 이 페이지는 곧 내려가고, 돌아오면 handleKakaoReturn 이 마무리한다 */
    return new Promise(function(){});
  });
}
function parseQuery(q){
  var out={};
  String(q||'').replace(/^\?/,'').split('&').forEach(function(kv){
    if(!kv) return;
    var i=kv.indexOf('='); if(i<0) return;
    try{ out[decodeURIComponent(kv.slice(0,i))]=decodeURIComponent(kv.slice(i+1).replace(/\+/g,' ')); }catch(e){}
  });
  return out;
}
function cleanAuthURL(search){
  var keep=[];
  String(search||'').replace(/^\?/,'').split('&').forEach(function(kv){
    if(!kv) return;
    var k=kv.split('=')[0];
    if(k==='code'||k==='state'||k==='error'||k==='error_description'||k==='error_code') return;
    keep.push(kv);
  });
  var h=''; try{ h=location.hash||''; }catch(e){}
  return location.pathname+(keep.length?'?'+keep.join('&'):'')+h;
}
function restoreIntent(intent, mem){
  var run=function(){
    try{ if(window.SJ_REFRESH_MP) window.SJ_REFRESH_MP(); }catch(e){}
    try{ if(typeof window.SJ_AFTER_LOGIN==='function') window.SJ_AFTER_LOGIN(intent, mem); }catch(e){}
  };
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',function(){ setTimeout(run,40); });
  else setTimeout(run,40);
}
function loginReturnFail(msg, intent){
  toast(msg);
  restoreIntent(intent, null);   /* 로그인에 실패해도 보던 화면으로 되돌려 결제를 다시 시도할 수 있게 한다 */
}
/* 카카오에서 ?code=·?error= 를 달고 돌아왔을 때 — 주소를 바로 정리하고 로그인을 마무리한다 */
function handleKakaoReturn(){
  var q=''; try{ q=location.search||''; }catch(e){ return false; }
  if(!/[?&](code|error)=/.test(q)) return false;
  var p=parseQuery(q), code=p.code||'', err=p.error||'';
  if(!code&&!err) return false;
  var saved=''; try{ saved=sessionStorage.getItem(KSTATE_KEY)||''; sessionStorage.removeItem(KSTATE_KEY); }catch(e){}
  var intent=takeIntent();
  if(!saved && !intent) return false;   /* 우리가 시작한 로그인이 아니면 건드리지 않는다 */
  try{ history.replaceState(null,'',cleanAuthURL(q)); }catch(e){}
  if(err){
    var em=/access_denied|denied|cancel/i.test(err)?'카카오 로그인이 취소되었습니다.':'카카오 로그인에 실패했습니다. ('+err+')';
    loginReturnFail(em, intent); return true;
  }
  if(saved && p.state && saved!==p.state){
    loginReturnFail('로그인 요청 확인에 실패했습니다. 다시 시도해 주세요.', intent); return true;
  }
  toast('카카오 로그인 확인 중…');
  fetch(SB_URL+'/functions/v1/kakao-login',{method:'POST',
    headers:{'Content-Type':'application/json','Authorization':'Bearer '+SB_KEY,'apikey':SB_KEY},
    body:JSON.stringify({code:code, redirect_uri:redirectURI()})})
  .then(function(r){
    return r.text().then(function(t){
      var d={}; try{ d=t?JSON.parse(t):{}; }catch(e){ d={raw:t}; }
      if(!r.ok) throw new Error(d.error||d.message||('로그인 서버 오류 '+r.status));
      if(!d||!d.member||!d.member.id) throw new Error('회원 정보를 받지 못했습니다.');
      return d.member;
    });
  })
  .then(function(mem){
    setMember(mem);
    toast((mem.nickname||'회원')+' 님, 로그인되었습니다.');
    restoreIntent(intent, mem);
  })
  .catch(function(e){
    loginReturnFail('로그인하지 못했습니다: '+((e&&e.message)||'잠시 후 다시 시도해 주세요.'), intent);
  });
  return true;
}

/* ---------------- 로그인 게이트 모달 ---------------- */
var gateCb=null, gateIntent='general', gateExtra=null;
function syncGateUI(){
  var m=$('#loginModal'); if(!m) return;
  var note=$('#lgGateNote'), kbtn=$('#lgGateKakao'), sub=$('#lgGateSub');
  if(!kakaoConfigured()){
    if(kbtn){ kbtn.disabled=true; kbtn.textContent='카카오 로그인 준비 중'; }
    if(sub) sub.hidden=true;
    if(note){ note.hidden=false; note.textContent='지금은 로그인 없이 바로 결제·열람할 수 있어요.'; }
  } else {
    if(kbtn){ kbtn.disabled=false; kbtn.textContent='카카오로 시작하기'; }
    if(sub) sub.hidden=true;
    if(note) note.hidden=true;
  }
}
function openLoginModal(onDone, intent, extra){
  gateCb=(typeof onDone==='function')?onDone:null;
  gateIntent=intent||'general';
  gateExtra=extra||null;
  var m=$('#loginModal'); if(!m) { if(gateCb){ var cb=gateCb; gateCb=null; cb(); } return; }
  syncGateUI();
  m.classList.add('on'); m.setAttribute('aria-hidden','false');
  document.body.classList.add('lock');
  try{ var k=$('#lgGateKakao'); if(k&&!k.disabled&&k.focus) k.focus({preventScroll:true}); }catch(e){}
}
function closeLoginModal(){
  var m=$('#loginModal'); if(!m) return;
  m.classList.remove('on'); m.setAttribute('aria-hidden','true');
  if(!$('.mpmodal.on') && !$('#adminSheet.on') && !$('#drawer.on')) document.body.classList.remove('lock');
  gateCb=null; gateIntent='general'; gateExtra=null;
}
/* 로그인 전이면 게이트를 먼저 띄우고, 로그인(또는 설정 없음)이면 그대로 진행 */
function requireLogin(cb, intent, extra){
  if(isLoggedIn() || !kakaoConfigured()){ try{ cb&&cb(); }catch(e){} return true; }
  openLoginModal(function(){ try{ cb&&cb(); }catch(e){} }, intent, extra);
  return false;
}

/* ---------------- 1:1 문의 ---------------- */
function submitInquiry(email,message){
  if(!SERVER_ON) return Promise.reject({fallback:true,message:'server_off'});
  return fetch(SB_URL+'/functions/v1/submit-inquiry',{method:'POST',
    headers:{'Content-Type':'application/json','Authorization':'Bearer '+SB_KEY,'apikey':SB_KEY},
    body:JSON.stringify({email:String(email||''),message:String(message||''),
      memberId:(getMember()&&getMember().id)||null, page:String(location.href||'').slice(0,300)})})
  .then(function(r){
    return r.text().then(function(t){
      var d={}; try{ d=t?JSON.parse(t):{}; }catch(e){ d={raw:t}; }
      if(!r.ok) throw new Error(d.error||d.message||('문의 전송 실패 '+r.status));
      if(d&&d.ok===false) throw new Error(d.error||'문의를 보내지 못했습니다.');
      return d;
    });
  });
}

/* ---------------- 리포트 발송 대기 ---------------- */
function parseTime(v){
  if(v==null||v==='') return NaN;
  if(typeof v==='number') return v;
  if(/^\d+$/.test(String(v))) return Number(v);
  return Date.parse(String(v));
}
function paidAtOf(o){
  var t=parseTime(o&&(o.paid_at||o.created_at||o.paidAt));
  return isNaN(t)?Date.now():t;
}
function unlockAtOf(o){
  if(!o) return null;
  if(o.product_type!=='life') return null;
  if(o.pay_mode==='admin') return new Date(paidAtOf(o));
  var t=parseTime(o.unlocked_at);
  if(!isNaN(t)) return new Date(t);
  if(o.report_state==='waiting') return new Date(paidAtOf(o)+WAIT_MS);
  return null;
}
function isUnlocked(o,now){
  if(!o) return false;
  if(o.status==='refunded') return false;
  if(o.product_type!=='life') return o.status==='paid';
  if(o.pay_mode==='admin') return true;
  if(o.sent_at) return true;
  var at=unlockAtOf(o);
  if(!at) return true;            /* 이전 버전 주문(대기 개념 없음) */
  return (now||Date.now())>=at.getTime();
}
function badgeOf(o,now){
  if(!o) return {t:'-',c:''};
  if(o.status==='refunded') return {t:'환불',c:'rf'};
  if(o.product_type==='life'){
    if(isUnlocked(o,now)) return {t:'열람 가능',c:'ok'};
    return {t:'발송 대기중',c:'wait'};
  }
  return {t:isUnlocked(o,now)?'결제완료':'결제 대기',c:'pay'};
}
function remainText(o,now){
  var at=unlockAtOf(o); if(!at) return '';
  var left=at.getTime()-(now||Date.now());
  if(left<=0) return '';
  var m=Math.ceil(left/60000);
  return m<=1?'곧 열립니다 (1분 이내)':('약 '+m+'분 후 열람 가능');
}
function unlockTimeText(o){
  var at=unlockAtOf(o); if(!at) return '';
  var d=at; return ('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2);
}
function isTestOrder(o){
  if(!o) return true;
  var id=String(o.id||'');
  if(/^CLR/i.test(id)) return true;
  if(Number(o.amount||0)<=0) return true;
  return false;
}
function cleanOrders(list){
  return (list||[]).filter(function(o){ return o&&!isTestOrder(o); });
}

/* ---------------- 바인딩 ---------------- */
function init(){
  try{ handleKakaoReturn(); }catch(e){ if(window.console) console.error('kakaoReturn',e); }
  document.addEventListener('click',function(e){
    var t=e.target; if(!t||!t.closest) return;
    var lo=t.closest('[data-mp-logout]');
    if(lo){ logout(); try{ if(window.SJ_REFRESH_MP) window.SJ_REFRESH_MP(); }catch(err){} return; }
    var li=t.closest('[data-mp-login]');
    if(li){ openLoginModal(function(){ try{ if(window.SJ_REFRESH_MP) window.SJ_REFRESH_MP(); }catch(err){} }, 'mypage'); return; }
  });
  var m=$('#loginModal');
  if(m){
    m.addEventListener('click',function(e){ if(e.target===m) closeLoginModal(); });
  }
  if($('#lgGateClose')) $('#lgGateClose').addEventListener('click',closeLoginModal);
  if($('#lgGateSkip')) $('#lgGateSkip').addEventListener('click',function(){
    var cb=gateCb; gateCb=null; closeLoginModal();
    /* '나중에 하기' — 설정이 없으면 기존 흐름 그대로 진행, 설정이 있으면 로그인 없이는 결제하지 않는다 */
    if(!kakaoConfigured()&&cb) try{ cb(); }catch(e){}
  });
  if($('#lgGateKakao')) $('#lgGateKakao').addEventListener('click',function(){
    if(!kakaoConfigured()) return;
    var btn=$('#lgGateKakao'); var old=btn.textContent; btn.disabled=true; btn.textContent='카카오로 이동 중…';
    kakaoLogin().then(function(mem){
      btn.disabled=false; btn.textContent=old;
      var cb=gateCb; gateCb=null;
      closeLoginModal();
      toast((mem.nickname||'회원')+' 님, 로그인되었습니다.');
      try{ if(window.SJ_REFRESH_MP) window.SJ_REFRESH_MP(); }catch(e){}
      if(cb) try{ cb(); }catch(e){}
    }).catch(function(err){
      btn.disabled=false; btn.textContent=old;
      var msg=(err&&err.message)||'';
      if(/cancel|취소|closed/i.test(msg)) return;
      var note=$('#lgGateNote');
      if(note){ note.hidden=false; note.textContent='로그인하지 못했습니다: '+(msg||'잠시 후 다시 시도해 주세요.'); }
    });
  });
}
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init); else init();

window.SJ_MEMBER={
  configured:kakaoConfigured, serverOn:SERVER_ON, waitMinutes:WAIT_MIN,
  get:getMember, isLoggedIn:isLoggedIn, logout:logout, login:function(intent, extra){ return kakaoLogin(intent, extra); },
  accountHTML:accountHTML, requireLogin:requireLogin,
  openLoginModal:openLoginModal, closeLoginModal:closeLoginModal,
  submitInquiry:submitInquiry, copyText:copyText, toast:toast,
  isUnlocked:isUnlocked, badgeOf:badgeOf, unlockAtOf:unlockAtOf, remainText:remainText,
  unlockTimeText:unlockTimeText, paidAtOf:paidAtOf, cleanOrders:cleanOrders, isTestOrder:isTestOrder
};
})();
