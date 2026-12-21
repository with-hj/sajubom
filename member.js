/* =========================================================================
   사주봄 — v92 · 카카오 로그인 · 1:1 문의 · 리포트 발송 대기 계산
   -------------------------------------------------------------------------
   config.js 의 kakao.jsKey 와 supabase.url/anonKey 가 채워지면 카카오 로그인이
   켜진다. 비어 있으면 로그인 없이 예전처럼 이 기기 저장 모드로 동작한다.

   - 로그인: 카카오 JS SDK(카카오계정) → Edge Function `kakao-login` 이 토큰을
     검증하고 회원(profiles)을 만들고 돌려준다. 돌려받은 회원 정보는 이 기기에
     남겨 두고, 결제 화면이 미로그인 상태면 #loginModal 게이트를 먼저 띄운다.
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
function logout(){ setMember(null); toast('로그아웃되었습니다.'); }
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
    '<span class="who"><b>로그인 준비 중</b><span>지금은 이 기기에 구매 내역이 저장됩니다</span></span>'+
    '<button type="button" class="auth-btn ghost" data-mp-login>로그인 안내</button>'+
  '</div>'+
  '<p class="mp-acct-note">카카오 로그인은 관리자 설정(kakao.jsKey · Supabase)을 연결하면 바로 켜집니다.</p>';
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
function kakaoLogin(){
  if(!kakaoConfigured()) return Promise.reject(new Error('not_configured'));
  return loadKakao().then(function(K){
    return new Promise(function(res,rej){
      try{
        K.Auth.login({
          scope:'profile_nickname,account_email',
          success:function(a){ res(a); },
          fail:function(e){ rej(e||new Error('kakao_login_cancelled')); }
        });
      }catch(e){ rej(e); }
    });
  }).then(function(a){
    var token=(a&&(a.access_token||a.accessToken))||'';
    if(!token) throw new Error('카카오 토큰을 받지 못했습니다.');
    return fetch(SB_URL+'/functions/v1/kakao-login',{method:'POST',
      headers:{'Content-Type':'application/json','Authorization':'Bearer '+SB_KEY,'apikey':SB_KEY},
      body:JSON.stringify({accessToken:token})});
  }).then(function(r){
    return r.text().then(function(t){
      var d={}; try{ d=t?JSON.parse(t):{}; }catch(e){ d={raw:t}; }
      if(!r.ok){ throw new Error(d.error||d.message||('로그인 서버 오류 '+r.status)); }
      if(!d||!d.member||!d.member.id) throw new Error('회원 정보를 받지 못했습니다.');
      setMember(d.member);
      return d.member;
    });
  });
}

/* ---------------- 로그인 게이트 모달 ---------------- */
var gateCb=null;
function syncGateUI(){
  var m=$('#loginModal'); if(!m) return;
  var note=$('#lgGateNote'), kbtn=$('#lgGateKakao');
  if(!kakaoConfigured()){
    if(kbtn){ kbtn.disabled=true; kbtn.textContent='카카오 로그인 준비 중'; }
    if(note){
      note.hidden=false;
      note.innerHTML='관리자가 config.js에 <b>카카오 JavaScript 키</b>와 <b>Supabase</b>를 연결하면 바로 켜집니다. 지금은 로그인 없이 결제와 열람을 그대로 이용하실 수 있습니다.';
    }
  } else {
    if(kbtn){ kbtn.disabled=false; kbtn.textContent='카카오로 1초 로그인'; }
    if(note) note.hidden=true;
  }
}
function openLoginModal(onDone){
  gateCb=(typeof onDone==='function')?onDone:null;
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
  gateCb=null;
}
/* 로그인 전이면 게이트를 먼저 띄우고, 로그인(또는 설정 없음)이면 그대로 진행 */
function requireLogin(cb){
  if(isLoggedIn() || !kakaoConfigured()){ try{ cb&&cb(); }catch(e){} return true; }
  openLoginModal(function(){ try{ cb&&cb(); }catch(e){} });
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
  document.addEventListener('click',function(e){
    var t=e.target; if(!t||!t.closest) return;
    var lo=t.closest('[data-mp-logout]');
    if(lo){ logout(); try{ if(window.SJ_REFRESH_MP) window.SJ_REFRESH_MP(); }catch(err){} return; }
    var li=t.closest('[data-mp-login]');
    if(li){ openLoginModal(function(){ try{ if(window.SJ_REFRESH_MP) window.SJ_REFRESH_MP(); }catch(err){} }); return; }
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
  get:getMember, isLoggedIn:isLoggedIn, logout:logout, login:kakaoLogin,
  accountHTML:accountHTML, requireLogin:requireLogin,
  openLoginModal:openLoginModal, closeLoginModal:closeLoginModal,
  submitInquiry:submitInquiry, copyText:copyText, toast:toast,
  isUnlocked:isUnlocked, badgeOf:badgeOf, unlockAtOf:unlockAtOf, remainText:remainText,
  unlockTimeText:unlockTimeText, paidAtOf:paidAtOf, cleanOrders:cleanOrders, isTestOrder:isTestOrder
};
})();
