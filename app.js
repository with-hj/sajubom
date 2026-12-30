/* =====================================================================
   사주봄 — 화면 (홈·무료운세·타로·5대 테마·PDF 신청·관리자)
   ===================================================================== */
(function(){
'use strict';
var S=window.SJ, CT=window.CT;

/* =====================================================================
   v88 · 구매자 설정 (config.js)
   상호·사업자·가격·포트원·Supabase·관리자 비밀번호는 전부 config.js 한 파일에 있다.
   이 파일(app.js)은 설정값을 읽어 쓰기만 한다 — 구매자는 config.js만 고치면 된다.
   ===================================================================== */
function num(v,d){ var n=Number(v); return isFinite(n)?n:d; }
var CFG=(function(){
  var c=window.SAJUBOM_CONFIG||{};
  c.brandName=c.brandName||'사주봄';
  c.siteUrl=c.siteUrl||'';
  if(c.siteUrl&&!/\/$/.test(c.siteUrl)) c.siteUrl+='/';
  c.companyName=c.companyName||''; c.companyNote=c.companyNote||'';
  c.ceoName=c.ceoName||''; c.bizNo=c.bizNo||''; c.salesNo=c.salesNo||'';
  c.address=c.address||''; c.phone=c.phone||''; c.email=c.email||'';
  c.kakaoChatUrl=c.kakaoChatUrl||'';
  var p=c.prices||{};
  c.prices={ theme:num(p.theme,6900), life:num(p.life,19900), lifeSale:num(p.lifeSale,26800), lifeList:num(p.lifeList,99000) };
  if(c.prices.lifeSale<=c.prices.life) c.prices.lifeSale=c.prices.life+c.prices.theme;   /* 업셀가가 판매가보다 크면 바로잡는다 */
  c.portone=c.portone||{}; c.supabase=c.supabase||{};
  c.reportAccessDays=num(c.reportAccessDays,30);
  c.adminPassword=String(c.adminPassword||'0808');
  return c;
})();
var PRICE=CFG.prices;
function discountPct(){ return String(Math.max(0,Math.round((1-PRICE.lifeSale/Math.max(1,PRICE.lifeList))*100))); }
/* 화면 문구의 {{BRAND}} {{PRICE_THEME}} 같은 표시를 config.js 값으로 채운다 */
function fillCfg(s){ try{ return window.SAJUBOM_FILL?window.SAJUBOM_FILL(s):s; }catch(e){ return s; } }

var $=function(s,r){return (r||document).querySelector(s);};
var $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s));};
function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
function pad2(n){return n<10?'0'+n:''+n;}
/* 사주 용어 대신 생활의 말 — 첫 화면에서 쓰는 다섯 갈래 기운의 이름 */
function plainGroup(g){
  return ({'비겁':'나와 동료의 기운','식상':'표현과 재능의 기운','재성':'돈과 성과의 기운',
           '관성':'자리와 책임의 기운','인성':'배움과 보호의 기운'})[g]||g;
}
/* v76 · ‘수(水)’, ‘갑인(甲寅)’ 같은 짧은 괄호가 줄 끝에서 ‘)’만 다음 줄로 떨어지지 않게
   한 덩어리(nowrap)로 감싼다. 18자까지는 한 줄에 두어도 390px 화면을 넘지 않는다. */
function wrapParens(root){
  if(!root||!document.createTreeWalker) return;
  var RE=/([가-힣A-Za-z0-9]{0,4})\(([^()\n]{1,16})\)/g;
  var walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,null), nodes=[], n;
  while((n=walker.nextNode())) nodes.push(n);
  for(var i=0;i<nodes.length;i++){
    var node=nodes[i], par=node.parentNode;
    if(!par) continue;
    var tag=par.nodeName;
    if(tag==='SCRIPT'||tag==='STYLE'||tag==='TEXTAREA'||tag==='OPTION'||tag==='TITLE') continue;
    if(par.closest&&par.closest('.pnw')) continue;
    var t=node.nodeValue||'';
    if(t.indexOf('(')<0) continue;
    RE.lastIndex=0;
    var m, last=0, frag=null;
    while((m=RE.exec(t))!==null){
      if(m[0].length>18) continue;
      if(!frag) frag=document.createDocumentFragment();
      if(m.index>last) frag.appendChild(document.createTextNode(t.slice(last,m.index)));
      var sp=document.createElement('span');
      sp.className='pnw';
      sp.textContent=m[0];
      frag.appendChild(sp);
      last=m.index+m[0].length;
    }
    if(!frag) continue;
    if(last<t.length) frag.appendChild(document.createTextNode(t.slice(last)));
    par.replaceChild(frag,node);
  }
}

/* v78 · 금액은 어디서도 두 줄로 쪼개지지 않게 — '23,800원'을 통째로 묶는다 */
function wrapMoney(root){
  if(!root||!document.createTreeWalker) return;
  var RE=/(\d{1,3}(?:,\d{3})+원|\d+원)/g;
  var walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,null), nodes=[], n;
  while((n=walker.nextNode())) nodes.push(n);
  for(var i=0;i<nodes.length;i++){
    var node=nodes[i], par=node.parentNode;
    if(!par) continue;
    var tag=par.nodeName;
    if(tag==='SCRIPT'||tag==='STYLE'||tag==='TEXTAREA'||tag==='OPTION'||tag==='TITLE') continue;
    if(par.closest&&par.closest('.mnw')) continue;
    var t=node.nodeValue||'';
    if(t.indexOf('원')<0) continue;
    RE.lastIndex=0;
    var m, last=0, frag=null;
    while((m=RE.exec(t))!==null){
      if(!frag) frag=document.createDocumentFragment();
      if(m.index>last) frag.appendChild(document.createTextNode(t.slice(last,m.index)));
      var sp=document.createElement('span');
      sp.className='mnw';
      sp.textContent=m[0];
      frag.appendChild(sp);
      last=m.index+m[0].length;
    }
    if(!frag) continue;
    if(last<t.length) frag.appendChild(document.createTextNode(t.slice(last)));
    par.replaceChild(frag,node);
  }
}
function tidyText(root){ wrapParens(root); wrapMoney(root); }

/* =====================================================================
   v88 · config.js 값 화면 반영
   푸터 · 문의하기 · 약관/방침/환불규정의 {{BRAND}} {{COMPANY}} {{PHONE}} …
   표시를 config.js 값으로 채우고, 카카오 주소가 있으면 문의하기에 카카오 버튼을 붙인다.
   ===================================================================== */
function applyConfig(){
  try{
    if(document.createTreeWalker){
      var skip={SCRIPT:1,STYLE:1,TEXTAREA:1};
      var walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,null), n, nodes=[];
      while((n=walker.nextNode())){
        if(n.nodeValue&&n.nodeValue.indexOf('{{')>=0&&!(n.parentNode&&skip[n.parentNode.nodeName])) nodes.push(n);
      }
      for(var i=0;i<nodes.length;i++) nodes[i].nodeValue=fillCfg(nodes[i].nodeValue);
      var els=document.querySelectorAll('[href],[content],[aria-label],[alt],[title],[placeholder]');
      var at=['href','content','aria-label','alt','title','placeholder'];
      for(i=0;i<els.length;i++){
        for(var j=0;j<at.length;j++){
          var v=els[i].getAttribute(at[j]);
          if(v&&v.indexOf('{{')>=0) els[i].setAttribute(at[j],fillCfg(v));
        }
      }
    }
    var kk=$('#ctKakaoBtn');
    if(kk){
      if(CFG.kakaoChatUrl){
        kk.setAttribute('href',CFG.kakaoChatUrl);
        kk.setAttribute('target','_blank');
        kk.setAttribute('rel','noopener');
        kk.hidden=false;
      } else { kk.hidden=true; }
    }
  }catch(e){ if(window.console) console.error('config',e); }
}

var REGIONS=[
 {k:'seoul',name:'서울 · 인천 · 경기',off:-32},
 {k:'daejeon',name:'대전 · 세종 · 충청',off:-30},
 {k:'gwangju',name:'광주 · 전라',off:-32},
 {k:'gangwon',name:'강원',off:-28},
 {k:'daegu',name:'대구 · 경북',off:-26},
 {k:'busan',name:'부산 · 울산 · 경남',off:-24},
 {k:'jeju',name:'제주',off:-34},
 {k:'tokyo',name:'일본(도쿄)',off:0},
 {k:'beijing',name:'중국(베이징)',off:-14},
 {k:'abroad',name:'해외(현지 표준시 그대로)',off:0},
 {k:'unknown',name:'출생지 모름',off:0,unknown:true}
];
var HOURS=['자시','축시','인시','묘시','진시','사시','오시','미시','신시','유시','술시','해시'];
function hourLabel(i){
  var st=(i*2+23)%24, en=(i*2+1)%24;
  return pad2(st)+':30~'+pad2(en)+':29 ('+HOURS[i]+')';
}

var state={
  theme:null, tab:null, gender:'f', cal:'solar', leap:false, pleap:false,
  ctx:false, pg:'m', pcal:'solar', stage:'', marry:'single', kid:'none',
  R:null, input:null, email:'',
  introDone:{},           /* 영상 인트로를 이미 연 탭 (탭별로 기억) */
  deferIntro:false        /* v60 · ?track=life 로 바로 들어온 경우, 운세 트랙을 열기 전에는 인트로 영상을 받지 않는다 */
};

/* ---------------- 셀렉트 채우기 ---------------- */
function fillYears(sel,from,placeholder){
  var h=placeholder?'<option value="">'+placeholder+'</option>':'';
  var now=new Date().getFullYear();
  for(var y=now;y>=(from||1920);y--) h+='<option value="'+y+'">'+y+'년</option>';
  sel.innerHTML=h;
}
function fillMonths(sel,ph){
  var h=ph?'<option value="">월</option>':'';
  for(var m=1;m<=12;m++) h+='<option value="'+m+'">'+pad2(m)+'월</option>';
  sel.innerHTML=h;
}
function fillDays(sel,ph){
  var h=ph?'<option value="">일</option>':'';
  for(var d=1;d<=31;d++) h+='<option value="'+d+'">'+pad2(d)+'일</option>';
  sel.innerHTML=h;
}
function fillHours(sel,withEmpty){
  /* v49 · ‘모름’은 옆 체크박스가 맡는다. 휠에는 시간만 두고, 처음엔 잠긴 ‘시간 선택’ 안내 칸 하나 */
  var h=withEmpty?'<option value="" disabled selected>시간 선택</option>':'';
  for(var i=0;i<12;i++) h+='<option value="'+i+'">'+hourLabel(i)+'</option>';
  sel.innerHTML=h;
}
function fillRegions(sel,hideUnknown){
  /* v49 · ‘지역 모름’ 체크박스가 있는 폼에서는 목록에서 감춘다(체크했을 때만 잠깐 끼워 표시) */
  sel.innerHTML=REGIONS.filter(function(r){ return !(hideUnknown&&r.unknown); }).map(function(r){
    return '<option value="'+r.k+'">'+r.name+'</option>';
  }).join('');
}
function syncUnknown(c,s){
  if(!c||!s) return;
  s.disabled=c.checked;
  s.classList.toggle('is-off',c.checked);
  /* 첫 칸(안내 칸)은 체크했을 때만 ‘시간 모름’으로 바꿔 보여준다 */
  var ph=(s.options[0]&&s.options[0].value==='')?s.options[0]:null;
  if(ph) ph.textContent=c.checked?'시간 모름':'시간 선택';
  if(c.checked) s.value='';
}
function regionOf(k){
  for(var i=0;i<REGIONS.length;i++) if(REGIONS[i].k===k) return REGIONS[i];
  return REGIONS[0];
}
/* 일수 조정 */
function syncDays(ys,ms,ds){
  var y=parseInt(ys.value,10), m=parseInt(ms.value,10);
  if(!y||!m) return;
  var dim=new Date(y,m,0).getDate(), cur=parseInt(ds.value,10)||1;
  if(cur>dim) ds.value=dim;
}

/* ---------------- 초기화 ---------------- */
function init(){
  /* v88 · 화면을 그리기 전에 config.js 값(상호·사업자·연락처)을 먼저 채운다 */
  applyConfig();
  /* 연·월·일 */
  [['by','bm','bd'],['py','pm','pd'],['cy','cm','cd'],['lz-y','lz-m','lz-d']].forEach(function(ids){
    var ys=$('#'+ids[0]),ms=$('#'+ids[1]),ds=$('#'+ids[2]);
    if(!ys) return;
    fillYears(ys,1920,'연도'); fillMonths(ms,true); fillDays(ds,true);
    ys.addEventListener('change',function(){syncDays(ys,ms,ds);});
    ms.addEventListener('change',function(){syncDays(ys,ms,ds);});
  });
  /* 시간 */
  [['hour',true],['phour',true],['chour',true],['lz-hour',true]].forEach(function(a){
    var el=$('#'+a[0]); if(el) fillHours(el,a[1]);
  });
  /* 지역 */
  ['region','pregion','cregion','lz-region'].forEach(function(id){ var el=$('#'+id); if(el) fillRegions(el,id==='region'); });

  /* 히어로 배경 */
  var art=$('.hero-art'); if(art) art.style.backgroundImage='url(./assets/hero-art.jpg)';

  bindChips('#calChips',function(b){return {cal:b.getAttribute('data-cal')};},function(v){
    state.cal=v.cal; $('#leapRow').style.display=(v.cal==='lunar')?'flex':'none';
  });
  /* v103 · 음력 평달/윤달 선택 (기본값 평달) */
  if($('#leapChips')) bindChips('#leapChips',function(b){return {lp:b.getAttribute('data-lp')};},function(v){ state.leap=(v.lp==='1'); });
  if($('#lzLeapChips')) bindChips('#lzLeapChips',function(b){return {lp:b.getAttribute('data-lp')};},function(v){ state.pleap=(v.lp==='1'); });
  bindChips('#genderChips',function(b){return {g:b.getAttribute('data-g')};},function(v){ state.gender=v.g; if(state.tab==='parent') syncParentLabels(); });
  bindChips('#stageChips',function(b){return {s:b.getAttribute('data-s')};},function(v){ state.stage=v.s; },{deselect:true,empty:{s:''}});
  bindChips('#marryChips',function(b){return {m:b.getAttribute('data-m')};},function(v){ state.marry=v.m; });
  bindChips('#kidChips',function(b){return {c:b.getAttribute('data-c')};},function(v){ state.kid=v.c; });
  bindChips('#lzGender',function(b){return {g:b.getAttribute('data-g')};},function(v){ state.pg=v.g; });
  bindChips('#lzCal',function(b){return {cal:b.getAttribute('data-cal')};},function(v){
    state.pcal=v.cal; var lr=$('#lzLeapRow'); if(lr) lr.style.display=(v.cal==='lunar')?'flex':'none';
  });
  bindChips('#lzStage',function(b){return {s:b.getAttribute('data-s')};},function(v){ state.stage=v.s; });
  bindChips('#lzMarry',function(b){return {m:b.getAttribute('data-m')};},function(v){ state.marry=v.m; });
  bindChips('#lzChild',function(b){return {c:b.getAttribute('data-c')};},function(v){ state.kid=v.c; });
  bindChips('#pGenderChips',function(b){return {p:b.getAttribute('data-pg')};},function(v){ state.pg=v.p; });
  bindChips('#cxGenderChips',function(b){return {p:b.getAttribute('data-cg')};},function(v){ state.cg=v.p; });
  bindIntro();

  /* 상대 정보 스위치 */
  var sw=$('#ctxSwitch');
  if(sw) sw.addEventListener('click',function(){ setCtxOpen(!state.ctx); });
  /* 모름 체크 — v49 · 고른 시간을 비우고 잠근다. 표시는 숨겨둔 ‘시간 모름’ 자리가 맡는다 */
  [['notime','hour'],['pnotime','phour'],['cnotime','chour'],['lz-notime','lz-hour']].forEach(function(a){
    var c=$('#'+a[0]),s=$('#'+a[1]);
    if(!c||!s) return;
    c.addEventListener('change',function(){ syncUnknown(c,s); });
  });
  /* v48 · 지역 모름 — 체크하면 출생 지역을 '출생지 모름'으로 맞추고 잠그며, 풀면 직전 지역으로 돌린다 */
  var nrg=$('#noregion'), rg=$('#region');
  if(nrg&&rg){
    var prevReg=rg.value||'seoul';
    nrg.addEventListener('change',function(){
      if(nrg.checked){
        if(rg.value&&rg.value!=='unknown') prevReg=rg.value;
        /* v49 · 잠긴 동안에만 ‘출생지 모름’ 칸을 끼워 표시한다 (목록에는 원래 없다) */
        if(!rg.querySelector('option[data-unknown]')){
          var o=document.createElement('option'); o.value='unknown'; o.textContent='출생지 모름';
          o.setAttribute('data-unknown','1'); rg.appendChild(o);
        }
        rg.value='unknown'; rg.disabled=true; rg.classList.add('is-off');
      }else{
        rg.disabled=false; rg.classList.remove('is-off');
        var tmp=rg.querySelector('option[data-unknown]'); if(tmp) tmp.parentNode.removeChild(tmp);
        rg.value=(prevReg&&prevReg!=='unknown')?prevReg:'seoul';
      }
    });
  }
  /* 트랙 */
  $$('.track-btn').forEach(function(b){
    b.addEventListener('click',function(){ setTrack(b.getAttribute('data-track')); });
  });
  $$('[data-goto-track]').forEach(function(a){
    a.addEventListener('click',function(){ setTimeout(function(){ setTrack(a.getAttribute('data-goto-track')); },60); });
  });
  /* 인생사주 리포트 신청 CTA → 신청서를 열고 그 자리로 내려간다 (v49) */
  $$('[data-life-cta]').forEach(function(b){
    b.addEventListener('click',function(){ openLifeForm(); });
  });
  /* 테마 */
  renderThemes();
  /* v60 · ?track=life 로 바로 들어오면 운세 트랙 인트로 영상은 받지 않는다 (인생사주 소개 영상만) */
  try{ state.deferIntro=/[?&]track=life/.test(location.search); }catch(e){}
  var bk=$('#backThemes');
  if(bk) bk.addEventListener('click',function(){
    $('#themeView').classList.remove('on'); $('#themeListView').classList.add('on');
  });
  openTheme('general',true);
  $('#sajuForm').addEventListener('submit',onSubmit);
  /* PDF 신청 */
  initPdf();
  /* 관리자 · 고객 리포트 뷰어
     — 관리자 화면은 푸터 [관리자] 또는 ?admin=1 로 열리며, 반드시 비밀번호를 받는다.
       한 번 열면 그 탭 세션 동안은 다시 묻지 않는다(sessionStorage). 고객 화면에는 관리자 UI가 없다. */
  ADMIN_OK=false;
  if($('#ftAdmin')) $('#ftAdmin').addEventListener('click',function(){ askAdminPassword('list'); });
  if($('#pwCancel')) $('#pwCancel').addEventListener('click',closePwModal);
  if($('#pwForm')) $('#pwForm').addEventListener('submit',onPwSubmit);
  if($('#pwModal')) $('#pwModal').addEventListener('click',function(e){ if(e.target&&e.target.id==='pwModal') closePwModal(); });
  document.addEventListener('keydown',function(e){ if(e.key==='Escape'){ var m=$('#pwModal'); if(m&&m.classList.contains('on')) closePwModal(); } });
  if($('#admClose')) $('#admClose').addEventListener('click',closeBookSheet);
  if($('#admBack')) $('#admBack').addEventListener('click',function(){
    scrubHide();
    $('#admBookView').style.display='none'; $('#admListView').style.display='block';
  });
  $$('.adm-tab').forEach(function(b){
    b.addEventListener('click',function(){
      $$('.adm-tab').forEach(function(x){x.classList.remove('on');});
      b.classList.add('on');
      ADM.tab=b.getAttribute('data-adm')||'list';
      ADM.q=''; ADM.filter='all';
      scrubHide();
      $('#admBookView').style.display='none'; $('#admListView').style.display='block';
      if(ADM.tab==='members'){ if(!ADM.membersLoaded) loadAdminMembers(); else renderAdminDash(); }
      else loadAdmin();
    });
  });
  /* v102 · 인쇄 저장 이름 — 「{이름}님 인생의 봄날 리포트」 (iOS처럼 beforeprint가 없는 브라우저용으로 직접 설정) */
  if($('#pdfPrint')) $('#pdfPrint').addEventListener('click',function(){
    var t0=document.title;
    try{ document.title=reportTitleOf(typeof curBookName!=='undefined'?curBookName:''); }catch(e){}
    window.print();
    setTimeout(function(){ try{ document.title=t0; }catch(e){} },1500);
  });
  /* v90 · 리포트 우측 퀵 이동 스크러버 */
  initBookScrub();
  initResScrub();
  /* 미리보기 3장 — 클릭하면 원본 크기로 크게 보기 */
  initLightbox();

  /* v53 · 우측 서랍 메뉴(≡) */
  initDrawer();

  /* v92 · 1:1 문의 폼 */
  initContact();

  /* v73 · 이용약관 · 개인정보처리방침 · 환불규정 */
  initLegal();

  /* v54 · 첫 대문(게이트) */
  initGate();

  /* URL 파라미터 */
  try{
    if(/[?&]admin=1/.test(location.search)) askAdminPassword(/[?&]book=sample/.test(location.search)?'sample':'list');
    else if(adminUnlocked()) ADMIN_OK=true;
    if(/[?&]track=life/.test(location.search)) setTrack('life');
    /* v88 · 고객이 받은 ‘다시 보기 링크’로 들어온 경우 — 그 사주로 리포트를 바로 복원한다 */
    handleOrderLink();
  }catch(e){}

  /* v75 · 휴대폰에서 결제하고 돌아온 경우 */
  try{ handlePayReturn(); }catch(e){ if(window.console) console.error('payReturn',e); }
}
/* ---------------- 미리보기 크게 보기(라이트박스) ---------------- */
function initLightbox(){
  var lb=$('#lightbox'); if(!lb) return;
  var img=$('#lbImg'), cap=$('#lbCap');
  function open(src,text){
    if(img) img.setAttribute('src',src);
    if(cap) cap.textContent=text||'';
    lb.classList.add('on'); lb.setAttribute('aria-hidden','false');
    document.body.classList.add('lock');
    var x=$('#lbClose'); if(x){ try{ x.focus(); }catch(e){} }
  }
  function close(){
    lb.classList.remove('on'); lb.setAttribute('aria-hidden','true');
    document.body.classList.remove('lock');
  }
  $$('.lr-prev figure').forEach(function(f){
    var im=f.querySelector('img'); if(!im) return;
    var fig=f.querySelector('figcaption');
    function go(e){
      if(e&&e.preventDefault) e.preventDefault();
      open(im.getAttribute('src'),fig?fig.textContent.replace(/\s+/g,' ').trim():'');
    }
    f.addEventListener('click',go);
    f.addEventListener('keydown',function(e){ if(e.key==='Enter'||e.key===' '){ go(e); } });
  });
  lb.addEventListener('click',function(e){ if(e.target===lb) close(); });
  if($('#lbClose')) $('#lbClose').addEventListener('click',close);
  document.addEventListener('keydown',function(e){ if(e.key==='Escape'&&lb.classList.contains('on')) close(); });
}

function bindChips(sel,get,on,opt){
  var box=$(sel); if(!box) return;
  var btns=$$('.chip',box);
  var deselect=!!(opt&&opt.deselect), empty=(opt&&opt.empty)||{};
  btns.forEach(function(b){
    b.addEventListener('click',function(){
      /* v49 · 켜진 알약을 다시 누르면 해제 (현재 상황) */
      if(deselect&&b.classList.contains('on')){
        b.classList.remove('on'); on(empty); return;
      }
      btns.forEach(function(x){x.classList.remove('on');});
      b.classList.add('on');
      if(box.getAttribute('role')==='radiogroup') btns.forEach(function(x){ x.setAttribute('aria-checked', x===b?'true':'false'); });
      on(get(b));
    });
  });
  /* 화면에 이미 켜져 있는 알약이 있으면 그것을 기준으로 삼는다 (v48: 남/여 순서가 바뀌어도 기본값이 흘러가지 않게) */
  var cur=btns.filter(function(b){ return b.classList.contains('on'); })[0];
  if(cur) on(get(cur));
  else if(deselect) on(empty);
}
/* v103 · 음력 ‘평달 / 윤달’ 선택 — 체크박스 하나를 두 버튼으로 나눴다(기본값 평달) */
function leapOf(sel){ var b=$(sel+' .chip.on'); return !!(b&&b.getAttribute('data-lp')==='1'); }
function setLeap(sel,v){
  var box=$(sel); if(!box) return;
  $$('.chip',box).forEach(function(c){ var on=c.getAttribute('data-lp')===(v?'1':'0'); c.classList.toggle('on',on); c.setAttribute('aria-checked',on?'true':'false'); });
  if(sel==='#leapChips') state.leap=!!v; else state.pleap=!!v;
}

/* ---------------- 트랙 ---------------- */
/* v60 · 인생사주 리포트 소개 영상은 이 트랙을 열 때 그때 받아 재생한다.
   첫 화면에서 대문·인트로 영상과 함께 3편이 한꺼번에 내려받지 않게 하기 위함이다. */
function loadLrVideo(){
  var v=$('#lrVideo'); if(!v) return;
  var s=v.getAttribute('data-src')||'./assets/videos/report.mp4';
  if(v.getAttribute('src')!==s){
    v.setAttribute('src',s);
    v.setAttribute('preload','auto');
    try{ v.load(); }catch(e){}
  }
  try{ var pr=v.play(); if(pr&&pr.catch) pr.catch(function(){}); }catch(e){}
}
function setTrack(t){
  if(t!=='read' && typeof rscrubHide==='function') rscrubHide();
  $$('.track-btn').forEach(function(b){ b.classList.toggle('on',b.getAttribute('data-track')===t); });
  if(t==='life'){ markThemeCredit(); loadLrVideo(); }
  else { var lv=$('#lrVideo'); if(lv){ try{ lv.pause(); }catch(e){} } }
  ['read','life'].forEach(function(k){
    var el=$('#track-'+k); if(el) el.classList.toggle('on',k===t);
  });
  /* 대문을 ‘인생사주 리포트’로 닫았거나 다른 트랙에 있다가 운세 트랙으로 돌아오면, 아직 받지 않은 영상을 그때 받는다 */
  if(t==='read'){
    state.deferIntro=false;
    var iv=$('#introVideo');
    if(iv&&!iv.getAttribute('src')){ try{ syncIntro(); }catch(e){} }
  }
  try{
    var sec=$('#track-'+t);
    var ty=sec?sec.getBoundingClientRect().top+window.pageYOffset-122:0;
    window.scrollTo({top:ty<0?0:ty,behavior:'smooth'});
  }catch(e){}
}

/* 생년월일 입력 전에도 보이는 가격: 테마 결제 이력이 있으면 차감가를 함께 안내 */
function lifePriceHTML(credit){
  if(credit) return '<s>'+won(PRICE.lifeList)+'</s><b>'+won(PRICE.life)+'</b><span>테마 결제 '+won(PRICE.theme)+' 할인 적용</span>';
  return '<s>'+won(PRICE.lifeList)+'</s><em>'+discountPct()+'%</em><b>'+won(PRICE.lifeSale)+'</b><span>인생사주 리포트 · A4 책자형 PDF</span>';
}
function markThemeCredit(){
  var old=document.getElementById('lrCreditNote');
  if(old&&old.parentNode) old.parentNode.removeChild(old);
  /* v79 · 테마 결제 이용권이 있으면 리포트 트랙의 가격 줄을 모두 차감가(16,900원)로 맞춘다.
     테마 결제 직행 상자(#lzFast)는 이미 자기 가격을 적고 있어 건드리지 않는다. */
  var credit=themeCredit();
  var boxes=$$('#track-life .lr-price');
  if(!boxes.length) return;
  boxes.forEach(function(box){
    if(box.closest&&box.closest('#lzFast')) return;
    box.innerHTML=lifePriceHTML(credit);
    wrapMoney(box);
  });
}
/* ---------------- 테마 · 탭 ---------------- */
/* v48 · 테마 카드 아래 표식을 01~05 숫자에서 원래의 한자로 되돌린다 */
var THEME_HA={general:'總',love:'緣',marriage:'婚',baby:'孕',wealth:'財'};
function renderThemes(){
  var box=$('#themeList'), h='', i=0;
  for(var k in CT.THEMES){
    var th=CT.THEMES[k];
    i++;
    var on=(state.theme||'general')===k;
    h+='<button type="button" class="tp-card'+(on?' on':'')+'" data-theme="'+k+'" role="tab" aria-selected="'+(on?'true':'false')+'">'+
      '<span class="thumb"><img src="./assets/themes-web/t-'+(th.img||k)+'.jpg" alt="'+esc(th.name)+' 일러스트" width="240" height="240" loading="lazy"></span>'+
      '<span class="tx"><b>'+esc(th.short||th.name).replace(/\n/g,'<br>')+'</b>'+
      '<i class="ha">'+THEME_HA[k]+'</i></span></button>';
  }
  box.innerHTML=h;
  $$('.tp-card',box).forEach(function(b){
    b.addEventListener('click',function(){ openTheme(b.getAttribute('data-theme')); });
  });
}
function openTheme(key,silent){
  var th=CT.THEMES[key]; if(!th) return;
  state.theme=key; state.tab=th.tabs[0];
  $$('.tp-card').forEach(function(b){
    var on=b.getAttribute('data-theme')===key;
    b.classList.toggle('on',on);
    b.setAttribute('aria-selected',on?'true':'false');
  });
  var c=!!fieldsFor(key,state.tab).ctx;
  $('#ctxBlock').style.display=c?'block':'none';
  renderTabs();
  if(!silent){
    try{
      /* v55 · 배너를 걷어낸 뒤에는 5대 테마 탭이 상단 바에 가리지 않도록 탭 줄을 기준으로 앉힌다 */
      var tv=$('.v8-pick')||$('.v8-tpanel')||$('#themeView');
      var ty=tv.getBoundingClientRect().top+window.pageYOffset-128;
      window.scrollTo({top:ty,behavior:'smooth'});
    }catch(e){}
  }
}
function renderTabs(){
  var th=CT.THEMES[state.theme], box=$('#subtabs');
  box.className='v8-tabs'+(th.tabs.length>=4?' tabs-4':'');
  box.innerHTML=th.tabs.map(function(k){
    var T=CT.TABS[k];
    return '<button type="button" class="subtab'+(k===state.tab?' on':'')+'" role="tab" data-tab="'+k+'">'+(k===state.tab?'<span class="dot"></span>':'')+'<span class="tx">'+(T.pill||T.name)+'</span></button>';
  }).join('');
  $$('.subtab',box).forEach(function(b){
    b.addEventListener('click',function(){
      state.tab=b.getAttribute('data-tab');
      renderTabs(); updatePanelCopy(); $('#resultView').innerHTML=''; if(typeof rscrubHide==='function') rscrubHide();
    });
  });
  updatePanelCopy();
}
/* 탭마다 실제로 의미 있는 입력만 보여줍니다 */
var THEME_FIELDS={
  general:{stage:1,marry:1,kid:1,ctx:0},
  love:{stage:0,marry:1,kid:0,ctx:'partner'},
  /* v68 · 결혼운은 “내가 누구와 결혼하는가”를 내 사주만으로 읽는다 — 상대방 칸을 두지 않는다 */
  marriage:{stage:0,marry:1,kid:0,ctx:'partner'},
  wealth:{stage:1,marry:0,kid:0,ctx:0}
};
var NO_CTX_TABS={wedding:1};
function fieldsFor(theme,tab){
  if(NO_CTX_TABS[tab]){ var f0=Object.assign({},THEME_FIELDS[theme]||THEME_FIELDS.general); f0.ctx=0; return f0; }
  if(theme==='baby'){
    if(tab==='child') return {stage:0,marry:0,kid:0,ctx:'child'};
    if(tab==='parent') return {stage:0,marry:0,kid:0,ctx:'family'};
    return {stage:0,marry:1,kid:1,ctx:'partner'};
  }
  return THEME_FIELDS[theme]||THEME_FIELDS.general;
}
/* v51 · 상대방(배우자) 정보는 궁합·결혼·이혼·임신·자녀 탭에서 처음부터 펼쳐 둔다 */
var CTX_OPEN={couple:1,divorce:1,birth:1,child:1,parent:1};
function setCtxOpen(v){
  state.ctx=!!v;
  var sw=$('#ctxSwitch'); if(sw) sw.classList.toggle('on',state.ctx);
  var b=$('#ctxBody'); if(b) b.classList.toggle('on',state.ctx);
}
function setCtxLabel(t,s){
  var tt=$('#ctxSwitch').parentNode.querySelector('.ct-t');
  var ts=$('#ctxSwitch').parentNode.querySelector('.ct-s');
  if(tt) tt.textContent=t; if(ts) ts.textContent=s;
}
function syncParentLabels(){
  /* 부모·자녀 궁합 — 내가 엄마인지 아빠인지에 따라 세 칸의 이름을 바꾼다 */
  var g=$('#genderChips .chip.on'); var gv=g?g.getAttribute('data-g'):'f';
  var me=(gv==='m')?'아빠':'엄마', other=(gv==='m')?'엄마':'아빠';
  var dt=$('#momLabelTx'); if(dt) dt.textContent=me+' 정보';
  var ml=$('#momLabel'); if(ml) ml.style.display=(state.tab==='parent')?'flex':'none';
  if(state.tab==='parent'){
    setCtxLabel(other+' 정보',other+'의 생년월일을 넣으면 세 사람의 원국을 함께 읽습니다');
    var pl=$('#pBirthLabel'); if(pl) pl.textContent=other+' 생년월일';
  }
}
function applyFields(){
  var f=fieldsFor(state.theme,state.tab);
  state.fields=f;
  var st=$('#stageField'), mf=$('#marryField'), kf=$('#kidField');
  if(st) st.style.display=f.stage?'block':'none';
  if(mf) mf.style.display=f.marry?'block':'none';
  if(kf) kf.style.display=f.kid?'block':'none';
  var cb=$('#ctxBlock');
  if(cb) cb.style.display=f.ctx?'block':'none';
  var kb=$('#kidBlock');
  if(kb) kb.style.display=(f.ctx==='family')?'block':'none';
  var gf=$('#pGenderField');
  if(gf) gf.style.display=(f.ctx==='child')?'block':'none';
  var kg=$('#cxGenderField');
  if(kg) kg.style.display=(f.ctx==='family')?'block':'none';
  var lb=$('#pBirthLabel');
  if(lb) lb.textContent=(f.ctx==='child')?'아이 생년월일':'상대방 생년월일';
  if(f.ctx==='child') setCtxLabel('아이 정보','아이의 생년월일을 넣으면 그 아이의 원국으로 읽습니다');
  else if(f.ctx==='partner'&&state.theme==='baby') setCtxLabel('배우자 정보','배우자의 생년월일을 넣으면 두 사람 결과 아이의 자리를 함께 봅니다');
  else if(f.ctx!=='family') setCtxLabel('상대방 정보','상대의 생년월일을 넣으면 두 사람 글자를 함께 읽습니다');
  /* v51 · 궁합·결혼·이혼·임신·자녀는 상대방 칸을 닫아두지 않고 처음부터 펼친다 */
  if(f.ctx) setCtxOpen(!!CTX_OPEN[state.tab]);
  var ml=$('#momLabel'); if(ml) ml.style.display=(state.tab==='parent')?'flex':'none';
  if(state.tab==='parent') syncParentLabels();
}
function updatePanelCopy(){
  var T=CT.TABS[state.tab];
  $('#pf-title').textContent=T.formTitle||(T.name+' — 내 정보 입력');
  $('#pf-note').textContent=T.note||'';
  /* v50 · 알약 아래 한 줄 — 탭이 정한 문장(sub)이 있으면 그것만, 없으면 ‘이름 · 설명’ */
  var tn=$('#v-tab-note');
  if(tn) tn.innerHTML=T.sub?esc(T.sub):('<b>'+esc(T.name)+'</b> · '+esc(T.tag||''));
  applyFields();
  syncIntro();
}

/* ---------------- v46 · 신년운세 영상 인트로 ----------------
   영상이 있는 탭(지금은 종합운세 → 신년운세)에서만 9:16 인트로 카드를 보여주고
   사주 입력창을 잠시 감춘다. 영상이 끝나거나 CTA를 누르면 입력창을 부드럽게 연다.
   다른 탭에 영상을 붙일 때는 content.js의 TABS[탭].video 에 mp4 경로만 넣으면 된다. */
function introSrc(){
  var T=CT.TABS[state.tab];
  return (T&&T.video)?T.video:null;
}
/* v47 · 영상이 끝나면 입력창이 '툭' 올라오지 않고, 높이·투명도·이동을 함께 부드럽게 펼친다.
   v48 · 브라우저 기본 smooth 스크롤(0.3~0.5초)이 여전히 빨라 보인다는 지적에 따라,
   입력창으로 가는 이동을 1.5초짜리 직접 그린 감속 곡선(requestAnimationFrame + cubic ease-in-out)으로 바꾸고,
   펼침은 1.2초 ease-out으로 늘려 영상에서 입력창으로 천천히 흘러가듯 잇는다. */
var SCROLL_MS=1500, REVEAL_MS=1200;
function reducedMotion(){
  try{ return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches; }catch(e){ return false; }
}
function easeInOutCubic(t){ return t<0.5 ? 4*t*t*t : 1-Math.pow(-2*t+2,3)/2; }
var glideRAF=0, glideTok=0;
function endGlide(tok){
  if(tok===glideTok){
    try{ document.documentElement.classList.remove('gliding'); }catch(e){}
  }
}
function stopGlide(){
  glideTok++;
  try{ if(glideRAF) cancelAnimationFrame(glideRAF); }catch(e){}
  glideRAF=0;
  try{ document.documentElement.classList.remove('gliding'); }catch(e){}
}
function glideTo(y,dur){
  y=Math.max(0,Math.round(y));
  if(reducedMotion()){ try{ window.scrollTo(0,y); }catch(e){} return; }
  try{ if(glideRAF) cancelAnimationFrame(glideRAF); }catch(e){}
  var start=window.pageYOffset||document.documentElement.scrollTop||0;
  var dist=y-start;
  dur=(dur==null)?SCROLL_MS:dur;
  if(Math.abs(dist)<2||!dur){ try{ window.scrollTo(0,y); }catch(e){} return; }
  var tok=++glideTok;
  document.documentElement.classList.add('gliding');   /* html의 기본 smooth와 겹치지 않게 */
  function userTakeover(){ stopGlide(); }               /* 손으로 먼저 끌면 그리로 넘긴다 */
  try{
    window.addEventListener('touchstart',userTakeover,{passive:true,once:true});
    window.addEventListener('wheel',userTakeover,{passive:true,once:true});
  }catch(e){}
  var t0=null;
  function step(ts){
    if(tok!==glideTok) return;
    if(t0===null) t0=ts;
    var p=Math.min(1,(ts-t0)/dur);
    try{ window.scrollTo(0, start+dist*easeInOutCubic(p)); }catch(e){}
    if(p<1){ glideRAF=requestAnimationFrame(step); }
    else { glideRAF=0; endGlide(tok); }
  }
  glideRAF=requestAnimationFrame(step);
}
function scrollToPanel(p,dur){
  try{
    var top=p.getBoundingClientRect().top+window.pageYOffset-124;  /* 상단 헤더+트랙 바 아래로 */
    glideTo(top,dur);
  }catch(e){}
}
function revealForm(scroll){
  var p=$('#panelForm'); if(!p) return;
  if(!p.hasAttribute('hidden')){          /* 이미 열려 있으면 스크롤만 */
    if(scroll) scrollToPanel(p);
    return;
  }
  p.removeAttribute('hidden');
  if(reducedMotion()){
    p.classList.add('reveal-settled');
    if(scroll) scrollToPanel(p,0);
    return;
  }
  var h=p.offsetHeight;                   /* 다 펼쳤을 때의 높이 */
  p.classList.add('reveal-in');
  p.style.height='0px';
  p.style.opacity='0';
  p.style.transform='translateY(12px)';
  void p.offsetWidth;                     /* 0 높이를 먼저 그려 두고 */
  /* 입력창을 펼치기 전에는 문서가 짧아 목표 위치까지 스크롤할 수 없다.
     잠시 같은 높이의 아래 여백을 두어 목표를 확보한 뒤, 다 펼치면 걷어낸다. */
  var padBase=document.body.style.paddingBottom;
  if(scroll){ document.body.style.paddingBottom=h+'px'; scrollToPanel(p,SCROLL_MS); }
  requestAnimationFrame(function(){
    requestAnimationFrame(function(){
      p.style.height=h+'px';
      p.style.opacity='1';
      p.style.transform='translateY(0)';
    });
  });
  setTimeout(function(){
    p.style.height=''; p.style.opacity=''; p.style.transform='';
    p.classList.remove('reveal-in');
    p.classList.add('reveal-settled');
    if(scroll){
      document.body.style.paddingBottom=padBase;
      var t=p.getBoundingClientRect().top;   /* 상단 바 바로 아래(124px)에 와 있어야 한다 */
      if(t>150||t<90) scrollToPanel(p,700);  /* 어긋났으면 한 번 더 천천히 */
    }
  },REVEAL_MS+120);
}
/* v50 · 영상 카드의 문구·포스터를 탭에 맞춘다 (예전에는 신년운세 문구로 고정돼 있었음) */
function setIntroCopy(T){
  var IQ=T&&T.intro;
  var b=$('#introBadge'), hk=$('#introHook'), ct=$('#introCta'), vd=$('#introVideo');
  if(b) b.textContent=IQ?IQ.badge:'2027 정미년 신년운세';
  if(hk) hk.innerHTML=IQ?IQ.hook:'다가오는 한 해,<br>어느 달에 문이 열리고<br><b>무엇을 피해야 할지</b> 보고 가세요';
  if(ct) ct.innerHTML=(IQ?IQ.cta:('내 '+(T?T.name:'')+' · 사주 정보 입력하기'))+' <span aria-hidden="true">→</span>';
  if(vd){
    var pos=(T&&T.poster)?T.poster:'./assets/themes-web/t-general.jpg';
    if(vd.getAttribute('poster')!==pos) vd.setAttribute('poster',pos);
    vd.setAttribute('aria-label',(T?T.name:'신년운세')+' 인트로 영상');
  }
}
/* v68 · 탭이 바뀌면 이전 탭의 영상을 즉시 멈추고 비운다.
   그대로 두면 새 영상이 준비되는 동안 이전 화면의 마지막 프레임이 남아 겹쳐 보인다. */
function clearIntroVideo(vid){
  if(!vid) return;
  try{ vid.pause(); }catch(e){}
  vid.classList.remove('ready');
  vid.setAttribute('data-empty','1');
  if(vid.getAttribute('src')){ vid.removeAttribute('src'); try{ vid.load(); }catch(e){} }
}
function introPosterOf(T){
  return (T&&T.poster)?T.poster:'./assets/themes-web/t-general.jpg';
}
function paintIntroPoster(T){
  var fr=$('.intro-frame');
  if(fr) fr.style.backgroundImage='url("'+introPosterOf(T)+'")';
}
function syncIntro(){
  var card=$('#introCard'), vid=$('#introVideo'), panel=$('#panelForm');
  if(!card||!vid||!panel) return;
  lrArmTab();   /* v62 · 탭이 바뀌면 ‘한 바퀴 끝에 한 번’을 새로 준비한다 */
  var T=CT.TABS[state.tab];
  var src=introSrc();
  setIntroCopy(T);
  paintIntroPoster(T);
  if(!src){
    card.hidden=true;
    clearIntroVideo(vid);
    if(panel.hasAttribute('hidden')){ panel.removeAttribute('hidden'); panel.classList.add('reveal-settled'); }
    return;
  }
  card.hidden=false;
  /* 새 탭의 영상이 이전 탭과 다르면, 새 파일을 받기 전에 이전 프레임을 지운다 */
  if(vid.getAttribute('src')&&vid.getAttribute('src')!==src) clearIntroVideo(vid);
  /* v60 · 첫 대문이 떠 있는 동안, 또는 ?track=life 로 바로 들어온 동안에는 인트로 영상을 내려받지 않는다.
     받아야 할 주소만 data-src에 적어 두고, 대문을 닫을 때 resumeIntro()가 실제로 받아 재생한다.
     그래야 첫 화면의 대역폭이 전부 대문 영상(gate.mp4)으로 간다. */
  if(document.documentElement.classList.contains('gate-on')||state.deferIntro){
    if(vid.getAttribute('src')){ try{ vid.pause(); }catch(e){} vid.removeAttribute('src'); try{ vid.load(); }catch(e){} }
    vid.setAttribute('data-src',src);
    if(panel.hasAttribute('hidden')){ panel.removeAttribute('hidden'); panel.classList.add('reveal-settled'); }
    return;
  }
  if(vid.getAttribute('data-src')!==src||!vid.getAttribute('src')){
    vid.setAttribute('data-src',src);
    vid.setAttribute('src',src);
    vid.removeAttribute('data-empty');
    try{ vid.load(); }catch(e){}
  }
  /* v57 · 영상은 끝나도 멈추지 않고 계속 반복 재생한다(loop).
     그래서 입력창을 영상이 끝날 때까지 감춰두지 않고, 영상 카드 아래에 늘 열어 둔다. */
  if(panel.hasAttribute('hidden')){ panel.removeAttribute('hidden'); panel.classList.add('reveal-settled'); }
  if(state.introDone[state.tab]) return;
  try{ vid.currentTime=0; }catch(e){}
  var pr=vid.play(); if(pr&&pr.catch) pr.catch(function(){ /* 자동재생 차단 시 첫 프레임 유지, CTA로 진행 가능 */ });
}
/* v60 · 대문을 닫은 뒤에야 인트로 영상을 실제로 받아 재생한다.
   지금 보고 있는 트랙이 ‘운세 보기’가 아니면(대문에서 인생사주 리포트로 바로 갔을 때) 건너뛰고,
   나중에 운세 트랙을 열 때 setTrack이 다시 불러 받는다. */
function resumeIntro(){
  var tr=$('#track-read');
  if(tr&&!tr.classList.contains('on')) return;
  syncIntro();
}
/* ---------------- v62 · 영상 한 바퀴가 끝나는 순간 입력창이 스르륵 올라온다 ----------------
   영상은 loop로 계속 도니까 ended 이벤트가 오지 않는다. 그래서 timeupdate에서
   재생 위치가 0:00으로 되감기는 순간(직전보다 0.5초 이상 뒤로 점프)을 ‘한 바퀴 끝’으로 본다.
   탭에 들어와 한 번만, 사용자가 이미 입력창으로 내려갔거나(CTA·스크롤·입력) 인생사주 리포트
   트랙을 보는 중이거나 대문이 떠 있으면 움직이지 않는다. 다른 탭에 갔다 돌아오면 다시 한 번. */
var lrLastSec=-1, lrLastTab=null, lrPulled={}, lrEngaged=false;
function lrArmTab(){
  if(lrLastTab===state.tab) return;
  lrLastTab=state.tab;
  lrPulled[state.tab]=false;
  lrLastSec=-1;
}
function lrCanPull(){
  if(lrEngaged) return false;
  if(document.documentElement.classList.contains('gate-on')) return false;
  var tr=$('#track-read');
  if(!tr||!tr.classList.contains('on')) return false;
  if(!introSrc()) return false;
  if(state.introDone[state.tab]) return false;
  if(lrPulled[state.tab]) return false;
  return true;
}
function bindLoopPull(){
  var vid=$('#introVideo');
  if(!vid||vid.__loopPull) return;
  vid.__loopPull=true;
  /* 손으로 조금이라도 움직였거나 입력창을 건드렸으면 영상이 끝나도 끌어내리지 않는다 */
  var engage=function(){ lrEngaged=true; };
  try{
    window.addEventListener('wheel',engage,{passive:true});
    window.addEventListener('touchmove',engage,{passive:true});
    /* 키보드로 내려간 경우도 ‘손으로 움직인 것’으로 본다 */
    window.addEventListener('keydown',function(e){
      var k=e.key;
      if(k===' '||k==='PageDown'||k==='PageUp'||k==='ArrowDown'||k==='ArrowUp'||k==='End'||k==='Home') lrEngaged=true;
    });
  }catch(e){}
  var panel=$('#panelForm');
  if(panel){
    panel.addEventListener('focusin',engage);
    panel.addEventListener('input',engage);
    panel.addEventListener('change',engage);
  }
  vid.addEventListener('timeupdate',function(){
    var t=vid.currentTime||0;
    if(lrLastSec<0){ lrLastSec=t; return; }
    if(lrLastSec>0.8&&t<lrLastSec-0.5){        /* 0:00으로 되감김 = 첫 바퀴가 끝난 지점 */
      lrLastSec=t;
      lrArmTab();
      if(!lrCanPull()) return;
      lrPulled[state.tab]=true;
      try{ revealForm(true); }catch(e){}
      return;
    }
    lrLastSec=t;
  });
  /* 영상이 다시 0:00부터 시작할 때(탭 전환·재생) 기준점을 맞춘다 */
  vid.addEventListener('playing',function(){ if(vid.currentTime<0.8) lrLastSec=-1; });
}
function bindIntro(){
  var vid=$('#introVideo');
  if(!vid) return;
  /* v68 · 새 영상의 첫 프레임이 준비된 순간에만 부드럽게 나타나게 (이전 탭 잔상 방지) */
  ['loadeddata','playing'].forEach(function(ev){
    vid.addEventListener(ev,function(){ if(vid.getAttribute('src')) vid.classList.add('ready'); });
  });
  bindLoopPull();
  vid.addEventListener('ended',function(){
    if(!introSrc()) return;
    state.introDone[state.tab]=true;
    /* v53 · 서랍으로 인생사주 리포트 등 다른 트랙을 보는 중에 영상이 끝나면,
       보고 있는 화면을 입력창 위치로 끌고 내려가지 않는다 */
    var tr=$('#track-read');
    if(tr&&!tr.classList.contains('on')) return;
    revealForm(true);
  });
  vid.addEventListener('click',function(){
    try{ if(vid.paused) vid.play(); else vid.pause(); }catch(e){}
  });
  var cta=$('#introCta');
  if(cta) cta.addEventListener('click',function(){
    state.introDone[state.tab]=true;
    try{ vid.pause(); }catch(e){}
    revealForm(true);
  });
}

/* ---------------- 폼 읽기 ---------------- */
function readForm(){
  var y=parseInt($('#by').value,10), m=parseInt($('#bm').value,10), d=parseInt($('#bd').value,10);
  if(!y||!m||!d) return {err:'생년월일을 골라주세요',focus:'by'};
  var solar={y:y,m:m,d:d};
  if(state.cal==='lunar'){
    var ls=S.lunarToSolar(y,m,d,leapOf('#leapChips'));
    if(!ls) return {err:'음력 날짜를 다시 확인해 주세요. 그 달이 없거나 윤달이 아닐 수 있어요.',focus:'bm'};
    solar=ls;
  }
  if(solar.y<1900||solar.y>2099) return {err:'1900~2099년 사이로 골라주세요',focus:'by'};
  var dim=new Date(solar.y,solar.m,0).getDate();
  if(solar.d>dim) return {err:solar.y+'년 '+solar.m+'월은 '+dim+'일까지 있습니다',focus:'bd'};
  var noTime=$('#notime').checked, hv=$('#hour').value;
  if(!noTime&&hv==='') return {err:'태어난 시간을 고르거나 ‘시간 모름’을 체크해 주세요',focus:'hour'};
  var reg=regionOf($('#region').value);
  var gender=$('#genderChips .chip.on'); gender=gender?gender.getAttribute('data-g'):'f';
  var c={stage:state.stage,marry:state.marry,kid:state.kid,partner:null,partnerErr:null,child:null,childErr:null};
  var f=state.fields||fieldsFor(state.theme,state.tab);
  if(f.ctx&&state.ctx){
    var py=parseInt($('#py').value,10),pm=parseInt($('#pm').value,10),pd=parseInt($('#pd').value,10);
    if(py&&pm&&pd){
      var preg=regionOf($('#pregion').value), pNo=$('#pnotime').checked, pHv=$('#phour').value;
      var pgEl=$('#pGenderChips .chip.on');
      c.partner={y:py,m:pm,d:pd,hasTime:!pNo&&pHv!=='',hourIndex:(!pNo&&pHv!=='')?parseInt(pHv,10):0,
        gender:pgEl?pgEl.getAttribute('data-pg'):(state.pg||'m'),tsoff:(!pNo&&pHv!=='')?preg.off:0,regionName:preg.name};
    } else if(py||pm||pd){
      c.partnerErr=(f.ctx==='child'?'아이 생년월일을 모두 골라주세요':(f.ctx==='family'?'상대 부모 생년월일을 모두 골라주세요':'상대방 생년월일을 모두 골라주세요'));
    }
  }
  /* v51 · 부모·자녀 궁합 — 아이 정보(세 번째 사람) */
  if(f.ctx==='family'){
    var ky=parseInt($('#cy').value,10), km=parseInt($('#cm').value,10), kd=parseInt($('#cd').value,10);
    if(ky&&km&&kd){
      var kreg=regionOf($('#cregion').value), kNo=$('#cnotime').checked, kHv=$('#chour').value;
      var kgEl=$('#cxGenderChips .chip.on');
      c.child={y:ky,m:km,d:kd,hasTime:!kNo&&kHv!=='',hourIndex:(!kNo&&kHv!=='')?parseInt(kHv,10):0,
        gender:kgEl?kgEl.getAttribute('data-cg'):'m',tsoff:(!kNo&&kHv!=='')?kreg.off:0,regionName:kreg.name};
    } else if(ky||km||kd){
      c.childErr='아이 생년월일을 모두 골라주세요';
    }
  }
  return {y:solar.y,m:solar.m,d:solar.d,hasTime:!noTime,hourIndex:noTime?0:parseInt(hv,10),
    gender:gender,tsoff:noTime?0:reg.off,regionName:reg.name,regionKey:reg.k,
    name:($('#nm').value||'').trim()||'당신',theme:state.theme,tab:state.tab,ctx:c,
    cal:state.cal, lunar:(state.cal==='lunar')?{y:y,m:m,d:d,leap:leapOf('#leapChips')}:null};
}

/* ---------------- 결과 ---------------- */
function onSubmit(e){
  e.preventDefault();
  var err=$('#formErr');
  var inp=readForm();
  if(inp.err){ err.textContent=inp.err; err.hidden=false; if($('#'+inp.focus)) $('#'+inp.focus).focus(); return; }
  err.hidden=true;
  showLoading();
  setTimeout(function(){
    try{
      var R=S.computeSaju(inp);
      inp.ctx.R=R;
      state.R=R; state.input=inp;
      renderResult(R,inp);
    }catch(ex){
      $('#resultView').innerHTML='<p class="err">사주를 계산하는 중 문제가 생겼습니다. 생년월일을 확인해 주세요.</p>';
      if(window.console) console.error(ex);
    }
    hideLoading();
  },700);
}
function showLoading(){ var l=$('#loading'); if(l) l.classList.add('on'); }
function hideLoading(){ var l=$('#loading'); if(l) l.classList.remove('on'); }

function pillarCells(R){
  var cols=[['년주',R.yIdx],['월주',R.mIdx],['일주',R.dIdx],['시주',R.hIdxP]];
  var h='';
  for(var i=0;i<4;i++){
    var ix=cols[i][1];
    if(ix==null){ h+='<div class="pillar"><div class="pl">시주</div><div class="pg">시간 미상</div><div class="pc" style="color:#6b6255">—</div><div class="pk">시간 모름</div><div class="pc" style="color:#6b6255">—</div><div class="pk">&nbsp;</div><div class="pe">미상</div></div>'; continue; }
    var s=ix%10,b=ix%12;
    h+='<div class="pillar'+(i===2?' me':'')+'">'+
      '<div class="pl">'+cols[i][0]+'</div>'+
      '<div class="pg">'+(i===2?'나':S.SEUN_KEY[S.tenGod(R.dStem,s)])+'</div>'+
      '<div class="pc" style="color:'+S.EL_COLOR[S.STEM_EL[s]]+'">'+S.STEM_HAN[s]+'</div>'+
      '<div class="pk">'+S.STEM_KO[s]+'</div>'+
      '<div class="pc" style="color:'+S.EL_COLOR[S.BR_EL[b]]+'">'+S.BR_HAN[b]+'</div>'+
      '<div class="pk">'+S.BR_KO[b]+'</div>'+
      '<div class="pe" style="color:'+S.EL_COLOR[S.BR_EL[b]]+'">'+S.elTxt(S.BR_EL[b])+'</div></div>';
  }
  return h;
}
/* v75 · 결제 후 돌아왔을 때 결과를 다시 그리기 위해 마지막 입력을 세션에 남긴다 */
function saveLastInput(inp){
  try{
    if(!inp||inp.err) return;
    var c={};
    if(inp.ctx){ for(var k in inp.ctx){ if(k!=='R') c[k]=inp.ctx[k]; } }
    sessionStorage.setItem('wlh_last_input',JSON.stringify({
      inp:{y:inp.y,m:inp.m,d:inp.d,hasTime:inp.hasTime,hourIndex:inp.hourIndex,gender:inp.gender,
        tsoff:inp.tsoff,regionName:inp.regionName,regionKey:inp.regionKey,name:inp.name,
        theme:inp.theme,tab:inp.tab,cal:inp.cal,lunar:inp.lunar,ctx:c},
      theme:state.theme,tab:state.tab
    }));
  }catch(e){}
}
/* v99 · 넓은 표(5열 등)가 좁은 화면에서 챕터 밖으로 넘치지 않도록, 챕터 본문 표를 가로 스크롤 상자로 감싼다 */
function wrapChTables(root){
  if(!root||!root.querySelectorAll) return;
  var tbls=root.querySelectorAll('.ch-bd table.tbl');
  for(var i=0;i<tbls.length;i++){
    var t=tbls[i], p=t.parentNode;
    if(!p||(p.classList&&p.classList.contains('tbl-scroll'))) continue;
    var w=document.createElement('div'); w.className='tbl-scroll';
    p.insertBefore(w,t); w.appendChild(t);
  }
}
/* v103 · 장 정의의 title/sub/lead 가 함수면 입력값으로 풀어 문자열로 바꿔준다 */
function resolveChapters(chapters, input){
  return (chapters||[]).map(function(ch){
    var o={}; for(var k in ch) o[k]=ch[k];
    ['title','sub','lead'].forEach(function(f){ if(typeof o[f]==='function'){ try{ o[f]=o[f](input); }catch(e){ o[f]=''; } } });
    return o;
  });
}
function renderResult(R,input){
  saveLastInput(input);
  if(typeof rscrubHide==='function') rscrubHide();
  var c=S.chartCtx(R);
  var T=CT.TABS[input.tab], th=CT.THEMES[input.theme];
  /* v103 · 장 제목·부제·리드가 입력(성별·결혼 여부 등)에 따라 달라지는 자리(예: 엄마/아빠)를 여기서 풀어준다 */
  var chapters=resolveChapters(CT.chaptersOf(input.tab), input);
  var name=input.name;
  var h='<div class="res-head fade-in">';
  h+='<div class="rh-t">'+esc(T.name)+'</div>';
  h+='<h2>'+esc(name)+' 님의 '+S.STEM_KO[R.dStem]+S.BR_KO[R.dBranch]+'일주</h2>';
  h+='<div class="rh-s">'+S.ILJU[R.dIdx][0]+' — '+S.ILJU[R.dIdx][2]+'</div>';
  h+='<div class="pillars">'+pillarCells(R)+'</div>';
  /* v68 · 첫 화면에서 사주 용어를 쓰지 않는다. 여덟 글자를 통째로 보여 주고, 그중 ‘나를 대표하는 글자’만 짚는다. */
  var meta=S.STEM_KO[R.dStem]+'('+S.STEM_HAN[R.dStem]+')'+S.josaP(S.STEM_KO[R.dStem],'이가')+' 나를 대표하는 글자 · 기운은 '+(R.strength==='강'?'강한 편':(R.strength==='약'?'약한 편':'고른 편'))
    +' · 채우면 편해지는 기운 '+S.EL_KO[c.yongEl]+'('+S.EL_HAN[c.yongEl]+') · 지금은 '+R.daeun[R.curDaeun].from+'~'+R.daeun[R.curDaeun].to+'세의 10년';
  h+='<div class="rh-meta">'+meta+'<br>'+R.y+'년 '+R.m+'월 '+R.d+'일 '+(input.cal==='lunar'?'음력':'양력')+' · '+(R.hasTime?solarNote(R,input):'시간 모름(시주 제외)')+'</div>';
  h+='</div>';

  /* v101 · 단편 첫 화면 훅 — 이 테마에 맞는 결론 2~3줄을 맨 위에 먼저 보여준다 */
  if(window.THEME_HOOK){ try{ var _hk=window.THEME_HOOK(input.tab,R,c,input,name); if(_hk) h+=_hk; }catch(ex){ if(window.console) console.error(ex); } }
  h+='<div class="res-sum fade-in"><p><b>'+esc(name)+'</b> 님의 사주 여덟 글자는 <b>'+S.eightChars(R)+'</b>입니다. 그중 나를 대표하는 글자는 <b>'+S.STEM_KO[R.dStem]+'('+S.STEM_HAN[R.dStem]+')</b>, 곧 <b>'+S.STEM_KO[R.dStem]+S.BR_KO[R.dBranch]+'('+S.STEM_HAN[R.dStem]+S.BR_HAN[R.dBranch]+')일주</b>입니다.</p>';
  h+='<p>다섯 기운 가운데 <b>'+S.EL_KO[c.mostI]+'('+S.EL_HAN[c.mostI]+')</b>'+S.josaP(S.EL_KO[c.mostI],'이가')+' 가장 넉넉하고 <b>'+S.EL_KO[c.leastI]+'('+S.EL_HAN[c.leastI]+')</b>'+S.josaP(S.EL_KO[c.leastI],'이가')+' 가장 적습니다. 그래서 <b>'+S.EL_KO[c.yongEl]+'('+S.EL_HAN[c.yongEl]+')</b>의 기운을 생활에서 조금씩 채우면 마음이 편해집니다.</p>';
  h+='<p>타고난 성향은 <b>'+S.DAY_MASTER[R.dStem][0]+'</b>이고, 여덟 글자에서 가장 두터운 힘은 <b>'+plainGroup(c.topGrp)+'</b>입니다. 그 힘은 <b>'+S.GOD_KEY[c.topGodInGrp]+'</b>로 드러납니다.</p>';
  if(input.ctx&&input.ctx.partnerErr) h+='<p style="color:#c94228">'+esc(input.ctx.partnerErr)+' — 내 사주만 읽었습니다.</p>';
  if(input.ctx&&input.ctx.childErr) h+='<p style="color:#c94228">'+esc(input.ctx.childErr)+' — 아이의 사주는 비워 두었습니다.</p>';
  h+='</div>';

  /* ---------- v45 : 장 목차 탭 · 1~2장 무료 · 3장부터 첫 문장 + 핵심 가림 ---------- */
  var bodies=[], i, total=chapters.length, lockedTotal=0;
  var FREE=(FREE_BY_TAB[input.tab]!=null?FREE_BY_TAB[input.tab]:FREE_CH);
  FREE_CUR=FREE;
  for(i=0;i<total;i++){
    var body='';
    try{ body=chapters[i].body(R,c,input,name); }
    catch(ex){ body='<p class="hint">이 장은 준비 중입니다.</p>'; if(window.console) console.error(chapters[i].title,ex); }
    /* v104 · 잠긴 장을 나중에 열 때(unlockReading) 그대로 넣는 본문에도 조사·용어 보정을 미리 적용해 둔다
       (기존에는 unlockReading이 원문을 그대로 넣어 ‘을(乙)와’ 같은 조사가 드러났다) */
    if(S.fixPost) body=S.fixPost(body);
    bodies.push(body);
  }
  window.__chBodies=bodies;
  window.__chapters=chapters;
  lockedTotal=Math.max(0,total-FREE);
  h+=chapterTabs(chapters,FREE);
  if(FREE>0) h+='<div class="free-flag"><b>무료로 읽는 '+Math.min(FREE,total)+'장</b> · 사주 원국과 첫 풀이</div>';
  for(i=0;i<Math.min(FREE,total);i++) h+=chapterSection(chapters,i,bodies[i],false,total);
  if(lockedTotal>0){
    window.__pwInfo={total:total,tab:T.name};
    h+='<div class="lock-note" id="lockNote">'+ICON_LOCK+'<span>핵심 시기와 결론은 결제 후 바로 열립니다 · <b>남은 '+lockedTotal+'장</b> 전체 보기</span></div>';
    for(i=FREE;i<total;i++) h+=chapterSection(chapters,i,bodies[i],true,total);
  }
  h+=rdMoreMarkup(T,lockedTotal);
  /* 이름을 비워 두면 '당신'으로 부르는데, '당신 님'처럼 겹치지 않게 ' 님'을 덜어낸다 (굵게 감싼 경우 포함) */
  h=h.replace(/(<b[^>]*>)?당신(<\/b>)?\s*님/g,function(m,a,b){ return (a||'')+'당신'+(b||''); });
  if(S.fixPost) h=S.fixPost(h);
  $('#resultView').innerHTML=h;
  wrapChTables($('#resultView'));
  tidyText($('#resultView'));
  bindChapterUI(total);
  $$('[data-goto-pdf]').forEach(function(b){ b.addEventListener('click',function(){ setTrack('life'); }); });
  try{ var rv=$('#resultView'); var y=rv.getBoundingClientRect().top+window.pageYOffset-146; window.scrollTo({top:y,behavior:'smooth'}); }catch(e){}
  setTimeout(function(){ if(typeof rscrubShow==='function') rscrubShow(); }, 120);
}
/* ---------- v45 : 장 탭 · 첫 문장 미리보기 · 핵심 가림 결제 게이트 ---------- */
var FREE_CH=1;
/* v102 · 모든 6,900원 테마(신년운세 포함)는 1번 장만 무료 — 2번 장부터 잠근다 (잠금 장 수·남은 N장 숫자는 자동으로 따라간다) */
var FREE_BY_TAB={};
var FREE_CUR=FREE_CH;   /* 이번 결과에서 무료로 여는 장 수 (chapterSection이 참조) */
var ICON_LOCK='<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M12 2a5 5 0 0 0-5 5v3H6.5A2.5 2.5 0 0 0 4 12.5v7A2.5 2.5 0 0 0 6.5 22h11a2.5 2.5 0 0 0 2.5-2.5v-7A2.5 2.5 0 0 0 17.5 10H17V7a5 5 0 0 0-5-5Zm-3 8V7a3 3 0 1 1 6 0v3H9Z"/></svg>';

function shortTitle(t){
  var s=String(t||'').split('—')[0].replace(/\s+/g,' ').trim();
  /* v68 · 단어 중간에서 잘리지 않게 — 15자까지 두고, 넘치면 마지막 띄어쓰기에서 자른다 */
  if(s.length>15){
    var cut=s.slice(0,15), sp=cut.lastIndexOf(' ');
    s=(sp>6?cut.slice(0,sp):cut).replace(/[·,\s]+$/,'');
  }
  return s;
}
/* 결과 상단 : 장 목차 탭 (3장부터 자물쇠) */
function chapterTabs(chapters,free){
  var h='<div class="ch-tabs" id="chTabs" role="tablist" aria-label="장 바로가기">';
  for(var i=0;i<chapters.length;i++){
    var n=i+1, locked=i>=free;
    h+='<button type="button" class="ch-tab'+(n===1?' on':'')+(locked?' lk':'')+'" role="tab" data-chtab="'+n+'"'+
       ' aria-selected="'+(n===1?'true':'false')+'"><b>'+n+'</b><span>'+esc(shortTitle(chapters[i].title))+'</span>'+
       (locked?ICON_LOCK:'')+'</button>';
  }
  return h+'</div>';
}
function chapterSection(chapters,i,body,locked,total){
  var ch=chapters[i], n=i+1;
  var h='<section class="ch fade-in'+(locked?' ch-off':'')+'" id="ch'+n+'" data-ch="'+i+'"'+(locked?' data-lock="1"':'')+'>';
  h+='<div class="ch-hd"><span class="ch-no">'+pad2(n)+'</span>'+
     '<div class="ch-t"><h3>'+ch.title+'</h3><div class="ch-s">'+ch.sub+'</div></div>'+
     (locked?'<span class="ch-lk" aria-label="결제 후 공개">'+ICON_LOCK+'</span>':'')+'</div>';
  var lead=ch.lead?('<p class="ch-lead">'+ch.lead+'</p>'):'';
  if(locked) h+='<div class="ch-bd ch-teaser">'+lead+teaserHTML(body,ch.lead)+'</div>'+gateHTML(i===FREE_CUR);
  else h+='<div class="ch-bd">'+lead+stripLeadDup(body,ch.lead)+'</div>';
  return h+chapterNav(chapters,n,total)+'</section>';
}
/* 장 머리(lead)와 같은 말로 시작하는 첫 문단은 두 번 읽히지 않게 한다 */
function stripLeadDup(html,lead){
  html=html||'';
  var key=String(lead||'').replace(/\s+/g,' ').trim().slice(0,18);
  if(!key) return html;
  var m=/^\s*<p\b[^>]*>([\s\S]*?)<\/p>/.exec(html);
  if(!m) return html;
  var t=m[1].replace(/<[^>]*>/g,'').replace(/\s+/g,' ').trim();
  if(t.slice(0,18)!==key) return html;
  return html.slice(m[0].length);
}
function chapterNav(chapters,n,total){
  var h='<div class="ch-nav">';
  if(n>1) h+='<button type="button" class="chnav" data-goto="'+(n-1)+'"><i>←</i><span>'+(n-1)+'. '+esc(shortTitle(chapters[n-2].title))+'</span></button>';
  else h+='<span class="chnav-void"></span>';
  if(n<total) h+='<button type="button" class="chnav" data-goto="'+(n+1)+'"><span>'+(n+1)+'. '+esc(shortTitle(chapters[n].title))+'</span><i>→</i></button>';
  return h+'</div>';
}
function gateHTML(lead){
  var hk=PW_HOOK[state.tab]||PW_HOOK[state.theme]||PW_HOOK.general;
  if(lead){
    return '<div class="ch-gate lead">'+
      '<p class="gate-hook">'+hk.t+'</p>'+
      '<p class="gate-kicker">'+(hk.p||'흐릿하게 가려진 문장이 바로 결론입니다. 열면 시기와 이유, 피해야 할 함정까지 그대로 보입니다.')+'</p>'+
      '<div class="gate-price">'+won(PRICE.theme)+' · 남은 장 전체</div>'+
      '<button type="button" class="btn btn-gold btn-block gate-btn" data-pw-open>결제 후 전체 보기</button>'+
      '<p class="gate-note">결제가 끝나면 남은 장이 바로 열립니다</p></div>';
  }
  return '<div class="ch-gate mini">'+
    '<div class="gm-tx"><b>이 장의 결론과 시기</b><span>'+won(PRICE.theme)+' · 남은 장 전체</span></div>'+
    '<button type="button" class="btn-gate" data-pw-open>결제 후 전체 보기</button></div>';
}
/* ---------- 잠긴 장 : 첫 문장은 또렷하게, 그 뒤는 실제 글자를 흐릿하게 ----------
   v76 · 갈색 가림막을 없앴다. 뒤에 어떤 문장이 있는지 눈으로 보여야 읽고 싶어진다. */
function teaserSentences(html,lead){
  var box=document.createElement('div'); box.innerHTML=html||'';
  var nodes=box.querySelectorAll('p,li'), out=[];
  var key=(lead||'').replace(/\s+/g,' ').trim().slice(0,18);
  for(var i=0;i<nodes.length;i++){
    var el=nodes[i];
    if(el.closest('table')) continue;
    var t=(el.textContent||'').replace(/\s+/g,' ').trim();
    if(t.length<10) continue;
    /* 장 머리에 이미 보여 준 도입 문장은 미리보기에서 또 쓰지 않는다 */
    if(key&&t.slice(0,18)===key) continue;
    out.push(t);
    if(out.join(' ').length>=380) break;
  }
  if(!out.length){
    var all=(box.textContent||'').replace(/\s+/g,' ').trim();
    if(all&&key&&all.slice(0,18)===key) all=all.slice(key.length).trim();
    if(all) out.push(all);
  }
  return out.join(' ');
}
function splitSents(t){
  var out=[], buf='', i=0, end='.!?。';
  while(i<t.length){
    var ch=t[i]; buf+=ch;
    if(end.indexOf(ch)>=0&&(/[\s"'’”]/.test(t.charAt(i+1))||i+1>=t.length)){
      out.push(buf.trim()); buf='';
    }
    i++;
  }
  if(buf.trim()) out.push(buf.trim());
  return out.filter(Boolean);
}
function teaserHTML(body,lead){
  var text=teaserSentences(body,lead);
  if(!text) return '';
  var sents=splitSents(text);
  if(!sents.length) return '';
  var head=sents[0], idx=1;
  if(head.length<70&&sents[1]&&head.length+sents[1].length<=120){ head+=' '+sents[1]; idx=2; }
  var blur=sents.slice(idx).join(' ').replace(/\s+/g,' ').trim();
  if(blur.length>320) blur=blur.slice(0,320).replace(/\s+\S*$/,'')+'…';
  var h='<p class="teaser-p">'+esc(head)+'</p>';
  if(blur) h+='<p class="teaser-p teaser-blur" aria-hidden="true">'+esc(blur)+'</p>';
  return h;
}
/* ---------- 장 이동 · 스크롤 위치에 따라 탭 강조 ---------- */
function chapterOffset(){
  var hd=$('.hd'), tr=$('.tracks'), tabs=$('#chTabs');
  return ((hd&&hd.offsetHeight)||60)+((tr&&tr.offsetHeight)||0)+((tabs&&tabs.offsetHeight)||0)+8;
}
function centerTab(n){
  var wrap=$('#chTabs'), tab=wrap&&wrap.querySelector('[data-chtab="'+n+'"]');
  if(!wrap||!tab) return;
  var t=tab.offsetLeft-(wrap.clientWidth-tab.offsetWidth)/2;
  try{ wrap.scrollTo({left:Math.max(0,t),behavior:'smooth'}); }catch(e){ wrap.scrollLeft=Math.max(0,t); }
}
function setActiveTab(n){
  var tabs=$$('#chTabs .ch-tab'), changed=false;
  for(var i=0;i<tabs.length;i++){
    var on=parseInt(tabs[i].getAttribute('data-chtab'),10)===n;
    if(on!==tabs[i].classList.contains('on')) changed=true;
    tabs[i].classList.toggle('on',on);
    tabs[i].setAttribute('aria-selected',on?'true':'false');
  }
  if(changed) centerTab(n);
}
function goChapter(n,smooth){
  var el=document.getElementById('ch'+n); if(!el) return;
  var y=el.getBoundingClientRect().top+window.pageYOffset-chapterOffset();
  if(y<0) y=0;
  try{ window.scrollTo({top:y,behavior:(smooth===false?'auto':'smooth')}); }
  catch(e){ window.scrollTo(0,y); }
  setActiveTab(n);
}
function updateChapterTab(){
  var secs=$$('#resultView .ch'); if(!secs.length) return;
  var line=chapterOffset()+16, cur=1;
  for(var i=0;i<secs.length;i++){ if(secs[i].getBoundingClientRect().top<=line) cur=i+1; }
  setActiveTab(cur);
}
var __chSpyOn=false;
function bindChapterUI(total){
  var rv=$('#resultView'); if(!rv) return;
  if(!__chSpyOn){
    window.addEventListener('scroll',function(){
      if(window.__chSpyTick) return;
      window.__chSpyTick=1;
      (window.requestAnimationFrame||function(f){ return setTimeout(f,50); })(function(){ window.__chSpyTick=0; updateChapterTab(); });
    },{passive:true});
    __chSpyOn=true;
  }
  rv.addEventListener('click',function(e){
    var tab=e.target.closest('[data-chtab]');
    if(tab){ goChapter(parseInt(tab.getAttribute('data-chtab'),10)); return; }
    var nav=e.target.closest('[data-goto]');
    if(nav){ goChapter(parseInt(nav.getAttribute('data-goto'),10)); return; }
    if(e.target.closest('[data-pw-open]')) openPayGate();
  });
  var tabs=$('#chTabs'), hd=$('.hd'), tr=$('.tracks');
  if(tabs&&hd) tabs.style.top=((hd.offsetHeight||60)+((tr&&tr.offsetHeight)||0))+'px';
  updateChapterTab();
}
/* =====================================================================
   v75 · 포트원(PortOne) V2 실결제
   — 테마별 풀이 6,900원 / 인생사주 리포트 23,800원(테마 결제 시 16,900원)
   — KG이니시스 V2 실연동 채널(inicis_v2 · MID MOI2931281) · 스앤빅 상점
   ===================================================================== */
var PG_STORE=CFG.portone.storeId||'';
var PG_CHANNEL=CFG.portone.channelKey||'';
var PG_VER=String(CFG.version||'89');
function pgReady(){ return !!(PG_STORE&&PG_CHANNEL&&window.PortOne&&typeof window.PortOne.requestPayment==='function'); }
function pgPayId(kind){ return 'sajubom-'+kind+'-'+Date.now()+'-'+Math.random().toString(36).slice(2,7); }
/* 모바일 리디렉션으로 돌아올 주소 — 대문(gate)은 건너뛰고 바로 결과를 다시 그린다 */
function pgReturnURL(){
  try{ return location.origin+location.pathname+'?v='+PG_VER+'&gate=0'; }catch(e){ return location.href; }
}
function pgPhone(v){
  var d=String(v||'').replace(/[^0-9]/g,'');
  if(d.length===11) return d.slice(0,3)+'-'+d.slice(3,7)+'-'+d.slice(7);
  if(d.length===10) return d.slice(0,3)+'-'+d.slice(3,6)+'-'+d.slice(6);
  return '';
}
/* KG이니시스는 fullName 필수, PC에서는 이메일·연락처도 필요하다 */
function pgCustomer(name,email,phone){
  var n=String(name||'').trim();
  var c={fullName:(n&&n!=='당신')?n:CFG.brandName+' 이용자'};
  if(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(email||'').trim())) c.email=String(email).trim();
  var p=pgPhone(phone); if(p) c.phoneNumber=p;
  return c;
}
function pgErrMsg(r){
  if(!r) return '결제가 완료되지 않았습니다. 다시 시도해 주세요.';
  var m=r.pgMessage||r.message||'';
  if(/취소/.test(m)) return '결제를 취소하셨습니다. 바로 열어야 하면 다시 시도해 주세요.';
  var base=/CANCEL/i.test(String(r.code||''))?'결제를 취소하셨습니다.':'결제가 완료되지 않았습니다.';
  return base+(m?' ('+m+')':'');
}
/* =====================================================================
   v88 · 주문 저장소 — config.js 의 supabase.url·anonKey 가 있으면 서버 DB,
   비어 있으면 이 기기(localStorage)에 같은 형식으로 쌓는다.
   화면(관리자 대시보드·다시 보기·마이페이지)은 두 경우 모두 같은 코드로 동작한다.
   ===================================================================== */
var SB_URL=String(CFG.supabase.url||'').replace(/\/+$/,'');
var SB_KEY=String(CFG.supabase.anonKey||'');
var SERVER_ON=!!(SB_URL&&SB_KEY);
function fnPost(name,body){
  return fetch(SB_URL+'/functions/v1/'+name,{method:'POST',
    headers:{'Content-Type':'application/json','Authorization':'Bearer '+SB_KEY,'apikey':SB_KEY},
    body:JSON.stringify(body||{})}).then(function(r){
    return r.text().then(function(t){
      var d={}; try{ d=t?JSON.parse(t):{}; }catch(e){ d={raw:t}; }
      if(!r.ok){ var err=new Error(d.error||d.message||('HTTP '+r.status)); err.status=r.status; err.data=d; throw err; }
      return d;
    });
  });
}
function randHex(n){
  var a=new Uint8Array(n),i,s='';
  try{ crypto.getRandomValues(a); }catch(e){ for(i=0;i<n;i++) a[i]=Math.floor(Math.random()*256); }
  for(i=0;i<n;i++) s+=('0'+a[i].toString(16)).slice(-2);
  return s;
}
function newToken(){ return randHex(16); }
function newOrderId(){ return 'SB'+Date.now().toString(36).toUpperCase().slice(-6)+randHex(2).toUpperCase(); }
var ST_LABEL={paid:'결제완료',refunded:'환불',pending:'대기'};
function stLabel(s){ return ST_LABEL[s]||s||'-'; }
function normStatus(s){
  var v=String(s||'').toLowerCase();
  if(v==='paid'||v==='refunded'||v==='pending') return v;
  if(/환불/.test(s||'')) return 'refunded';
  if(/대기/.test(s||'')) return 'pending';
  return 'paid';
}
/* 주문 한 건의 표준 형식 (서버 DDL과 같은 이름) */
function normalizeOrder(o){
  if(!o||typeof o!=='object') return null;
  var out=o;
  if(!out.amount) out.amount=Number(out.price||0);
  if(!out.product_type) out.product_type=(Number(out.amount||0)>0&&Number(out.amount)<10000)?'theme':'life';
  if(!out.buyer_name) out.buyer_name=out.name||'';
  if(!out.buyer_email) out.buyer_email=out.email||'';
  if(!out.buyer_phone) out.buyer_phone=out.phone||'';
  if(!out.created_at) out.created_at=out.paidAt||out.at||new Date().toISOString();
  out.status=normStatus(out.status);
  if(!out.saju_input&&out.date){
    out.saju_input={name:out.name||'',y:parseInt(String(out.date).slice(0,4),10),m:parseInt(String(out.date).slice(5,7),10),d:parseInt(String(out.date).slice(8,10),10),
      hasTime:!!out.hasTime,hourIndex:out.hourIndex||0,gender:out.gender||'f',tsoff:out.tsoff||0,
      regionName:out.regionName||'',regionKey:out.regionKey||'',cal:out.cal||'solar',lunar:null,
      theme:'general',tab:'life',ctx:{stage:out.stage||'',marry:out.marry||'single',kid:out.kid||'none'}};
  }
  if(!out.saju_input) out.saju_input={};
  if(!out.access_token) out.access_token='';
  if(!out.paid_at) out.paid_at=out.created_at||'';
  return out;
}
function orders(){
  try{
    var raw=JSON.parse(localStorage.getItem('cl_orders')||'[]');
    if(!Array.isArray(raw)) return [];
    return raw.map(normalizeOrder).filter(Boolean);
  }catch(e){ return []; }
}
function saveOrderLocal(o){
  if(!o) return;
  try{
    var list=orders(), i, found=false;
    for(i=0;i<list.length;i++){ if(String(list[i].id)===String(o.id)){ list[i]=o; found=true; break; } }
    if(!found) list.unshift(o);
    list.sort(function(a,b){ return String(b.created_at||'').localeCompare(String(a.created_at||'')); });
    localStorage.setItem('cl_orders',JSON.stringify(list));
  }catch(e){}
}
function removeOrderLocal(id){
  try{
    var list=orders().filter(function(o){ return String(o.id)!==String(id); });
    localStorage.setItem('cl_orders',JSON.stringify(list));
  }catch(e){}
}
/* 결제 건을 남긴다. 서버가 연결돼 있으면 포트원 검증(verify-and-save-order) 뒤 서버 주문번호를 받는다. */
function persistOrder(o){
  saveOrderLocal(o);
  if(!SERVER_ON||!o.payment_id||o.pay_mode==='admin') return Promise.resolve(o);
  return fnPost('verify-and-save-order',{
    paymentId:o.payment_id, productType:o.product_type, themeKey:o.theme_key||'',
    buyer:{name:o.buyer_name||'',email:o.buyer_email||'',phone:o.buyer_phone||''},
    sajuInput:o.saju_input||{}, amount:Number(o.amount||0), accessToken:o.access_token||'',
    memberId:(window.SJ_MEMBER&&window.SJ_MEMBER.get()&&window.SJ_MEMBER.get().id)||null,
    unlockedAt:o.unlocked_at||null
  }).then(function(d){
    var s=d&&d.order; if(!s||!s.id) return o;
    var merged=Object.assign({},o,{id:String(s.id),access_token:s.access_token||o.access_token,status:s.status||o.status,
      unlocked_at:s.unlocked_at||o.unlocked_at,sent_at:s.sent_at||o.sent_at,delivery_status:s.delivery_status||o.delivery_status,paid_at:s.paid_at||o.paid_at});
    if(String(merged.id)!==String(o.id)) removeOrderLocal(o.id);
    saveOrderLocal(merged);
    return merged;
  }).catch(function(e){
    if(window.console) console.error('order save',e);
    o.server_pending=true; saveOrderLocal(o);
    return o;
  });
}
/* 주문 → 다시 보기 주소 */
function returnURL(o){
  var base=CFG.siteUrl||(location.origin+location.pathname);
  base=String(base).split('?')[0].split('#')[0];
  if(!/\/$/.test(base)) base+='/';
  return base+'?order='+encodeURIComponent(o.id||'')+'&token='+encodeURIComponent(o.access_token||'');
}
/* 사주 입력 → 주문에 담는 형식(서버 jsonb) */
function sajuOf(inp){
  if(!inp) return {};
  var c=inp.ctx||{};
  return {name:inp.name||'',y:inp.y,m:inp.m,d:inp.d,hasTime:!!inp.hasTime,hourIndex:inp.hourIndex||0,
    gender:inp.gender||'f',tsoff:inp.tsoff||0,regionName:inp.regionName||'',regionKey:inp.regionKey||'',
    cal:inp.cal||'solar',lunar:inp.lunar||null,theme:inp.theme||state.theme||'general',tab:inp.tab||state.tab||'',
    ctx:{stage:c.stage||'',marry:c.marry||'',kid:c.kid||'',partner:c.partner||null,child:c.child||null}};
}
/* 주문에 담긴 사주 → 엔진 입력 */
function inputOf(s){
  s=s||{}; var c=s.ctx||{};
  return {name:s.name||'고객',y:s.y,m:s.m,d:s.d,hasTime:!!s.hasTime,hourIndex:s.hourIndex||0,
    gender:s.gender||'f',tsoff:s.tsoff||0,regionName:s.regionName||'',regionKey:s.regionKey||'',
    cal:s.cal||'solar',lunar:s.lunar||null,theme:s.theme||'general',tab:s.tab||'life',
    ctx:{stage:c.stage||'',marry:c.marry||'',kid:c.kid||'',partner:c.partner||null,child:c.child||null}};
}
function copyText(txt,btn){
  function done(ok){
    if(!btn) return;
    var was=btn.getAttribute('data-label')||btn.textContent;
    btn.setAttribute('data-label',was);
    btn.textContent=ok?'복사되었습니다':'직접 복사해 주세요';
    btn.classList.add('ok');
    setTimeout(function(){ btn.textContent=was; btn.classList.remove('ok'); },1700);
  }
  function legacy(){
    try{
      var ta=document.createElement('textarea');
      ta.value=txt; ta.setAttribute('readonly','');
      ta.style.cssText='position:fixed;left:-9999px;top:0;opacity:0';
      document.body.appendChild(ta); ta.select(); ta.setSelectionRange(0,txt.length);
      var ok=document.execCommand('copy');
      document.body.removeChild(ta); done(ok);
    }catch(e){ done(false); }
  }
  try{
    if(navigator.clipboard&&navigator.clipboard.writeText){
      navigator.clipboard.writeText(txt).then(function(){ done(true); },legacy);
      return;
    }
  }catch(e){}
  legacy();
}
/* 결제 완료 화면·내 풀이 위에 두는 ‘다시 보기 링크’ 카드 */
function linkCardHTML(o){
  return '<div class="rv-link" id="rvLink">'+
    '<b>내 풀이 다시 보기</b>'+
    '<p class="rv-p">이 링크를 저장해 두면 나중에 같은 풀이를 바로 다시 열 수 있습니다.</p>'+
    '<div class="rv-row"><input type="text" class="rv-url" readonly value="'+esc(returnURL(o))+'" aria-label="다시 보기 링크">'+
    '<button type="button" class="btn btn-line btn-sm" data-copy-link>링크 복사</button></div>'+
    '<p class="rv-note">'+(SERVER_ON?'같은 링크를 적어 주신 이메일로도 보내 드렸습니다.':'서버(DB)를 연결하기 전에는 이 기기에서만 링크가 열립니다.')+'</p>'+
    '</div>';
}
function bindCopyLink(host,o){
  if(!host) return;
  var b=$('[data-copy-link]',host);
  if(b&&!b.__b){ b.__b=1; b.addEventListener('click',function(){ copyText(returnURL(o),b); }); }
}
function showReturnCard(o){
  var rv=$('#resultView'); if(!rv) return;
  var old=$('#rvLink'); if(old&&old.parentNode) old.parentNode.removeChild(old);
  var box=document.createElement('div');
  box.innerHTML=linkCardHTML(o);
  var card=box.firstChild;
  rv.insertBefore(card,rv.firstChild);
  bindCopyLink(card,o);
}

/* ---------- 결제 공통 UI : 동의 · 오류 ---------- */
/* 이니시스 V2 실연동 채널은 카드 결제창 하나로 연다 — 결제창 안에서 카카오페이·네이버페이·토스페이도 고를 수 있다 */
function payMethodOf(){ return 'CARD'; }
function payConsentHTML(){
  return '<label class="pc-consent"><input type="checkbox" data-pay-consent>'+
    '<span>이용약관, 개인정보처리방침 및 디지털 콘텐츠 열람·제작 개시 후 청약철회(환불) 제한에 동의합니다.</span></label>'+
    '<div class="pc-docs"><button type="button" data-pay-doc="terms">이용약관</button><i aria-hidden="true">·</i>'+
    '<button type="button" data-pay-doc="privacy">개인정보처리방침</button><i aria-hidden="true">·</i>'+
    '<button type="button" data-pay-doc="refund">환불규정</button></div>';
}
function payErrHTML(){ return '<p class="pc-err" data-pay-err hidden></p>'; }
/* v77 · KG이니시스 사전심사 필수 항목 — 서비스 제공기간·교환/환불/취소를 결제 창 안에서 바로 보이게 */
function paySpecHTML(kind){
  var rows=(kind==='life')
    ? [['제공기간','결제 후 1시간 내 메일 발송 · 발송 시점부터 웹 열람 · 인쇄/PDF 소장'],
       ['교환·환불','열람 시작 전 전액 환불 · 시작 후 청약철회 제한']]
    : [['제공기간','결제 완료 즉시 온라인 열람'],
       ['교환·환불','열람 시작 전 전액 환불 · 시작 후 청약철회 제한']];
  return '<dl class="pc-svc">'+rows.map(function(r){
    return '<div><dt>'+r[0]+'</dt><dd>'+r[1]+'</dd></div>';
  }).join('')+'</dl>';
}
/* 이니시스 V2는 구매자 이메일·휴대폰이 필수 — 결제 창에서 함께 받는다 */
function payContactHTML(email,phone,cap){
  return '<div class="pc-contact">'+
    (cap?'<p class="pc-cap">'+cap+'</p>':'')+
    '<input type="email" class="pc-in" data-pay-email inputmode="email" autocomplete="email" aria-label="이메일" placeholder="이메일 you@example.com" value="'+esc(email||'')+'">'+
    '<input type="tel" class="pc-in" data-pay-phone inputmode="tel" autocomplete="tel" aria-label="휴대폰 번호" placeholder="휴대폰 010-0000-0000" value="'+esc(phone||'')+'">'+
    '</div>';
}
function payContactOf(host,fallback){
  var e=$('[data-pay-email]',host), p=$('[data-pay-phone]',host);
  var email=String((e?e.value:(fallback&&fallback.email))||'').trim();
  var phone=String((p?p.value:(fallback&&fallback.phone))||'').trim();
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return {err:'결제 확인서를 받으실 이메일을 확인해 주세요.',focus:e};
  if(!pgPhone(phone)) return {err:'결제 확인서를 받으실 휴대폰 번호를 확인해 주세요.',focus:p};
  return {email:email,phone:phone};
}
function payErr(host,msg){
  var el=host?$('[data-pay-err]',host):null;
  if(!el){ if(msg) alert(msg); return; }
  if(msg){ el.textContent=msg; el.hidden=false; }
  else { el.textContent=''; el.hidden=true; }
}
function syncPayBtn(host){
  var go=$('[data-pay-go]',host); if(!go) return;
  var ck=$('[data-pay-consent]',host);
  var ok=ADMIN_OK||!!(ck&&ck.checked);
  go.disabled=!ok;
  go.setAttribute('aria-disabled',ok?'false':'true');
}
function bindPayUI(host,onPay){
  if(!host||host.__pg) return;
  host.__pg=1;
  host.addEventListener('click',function(e){
    var doc=e.target.closest?e.target.closest('[data-pay-doc]'):null;
    if(doc){ e.preventDefault(); openLegal(doc.getAttribute('data-pay-doc')); return; }
    var m=e.target.closest?e.target.closest('[data-pay-method]'):null;
    if(m){
      $$('[data-pay-method]',host).forEach(function(b){
        var on=(b===m); b.classList.toggle('on',on); b.setAttribute('aria-pressed',on?'true':'false');
      });
      return;
    }
    if(e.target.closest&&e.target.closest('[data-pay-go]')) onPay();
  });
  host.addEventListener('change',function(e){
    if(e.target&&e.target.hasAttribute&&e.target.hasAttribute('data-pay-consent')) syncPayBtn(host);
  });
  syncPayBtn(host);
}
/* 실제 결제 요청 — 성공하면 onSuccess, 아니면 창 안에 사유를 남긴다 */
function startPay(cfg){
  var host=cfg.host;
  payErr(host,'');
  var go=host?$('[data-pay-go]',host):null;
  var label=go?go.textContent:'';
  if(!pgReady()){ payErr(host,'결제 모듈을 불러오지 못했습니다. 새로고침 후 다시 시도해 주세요.'); return; }
  var paymentId=pgPayId(cfg.kind);
  var req={
    storeId:PG_STORE, channelKey:PG_CHANNEL, paymentId:paymentId,
    orderName:cfg.orderName, totalAmount:cfg.amount, currency:'CURRENCY_KRW',
    payMethod:payMethodOf(), customer:cfg.customer||{fullName:CFG.brandName+' 이용자'},
    redirectUrl:pgReturnURL()
  };
  try{ sessionStorage.setItem('wlh_pay_pending',JSON.stringify({paymentId:paymentId,kind:cfg.kind,amount:cfg.amount,order:cfg.order||null,at:Date.now()})); }catch(e){}
  if(go){ go.disabled=true; go.textContent='결제창을 여는 중…'; }
  function restore(){ if(go){ go.textContent=label; syncPayBtn(host); } }
  var pr;
  try{ pr=window.PortOne.requestPayment(req); }
  catch(ex){ restore(); payErr(host,'결제를 시작하지 못했습니다. 잠시 후 다시 시도해 주세요.'); if(window.console) console.error(ex); return; }
  Promise.resolve(pr).then(function(r){
    restore();
    if(!r||r.code){
      payErr(host,pgErrMsg(r));
      try{ sessionStorage.removeItem('wlh_pay_pending'); }catch(e){}
      return;
    }
    try{ sessionStorage.removeItem('wlh_pay_pending'); }catch(e){}
    try{ cfg.onSuccess(r); }catch(ex){ if(window.console) console.error(ex); }
  }).catch(function(ex){
    restore();
    var m=(ex&&ex.message)?String(ex.message).replace(/^결제 창 호출에 실패하였습니다\.?\s*/,''):'';
    payErr(host,m?('결제를 진행하지 못했습니다. '+m):'결제를 진행하지 못했습니다. 잠시 후 다시 시도해 주세요.');
    if(window.console) console.error(ex);
  });
}
/* ---------- 테마별 풀이 6,900원 결제 창 ---------- */
function payCardMarkup(){
  var info=window.__pwInfo||{total:0,tab:''};
  var rest=info.total>FREE_CUR?info.total-FREE_CUR:6;
  var admin=ADMIN_OK;
  return '<div class="pw-price">'+won(PRICE.theme)+' · 남은 장 전체</div>'+
    '<h3>가려진 '+rest+'장에<br>당신의 시기가 적혀 있습니다</h3>'+
    '<p>결제가 끝나면 <b>'+esc(info.tab||'테마별 풀이')+'</b>의 남은 '+rest+'장이<br>바로 펼쳐집니다.</p>'+
    (admin?'<p class="pc-admin">관리자 모드 · 결제 없이 열람합니다</p>':(payContactHTML(savedEmail(),savedPhone())+paySpecHTML('theme')+payConsentHTML()+payErrHTML()))+
    '<button type="button" class="btn btn-gold btn-block" data-pay-go>'+(admin?'결제 없이 전체 풀이 열기':won(PRICE.theme)+' 결제하고 전체 보기')+'</button>'+
    '<button type="button" class="pw-x" data-pay-cancel>취소</button>'+
    (admin?'':'<p class="pc-test">안전결제 · 결제 즉시 열람</p>');
}
function onThemePay(el){
  var ck=$('[data-pay-consent]',el);
  if(!ADMIN_OK&&!(ck&&ck.checked)){ payErr(el,'약관과 환불 제한 동의에 체크해 주세요.'); return; }
  if(ADMIN_OK){ closePayGate(); unlockReading('admin'); return; }
  var c=payContactOf(el);
  if(c.err){ payErr(el,c.err); if(c.focus){ try{ c.focus(); }catch(e){} } return; }
  saveContact(c.email,c.phone);
  if(!ADMIN_OK&&window.SJ_MEMBER&&window.SJ_MEMBER.configured()&&!window.SJ_MEMBER.isLoggedIn()){
    window.SJ_MEMBER.openLoginModal(function(){ onThemePay(el); }, 'theme');
    return;
  }
  var inp=state.input||{};
  startPay({
    kind:'theme', host:el, amount:PRICE.theme, orderName:CFG.brandName+' 테마별 풀이',
    customer:pgCustomer(inp.name,c.email,c.phone),
    onSuccess:function(r){
      closePayGate();
      setThemeCredit(true);
      try{ localStorage.setItem('sajubom_theme_pid_v1',String(r.paymentId||'')); }catch(e){}
      unlockReading('pay');
      /* v88 · 6,900원 결제도 주문으로 남긴다 (예전에는 아무 기록도 없었다) */
      var o=makeThemeOrder(r.paymentId,c.email,c.phone);
      showReturnCard(o);
      persistOrder(o);
    }
  });
}
function makeThemeOrder(paymentId,email,phone){
  var inp=state.input||{};
  return {
    id:newOrderId(), product_type:'theme',
    theme_key:(state.theme||inp.theme||'general')+':'+(state.tab||inp.tab||''),
    buyer_name:(inp.name&&inp.name!=='당신')?inp.name:'',
    buyer_email:email||'', buyer_phone:phone||'',
    saju_input:sajuOf(inp), amount:PRICE.theme, status:'paid',
    payment_id:String(paymentId||''), access_token:newToken(),
    created_at:new Date().toISOString(), pay_mode:'pg'
  };
}
function openPayGate(){
  var el=$('#payGate');
  if(!el){
    el=document.createElement('div');
    el.id='payGate'; el.className='paygate';
    el.setAttribute('role','dialog'); el.setAttribute('aria-modal','true'); el.setAttribute('aria-label','전체 풀이 결제');
    document.body.appendChild(el);
    bindPayUI(el,function(){ onThemePay(el); });
    el.addEventListener('click',function(e){
      if(e.target===el){ closePayGate(); return; }
      if(e.target.closest&&e.target.closest('[data-pay-cancel]')) closePayGate();
    });
  }
  el.innerHTML='<div class="pw-card pay-card">'+payCardMarkup()+'</div>';
  tidyText(el);
  syncPayBtn(el);
  el.classList.add('on'); document.body.classList.add('lock');
  var b=$('[data-pay-go]',el); if(b&&b.focus){ try{ b.focus(); }catch(e){} }
}
function closePayGate(){
  var el=$('#payGate'); if(el) el.classList.remove('on');
  document.body.classList.remove('lock');
}
document.addEventListener('keydown',function(e){
  if(e.key!=='Escape') return;
  var lg=$('#lgModal'); if(lg&&lg.classList.contains('on')) return;   /* 약관 창이 위에 떠 있으면 그것만 닫는다 */
  closePayGate();
});
/* 모바일은 결제 후 페이지로 되돌아온다 — 주소의 결과를 읽어 바로 열어준다 */
function handlePayReturn(){
  var q='';
  try{ q=location.search||''; }catch(e){ return; }
  if(!/[?&](paymentId|txId)=/.test(q)) return;
  var p={};
  q.replace(/^[?]/,'').split('&').forEach(function(kv){
    if(!kv) return;
    var i=kv.indexOf('='); if(i<0) return;
    try{ p[decodeURIComponent(kv.slice(0,i))]=decodeURIComponent(kv.slice(i+1).replace(/\+/g,' ')); }catch(e){}
  });
  var pid=p.paymentId||'', code=p.code||'';
  var pend=null;
  try{ pend=JSON.parse(sessionStorage.getItem('wlh_pay_pending')||'null'); }catch(e){}
  var kind=(pend&&pend.paymentId&&pend.paymentId===pid)?pend.kind:(/^sajubom-theme-/.test(pid)?'theme':(/^sajubom-life-/.test(pid)?'life':''));
  try{ history.replaceState(null,'',location.pathname); }catch(e){}
  if(code){ setTimeout(function(){ alert('결제가 완료되지 않았습니다. 다시 시도해 주세요.'); },200); return; }
  if(!kind) return;
  try{ sessionStorage.removeItem('wlh_pay_pending'); }catch(e){}
  if(kind==='theme'){
    setThemeCredit(true);
    var restored=false, raw=null;
    try{ raw=sessionStorage.getItem('wlh_last_input'); }catch(e){}
    if(raw){
      try{
        var o=JSON.parse(raw), inp=o.inp;
        inp.ctx=inp.ctx||{};
        var R=S.computeSaju(inp); inp.ctx.R=R;
        state.R=R; state.input=inp; state.theme=o.theme||inp.theme; state.tab=o.tab||inp.tab;
        renderResult(R,inp); unlockReading('pay'); restored=true;
      }catch(e){ restored=false; }
    }
    if(restored){
      var ord=makeThemeOrder(pid,savedEmail(),savedPhone());
      showReturnCard(ord); persistOrder(ord);
    } else {
      setTimeout(function(){ alert('결제가 완료되었습니다. 보시던 테마의 생년월일을 다시 넣으시면 전체 풀이가 열립니다.'); },200);
    }
    return;
  }
  if(kind==='life'){
    var ord=(pend&&pend.order)?pend.order:null;
    if(ord){
      ord.payMode='pg'; if(pid) ord.paymentId=pid; if(p.txId) ord.txId=p.txId;
      pendingOrder=ord; completePayment();
    }else{
      setTimeout(function(){ alert('결제가 완료되었습니다. 신청 내역은 마이페이지에서 확인하실 수 있습니다.'); },200);
    }
  }
}
/* v110 · 카카오(리다이렉트) 로그인에서 돌아왔을 때, 로그인 전에 결제하던 화면을 이어서 연다.
   member.js 가 로그인을 마치면(또는 실패하면) intent 와 회원(또는 null)을 넘겨 부른다.
   - theme : 마지막 입력(wlh_last_input)으로 결과를 다시 그리고, 로그인 성공이면 결제 창을 연다
   - life  : 로그인 전에 만들어 둔 주문(pendingOrder)으로 결제 확인 단계(#pdfPay)를 다시 연다 */
window.SJ_AFTER_LOGIN=function(intent, member){
  if(!intent||!intent.kind||intent.kind==='general') return false;
  if(Date.now()-(intent.at||0) > 30*60*1000) return false;   /* 30분이 지난 요청은 무시 */
  if(intent.kind==='mypage'){
    /* 마이페이지에서 카카오 로그인을 하러 갔다 돌아온 경우 — 로그인 성공이면 마이페이지를 다시 연다 */
    try{ if(member){ openMyPage(); return true; } }catch(e){}
    return false;
  }
  if(intent.kind==='drawer'){
    /* 서랍에서 카카오 로그인을 하러 갔다 돌아온 경우 — 서랍 카드를 로그인 정보로 바꿔 둔다 */
    try{ if(window.SJ_REFRESH_DRAWER) window.SJ_REFRESH_DRAWER(); }catch(e){}
    return !!member;
  }
  if(intent.kind==='theme'){
    var raw=null; try{ raw=sessionStorage.getItem('wlh_last_input'); }catch(e){}
    if(!raw) return false;
    try{
      var o=JSON.parse(raw), inp=o.inp; if(!inp) return false;
      inp.ctx=inp.ctx||{};
      var R=S.computeSaju(inp); inp.ctx.R=R;
      state.R=R; state.input=inp; state.theme=o.theme||inp.theme; state.tab=o.tab||inp.tab;
      renderResult(R,inp);
      if(member) setTimeout(function(){ try{ openPayGate(); }catch(e){} }, 400);
      return true;
    }catch(e){ if(window.console) console.error('loginReturn theme',e); return false; }
  }
  if(intent.kind==='life'){
    var ord=intent.order||null; if(!ord) return false;
    try{
      pendingOrder=ord; showPayStep(ord);
      setTimeout(function(){ try{ var el=$('#pdfPay'); if(el){ var y=el.getBoundingClientRect().top+window.pageYOffset-120; window.scrollTo({top:y<0?0:y,behavior:'smooth'}); } }catch(e){} }, 250);
      return true;
    }
    catch(e){ if(window.console) console.error('loginReturn life',e); return false; }
  }
  return false;
};
/* 테마별 페이월 문구 — 흐려진 문장 뒤에 무엇이 있는지 구체적으로 말해 준다 */
var PW_HOOK={
  /* 탭별 — 같은 테마라도 묻는 것이 다르다 */
  newyear:{t:'2027년, 문이 열리는 달과<br>닫히는 달이 가려져 있습니다',
           p:'돈이 들어오는 달, 결정을 미뤄야 하는 달,<br>그리고 그 이유까지 흐린 문장 뒤에 있습니다.'},
  life:{t:'타고난 그릇과 판이 바뀌는<br>10년의 자리가 가려져 있습니다',
        p:'언제 힘이 실리고 어디서 먼저 지치는지,<br>남은 장에 평생의 지도가 있습니다.'},
  sseom:{t:'그 사람이 마음을 여는 달이<br>아직 가려져 있습니다',
         p:'지금 마음의 온도, 먼저 연락할 시기,<br>선을 넘어도 되는 지점까지 남아 있습니다.'},
  reunion:{t:'다시 이어질 수 있는지,<br>연락의 문이 가려져 있습니다',
           p:'상대가 마음을 접은 지점과 다시 열리는 달,<br>먼저 말을 거는 편이 나은 시기까지 있습니다.'},
  couple:{t:'두 사람이 부딪히는 자리와<br>오래 가는 이유가 가려져 있습니다',
          p:'어디서 어긋나고 어디서 맞물리는지,<br>결정을 미뤄야 할 달까지 짚어드립니다.'},
  wedding:{t:'결혼의 문이 열리는 해가<br>가려져 있습니다',
           p:'배우자의 인연과 시기, 서둘러야 하는지<br>미뤄야 하는지까지 남아 있습니다.'},
  divorce:{t:'흔들리는 시기와<br>버틸 수 있는 선이 가려져 있습니다',
           p:'갈등이 커지는 달, 결정을 미뤄야 하는 달,<br>그리고 그 뒤에 남는 것까지 적혀 있습니다.'},
  birth:{t:'아이와의 인연이 열리는 시기가<br>가려져 있습니다',
         p:'유리한 달, 몸을 먼저 돌봐야 하는 달,<br>그 아이가 타고나는 결까지 남아 있습니다.'},
  child:{t:'아이의 재능과 지치는 자리가<br>가려져 있습니다',
         p:'어떻게 키울 때 힘이 나는지,<br>어느 시기에 무엇이 드러나는지 남아 있습니다.'},
  parent:{t:'세 사람 사이에서 반복되는 장면이<br>가려져 있습니다',
          p:'아이에게 힘이 되는 말, 부딪히는 지점,<br>시기마다 달라지는 자리를 짚어드립니다.'},
  money:{t:'돈이 들어오는 달과<br>새는 구멍이 가려져 있습니다',
         p:'크게 들어오는 달, 계약을 피해야 할 달,<br>돈이 새는 습관의 정체까지 남아 있습니다.'},
  job:{t:'옮겨야 할 해와<br>값을 올려야 할 때가 가려져 있습니다',
       p:'지금 자리에 남아야 하는지,<br>어떤 자리가 맞는지까지 남은 장에 있습니다.'},
  startup:{t:'시작해도 되는 해인지,<br>무엇으로 시작해야 하는지 가려져 있습니다',
           p:'내 사주에 맞는 돈의 그릇, 함께하면 되는 사람,<br>피해야 할 시기까지 남아 있습니다.'},
  estate:{t:'집과 계약이 움직이는 달이<br>가려져 있습니다',
          p:'문서가 들어오는 시기, 계약을 미뤄야 하는 달,<br>부동산이 발목을 잡는 자리까지 있습니다.'},
  /* 테마 단위 — 탭 문구가 없을 때의 기본값 */
  general:{t:'올해 터지는 달과<br>피해야 할 달이 남아 있습니다',
           p:'지금까지는 타고난 결이었고,<br>남은 장에는 <b>언제</b> 그 일이 오는지가 있습니다.'},
  love:{t:'당신에게 사람이 들어오는 달이<br>가려져 있습니다',
        p:'어떤 사람에게 끌리고 왜 그 사람에게서 지치는지,<br>남은 장에 결로 적혀 있습니다.'},
  marriage:{t:'결혼이 열리는 해와<br>흔들리는 해가 남아 있습니다',
            p:'배우자의 결, 시댁·처가와의 자리,<br>결정을 미뤄야 하는 달까지 있습니다.'},
  baby:{t:'아이와의 인연이 열리는 시기가<br>남아 있습니다',
        p:'임신·출산에 유리한 달,<br>몸을 먼저 돌봐야 하는 달까지 짚어드립니다.'},
  wealth:{t:'돈이 모이는 시기와<br>새는 구멍이 남아 있습니다',
          p:'문서·부동산 취득 타이밍,<br>계약을 피해야 할 달까지 있습니다.'}
};
/* ---------------- 테마 결제 → 인생사주 리포트 업셀 ---------------- */
/* v78 · 결과 맨 아래 업셀 카드 : 지금 보고 있는 테마 이름을 그대로 부르고, 안내 금액은 실제 결제액과 맞춘다 */
/* v99 · 테마를 결제하지 않은 잠금 상태에서는 실제 결제액(23,800원)으로 안내하고,
   테마 결제를 마친 뒤에만 차액(16,900원) 업셀 문구를 보인다 */
function rdMoreMarkup(T,locked){
  var tn=esc(T.name);
  var credit=themeCredit();
  var h='<div class="panel" id="rdMore" style="margin-top:18px;text-align:center">';
  h+='<h3 style="font-size:17px">'+(locked?'한 장면이 아닌,<br>평생을 읽어보시겠어요':'여기까지가 '+tn+'의 결입니다')+'</h3>';
  /* v90 · 테마 안내(‘OO 풀이는 6,900원. 하지만’)와 하단 계산식 줄은 걷어내고, 더하는 금액과 정가를 크게 보인다 */
  if(credit){
    h+='<p class="ph up-copy">당신 인생의 봄날이 담긴<br>평생 이야기는 <b class="up-amt">'+won(PRICE.life)+'</b>만 더하면<br>인생사주 리포트로 받아보실 수 있습니다.</p>';
  } else {
    h+='<p class="ph up-copy">당신 인생의 봄날이 담긴<br>평생 이야기를 <b class="up-amt">'+won(PRICE.lifeSale)+'</b>에<br>인생사주 리포트로 받아보실 수 있습니다.</p>';
  }
  h+='<p class="ph up-sum"><span class="up-label">정가</span> <s>'+won(PRICE.lifeList)+'</s> <span class="up-arrow">→</span> <b>'+won(PRICE.lifeSale)+'</b></p>';
  h+='<button type="button" class="btn btn-gold btn-block" data-goto-pdf>📜 인생사주 리포트 받아보기</button>';
  return h+'</div>';
}
/* v79 · 테마 결제 이용권은 새 키(sajubom_theme_paid_v1)만 본다.
   예전 테스트 시절 키(wlh_theme_paid)에는 '1'이 남아 있어, 결제하지 않은 사람에게도
   인생사주 리포트가 16,900원으로 보이는 문제가 있었다. 옛 키는 읽지도 지우지도 않는다. */
var THEME_PAID_KEY='sajubom_theme_paid_v1';
function themeCredit(){
  try{ return localStorage.getItem(THEME_PAID_KEY)==='1'; }catch(e){ return false; }
}
function setThemeCredit(v){
  try{ if(v) localStorage.setItem(THEME_PAID_KEY,'1'); else localStorage.removeItem(THEME_PAID_KEY); }catch(e){}
}
/* v90 · 테마 결과 끝 업셀 카드 — 제목·첫 줄은 테마(탭)에 맞춰 감동적으로, 계산 문구는 걷어낸다 */
function upsellLine(theme,tab){
  if(theme==='wealth') return (tab==='job')
    ? '일의 갈림길에서 필요한 건 더 많은 고민이 아니라, 내 계절이 어디쯤 와 있는지 아는 것입니다.'
    : '돈의 흐름도 결국, 내 인생이 지금 어느 계절을 지나고 있는지에 달려 있습니다.';
  if(theme==='love') return '인연의 온도도 결국, 내 마음이 지금 어떤 계절에 서 있는지에 따라 달라집니다.';
  if(theme==='marriage') return '두 사람이 함께 걸어갈 길의 답도, 각자의 인생 계절을 나란히 펼쳐 볼 때 비로소 보입니다.';
  if(theme==='baby') return '새로운 생명을 기다리는 시간은, 내 인생에서 가장 따뜻한 봄이 찾아오는 순서와 닮아 있습니다.';
  return '한 해의 운세는 작은 예고편일 뿐,<br>진짜 이야기는 인생 전체의 흐름 속에 담겨 있습니다.';
}
function upsellMarkup(theme,tab){
  theme=theme||(state.input&&state.input.theme)||state.theme||'general';
  tab=tab||(state.input&&state.input.tab)||state.tab||'';
  return '<p class="tt">방금 본 것은,<br>봄날의 첫 장이었습니다</p>'+
    '<p class="pp">'+upsellLine(theme,tab)+'<br>당신 인생의 봄날이 담긴 이야기를<br>한 권의 리포트로 만나보세요.</p>'+
    '<div class="up-price"><em>인생을 담은 책</em><b>'+won(PRICE.life)+'</b></div>'+
    '<p class="up-aux"><span class="ua-main">정가 <s>'+won(PRICE.lifeList)+'</s> → <b>'+won(PRICE.lifeSale)+'</b></span><span class="ua-sub">방금 보신 테마 금액 자동 할인</span></p>'+
    '<div class="up-list"><span>약 80쪽 PDF</span><span>평생 대운·5년 흐름</span><span>성격·재물·연애·직업</span><span>2027 월별 캘린더</span></div>'+
    '<button type="button" class="btn btn-gold btn-block" data-theme-upgrade><span class="btn-lbl">📜 '+won(PRICE.life)+'으로 인생사주 리포트 받기</span></button>'+
    '<p class="small">방금 입력한 사주 정보 그대로 이어집니다</p>';
}
function addUpsellCard(host){
  if(!host||document.getElementById('rdUpsell')) return;
  var up=document.createElement('div');
  up.className='upsell fade-in'; up.id='rdUpsell';
  up.innerHTML=upsellMarkup(state.input&&state.input.theme,state.input&&state.input.tab);
  tidyText(up);
  up.addEventListener('click',function(e){
    if(e.target.closest('[data-theme-upgrade]')) themeUpgradeToLife();
  });
  host.appendChild(up);
}
/* 테마 결제 정보를 인생사주 리포트 신청서로 옮기고, 16,900원 할인가로 넘긴다 */
function themeUpgradeToLife(){
  var inp=state.input;
  setThemeCredit(true);
  if(inp){
    if($('#lz-y')) $('#lz-y').value=inp.y;
    if($('#lz-m')) $('#lz-m').value=inp.m;
    if($('#lz-d')) $('#lz-d').value=inp.d;
    if($('#lz-name')&&!$('#lz-name').value&&inp.name&&inp.name!=='당신') $('#lz-name').value=inp.name;
    if($('#lz-hour')) $('#lz-hour').value=inp.hasTime?String(inp.hourIndex):'';
    if($('#lz-notime')){ $('#lz-notime').checked=!inp.hasTime; syncUnknown($('#lz-notime'),$('#lz-hour')); }
    if($('#lz-region')&&inp.regionKey){
      var ok=false;
      for(var i=0;i<$('#lz-region').options.length;i++){ if($('#lz-region').options[i].value===inp.regionKey) ok=true; }
      if(ok) $('#lz-region').value=inp.regionKey;
    }
    var gc=$('#lzGender .chip[data-g="'+(inp.gender||'f')+'"]');
    if(gc){ $$('#lzGender .chip').forEach(function(c){ c.classList.remove('on'); }); gc.classList.add('on'); }
    var cal=(inp.cal==='lunar')?'lunar':'solar';
    var cc=$('#lzCal .chip[data-cal="'+cal+'"]');
    if(cc){ $$('#lzCal .chip').forEach(function(c){ c.classList.remove('on'); }); cc.classList.add('on'); state.pcal=cal; }
    if(inp.cal==='lunar'){ setLeap('#lzLeapChips', !!(inp.lunar&&inp.lunar.leap)); if($('#lzLeapRow')) $('#lzLeapRow').style.display='flex'; }
    if(inp.ctx){
      [['#lzMarry','data-m',inp.ctx.marry],['#lzChild','data-c',inp.ctx.kid],['#lzStage','data-s',inp.ctx.stage]].forEach(function(x){
        if(!x[2]) return;
        var el=$(x[0]+' .chip['+x[1]+'="'+x[2]+'"]');
        if(el){ $$(x[0]+' .chip').forEach(function(c){ c.classList.remove('on'); }); el.classList.add('on'); }
      });
    }
  }
  setTrack('life');
  openFastConfirm();
}

/* 테마 결제 후 업셀 : 4단계 신청서를 건너뛰고 이메일만 확인해 16,900원 결제(#pdfPay)로 직행 */
var fastPay=false;
function savedEmail(){ try{ return localStorage.getItem('wlh_email_v1')||''; }catch(e){ return ''; } }
function savedPhone(){ try{ return localStorage.getItem('wlh_phone_v1')||''; }catch(e){ return ''; } }
function saveContact(email,phone){
  try{ if(email) localStorage.setItem('wlh_email_v1',email); if(phone) localStorage.setItem('wlh_phone_v1',phone); }catch(e){}
}
function fastSummaryHTML(){
  var b=readPdfBase();
  if(b.err) return '<span class="fs-warn">'+b.err+'</span>';
  var marryMap={single:'미혼',dating:'연애 중',married:'기혼',etc:'말하지 않음'};
  var kidMap={none:'자녀 없음',plan:'자녀 계획 중',have:'자녀 있음'};
  var stageMap={'':'상황 미선택',student:'학생',job:'취업 준비',work:'직장 생활',own:'사업·프리랜서',home:'가정·육아',rest:'쉬는 중'};
  var chips=[];
  var st=chipLabel('#lzStage','data-s',stageMap); if(st&&st!=='상황 미선택') chips.push(st);
  chips.push(chipLabel('#lzMarry','data-m',marryMap));
  chips.push(chipLabel('#lzChild','data-c',kidMap));
  return '<div class="fs-line"><b>'+esc(b.name)+'</b> · '+b.y+'.'+pad2(b.m)+'.'+pad2(b.d)+' '+(b.hasTime?hourLabel(b.hourIndex):'시간 모름')+'</div>'+
    '<div class="fs-line">'+(b.gender==='f'?'여성':'남성')+' · '+esc(b.regionName)+'</div>'+
    '<div class="fs-chips">'+chips.map(function(c){ return '<span>'+c+'</span>'; }).join('')+'</div>';
}
/* v49 · 인생사주 신청서는 CTA를 눌렀을 때 열린다 (랜딩을 먼저 보여주기 위해) */
function revealLifePanel(){
  var p=$('#lifeFormPanel'); if(p) p.classList.add('on');
  var cta=$('#lifeApplyCta'); if(cta) cta.classList.add('opened');
}
function openLifeForm(){
  revealLifePanel();
  var fast=$('#lzFast'), pay=$('#pdfPay'), done=$('#pdfDone');
  var busy=(fast&&fast.classList.contains('on'))||(pay&&pay.classList.contains('on'))||(done&&done.classList.contains('on'));
  if(!busy){
    var f=$('#pdfForm'); if(f) f.style.display='';
    var st=$('#pdfSteps'); if(st) st.style.display='';
  }
  setTimeout(function(){
    var el=$('#lifeFormPanel'); if(!el) return;
    try{ var y=el.getBoundingClientRect().top+window.pageYOffset-104; window.scrollTo({top:y<0?0:y,behavior:'smooth'}); }catch(e){}
  },80);
}
function openFastConfirm(){
  revealLifePanel();
  var box=$('#lzFast');
  if(!box) return;
  fastPay=true;
  try{ $('#pdfSteps').style.display='none'; }catch(e){}
  var f=$('#pdfForm'); if(f) f.style.display='none';
  var done=$('#pdfDone'); if(done){ done.classList.remove('on'); done.innerHTML=''; }
  var sum=$('#lzFastSum'); if(sum) sum.innerHTML=fastSummaryHTML();
  var err=$('#lz-fast-err'); if(err){ err.hidden=true; err.textContent=''; }
  var em=$('#lz-fast-email'); if(em) em.value=(state.email||savedEmail()||'');
  box.classList.add('on');
  var go=$('#lzFastGo'), edit=$('#lzFastEdit');
  if(go&&!go.__b){ go.__b=1; go.addEventListener('click',fastSubmit); }
  if(edit&&!edit.__b){ edit.__b=1; edit.addEventListener('click',backToWizard); }
  if(em&&!em.__b){ em.__b=1; em.addEventListener('input',function(){ state.email=em.value.trim(); }); }
  setTimeout(function(){
    try{ var y=box.getBoundingClientRect().top+window.pageYOffset-140; window.scrollTo({top:y<0?0:y,behavior:'smooth'}); }catch(e){}
  },120);
}
function backToWizard(){
  revealLifePanel();
  fastPay=false;
  var box=$('#lzFast'); if(box) box.classList.remove('on');
  var f=$('#pdfForm'); if(f) f.style.display='';
  var st=$('#pdfSteps'); if(st) st.style.display='';
  var em=$('#lz-fast-email'); if(em&&em.value.trim()) state.email=em.value.trim();
  if($('#lz-email')&&!$('#lz-email').value&&state.email) $('#lz-email').value=state.email;
  gotoPdf(1);
  try{ $('#pdfForm').scrollIntoView({behavior:'smooth',block:'start'}); }catch(e){}
}
function fastSubmit(){
  var err=$('#lz-fast-err');
  function fail(m){ if(err){ err.textContent=m; err.hidden=false; } }
  if(err){ err.hidden=true; err.textContent=''; }
  var b=readPdfBase();
  if(b.err){ fail(b.err); return; }
  var ag=$('#lz-fast-agree');
  if(ag&&!ag.checked){ fail('동의에 체크해 주세요'); return; }
  var em=$('#lz-fast-email');
  var email=(em?em.value:'').trim();
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)){ fail('이메일 주소를 확인해 주세요'); return; }
  state.email=email; saveContact(email,'');
  showPayStep(makeOrder(b,email,savedPhone(),'fast'));
}

/* v45 : 가려 둔 장을 실제 본문으로 바꾸고 잠금 표시를 걷어낸다
   mode — 'pay'(포트원 결제 완료) · 'admin'(관리자 미리보기) · 없음 */
function unlockReading(mode){
  var fulls=window.__chBodies||[];
  var lockSecs=$$('#resultView .ch[data-lock="1"]');
  var first=null;
  for(var i=0;i<lockSecs.length;i++){
    var sec=lockSecs[i], idx=parseInt(sec.getAttribute('data-ch'),10);
    if(!first) first=sec;
    var teaser=sec.querySelector('.ch-teaser');
    if(teaser){
      var bd=document.createElement('div');
      var chs=window.__chapters||[]; var leadTxt=chs[idx]?chs[idx].lead:'';
      bd.className='ch-bd';
      var _full=stripLeadDup(fulls[idx],leadTxt)||'<p class="hint">이 장은 준비 중입니다.</p>';
      if(S.fixPost) _full=S.fixPost(_full);
      bd.innerHTML=_full;
      wrapChTables(bd);
      tidyText(bd);
      teaser.parentNode.replaceChild(bd,teaser);
    }
    var gate=sec.querySelector('.ch-gate'); if(gate) gate.parentNode.removeChild(gate);
    var lk=sec.querySelector('.ch-lk'); if(lk) lk.parentNode.removeChild(lk);
    sec.removeAttribute('data-lock');
    sec.classList.remove('ch-off');
  }
  $$('#resultView .ch-tab.lk').forEach(function(b){
    b.classList.remove('lk');
    var s=b.querySelector('svg'); if(s) s.parentNode.removeChild(s);
  });
  var note=$('#lockNote'); if(note) note.parentNode.removeChild(note);
  if(first&&!$('.pw-open-flag')){
    var flag=document.createElement('div');
    flag.className='pw-open-flag';
    var ft=(mode==='admin')?'관리자 모드 · 결제 없이 열렸습니다':(mode==='return'?'구매하신 풀이 · 다시 열었습니다':(mode==='pay'?'결제 완료 · '+won(PRICE.theme):'결제하고 바로 보기 · '+won(PRICE.theme)));
    flag.innerHTML='<b>전체 풀이가 열렸습니다</b> · '+ft;
    first.insertBefore(flag,first.firstChild);
  }
  var more=$('#rdMore'); if(more){ more.style.display='none'; }
  addUpsellCard($('#resultView'));
  if(first) goChapter(parseInt(first.id.replace('ch',''),10));
}

function solarNote(R,input){
  var nm=(input&&input.regionName)||'';
  if(nm==='출생지 모름') return '출생지 미상 — 보정 없이 계산했습니다';
  var a=R.solarAdj;
  /* v103 · 자시(23:30~01:29) 출생은 자정 기준(조자시) 일주로 계산한다는 안내 한 줄 */
  var zNote=(input&&input.hasTime&&parseInt(input.hourIndex,10)===0)?' · 자시(23:30~01:29) 출생은 자정에 일주가 바뀌는 기준(조자시)으로 계산했습니다':'';
  if(!a) return (nm?(nm+' 출생 — 보정 없이 계산했습니다'):'보정 없이 계산했습니다')+zNote;
  var hist=a.label?(' · '+a.label+' 적용'):'';
  if(a.off===0&&!a.hist) return (a.region||nm||'현지')+' 출생 — 보정 없이 계산했습니다'+zNote;
  var adj=(a.crossed?' · 보정 시각이 자정을 넘어가지만 나의 자리(일주)는 생일 날짜 그대로 계산했습니다':'');
  return (a.region||nm)+' 출생 기준으로 시주를 보정했습니다'+hist+adj+zNote;
}

/* ---------------- PDF 신청 ---------------- */
var pdfStep=1;
function initPdf(){
  var form=$('#pdfForm');
  if(!form) return;
  $$('[data-next]',form).forEach(function(b){ b.addEventListener('click',function(){ gotoPdf(parseInt(b.getAttribute('data-next'),10)); }); });
  $$('[data-prev]',form).forEach(function(b){ b.addEventListener('click',function(){ gotoPdf(parseInt(b.getAttribute('data-prev'),10)); }); });
  form.addEventListener('submit',function(e){ e.preventDefault(); submitPdf(); });
  var lr=$('#lzLeapRow'); if(lr) lr.style.display='none';
  if($('#lz-y')) fillYears($('#lz-y'),1920,'연도');
  if($('#lz-m')) fillMonths($('#lz-m'),true);
  if($('#lz-d')) fillDays($('#lz-d'),true);
  if($('#lz-hour')) fillHours($('#lz-hour'),true);
  if($('#lz-region')) fillRegions($('#lz-region'));
}
function gotoPdf(n){
  if(n===4&&!buildPdfSummary()) return;
  pdfStep=n;
  $$('#pdfSteps .st').forEach(function(s){ s.classList.toggle('on',parseInt(s.getAttribute('data-step'),10)<=n); });
  $$('.step-body').forEach(function(b){ b.classList.toggle('on',parseInt(b.getAttribute('data-step'),10)===n); });
  try{ $('#pdfSteps').scrollIntoView({behavior:'smooth',block:'center'}); }catch(e){}
}
function readPdfBase(){
  var y=parseInt($('#lz-y').value,10), m=parseInt($('#lz-m').value,10), d=parseInt($('#lz-d').value,10);
  if(!y||!m||!d) return {err:'생년월일을 모두 골라주세요'};
  var solar={y:y,m:m,d:d};
  if(state.pcal==='lunar'){
    var ls=S.lunarToSolar(y,m,d,leapOf('#lzLeapChips'));
    if(!ls) return {err:'음력 날짜를 다시 확인해 주세요. 그 달이 없거나 윤달이 아닐 수 있어요'};
    solar=ls;
  }
  var noTime=$('#lz-notime').checked, hv=$('#lz-hour').value;
  if(!noTime&&hv==='') return {err:'태어난 시간을 고르거나 ‘모름’을 체크해 주세요'};
  var reg=regionOf($('#lz-region').value);
  var g=$('#lzGender .chip.on'); g=g?g.getAttribute('data-g'):'f';
  return {name:($('#lz-name').value||'').trim()||'고객',y:solar.y,m:solar.m,d:solar.d,
    hasTime:!noTime,hourIndex:noTime?0:parseInt(hv,10),gender:g,tsoff:noTime?0:reg.off,
    regionName:reg.name,regionKey:reg.k};
}
function chipLabel(box,attr,map){
  var b=$(box+' .chip.on');
  if(!b) return '-';
  var k=b.getAttribute(attr);
  return map[k]||b.textContent.trim();
}
function buildPdfSummary(){
  var b=readPdfBase();
  if(b.err){ $('#lz-err4').textContent=b.err; $('#lz-err4').hidden=false; return false; }
  var marryMap={single:'미혼',dating:'연애 중',married:'기혼',etc:'말하고 싶지 않음'};
  var kidMap={none:'없음',plan:'계획 중',have:'있음'};
  var stageMap={'':'선택 안 함',student:'학생',job:'취업 준비',work:'직장 생활',own:'사업·프리랜서',home:'가정·육아',rest:'쉬는 중'};
  var h='<b>'+esc(b.name)+'</b> · '+b.y+'.'+pad2(b.m)+'.'+pad2(b.d)+' '+(b.hasTime?hourLabel(b.hourIndex):'시간 모름')+' · '+(b.gender==='f'?'여성':'남성')+' · '+b.regionName+
    '<br>현재 상황 '+chipLabel('#lzStage','data-s',stageMap)+' · 결혼 '+chipLabel('#lzMarry','data-m',marryMap)+' · 자녀 '+chipLabel('#lzChild','data-c',kidMap);
  $('#lz-summary').innerHTML=h;
  return true;
}
function makeOrder(b,email,phone,from){
  var marry=$('#lzMarry .chip.on'), kid=$('#lzChild .chip.on'), stage=$('#lzStage .chip.on');
  return {id:newOrderId(),at:new Date().toISOString(),
    name:b.name,date:b.y+'-'+pad2(b.m)+'-'+pad2(b.d),hasTime:b.hasTime,hourIndex:b.hourIndex,
    gender:b.gender,tsoff:b.tsoff,regionName:b.regionName,regionKey:b.regionKey,cal:state.pcal,
    stage:stage?stage.getAttribute('data-s'):'',marry:marry?marry.getAttribute('data-m'):'single',
    kid:kid?kid.getAttribute('data-c'):'none',email:email,phone:phone||'',
    product:CFG.brandName+' 인생사주 리포트',priceRegular:PRICE.lifeList,price:themeCredit()?PRICE.life:PRICE.lifeSale,
    themePaid:themeCredit(),status:'결제대기',from:from||'form'};
}
function submitPdf(){
  var b=readPdfBase();
  if(b.err){ $('#lz-err4').textContent=b.err; $('#lz-err4').hidden=false; return; }
  if(!$('#lz-agree').checked){ $('#lz-err4').textContent='동의에 체크해 주세요'; $('#lz-err4').hidden=false; return; }
  var email=($('#lz-email').value||'').trim();
  var phone=($('#lz-phone').value||'').trim();
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)){ gotoPdf(3); $('#lz-err3').textContent='이메일 주소를 확인해 주세요'; $('#lz-err3').hidden=false; return; }
  state.email=email; saveContact(email,phone);
  /* 정보 입력 → 결제 → 보기/다운로드. 접수 저장은 결제를 마친 뒤에 한다. */
  showPayStep(makeOrder(b,email,phone,'form'));
}

/* ---------------- 결제 단계 ---------------- */
var pendingOrder=null;
function won(n){ return String(n).replace(/\B(?=(\d{3})+(?!\d))/g,',')+'원'; }
function payRowsHTML(o){
  var h='';
  function row(k,v,cls){ return '<div class="pay-row'+(cls?' '+cls:'')+'"><span>'+k+'</span><b>'+v+'</b></div>'; }
  h+=row('신청자',esc(o.name)+' · '+(o.gender==='f'?'여성':'남성'));
  h+=row('생년월일',String(o.date).replace(/-/g,'.')+(o.hasTime?' '+hourLabel(o.hourIndex):' 시간 모름'));
  h+=row('받는 곳',esc(o.email||'-'));
  h+=row('상품','인생사주 리포트 · A4 책자형 PDF');
  var reg=o.priceRegular||PRICE.lifeList, base=PRICE.lifeSale, price=o.price||base;
  if(o.themePaid){
    h+='<div class="pay-row"><span>정가</span><b><s style="color:#A99A86">'+won(reg)+'</s></b></div>';
    h+='<div class="pay-row"><span>특가</span><b>'+won(base)+' <em style="font-style:normal;font-size:11px;font-weight:800;color:#0A1421;background:#E4B96A;border-radius:5px;padding:2px 6px">'+discountPct()+'% 할인</em></b></div>';
    h+=row('테마 결제 할인','-'+won(PRICE.theme),'discount');
    h+='<div class="pay-row total"><span>결제 금액</span><b>'+won(price)+'<span class="sub">정가 '+won(reg)+' · 특가 '+won(base)+' - 테마 결제 할인 '+won(PRICE.theme)+'</span></b></div>';
  } else {
    h+='<div class="pay-row"><span>정가</span><b><s style="color:#A99A86">'+won(reg)+'</s> <em style="font-style:normal;font-size:11px;font-weight:800;color:#0A1421;background:#E4B96A;border-radius:5px;padding:2px 6px">'+discountPct()+'% 할인</em></b></div>';
    h+='<div class="pay-row total"><span>결제 금액</span><b>'+won(price)+'<span class="sub">정가 '+won(reg)+'에서 '+discountPct()+'% 할인</span></b></div>';
  }
  return h;
}
function showPayStep(o){
  revealLifePanel();
  pendingOrder=o;
  $$('.step-body').forEach(function(x){ x.classList.remove('on'); });
  try{ $('#pdfSteps').style.display='none'; }catch(e){}
  var fb=$('#lzFast'); if(fb) fb.classList.remove('on');
  var p=$('#pdfPay'); if(!p) return;
  var needContact=!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(o.email||''))||!pgPhone(o.phone);
  p.classList.add('on');
  p.innerHTML='<div class="pay-box fade-in">'+
    '<div class="pay-tag">주문 확인</div>'+
    '<h3>'+CFG.brandName+' 인생사주 리포트</h3>'+
    '<p class="pay-sub">결제 후 <b>자동 분석·조판</b>을 거쳐 <b>1시간 내</b> 입력하신 메일로 발송해 드립니다. 발송 시점부터 웹에서도 전체를 열람하실 수 있습니다.</p>'+
    '<div class="pay-rows">'+payRowsHTML(o)+'</div>'+
    (ADMIN_OK?'':'<p class="pay-test">안전결제 · 자동 분석·조판 후 1시간 내 메일 발송 · 발송 시점부터 웹 열람</p>')+
    (ADMIN_OK?'<p class="pc-admin">관리자 모드 · 결제 없이 접수합니다</p>':((needContact?'<p class="pc-cap">결제 확인서를 받으실 이메일과 휴대폰</p>':'')+(needContact?payContactHTML(o.email,o.phone):'')+paySpecHTML('life')+payConsentHTML()))+
    payErrHTML()+
    '<button type="button" class="btn btn-verm btn-block" data-pay-go>'+won(o.price||PRICE.lifeSale)+' 결제하기</button>'+
    '<button type="button" class="btn btn-line btn-block" id="payBack" style="margin-top:8px">이전으로</button>'+
    '<p class="pay-note">결제 후 약 30분~1시간 내 발송(메일에 다시 보기 링크 포함) · 발송 시점부터 웹 열람과 인쇄/PDF 소장 가능</p>'+
    '</div>';
  bindPayUI(p,function(){ onLifePay(p); });
  tidyText(p);
  syncPayBtn(p);
  var back=$('#payBack');
  if(back) back.addEventListener('click',function(){
    p.classList.remove('on'); p.innerHTML='';
    var from=o.from||'form'; pendingOrder=null;
    if(from==='fast'){ openFastConfirm(); return; }
    fastPay=false;
    var f=$('#pdfForm'); if(f) f.style.display='';
    gotoPdf(4);
  });
  try{ var py=p.getBoundingClientRect().top+window.pageYOffset-130; window.scrollTo({top:py<0?0:py,behavior:'smooth'}); }catch(e){}
}
function onLifePay(host){
  var o=pendingOrder; if(!o) return;
  var ck=$('[data-pay-consent]',host);
  if(!ADMIN_OK&&!(ck&&ck.checked)){ payErr(host,'약관과 환불 제한 동의에 체크해 주세요.'); return; }
  if(ADMIN_OK){ o.payMode='admin'; completePayment(); return; }
  var c=payContactOf(host,o);
  if(c.err){ payErr(host,c.err); if(c.focus){ try{ c.focus(); }catch(e){} } return; }
  o.email=c.email; o.phone=c.phone; saveContact(c.email,c.phone);
  if(window.SJ_MEMBER&&window.SJ_MEMBER.configured()&&!window.SJ_MEMBER.isLoggedIn()){
    window.SJ_MEMBER.openLoginModal(function(){ onLifePay(host); }, 'life', {order:o});
    return;
  }
  startPay({
    kind:'life', host:host, amount:o.price||PRICE.lifeSale, orderName:CFG.brandName+' 인생사주 리포트', order:o,
    customer:pgCustomer(o.name,c.email,c.phone),
    onSuccess:function(r){
      o.paymentId=r.paymentId||''; o.txId=r.txId||''; o.payMode='pg';
      completePayment();
    }
  });
}
/* v88 · 결제가 끝나면 주문 한 건을 표준 형식으로 남기고, 다시 보기 링크를 만들어 준다 */
function reportWaitMs(){
  var cfg=window.SAJUBOM_CONFIG||{};
  return Number(cfg.reportWaitMinutes||30)*60000;
}
function completePayment(){
  var o=pendingOrder; if(!o) return;
  var nowIso=new Date().toISOString();
  o.status='결제완료'; o.paidAt=nowIso;
  var isAdmin=(o.payMode==='admin');
  var unlockIso=new Date(Date.parse(nowIso)+(isAdmin?0:reportWaitMs())).toISOString();
  var order={
    id:o.id||newOrderId(), product_type:'life', theme_key:'life',
    buyer_name:o.name||'', buyer_email:o.email||'', buyer_phone:o.phone||'',
    saju_input:sajuOf({name:o.name,y:parseInt(String(o.date).slice(0,4),10),m:parseInt(String(o.date).slice(5,7),10),d:parseInt(String(o.date).slice(8,10),10),
      hasTime:!!o.hasTime,hourIndex:o.hourIndex||0,gender:o.gender||'f',tsoff:o.tsoff||0,
      regionName:o.regionName||'',regionKey:o.regionKey||'',cal:o.cal||'solar',lunar:null,
      theme:'general',tab:'life',ctx:{stage:o.stage||'',marry:o.marry||'single',kid:o.kid||'none'}}),
    amount:Number(o.price||PRICE.lifeSale), status:'paid',
    payment_id:String(o.paymentId||''), access_token:newToken(),
    created_at:o.at||nowIso, paid_at:nowIso,
    unlocked_at:unlockIso, sent_at:(isAdmin?nowIso:null),
    delivery_status:(isAdmin?'sent':'waiting'), report_state:(isAdmin?'unlocked':'waiting'),
    pay_mode:(isAdmin?'admin':'pg')
  };
  var mem=window.SJ_MEMBER&&window.SJ_MEMBER.get&&window.SJ_MEMBER.get();
  if(mem&&mem.id) order.member_id=mem.id;
  pendingOrder=null;
  lastOrder=order;
  showDone(order);
  persistOrder(order).then(function(saved){
    lastOrder=saved;
    var box=$('#rvLinkBox');
    if(box){
      box.innerHTML=linkCardHTML(saved);
      bindCopyLink(box,saved);
    }
  });
}
function showDone(order){
  revealLifePanel();
  var b={name:order.buyer_name||(order.name||'')};
  $$('.step-body').forEach(function(x){ x.classList.remove('on'); });
  try{ $('#pdfSteps').style.display='none'; }catch(e){}
  var p=$('#pdfPay'); if(p){ p.classList.remove('on'); p.innerHTML=''; }
  var d=$('#pdfDone');
  if(!d) return;
  d.classList.add('on');
  lastOrder=order;
  var M=window.SJ_MEMBER||null;
  var unlocked=M?M.isUnlocked(order):true;
  var isAdmin=(order.pay_mode==='admin');
  if(unlocked){
    d.innerHTML='<div class="done-box fade-in"><div class="ok">✓</div><h3>결제 및 접수가 완료되었습니다</h3>'+
      '<div class="num">접수번호 '+esc(order.id)+' · '+(isAdmin?'관리자 접수(즉시 열람)':'결제 완료 '+won(order.amount||0))+'</div>'+
      '<p>'+esc(b.name)+' 님의 인생사주 리포트가 완성되었습니다. 지금 바로 전체를 펼쳐보실 수 있습니다.</p>'+
      '<button type="button" class="btn btn-gold btn-block" style="margin-top:14px" data-cust-view>내 인생사주 리포트 보기</button>'+
      '<p class="pdf-note">리포트 화면의 “인쇄 / PDF로 소장”으로 책자형 PDF를 저장하실 수 있습니다.</p>'+
      '<div id="rvLinkBox" class="rv-box"><p class="rv-wait">다시 보기 링크를 만드는 중입니다…</p></div>'+
      '<button type="button" class="btn btn-line btn-block" style="margin-top:10px" data-goto-top>처음으로</button></div>';
  } else {
    var waitTxt=(M&&M.remainText(order))||'약 30분 후 열람 가능';
    var atTxt=(M&&M.unlockTimeText(order))||'';
    d.innerHTML='<div class="done-box fade-in"><div class="ok">✓</div><h3>결제 및 접수가 완료되었습니다</h3>'+
      '<div class="num">접수번호 '+esc(order.id)+' · 결제 완료 '+won(order.amount||0)+'</div>'+
      '<p>'+esc(b.name)+' 님의 인생사주 리포트를 <b>자동 분석·조판</b> 중입니다.<br>'+
      '<b>1시간 내</b>(평균 30분) <b>'+esc(order.buyer_email||'입력하신 이메일')+'</b>로 발송해 드리며, 발송되는 시점부터 이 화면에서도 열람하실 수 있습니다.</p>'+
      '<div class="mp-ord" style="text-align:left;margin-top:12px"><div class="prod"><b>인생사주 리포트</b><span class="st wait">발송 대기중</span></div>'+
      '<span class="who">'+esc(b.name||'')+' · 열람 예정 '+(atTxt?('약 <b>'+atTxt+'</b>'):'약 30분 후')+'</span>'+
      '<span class="m" data-wait-left>'+esc(waitTxt)+'</span></div>'+
      '<button type="button" class="btn btn-gold btn-block" style="margin-top:12px" data-wait-mypage>마이페이지에서 확인하기</button>'+
      '<p class="pdf-note">메일을 받지 못하셨다면 문의하기 또는 '+esc(CFG.email||'')+' 로 알려주세요.</p>'+
      '<div id="rvLinkBox" class="rv-box"><p class="rv-wait">다시 보기 링크를 만드는 중입니다…</p></div>'+
      '<button type="button" class="btn btn-line btn-block" style="margin-top:10px" data-goto-top>처음으로</button></div>';
  }
  tidyText(d);
  $$('[data-cust-view]').forEach(function(x){ x.addEventListener('click',function(){ openCustomerReport(); }); });
  $$('[data-wait-mypage]').forEach(function(x){ x.addEventListener('click',function(){ openMyPage(); }); });
  $$('[data-goto-top]').forEach(function(x){ x.addEventListener('click',function(){ window.scrollTo({top:0,behavior:'smooth'}); }); });
  try{ d.scrollIntoView({behavior:'smooth',block:'center'}); }catch(e){}
  /* 대기 중이면 30초마다 남은 시간 갱신, 열리면 화면을 다시 그린다 */
  if(!unlocked){
    var tick=function(){
      var cur=$('[data-wait-left]');
      if(!cur) return;
      var oo=lastOrder||order;
      if(M&&!M.isUnlocked(oo)){ cur.textContent=M.remainText(oo)||'곧 열립니다'; setTimeout(tick,30000); }
      else { showDone(oo); }
    };
    setTimeout(tick,30000);
  }
}

/* ---------------- 관리자 · 고객 리포트 뷰어 ---------------- */
var ADMIN_OK=false, lastOrder=null, curBookName='';
function sampleEntry(){
  return {id:'SAMPLE-01',name:'김서연',date:'1993-05-14',hasTime:true,hourIndex:4,gender:'f',
    tsoff:-32,regionName:'서울 · 인천 · 경기',cal:'solar',stage:'work',marry:'married',kid:'plan',
    email:'sample@sajubom.kr',phone:'010-0000-0000',status:'샘플'};
}
function setSheetMode(mode){
  var sh=$('#adminSheet'); if(!sh) return;
  mode=(mode==='admin')?'admin':'cust';
  sh.setAttribute('data-mode',mode);
  var t=$('#sheetTitle');
  if(t) t.textContent=(mode==='admin')?(CFG.brandName+' · 매출 관리'):(CFG.brandName+' · 내 인생사주 리포트');
  var lv=$('#admListView'); if(lv) lv.style.display=(mode==='admin')?'block':'none';
  var bk=$('#admBack'); if(bk) bk.style.display=(mode==='admin')?'':'none';
}
function openSheet(){
  var sh=$('#adminSheet'); if(!sh) return;
  if(typeof rscrubHide==='function') rscrubHide();
  sh.classList.add('on'); sh.setAttribute('aria-hidden','false');
  document.body.classList.add('lock');
}
function closeBookSheet(){
  var sh=$('#adminSheet'); if(!sh) return;
  scrubHide();
  sh.classList.remove('on'); sh.setAttribute('aria-hidden','true');
  document.body.classList.remove('lock');
}
function openAdmin(){
  if(!ADMIN_OK) return;
  setSheetMode('admin'); ADM.tab='list'; openSheet(); loadAdmin();
}

/* ---------------- 관리자 비밀번호 ---------------- */
var ADMIN_PW=CFG.adminPassword, pendingAdmin='list';
function adminUnlocked(){
  try{ return sessionStorage.getItem('wlh_admin_ok')==='1'; }catch(e){ return ADMIN_OK; }
}
function askAdminPassword(after){
  pendingAdmin=after||'list';
  if(adminUnlocked()){ ADMIN_OK=true; unlockAdmin(); return; }
  var m=$('#pwModal'); if(!m){ return; }
  m.classList.add('on'); m.setAttribute('aria-hidden','false');
  document.body.classList.add('lock');
  var box=$('#pwBox'); if(box) box.classList.remove('shake');
  var err=$('#pwErr'); if(err) err.hidden=true;
  var inp=$('#pwInput'); if(inp) inp.value='';
  setTimeout(function(){ try{ if(inp) inp.focus(); }catch(e){} },120);
}
function closePwModal(){
  var m=$('#pwModal'); if(!m) return;
  m.classList.remove('on'); m.setAttribute('aria-hidden','true');
  var box=$('#pwBox'); if(box) box.classList.remove('shake');
  var sh=$('#adminSheet');
  if(!(sh&&sh.classList.contains('on'))) document.body.classList.remove('lock');
}
function unlockAdmin(){
  ADMIN_OK=true;
  try{ sessionStorage.setItem('wlh_admin_ok','1'); }catch(e){}
  closePwModal();
  openAdmin();
  if(pendingAdmin==='sample') openBook(sampleEntry(),'admin');
  pendingAdmin='list';
}
function onPwSubmit(e){
  if(e&&e.preventDefault) e.preventDefault();
  var inp=$('#pwInput');
  var v=inp?String(inp.value||'').replace(/\s+/g,''):'';
  if(v&&v===ADMIN_PW){ unlockAdmin(); return; }
  var err=$('#pwErr'); if(err) err.hidden=false;
  var box=$('#pwBox');
  if(box){ box.classList.remove('shake'); void box.offsetWidth; box.classList.add('shake'); }
  if(inp){ inp.value=''; try{ inp.focus(); }catch(e2){} }
}
/* =====================================================================
   v88 · 사장님용 매출·주문 대시보드
   — 요약 카드(총·이번 달·오늘) · 건수(테마/리포트/환불) · 필터 · 검색
   — 주문을 누르면 고객 리포트(테마 풀이 / 108쪽 책자)가 열리고, 상태 변경·CSV 저장
   — config.js 의 supabase 가 연결돼 있으면 서버 DB(admin-orders)에서, 아니면 이 기기 기록에서
   ===================================================================== */
var ADM={tab:'list',filter:'all',q:'',orders:[],members:[],membersLoaded:false,summary:null,source:'local',loading:false,err:''};
function admM(){ return window.SJ_MEMBER||null; }
function admIsWaiting(o){
  var M=admM();
  if(!o||o.product_type!=='life'||o.status!=='paid') return false;
  return M?!M.isUnlocked(o):false;
}
function admDeliveryBadge(o){
  if(!o||o.product_type!=='life') return '';
  if(o.status!=='paid') return '';
  return o.sent_at?'<i class="ad-s ok">발송완료</i>':'<i class="ad-s wait">발송대기</i>';
}
function mergeOrders(serverList){
  var map={},out=[],i;
  for(i=0;i<(serverList||[]).length;i++){ var s=normalizeOrder(serverList[i]); if(s&&s.id) map[s.id]=s; }
  var loc=orders();
  for(i=0;i<loc.length;i++){ if(!map[loc[i].id]) map[loc[i].id]=loc[i]; }
  for(var k in map) out.push(map[k]);
  out.sort(function(a,b){ return String(b.created_at||'').localeCompare(String(a.created_at||'')); });
  return out;
}
function localMembersFromOrders(list){
  var map={},out=[];
  (list||[]).forEach(function(o){
    if(!o||o.status==='refunded') return;
    var key=String(o.buyer_email||o.buyer_name||'unknown').toLowerCase();
    if(!map[key]){ map[key]={id:'local-'+key, nickname:o.buyer_name||'이름 없음', email:o.buyer_email||'', created_at:o.created_at||'', total_amount:0, orders_count:0, purchases:[]}; out.push(map[key]); }
    var m=map[key]; m.total_amount+=Number(o.amount||0); m.orders_count++;
    m.purchases.push({id:o.id, label:mpTabName(o), amount:Number(o.amount||0), created_at:o.created_at||'', status:o.status});
    if(String(o.created_at||'')<String(m.created_at||'9999')) m.created_at=o.created_at||m.created_at;
  });
  out.sort(function(a,b){ return String(b.created_at||'').localeCompare(String(a.created_at||'')); });
  return out;
}
function loadAdmin(){
  ADM.loading=true; ADM.err='';
  if(!SERVER_ON){
    ADM.source='local'; ADM.orders=orders(); ADM.summary=null; ADM.members=localMembersFromOrders(ADM.orders); ADM.membersLoaded=true;
    ADM.loading=false; renderAdminDash(); return;
  }
  ADM.source='server'; renderAdminDash();
  fnPost('admin-orders',{action:'list',password:CFG.adminPassword,limit:500}).then(function(d){
    ADM.orders=mergeOrders((d&&d.orders)||[]);
    ADM.summary=(d&&d.summary)||null;
    ADM.loading=false; ADM.source='server'; ADM.err='';
    try{ localStorage.setItem('cl_orders',JSON.stringify(ADM.orders.slice(0,300))); }catch(e){}
    if(ADM.membersLoaded){ renderAdminDash(); return; }
    return loadAdminMembers();
  }).catch(function(e){
    ADM.loading=false; ADM.source='local'; ADM.orders=orders(); ADM.summary=null;
    ADM.members=localMembersFromOrders(ADM.orders); ADM.membersLoaded=true;
    ADM.err=(e&&e.message)||'서버에 연결하지 못했습니다.';
    renderAdminDash();
  });
}
function loadAdminMembers(){
  if(!SERVER_ON){ ADM.members=localMembersFromOrders(ADM.orders); ADM.membersLoaded=true; renderAdminDash(); return Promise.resolve(); }
  return fnPost('admin-orders',{action:'members',password:CFG.adminPassword,limit:2000}).then(function(d){
    ADM.members=(d&&d.members)||[];
    ADM.membersLoaded=true; ADM.membersSummary=(d&&d.summary)||null;
    renderAdminDash();
  }).catch(function(e){
    ADM.members=localMembersFromOrders(ADM.orders); ADM.membersLoaded=true;
    ADM.membersErr=(e&&e.message)||'가입자 목록을 불러오지 못했습니다.';
    renderAdminDash();
  });
}
function admSummaryOf(list){
  var s={total_amount:0,month_amount:0,today_amount:0,count:0,paid_count:0,theme_count:0,life_count:0,refunded_count:0,refunded_amount:0,waiting_count:0};
  var now=new Date();
  (list||[]).forEach(function(o){
    var amt=Number(o.amount||0);
    s.count++;
    if(o.product_type==='theme') s.theme_count++; else s.life_count++;
    if(o.status==='refunded'){ s.refunded_count++; s.refunded_amount+=amt; return; }
    if(admIsWaiting(o)) s.waiting_count++;
    s.paid_count++; s.total_amount+=amt;
    var d=new Date(o.created_at||'');
    if(isNaN(d.getTime())) return;
    if(d.getFullYear()===now.getFullYear()&&d.getMonth()===now.getMonth()){
      s.month_amount+=amt;
      if(d.getDate()===now.getDate()) s.today_amount+=amt;
    }
  });
  return s;
}
function themeLabel(key){
  if(!key||key==='life') return '';
  var parts=String(key).split(':'), k=parts[0], t=parts[1];
  var th=CT.THEMES[k]; var nm=th?th.name:k;
  var tab=(t&&CT.TABS[t])?(CT.TABS[t].pill||CT.TABS[t].name):'';
  return tab?nm+' · '+tab:nm;
}
function fmtStamp(iso){
  var d=new Date(iso);
  if(isNaN(d.getTime())) return String(iso||'');
  return d.getFullYear()+'-'+pad2(d.getMonth()+1)+'-'+pad2(d.getDate())+' '+pad2(d.getHours())+':'+pad2(d.getMinutes());
}
function admFiltered(){
  var q=String(ADM.q||'').replace(/[\s-]/g,'').toLowerCase();
  return (ADM.orders||[]).filter(function(o){
    var wait=admIsWaiting(o);
    if(ADM.filter==='paid'&&!(o.status==='paid'&&!wait)) return false;
    if(ADM.filter==='waiting'&&!wait) return false;
    if(ADM.filter==='refunded'&&o.status!=='refunded') return false;
    if(!q) return true;
    var hay=[o.id,o.buyer_name,o.buyer_email,o.buyer_phone,(o.saju_input&&o.saju_input.name),mpTabName(o)].join(' ').replace(/[\s-]/g,'').toLowerCase();
    return hay.indexOf(q)>=0;
  });
}
function renderAdminDash(){
  if(ADM.tab==='members'){ renderAdminMembers(); return; }
  var host=$('#admDash'); if(!host) return;
  var list=ADM.orders||[];
  var now=new Date();
  var h='';
  h+='<div class="stm-cards">'+
      '<div class="stm-c"><span>총 매출</span><b id="stmTotal">'+won(0)+'</b><i>결제완료 기준</i></div>'+
      '<div class="stm-c"><span>이번 달</span><b id="stmMonth">'+won(0)+'</b><i>'+(now.getMonth()+1)+'월</i></div>'+
      '<div class="stm-c"><span>오늘</span><b id="stmToday">'+won(0)+'</b><i>'+pad2(now.getMonth()+1)+'.'+pad2(now.getDate())+'</i></div>'+
     '</div>';
  h+='<div class="stm-counts">'+
      '<span>전체 <b id="stmCount">0</b>건</span>'+
      '<span>테마 <b id="stmTheme">0</b></span>'+
      '<span>리포트 <b id="stmLife">0</b></span>'+
      '<span class="rf" id="stmRfWrap" hidden>환불 <b id="stmRf">0</b></span>'+
     '</div>';
  h+='<div class="stm-filters">'+
      '<button type="button" class="stm-f on" data-adm-filter="all">전체 <span data-fcount="all">0</span></button>'+
      '<button type="button" class="stm-f" data-adm-filter="paid">결제완료 <span data-fcount="paid">0</span></button>'+
      '<button type="button" class="stm-f" data-adm-filter="waiting">발송대기 <span data-fcount="waiting">0</span></button>'+
      '<button type="button" class="stm-f" data-adm-filter="refunded">환불 <span data-fcount="refunded">0</span></button>'+
     '</div>';
  h+='<div class="stm-find">'+
      '<input type="search" id="admQ" class="stm-q" placeholder="이름 · 연락처 · 이메일 · 상품 검색" value="'+esc(ADM.q||'')+'">'+
      '<button type="button" class="btn btn-gold btn-sm" data-adm-csv>CSV 저장</button>'+
     '</div>';
  h+='<p class="adm-note" id="admSrc">'+(ADM.source==='server'?'서버 DB에서 불러왔습니다.':'서버 DB 연결 전 — 이 기기에 저장된 주문만 보입니다.')+
     '<br>주문을 누르면 그 고객의 풀이·리포트가 열립니다.</p>';
  h+='<div id="admRows"></div>';
  host.innerHTML=h;
  renderAdminRows();

  $$('#admDash [data-adm-filter]').forEach(function(b){
    b.addEventListener('click',function(){
      ADM.filter=b.getAttribute('data-adm-filter');
      $$('#admDash .stm-f').forEach(function(x){ x.classList.toggle('on',x===b); });
      renderAdminRows();
    });
  });
  var q=$('#admQ');
  if(q) q.addEventListener('input',function(){ ADM.q=q.value; renderAdminRows(); });
  var csv=$('#admDash [data-adm-csv]');
  if(csv) csv.addEventListener('click',exportOrdersCsv);
}
/* 카드 숫자·필터 개수·주문 줄만 다시 그린다 (검색어를 칠 때 입력칸이 사라지지 않게) */
function renderAdminRows(){
  var list=ADM.orders||[];
  var sum=ADM.summary||admSummaryOf(list);
  var shown=admFiltered();
  function set(id,v){ var el=document.getElementById(id); if(el) el.textContent=v; }
  set('stmTotal',won(sum.total_amount||0));
  set('stmMonth',won(sum.month_amount||0));
  set('stmToday',won(sum.today_amount||0));
  set('stmCount',sum.count||0);
  set('stmTheme',sum.theme_count||0);
  set('stmLife',sum.life_count||0);
  set('stmRf',sum.refunded_count||0);
  var rw=document.getElementById('stmRfWrap'); if(rw) rw.hidden=!(sum.refunded_count>0);
  var localSum=admSummaryOf(list);
  $$('#admDash [data-fcount]').forEach(function(el){
    var k=el.getAttribute('data-fcount');
    el.textContent=(k==='all'?localSum.count:(k==='paid'?(localSum.paid_count-localSum.waiting_count):(k==='waiting'?localSum.waiting_count:localSum.refunded_count)));
  });
  var src=$('#admSrc');
  if(src){
    var msg=(ADM.source==='server'?'서버 DB에서 불러왔습니다.':'서버 DB 연결 전 — 이 기기에 저장된 주문만 보입니다.');
    if(ADM.loading) msg='불러오는 중입니다…';
    if(ADM.err) msg=ADM.err+' — 이 기기에 저장된 주문만 보입니다.';
    src.innerHTML=esc(msg)+'<br>주문을 누르면 그 고객의 풀이·리포트가 열립니다.';
  }
  var host=$('#admRows'); if(!host) return;
  if(!shown.length){
    host.innerHTML='<div class="adm-empty">'+(ADM.loading?'':'주문이 없습니다.<br>결제가 들어오면 이 자리에 쌓입니다.')+'</div>';
    return;
  }
  var M=admM();
  var h='<div class="stm-list">';
  shown.forEach(function(o){
    var nm=esc(o.buyer_name||(o.saju_input&&o.saju_input.name)||'이름 없음');
    var sub=esc(mpTabName(o))+' · '+esc(o.buyer_phone||o.buyer_email||'연락처 없음');
    var life=(o.product_type==='life');
    var badges='';
    if(o.status==='refunded') badges='<i class="ad-s refunded">환불</i>';
    else if(life) badges=o.sent_at?'<i class="ad-s ok">발송완료</i>':'<i class="ad-s wait">발송대기</i>';
    else badges='<i class="ad-s theme">결제완료</i>';
    h+='<div class="ad-row'+(o.status==='refunded'?' rf':'')+'">'+
        '<button type="button" class="ad-main" data-order="'+esc(o.id)+'">'+
          '<span class="ad-n"><b>'+nm+'</b><i>'+sub+'</i><em class="ad-d">'+esc(fmtDay(o.created_at))+'</em></span>'+
          '<span class="ad-r"><b class="ad-a">'+won(o.amount||0)+'</b><span style="display:flex;gap:4px;justify-content:flex-end">'+badges+'</span></span>'+
        '</button>'+
        '<span class="ad-bar">'+
          '<button type="button" class="ad-tg" data-toggle="'+esc(o.id)+'" data-status="'+esc(o.status)+'">'+(o.status==='refunded'?'결제완료로':'환불 처리')+'</button>'+
          '<button type="button" class="ad-tg ad-cp" data-copy="'+esc(o.id)+'"'+(o.access_token?'':' disabled')+'>다시 보기 링크</button>'+
          (life?'<button type="button" class="ad-tg" data-send="'+esc(o.id)+'" data-mode="resend">재발송</button>':'')+
          (life?'<button type="button" class="ad-tg" data-send="'+esc(o.id)+'" data-mode="now">즉시발송</button>':'')+
        '</span>'+
      '</div>';
  });
  h+='</div>';
  host.innerHTML=h;
  $$('#admRows .ad-main').forEach(function(b){
    b.addEventListener('click',function(){ openAdminOrder(b.getAttribute('data-order')); });
  });
  $$('#admRows [data-toggle]').forEach(function(b){
    b.addEventListener('click',function(){ setOrderStatus(b.getAttribute('data-toggle'),b.getAttribute('data-status')); });
  });
  $$('#admRows [data-copy]').forEach(function(b){
    b.addEventListener('click',function(){
      var id=b.getAttribute('data-copy'), o=null, i;
      for(i=0;i<(ADM.orders||[]).length;i++){ if(String(ADM.orders[i].id)===String(id)){ o=ADM.orders[i]; break; } }
      if(!o){ alert('주문을 찾지 못했습니다.'); return; }
      copyText(returnURL(o),b);
    });
  });
  $$('#admRows [data-send]').forEach(function(b){
    b.addEventListener('click',function(){ sendOrderReport(b.getAttribute('data-send'),b.getAttribute('data-mode'),b); });
  });
}
function sendOrderReport(id,mode,btn){
  var list=ADM.orders||[], o=null, i;
  for(i=0;i<list.length;i++){ if(String(list[i].id)===String(id)){ o=list[i]; break; } }
  if(!o){ alert('주문을 찾지 못했습니다.'); return; }
  var nowIso=new Date().toISOString();
  if(btn){ btn.disabled=true; btn.textContent=(mode==='now'?'즉시 발송 중…':'재발송 중…'); }
  function localMark(){
    o.unlocked_at=(mode==='now'?nowIso:(o.unlocked_at||nowIso));
    o.sent_at=nowIso; o.delivery_status='sent';
    var loc=orders();
    for(var j=0;j<loc.length;j++){ if(String(loc[j].id)===String(id)){ loc[j].unlocked_at=o.unlocked_at; loc[j].sent_at=nowIso; loc[j].delivery_status='sent'; } }
    try{ localStorage.setItem('cl_orders',JSON.stringify(loc)); }catch(e){}
    ADM.err=''; renderAdminDash();
    if(window.SJ_MEMBER) SJ_MEMBER.toast(mode==='now'?'즉시 발송 처리했습니다. 이제 고객이 열람할 수 있습니다.':'재발송 처리했습니다.');
  }
  if(!SERVER_ON||o.pay_mode==='admin'){ localMark(); return; }
  fnPost('send-report',{password:CFG.adminPassword,id:id,action:(mode==='now'?'send-now':'resend')}).then(function(d){
    o.unlocked_at=(d&&d.unlocked_at)||nowIso;
    o.sent_at=(d&&d.sent_at)||nowIso; o.delivery_status='sent';
    localMark();
  }).catch(function(e){
    if(btn){ btn.disabled=false; btn.textContent=(mode==='now'?'즉시발송':'재발송'); }
    alert('발송을 요청하지 못했습니다: '+((e&&e.message)||'서버 오류')+'\n(메일 발송 함수 send-report 가 배포되어 있는지 확인해 주세요.)');
  });
}
/* ---------------- 가입자 탭 ---------------- */
function renderAdminMembers(){
  var host=$('#admDash'); if(!host) return;
  var q=String(ADM.q||'').replace(/\s/g,'').toLowerCase();
  var list=ADM.members||[];
  var now=new Date();
  var total=list.length, today=0, buyers=0, sumAmount=0;
  list.forEach(function(m){
    var d=new Date(m.created_at||'');
    if(!isNaN(d.getTime())&&d.getFullYear()===now.getFullYear()&&d.getMonth()===now.getMonth()&&d.getDate()===now.getDate()) today++;
    if(Number(m.orders_count||0)>0 || Number(m.total_amount||0)>0) buyers++;
    sumAmount+=Number(m.total_amount||0);
  });
  var shown=list.filter(function(m){
    if(!q) return true;
    var hay=[m.nickname,m.email,m.id].join(' ').replace(/\s/g,'').toLowerCase();
    return hay.indexOf(q)>=0;
  });
  var h='';
  h+='<div class="mb-cards">'+
      '<div class="mb-c"><span>총 가입자</span><b>'+total+'</b></div>'+
      '<div class="mb-c"><span>오늘 신규</span><b>'+today+'</b></div>'+
      '<div class="mb-c"><span>구매 회원</span><b>'+buyers+'</b></div>'+
     '</div>';
  h+='<div class="stm-find">'+
      '<input type="search" id="mbQ" class="stm-q" placeholder="이름 · 이메일 검색" value="'+esc(ADM.q||'')+'">'+
     '</div>';
  h+='<p class="adm-note" id="admSrc">'+(ADM.source==='server'?'서버 회원 DB에서 불러왔습니다.':'서버 DB 연결 전 — 이 기기의 구매 기록으로 만든 목록입니다.')+
     (ADM.membersErr?'<br>'+esc(ADM.membersErr):'')+'</p>';
  if(!shown.length){
    h+='<div class="adm-empty">'+(ADM.loading?'불러오는 중입니다…':(q?'검색 결과가 없습니다.':'아직 가입자가 없습니다.<br>카카오 로그인을 연결하면 이 자리에 쌓입니다.'))+'</div>';
  }else{
    h+='<div id="mbRows">';
    shown.forEach(function(m){
      var buys=(m.purchases||[]).map(function(p){ return esc(p.label)+(p.amount?' '+won(p.amount):''); }).join(' · ');
      h+='<div class="mb-row">'+
          '<div class="mb-top"><b>'+esc(m.nickname||'이름 없음')+'</b><i>'+esc(fmtDay(m.created_at))+' 가입</i></div>'+
          '<span class="mb-mail">'+esc(m.email||'이메일 없음')+'</span>'+
          '<div class="mb-meta"><span>누적 결제 <b>'+won(m.total_amount||0)+'</b></span><span>구매 <b>'+(m.orders_count||0)+'</b>건</span></div>'+
          '<div class="mb-buys">'+(buys||'구매 내역 없음')+'</div>'+
        '</div>';
    });
    h+='</div>';
  }
  host.innerHTML=h;
  var inp=$('#mbQ');
  if(inp) inp.addEventListener('input',function(){
    ADM.q=inp.value;
    /* 입력칸 포커스 유지 — 목록 영역만 다시 그린다 */
    var pos=inp.selectionStart;
    renderAdminMembers();
    var again=$('#mbQ'); if(again){ again.focus(); try{ again.setSelectionRange(pos,pos); }catch(e){} }
  });
}
function openAdminOrder(id){
  var list=ADM.orders||[], o=null, i;
  for(i=0;i<list.length;i++){ if(String(list[i].id)===String(id)){ o=list[i]; break; } }
  if(!o){ o=orders().filter(function(x){ return String(x.id)===String(id); })[0]; }
  if(!o){ alert('주문을 찾지 못했습니다.'); return; }
  lastOrder=o;
  if(o.product_type!=='theme'){ openBook(orderAsEntry(o),'admin'); return; }
  /* 테마 풀이 주문 — 화면에서 고객이 본 그 풀이를 그대로 다시 그린다 */
  var inp=inputOf(o.saju_input||{});
  if(!inp.y||!inp.m||!inp.d){ alert('이 주문에는 사주 정보가 없습니다.'); return; }
  closeBookSheet();
  var R=S.computeSaju(inp); inp.ctx=inp.ctx||{}; inp.ctx.R=R;
  state.R=R; state.input=inp; state.theme=inp.theme||'general'; state.tab=inp.tab||'general';
  if(CT.THEMES[state.theme]&&CT.THEMES[state.theme].tabs.indexOf(state.tab)<0) state.tab=CT.THEMES[state.theme].tabs[0];
  $$('.tp-card').forEach(function(b){
    var on=b.getAttribute('data-theme')===state.theme;
    b.classList.toggle('on',on); b.setAttribute('aria-selected',on?'true':'false');
  });
  renderTabs(); renderResult(R,inp); setTrack('read'); unlockReading('admin');
}
function setOrderStatus(id,status){
  var next=(status==='refunded')?'paid':'refunded';
  var local=orders(), i, hit=false;
  for(i=0;i<local.length;i++){
    if(String(local[i].id)===String(id)){ local[i].status=next; local[i].refunded_at=(next==='refunded')?new Date().toISOString():null; hit=true; break; }
  }
  if(hit){ try{ localStorage.setItem('cl_orders',JSON.stringify(local)); }catch(e){} }
  for(i=0;i<(ADM.orders||[]).length;i++){ if(String(ADM.orders[i].id)===String(id)) ADM.orders[i].status=next; }
  ADM.summary=null; ADM.err='';
  renderAdminDash();
  if(!SERVER_ON) return;
  fnPost('admin-orders',{action:'set-status',password:CFG.adminPassword,id:id,status:next}).then(function(){
    loadAdmin();
  }).catch(function(e){
    ADM.err='서버 상태 변경에 실패했습니다: '+((e&&e.message)||'');
    renderAdminDash();
  });
}
function csvCell(v){
  var s=String(v==null?'':v);
  return /[",\r\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s;
}
function exportOrdersCsv(){
  var list=admFiltered();
  if(!list.length){ alert('내보낼 주문이 없습니다.'); return; }
  var head=['주문번호','결제일시','상품','테마','이름','이메일','연락처','금액','상태','결제ID'];
  var lines=[head.map(csvCell).join(',')];
  list.forEach(function(o){
    lines.push([o.id,fmtStamp(o.created_at),(o.product_type==='theme'?'테마 풀이':'인생사주 리포트'),
      themeLabel(o.theme_key),o.buyer_name||'',o.buyer_email||'',o.buyer_phone||'',
      Number(o.amount||0),stLabel(o.status),o.payment_id||''].map(csvCell).join(','));
  });
  var csv='\ufeff'+lines.join('\r\n');
  var now=new Date();
  var name=CFG.brandName+'-매출-'+now.getFullYear()+pad2(now.getMonth()+1)+pad2(now.getDate())+'.csv';
  try{
    var blob=new Blob([csv],{type:'text/csv;charset=utf-8;'});
    var a=document.createElement('a');
    a.href=URL.createObjectURL(blob);
    a.download=name;
    document.body.appendChild(a);
    a.click();
    setTimeout(function(){ try{ URL.revokeObjectURL(a.href); }catch(e){} if(a.parentNode) a.parentNode.removeChild(a); },600);
  }catch(e){ if(window.console) console.error('csv',e); alert('CSV 파일을 만들지 못했습니다.'); }
}
function entryToInput(o){
  /* v88 · 주문에 담긴 사주 정보(saju_input)를 그대로 쓴다 — 다시 보기 링크도 같은 길로 복원된다 */
  if(o&&o.saju_input&&o.saju_input.y) return inputOf(o.saju_input);
  return {name:o.name,y:parseInt(String(o.date).slice(0,4),10),m:parseInt(String(o.date).slice(5,7),10),d:parseInt(String(o.date).slice(8,10),10),
    hasTime:!!o.hasTime,hourIndex:o.hourIndex||0,gender:o.gender||'f',tsoff:o.tsoff||0,regionName:o.regionName||'',
    theme:'general',tab:'life',ctx:{marry:o.marry||'single',kid:o.kid||'none',stage:o.stage||''}};
}
/* 주문 한 건 → 책자 뷰어가 받는 형식 */
function orderAsEntry(o){
  var s=(o&&o.saju_input)||{};
  var hasDate=!!(s.y&&s.m&&s.d);
  return {id:o.id,name:o.buyer_name||s.name||'고객',
    date:hasDate?(s.y+'-'+pad2(s.m)+'-'+pad2(s.d)):'',
    hasTime:!!s.hasTime,hourIndex:s.hourIndex||0,gender:s.gender||'f',tsoff:s.tsoff||0,
    regionName:s.regionName||'',saju_input:s};
}
function bindToc(host){
  $$('.toc-r[data-goto]',host).forEach(function(row){
    var go=function(e){
      if(e&&e.preventDefault) e.preventDefault();
      var t=host.querySelector('#book-p'+row.getAttribute('data-goto'));
      if(!t) return;
      var sc=row.closest('.sheet')||null;
      if(sc&&sc.scrollHeight>sc.clientHeight+2){
        var hd=sc.querySelector('.sheet-hd');
        var off=(hd?hd.getBoundingClientRect().height:0)+8;
        var top=t.getBoundingClientRect().top-sc.getBoundingClientRect().top+sc.scrollTop-off;
        try{ sc.scrollTo({top:Math.max(0,top),behavior:'smooth'}); }catch(e2){ sc.scrollTop=Math.max(0,top); }
      } else {
        try{ t.scrollIntoView({behavior:'smooth',block:'start'}); }catch(e2){ t.scrollIntoView(); }
      }
    };
    row.addEventListener('click',go);
    row.addEventListener('keydown',function(e){ if(e.key==='Enter'||e.key===' '){ go(e); } });
  });
}
/* =====================================================================
   v90 · 리포트 우측 퀵 이동 스크러버 (#bookScrub)
   — 100쪽이 넘는 리포트(#wl2-book)를 오르내릴 때 오른쪽 가장자리의 가는 바를
     누르거나 끌면 그 위치의 페이지로 실시간으로 옮겨 준다. 손잡이 옆 말풍선에는
     그 페이지의 장 이름과 쪽수가 뜨고, 손을 떼면 사라진다.
   ===================================================================== */
var SCRUB={on:false,drag:false,pid:null,pages:[],tops:[],frac:0,thumbY:0,trackH:0,thumbH:46};
function scrubParts(){
  return {sh:$('#adminSheet'),host:$('#wl2-book'),bar:$('#bookScrub'),th:$('#scrubThumb'),tip:$('#scrubTip')};
}
function scrubNorm(s){ return String(s||'').replace(/[\s·,.\-–—:()~]/g,''); }
function scrubChapter(pg,idx){
  var chs=(window.BOOK&&BOOK.chapters)||[], pi=idx+1, ch=null, i;
  /* 지면 머리표의 번호가 장 번호와 같으면 그것을 먼저 믿는다(장 첫 장이 앞 장 소개면과 이어지는 경우 보정) */
  var sl=pg.querySelector('.sec-label'), num='';
  if(sl){ var spn=sl.querySelector('span'); if(spn) num=String(spn.textContent||'').trim(); }
  if(num){ for(i=0;i<chs.length;i++){ if(String(chs[i].no)===num) return chs[i]; } }
  for(i=0;i<chs.length;i++){ if(chs[i].page<=pi) ch=chs[i]; }
  return ch;
}
function scrubLabel(pg,idx){
  var ch=scrubChapter(pg,idx);
  var h=pg.querySelector('h2')||pg.querySelector('h1'), head='';
  if(h){ head=String(h.innerText||h.textContent||'').replace(/\s+/g,' ').trim(); }
  if(ch){
    var base=ch.no+' '+ch.title;
    if(head){
      var nh=scrubNorm(head), nt=scrubNorm(ch.title);
      if(nh===nt || nh.replace(/의/g,'')===nt.replace(/의/g,'')) base=ch.no+' '+head;
      else if(head.length<=14 && (base.length+3+head.length)<=30 && nh.indexOf(nt)<0 && nt.indexOf(nh)<0) base+=' · '+head;
    }
    return base;
  }
  if(idx===0) return '표지';
  var sl=pg.querySelector('.sec-label');
  if(sl){
    var t=String(sl.textContent||'').replace(/\s+/g,' ').trim();
    t=t.replace(/^(PROLOGUE|CONTENTS|[0-9A-Za-z\-]{1,8})\s*/,'').trim();
    if(t) return t;
  }
  return '리포트';
}
function scrubPageNo(pg,idx){
  var pn=pg.querySelector('.pn');
  if(pn){ var t=String(pn.textContent||'').replace(/\s+/g,' ').trim(); if(t) return t+'쪽'; }
  return idx===0?'표지':((idx+1)+'쪽');
}
/* 페이지 위치와 바의 세로 자리를 잰다 — 머리말·툴바·안내문과 겹치지 않게 그 아래에서 시작 */
function scrubMeasure(){
  var p=scrubParts(), sh=p.sh, host=p.host, bar=p.bar;
  if(!sh||!host||!bar) return false;
  var pgs=[], kids=host.children, i;
  for(i=0;i<kids.length;i++){ if(kids[i].classList&&kids[i].classList.contains('pg')) pgs.push(kids[i]); }
  if(!pgs.length) return false;
  var sr=sh.getBoundingClientRect(), scroll=sh.scrollTop, tops=[];
  for(i=0;i<pgs.length;i++){ tops.push(Math.round(pgs[i].getBoundingClientRect().top - sr.top + scroll)); }
  SCRUB.pages=pgs; SCRUB.tops=tops;
  var top=56;
  var hd=sh.querySelector('.sheet-hd');
  if(hd){ var hr=hd.getBoundingClientRect(); if(hr.height>0) top=Math.max(top,hr.height+14); }
  var skip=['#admBookView .pdf-toolbar','#pdfNote','#admBookMeta'];
  for(i=0;i<skip.length;i++){
    var el=document.querySelector(skip[i]);
    if(!el||el.offsetHeight===0) continue;
    var cs=window.getComputedStyle(el); if(cs.display==='none'||cs.visibility==='hidden') continue;
    var r=el.getBoundingClientRect();
    var docBottom=r.bottom - sr.top + scroll;
    var cap=Math.round(window.innerHeight*0.46);
    if(docBottom+10>top) top=Math.min(docBottom+10,cap);
  }
  top=Math.min(top,Math.round(window.innerHeight*0.46));
  bar.style.top=Math.round(top)+'px';
  bar.style.bottom='18px';
  return true;
}
function scrubUpdate(){
  var p=scrubParts(), sh=p.sh, bar=p.bar, th=p.th;
  if(!sh||!bar||!th||!bar.classList.contains('on')) return;
  var H=bar.clientHeight, thH=th.offsetHeight||46;
  var max=sh.scrollHeight-sh.clientHeight;
  var frac=max>0?Math.max(0,Math.min(1,sh.scrollTop/max)):0;
  var y=Math.round(frac*Math.max(0,H-thH));
  th.style.transform='translate3d(0,'+y+'px,0)';
  SCRUB.frac=frac; SCRUB.thumbY=y; SCRUB.trackH=H; SCRUB.thumbH=thH;
  if(SCRUB.drag) scrubTipMove();
}
function scrubTipMove(){
  var p=scrubParts(), bar=p.bar, tip=p.tip; if(!bar||!tip) return;
  var r=bar.getBoundingClientRect();
  var cy=r.top+(SCRUB.thumbY||0)+(SCRUB.thumbH||46)/2;
  var th=tip.offsetHeight||54, vh=window.innerHeight;
  var top=Math.max(8,Math.min(vh-th-8,Math.round(cy-th/2)));
  tip.style.top=top+'px';
  tip.style.right=Math.round(window.innerWidth-r.left+8)+'px';
}
function scrubTipShow(){
  var p=scrubParts(), sh=p.sh, tip=p.tip; if(!sh||!tip) return;
  if(!SCRUB.pages.length && !scrubMeasure()) return;
  var hd=sh.querySelector('.sheet-hd'), hdr=hd?hd.getBoundingClientRect().height:0;
  var y=sh.scrollTop+hdr+8, idx=0, tops=SCRUB.tops, i;
  for(i=0;i<tops.length;i++){ if(tops[i]<=y) idx=i; else break; }
  var pg=SCRUB.pages[idx]; if(!pg) return;
  var tEl=$('#scrubTipT'), pEl=$('#scrubTipP');
  if(tEl) tEl.textContent=scrubLabel(pg,idx);
  if(pEl) pEl.textContent=scrubPageNo(pg,idx);
  tip.classList.add('on'); tip.setAttribute('aria-hidden','false');
  scrubTipMove();
}
function scrubSeek(clientY){
  var p=scrubParts(), sh=p.sh, bar=p.bar; if(!sh||!bar) return;
  var r=bar.getBoundingClientRect(), H=r.height, thH=SCRUB.thumbH||46;
  var f=(clientY-r.top-thH/2)/Math.max(1,H-thH);
  f=Math.max(0,Math.min(1,f));
  var max=sh.scrollHeight-sh.clientHeight;
  sh.scrollTop=Math.round(f*Math.max(0,max));
  scrubUpdate();
  scrubTipShow();
}
function scrubDown(e){
  var p=scrubParts(), bar=p.bar; if(!bar||!bar.classList.contains('on')) return;
  if(e.pointerType==='mouse' && e.button!==0) return;
  SCRUB.drag=true; SCRUB.pid=(e.pointerId!=null?e.pointerId:null);
  bar.classList.add('active');
  try{ if(e.pointerId!=null&&bar.setPointerCapture) bar.setPointerCapture(e.pointerId); }catch(err){}
  if(e.preventDefault) e.preventDefault();
  scrubMeasure();
  scrubSeek(e.clientY);
}
function scrubMove(e){
  if(!SCRUB.drag) return;
  if(SCRUB.pid!=null && e.pointerId!==SCRUB.pid) return;
  if(e.preventDefault) e.preventDefault();
  scrubSeek(e.clientY);
}
function scrubUp(e){
  if(!SCRUB.drag) return;
  SCRUB.drag=false; SCRUB.pid=null;
  var p=scrubParts();
  if(p.bar){
    p.bar.classList.remove('active');
    try{ if(e&&e.pointerId!=null&&p.bar.releasePointerCapture) p.bar.releasePointerCapture(e.pointerId); }catch(err){}
  }
  if(p.tip){ p.tip.classList.remove('on'); p.tip.setAttribute('aria-hidden','true'); }
}
function scrubOnScroll(){ if(!SCRUB.drag) scrubUpdate(); }
function scrubRefresh(){ if(SCRUB.on){ scrubMeasure(); scrubUpdate(); } }
function scrubShow(){
  var p=scrubParts(); if(!p.bar||!p.host) return;
  var bv=$('#admBookView'); if(bv&&bv.style.display==='none') return;
  if(!p.host.querySelector('.pg')) return;
  p.bar.classList.add('on'); p.bar.setAttribute('aria-hidden','false');
  SCRUB.on=true;
  scrubMeasure(); scrubUpdate();
  if(document.fonts&&document.fonts.ready) document.fonts.ready.then(function(){ scrubRefresh(); });
}
function scrubHide(){
  var p=scrubParts();
  if(p.bar){ p.bar.classList.remove('on'); p.bar.classList.remove('active'); p.bar.setAttribute('aria-hidden','true'); }
  if(p.tip){ p.tip.classList.remove('on'); p.tip.setAttribute('aria-hidden','true'); }
  SCRUB.on=false; SCRUB.drag=false; SCRUB.pid=null;
}
function initBookScrub(){
  var bar=$('#bookScrub'), sh=$('#adminSheet');
  if(!bar||!sh) return;
  bar.addEventListener('pointerdown',scrubDown);
  bar.addEventListener('pointermove',scrubMove);
  bar.addEventListener('pointerup',scrubUp);
  bar.addEventListener('pointercancel',scrubUp);
  bar.addEventListener('lostpointercapture',function(e){ if(SCRUB.drag) scrubUp(e); });
  sh.addEventListener('scroll',scrubOnScroll,{passive:true});
  window.addEventListener('resize',function(){ if(SCRUB.on&&!SCRUB.drag){ scrubMeasure(); scrubUpdate(); } });
  window.addEventListener('orientationchange',function(){ setTimeout(function(){ if(SCRUB.on){ scrubMeasure(); scrubUpdate(); } },250); });
}

/* =====================================================================
   v91 · 단편 사주 결과 우측 퀵 이동 스크러버 (#resScrub)
   — 리포트(#bookScrub)와 같은 한지·금빛 톤. 결과 화면의 장(.ch)을
     오르내릴 때 오른쪽 가장자리의 바를 누르거나 끌면 실시간으로 옮겨 가고,
     손잡이 왼쪽 말풍선에 "3 · 새는 곳"처럼 현재 장 이름이 뜬다.
   ===================================================================== */
var RSCRUB={on:false,drag:false,pid:null,secs:[],tops:[],thumbY:0,thumbH:44,tipT:null};
function rscrubParts(){ return {bar:$('#resScrub'),th:$('#resScrubThumb'),tip:$('#resScrubTip')}; }
function rscrubActive(){
  var sh=$('#adminSheet'); if(sh&&sh.classList.contains('on')) return false;
  if(document.body&&document.body.classList.contains('lock')) return false;
  var rv=$('#resultView'); if(!rv) return false;
  if(!rv.querySelector('.ch')) return false;
  if(!rv.offsetWidth && !rv.offsetHeight) return false;
  var st=window.getComputedStyle(rv);
  if(st.display==='none'||st.visibility==='hidden') return false;
  var r=rv.getBoundingClientRect(), vh=window.innerHeight;
  if(r.bottom<20 || r.top>vh-20) return false;
  return true;
}
function rscrubMeasure(){
  var p=rscrubParts(); if(!p.bar) return false;
  var secs=[], all=$$('#resultView .ch');
  for(var i=0;i<all.length;i++){ if(all[i].offsetHeight>0) secs.push(all[i]); }
  if(!secs.length) return false;
  var tops=[];
  for(i=0;i<secs.length;i++) tops.push(Math.round(secs[i].getBoundingClientRect().top+window.pageYOffset));
  RSCRUB.secs=secs; RSCRUB.tops=tops;
  var top=122;
  var hd=document.querySelector('.hd');
  if(hd&&hd.offsetHeight>0) top=hd.offsetHeight+10;
  var tabs=$('#chTabs');
  if(tabs&&tabs.offsetHeight>0) top=Math.max(top,112+tabs.offsetHeight+8);
  top=Math.min(top,Math.round(window.innerHeight*0.46));
  RSCRUB.headH=top;
  p.bar.style.top=Math.round(top)+'px';
  p.bar.style.bottom='22px';
  return true;
}
function rscrubUpdate(){
  var p=rscrubParts(), bar=p.bar, th=p.th;
  if(!bar||!th||!bar.classList.contains('on')) return;
  var H=bar.clientHeight, thH=th.offsetHeight||44;
  var y0=RSCRUB.tops[0]||0, y1=RSCRUB.tops[RSCRUB.tops.length-1]||y0;
  var f=y1>y0?(window.pageYOffset-y0)/(y1-y0):0;
  f=Math.max(0,Math.min(1,f));
  var y=Math.round(f*Math.max(0,H-thH));
  th.style.transform='translate3d(0,'+y+'px,0)';
  RSCRUB.thumbY=y; RSCRUB.trackH=H; RSCRUB.thumbH=thH;
  if(RSCRUB.drag) rscrubTipMove();
}
function rscrubCurrent(){
  var cur=window.pageYOffset+(RSCRUB.headH||150)+24, idx=0, tops=RSCRUB.tops;
  for(var i=0;i<tops.length;i++){ if(tops[i]<=cur) idx=i; else break; }
  return idx;
}
function rscrubTipMove(){
  var p=rscrubParts(), bar=p.bar, tip=p.tip; if(!bar||!tip) return;
  var r=bar.getBoundingClientRect();
  var cy=r.top+(RSCRUB.thumbY||0)+(RSCRUB.thumbH||44)/2;
  var th=tip.offsetHeight||52, vh=window.innerHeight;
  tip.style.top=Math.max(8,Math.min(vh-th-8,Math.round(cy-th/2)))+'px';
  tip.style.right=Math.round(window.innerWidth-r.left+8)+'px';
}
function rscrubTipShow(){
  var p=rscrubParts(), tip=p.tip; if(!tip) return;
  var idx=rscrubCurrent(), chs=window.__chapters||[], ch=chs[idx];
  var tEl=$('#resScrubTipT'), pEl=$('#resScrubTipP');
  if(tEl) tEl.textContent=(idx+1)+' · '+(ch?shortTitle(ch.title):'');
  if(pEl) pEl.textContent='전체 '+(chs.length||RSCRUB.secs.length)+'장 중 '+(idx+1)+'장';
  tip.classList.add('on'); tip.setAttribute('aria-hidden','false');
  rscrubTipMove();
}
function rscrubTipHide(){
  var p=rscrubParts(); if(p.tip){ p.tip.classList.remove('on'); p.tip.setAttribute('aria-hidden','true'); }
}
function rscrubSeek(clientY){
  var p=rscrubParts(), bar=p.bar; if(!bar) return;
  var r=bar.getBoundingClientRect(), H=r.height, thH=RSCRUB.thumbH||44;
  var f=(clientY-r.top-thH/2)/Math.max(1,H-thH);
  f=Math.max(0,Math.min(1,f));
  var y0=RSCRUB.tops[0]||0, y1=RSCRUB.tops[RSCRUB.tops.length-1]||y0;
  var root=document.documentElement;
  try{ root.classList.add('gliding'); }catch(err){}
  window.scrollTo(0,Math.round(y0+f*(y1-y0)));
  try{ root.classList.remove('gliding'); }catch(err){}
  rscrubUpdate(); rscrubTipShow();
}
function rscrubDown(e){
  var p=rscrubParts(), bar=p.bar; if(!bar||!bar.classList.contains('on')) return;
  if(e.pointerType==='mouse' && e.button!==0) return;
  RSCRUB.drag=true; RSCRUB.pid=(e.pointerId!=null?e.pointerId:null);
  bar.classList.add('active');
  try{ if(e.pointerId!=null&&bar.setPointerCapture) bar.setPointerCapture(e.pointerId); }catch(err){}
  if(e.preventDefault) e.preventDefault();
  rscrubMeasure();
  rscrubSeek(e.clientY);
}
function rscrubMove(e){
  if(!RSCRUB.drag) return;
  if(RSCRUB.pid!=null && e.pointerId!==RSCRUB.pid) return;
  if(e.preventDefault) e.preventDefault();
  rscrubSeek(e.clientY);
}
function rscrubUp(e){
  if(!RSCRUB.drag) return;
  RSCRUB.drag=false; RSCRUB.pid=null;
  var p=rscrubParts();
  if(p.bar){ p.bar.classList.remove('active');
    try{ if(e&&e.pointerId!=null&&p.bar.releasePointerCapture) p.bar.releasePointerCapture(e.pointerId); }catch(err){} }
  rscrubTipHide();
}
function rscrubShow(){
  if(!rscrubActive()){ rscrubHide(); return; }
  if(!rscrubMeasure()){ rscrubHide(); return; }
  var p=rscrubParts(); if(!p.bar) return;
  p.bar.classList.add('on'); p.bar.setAttribute('aria-hidden','false');
  RSCRUB.on=true;
  rscrubUpdate();
  if(document.fonts&&document.fonts.ready) document.fonts.ready.then(function(){ if(RSCRUB.on&&!RSCRUB.drag){ rscrubMeasure(); rscrubUpdate(); } });
}
function rscrubHide(){
  var p=rscrubParts();
  if(p.bar){ p.bar.classList.remove('on'); p.bar.classList.remove('active'); p.bar.setAttribute('aria-hidden','true'); }
  rscrubTipHide();
  RSCRUB.on=false; RSCRUB.drag=false; RSCRUB.pid=null;
  if(RSCRUB.tipT){ clearTimeout(RSCRUB.tipT); RSCRUB.tipT=null; }
}
function rscrubOnScroll(){
  if(!RSCRUB.on){ if(rscrubActive()) rscrubShow(); return; }
  if(!rscrubActive()){ rscrubHide(); return; }
  /* v104 · 일반 스크롤(window scroll)에서는 말풍선을 띄우지 않는다 —
     스크롤러 손잡이를 직접 누르거나 끌고 있을 때(rscrubDown/Seek)만 보이고,
     손을 떼면 rscrubUp에서 즉시 사라진다. */
  if(!RSCRUB.drag){
    rscrubUpdate();
    if(RSCRUB.tipT){ clearTimeout(RSCRUB.tipT); RSCRUB.tipT=null; }
    rscrubTipHide();
  }
}
function initResScrub(){
  var bar=$('#resScrub'); if(!bar) return;
  bar.addEventListener('pointerdown',rscrubDown);
  bar.addEventListener('pointermove',rscrubMove);
  bar.addEventListener('pointerup',rscrubUp);
  bar.addEventListener('pointercancel',rscrubUp);
  bar.addEventListener('lostpointercapture',function(e){ if(RSCRUB.drag) rscrubUp(e); });
  window.addEventListener('scroll',rscrubOnScroll,{passive:true});
  window.addEventListener('resize',function(){ if(RSCRUB.on&&!RSCRUB.drag){ rscrubMeasure(); rscrubUpdate(); } });
  window.addEventListener('orientationchange',function(){ setTimeout(function(){ if(RSCRUB.on&&!RSCRUB.drag){ rscrubMeasure(); rscrubUpdate(); } },250); });
}

function openBook(o,mode,after){
  if(!o) return;
  mode=(mode==='admin'&&ADMIN_OK)?'admin':'cust';
  setSheetMode(mode);
  openSheet();
  var inp=entryToInput(o);
  var R;
  try{ R=S.computeSaju(inp); }catch(e){ alert('원국을 계산하지 못했습니다.'); return; }
  inp.ctx.R=R;
  curBookName=o.name||inp.name||'고객';
  $('#admListView').style.display=(mode==='admin')?'block':'none';
  $('#admBookView').style.display='block';
  var host=$('#wl2-book');
  host.innerHTML='<p style="color:#c9bda6">책자를 조판하는 중입니다…</p>';
  var sh=$('#adminSheet'); sh.scrollTop=0;
  scrubHide();
  setTimeout(function(){
    try{
      var res=window.BOOK.build(R,inp,curBookName);
      host.innerHTML=res.html;
      wrapParens(host);
      bindToc(host);
      if(window.BOOK&&window.BOOK.fit){
        window.BOOK.fit(host);
        if(document.fonts&&document.fonts.ready) document.fonts.ready.then(function(){ window.BOOK.fit(host); scrubRefresh(); });
        setTimeout(function(){ window.BOOK.fit(host); scrubRefresh(); },900);
      }
      var dtx=inp.y?(inp.y+'.'+pad2(inp.m)+'.'+pad2(inp.d)):String(o.date||'');
      $('#admBookMeta').innerHTML='<b style="color:#ecd6a6">'+esc(curBookName)+'</b> · '+dtx+' · '+(inp.hasTime?hourLabel(inp.hourIndex):'시간 모름')+' · '+
        'A4 '+res.pages+'장 · 원국 '+S.STEM_KO[R.dStem]+S.BR_KO[R.dBranch]+'일주';
      scrubShow();
      if(typeof after==='function') setTimeout(after,60);
    }catch(ex){
      host.innerHTML='<p style="color:#e79a72">책자를 만들지 못했습니다: '+esc(ex.message)+'</p>';
      if(window.console) console.error(ex);
    }
  },40);
}
/* =====================================================================
   v88 · 고객 다시 보기 — ?order=주문번호&token=토큰
   서버 DB가 연결돼 있으면 get-order 로, 아니면 이 기기 기록에서 찾는다.
   ===================================================================== */
function handleOrderLink(){
  var p={};
  try{
    (location.search||'').replace(/^\?/,'').split('&').forEach(function(kv){
      if(!kv) return;
      var i=kv.indexOf('='); if(i<0) return;
      try{ p[decodeURIComponent(kv.slice(0,i))]=decodeURIComponent(kv.slice(i+1).replace(/\+/g,' ')); }catch(e){}
    });
  }catch(e){ return false; }
  if(!p.order) return false;
  /* 주소창에서 결제 복귀 파라미터와 섞이지 않게 정리 */
  try{ history.replaceState(null,'',location.pathname+'?order='+encodeURIComponent(p.order)+'&token='+encodeURIComponent(p.token||'')); }catch(e){}
  openReturn(p.order,p.token||'');
  return true;
}
function openReturn(id,token){
  if(SERVER_ON){
    fnPost('get-order',{id:String(id),token:String(token)}).then(function(d){
      if(d&&d.order) showReturned(d.order); else showReturnError();
    }).catch(showReturnError);
    return;
  }
  var list=orders(), o=null, i;
  for(i=0;i<list.length;i++){ if(String(list[i].id)===String(id)){ o=list[i]; break; } }
  if(!o||!o.access_token||String(o.access_token)!==String(token)){ showReturnError(); return; }
  showReturned(o);
}
function showReturnError(){
  hideLoading();
  var rv=$('#resultView');
  if(!rv) return;
  rv.innerHTML='<div class="panel rv-err"><h3>링크를 열 수 없습니다</h3>'+
    '<p class="ph">주소가 잘렸거나, 이 기기에 그 주문이 남아 있지 않습니다.<br>결제하실 때 받은 링크를 다시 확인해 주세요.</p>'+
    '<button type="button" class="btn btn-line btn-block" data-return-home>처음으로</button></div>';
  var b=$('[data-return-home]',rv);
  if(b) b.addEventListener('click',function(){ try{ location.href=location.pathname; }catch(e){} });
  try{ setTrack('read'); var y=rv.getBoundingClientRect().top+window.pageYOffset-146; window.scrollTo({top:y,behavior:'smooth'}); }catch(e){}
}
function showReturned(o){
  o=normalizeOrder(o)||o;
  var saju=o.saju_input||{};
  if(o.product_type==='theme'){
    var inp=inputOf(saju);
    if(!inp.y||!inp.m||!inp.d){ showReturnError(); return; }
    try{
      var R=S.computeSaju(inp); inp.ctx=inp.ctx||{}; inp.ctx.R=R;
      state.R=R; state.input=inp;
      state.theme=inp.theme||'general'; state.tab=inp.tab||'general';
      if(!CT.THEMES[state.theme]) state.theme='general';
      if(CT.THEMES[state.theme].tabs.indexOf(state.tab)<0) state.tab=CT.THEMES[state.theme].tabs[0];
      $$('.tp-card').forEach(function(b){
        var on=b.getAttribute('data-theme')===state.theme;
        b.classList.toggle('on',on); b.setAttribute('aria-selected',on?'true':'false');
      });
      renderTabs();
      renderResult(R,inp);
      setTrack('read');
      unlockReading('return');
      showReturnCard(o);
      try{ var rv=$('#resultView'); var y=rv.getBoundingClientRect().top+window.pageYOffset-146; window.scrollTo({top:y,behavior:'smooth'}); }catch(e){}
    }catch(e){ if(window.console) console.error(e); showReturnError(); }
    return;
  }
  lastOrder=o;
  if(window.SJ_MEMBER && !window.SJ_MEMBER.isUnlocked(o)){ showReportWaiting(o); return; }
  openBook(orderAsEntry(o),'cust');
}
function showReportWaiting(o){
  var M=window.SJ_MEMBER||null;
  var at=M?M.unlockTimeText(o):'';
  var left=M?M.remainText(o):'곧 열립니다';
  var rv=$('#resultView'); if(!rv) return;
  rv.innerHTML='<div class="panel rv-err"><h3>인생사주 리포트를 준비하고 있습니다</h3>'+
    '<p class="ph">자동 분석·조판 후 <b>1시간 내</b> 입력하신 메일로 발송해 드립니다.<br>발송되는 시점부터 이 화면에서도 열람하실 수 있습니다.</p>'+
    '<div class="mp-ord" style="text-align:left;margin:12px auto 14px;max-width:340px"><div class="prod"><b>인생사주 리포트</b><span class="st wait">발송 대기중</span></div>'+
    '<span class="who">'+esc(o.buyer_name||(o.saju_input&&o.saju_input.name)||'')+' · 열람 예정 '+(at?('약 <b>'+at+'</b>'):'약 30분 후')+'</span>'+
    '<span class="m" data-wait-left>'+esc(left)+'</span></div>'+
    '<button type="button" class="btn btn-gold btn-block" data-wait-check>지금 확인하기</button>'+
    '<button type="button" class="btn btn-line btn-block" style="margin-top:8px" data-wait-mp>마이페이지에서 보기</button></div>';
  tidyText(rv);
  var ck=$('[data-wait-check]',rv); if(ck) ck.addEventListener('click',function(){ if(window.SJ_MEMBER&&window.SJ_MEMBER.isUnlocked(o)) openCustomerReport(); else { var el=$('[data-wait-left]',rv); if(el) el.textContent=window.SJ_MEMBER?window.SJ_MEMBER.remainText(o):''; } });
  var mp=$('[data-wait-mp]',rv); if(mp) mp.addEventListener('click',function(){ openMyPage(); });
  try{ setTrack('read'); var y=rv.getBoundingClientRect().top+window.pageYOffset-146; window.scrollTo({top:y,behavior:'smooth'}); }catch(e){}
  setTimeout(function(){
    var el=$('[data-wait-left]');
    if(el&&window.SJ_MEMBER&&!window.SJ_MEMBER.isUnlocked(o)) el.textContent=window.SJ_MEMBER.remainText(o)||'곧 열립니다';
  },30000);
}
function openCustomerReport(after){
  var o=lastOrder||orders().filter(function(x){ return !window.SJ_MEMBER||!window.SJ_MEMBER.isTestOrder(x); })[0];
  if(!o){ alert('신청 내역을 찾지 못했습니다. 신청 완료 화면에서 다시 열어주세요.'); return; }
  if(o.product_type==='life' && window.SJ_MEMBER && !window.SJ_MEMBER.isUnlocked(o)){ showReportWaiting(o); return; }
  openBook(o,'cust',after);
}

/* ---------------- PDF 파일 다운로드 ---------------- */
/* html2canvas 글자 처짐 보정 -------------------------------------------------
   html2canvas는 알약(배지)·표 칸처럼 상자 높이가 글줄보다 큰 곳에서 글자를 상자
   아래쪽에 붙여서 그린다(아이폰·안드로이드·PC 모두). 어긋나는 정도가 기기·글꼴마다
   달라서, PDF를 만들기 직전에 이 기기에서 한 번 재어 보고 그만큼 글자만 위로 올린다.
   화면(미리보기)의 DOM은 건드리지 않고, html2canvas가 복사한 지면에만 적용한다. */
var PDF_FX={pill:0,cell:0};
function fxTextRows(cv,box,scale){
  try{
    var x=Math.max(0,Math.round(box.x*scale)), y=Math.max(0,Math.round(box.y*scale));
    var w=Math.max(1,Math.round(box.w*scale)), h=Math.max(1,Math.round(box.h*scale));
    var ctx=cv.getContext('2d');
    if(!ctx) return null;
    var d=ctx.getImageData(x,y,w,h).data, top=-1, bot=-1;
    for(var j=0;j<h;j++){
      var dark=false;
      for(var i=0;i<w;i++){
        var p=(j*w+i)*4;
        if((d[p]+d[p+1]+d[p+2])/3<150){ dark=true; break; }
      }
      if(dark){ if(top<0) top=j; bot=j; }
    }
    if(top<0) return null;
    return {top:top, bot:h-1-bot};
  }catch(e){ return null; }
}
function fxShift(m,scale){
  if(!m) return 0;
  var s=(m.bot-m.top)/(2*scale);           /* 글자를 s(음수)만큼 올리면 위·아래 여백이 같아진다 */
  s=Math.round(s*10)/10;
  return Math.max(-24,Math.min(0,s));
}
function calibratePdfText(scale){
  return new Promise(function(res){
    var host=$('#wl2-book');
    if(!host||!window.html2canvas||!host.querySelector('.pg')){ res(PDF_FX); return; }
    var probe=document.createElement('div');
    probe.className='pg';
    probe.style.cssText='position:absolute;left:-4000px;top:0;width:210mm;height:295mm;z-index:-1;';
    probe.innerHTML='<div class="pg-bd">'+
      '<div style="margin:4mm 0 6mm"><span class="tag">가나다</span><span class="tag navy">라마바</span></div>'+
      '<table style="width:90mm;margin:0"><tr><td style="height:13mm">가나다라</td><td style="height:13mm">마바사</td></tr></table>'+
      '</div>';
    host.appendChild(probe);
    var finished=false, tmr=setTimeout(function(){ done(); },5000);
    function done(){
      if(finished) return; finished=true; clearTimeout(tmr);
      try{ if(probe.parentNode) probe.parentNode.removeChild(probe); }catch(e){}
      res(PDF_FX);
    }
    function run(){
      if(finished) return;
      var pr, pillBox, cellBox;
      try{
        pr=probe.getBoundingClientRect();
        var tag=probe.querySelector('.tag'), cell=probe.querySelector('td');
        if(!tag||!cell){ done(); return; }
        var tr=tag.getBoundingClientRect(), cr=cell.getBoundingClientRect();
        pillBox={x:tr.x-pr.x,y:tr.y-pr.y,w:tr.width,h:tr.height};
        cellBox={x:cr.x-pr.x,y:cr.y-pr.y,w:cr.width,h:cr.height};
      }catch(e){ done(); return; }
      var call;
      try{
        call=window.html2canvas(probe,{scale:scale,backgroundColor:'#FDFBF7',useCORS:true,allowTaint:false,
          logging:false,removeContainer:true,imageTimeout:3500,
          ignoreElements:pdfIgnoreOutside(probe)});
      }catch(e){ done(); return; }
      call.then(function(cv){
        if(finished) return;
        try{
          var a=fxShift(fxTextRows(cv,pillBox,scale),scale);
          var b=fxShift(fxTextRows(cv,cellBox,scale),scale);
          if(a) PDF_FX.pill=a;
          if(b) PDF_FX.cell=b;
        }catch(e){}
        done();
      }).catch(function(){ done(); });
    }
    try{
      fontsReady(1200).then(run).catch(function(){ done(); });
    }catch(e){ done(); }
  });
}
function fxWrapText(el,shift){
  if(!el||!shift) return;
  try{
    if(!el.firstChild) return;
    if(el.querySelector(':scope > .fx')) return;
    if(el.querySelector('table,div,p,ul,ol,h1,h2,h3')) return;   /* 표 안의 표·블록은 건드리지 않는다 */
    var s=document.createElement('span');
    s.className='fx';
    s.style.cssText='position:relative;top:'+shift+'px';
    while(el.firstChild) s.appendChild(el.firstChild);
    el.appendChild(s);
  }catch(e){}
}
function fxApplyClone(doc){
  try{
    var root=doc.getElementById('wl2-book'); if(!root) return;
    var tags=root.querySelectorAll('.pg .tag'), cells=root.querySelectorAll('.pg th, .pg td'), i;
    for(i=0;i<tags.length;i++) fxWrapText(tags[i],PDF_FX.pill);
    for(i=0;i<cells.length;i++) fxWrapText(cells[i],PDF_FX.cell);
  }catch(e){}
}
var pdfLibsReady=null;
function loadFirst(urls){
  return new Promise(function(res,rej){
    var i=0;
    function next(){
      if(i>=urls.length){ rej(new Error('load fail')); return; }
      var s=document.createElement('script');
      s.src=urls[i++]; s.async=true;
      s.onload=function(){ res(true); };
      s.onerror=function(){ try{ s.parentNode.removeChild(s); }catch(e){} next(); };
      document.head.appendChild(s);
    }
    next();
  });
}
function loadPdfLibs(){
  if(pdfLibsReady) return pdfLibsReady;
  pdfLibsReady=new Promise(function(res,rej){
    var h2c=window.html2canvas?Promise.resolve(true):loadFirst([
      'https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js',
      'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js',
      'https://unpkg.com/html2canvas@1.4.1/dist/html2canvas.min.js']);
    h2c.then(function(){
      if(window.jspdf) return true;
      return loadFirst([
        'https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js',
        'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js',
        'https://unpkg.com/jspdf@2.5.1/dist/jspdf.umd.min.js']);
    }).then(function(){
      if(!window.html2canvas||!window.jspdf) throw new Error('pdf lib');
      res(true);
    }).catch(rej);
  });
  return pdfLibsReady;
}
function progOn(t,s){
  var el=$('#pdfProg'); if(!el) return;
  el.classList.add('on'); el.setAttribute('aria-hidden','false');
  prog(t,0,s);
}
function prog(t,p,s){
  if($('#pdfProgT')&&t!=null) $('#pdfProgT').textContent=t;
  if(typeof p==='number'&&$('#pdfProgBar')) $('#pdfProgBar').style.width=Math.round(Math.max(0,Math.min(1,p))*100)+'%';
  if(s!=null&&$('#pdfProgS')) $('#pdfProgS').textContent=s;
}
function progOff(){
  var el=$('#pdfProg'); if(!el) return;
  el.classList.remove('on'); el.setAttribute('aria-hidden','true');
}
function safeName(n){
  return String(n||'고객').replace(/[\\/:*?"<>|]/g,'').replace(/\s+/g,'').slice(0,24)||'고객';
}
function reportTitleOf(n){
  var k=safeName(n).replace(/[\r\n\t]+/g,' ').replace(/\s+/g,' ').trim();
  if(!k||k==='고객'||k==='당신') return '인생의 봄날 리포트';
  return k+'님 인생의 봄날 리포트';
}
var _baseDocTitle=(typeof document!=='undefined'&&document.title)?document.title:'';
if(typeof window!=='undefined'&&window.addEventListener){
  window.addEventListener('beforeprint',function(){ try{ document.title=reportTitleOf(typeof curBookName!=='undefined'?curBookName:''); }catch(e){} });
  window.addEventListener('afterprint',function(){ try{ if(_baseDocTitle) document.title=_baseDocTitle; }catch(e){} });
}
function downloadBookPdf(){
  var host=$('#wl2-book');
  if(!host||!host.querySelector('.pg')){ alert('리포트를 먼저 열어주세요.'); return; }
  if(host.getAttribute('data-busy')==='1') return;
  host.setAttribute('data-busy','1');
  progOn('PDF 준비 중…','A4 지면을 한 장씩 그립니다. 잠시만 기다려 주세요.');
  loadPdfLibs().then(function(){
    return makePdf(host,curBookName);
  }).then(function(){
    host.removeAttribute('data-busy');
  }).catch(function(e){
    host.removeAttribute('data-busy');
    if(window.console) console.error('pdf',e);
    var at=(e&&e.pdfPage)?(' · '+(e.pdfPage)+'/'+(e.pdfTotal||'?')+'쪽에서 멈췄습니다'):'';
    prog('PDF를 만들지 못했습니다'+at,0,'휴대폰 메모리가 부족했을 수 있습니다. 잠시 뒤 다시 시도하시거나, 위의 [인쇄하기]로 저장해 주세요.');
    var tb=document.querySelector('#admBookView .pdf-toolbar');
    if(tb&&tb.scrollIntoView){ try{ tb.scrollIntoView({block:'center'}); }catch(e2){ tb.scrollIntoView(); } }
    setTimeout(progOff,6000);
  });
}
function fontsReady(ms){
  return new Promise(function(res){
    var done=false, t=setTimeout(function(){ if(!done){ done=true; res(false); } },ms||1500);
    function fin(){ if(done) return; done=true; clearTimeout(t); res(true); }
    try{
      if(document.fonts&&document.fonts.ready) document.fonts.ready.then(fin,fin);
      else fin();
    }catch(e){ fin(); }
  });
}
function pdfIgnoreOutside(scope){
  return function(el){
    if(!el||el===scope) return false;
    try{
      if(!document.body||!document.body.contains(el)) return false;
      if(scope.contains&&scope.contains(el)) return false;
      if(el.contains&&el.contains(scope)) return false;
    }catch(e){ return false; }
    return true;
  };
}
/* 한 장을 그린다. 8초 안에 끝나지 않으면 멈춘 것으로 보고 PDF를 중단한다. */
function renderPageOnce(page,scale){
  return new Promise(function(res,rej){
    var done=false;
    var tmr=setTimeout(function(){
      if(done) return; done=true;
      var e=new Error('page timeout'); e.pdfTimeout=true; rej(e);
    },8000);
    function ok(cv){ if(done) return; done=true; clearTimeout(tmr); res(cv); }
    function bad(e){ if(done) return; done=true; clearTimeout(tmr); rej(e||new Error('page render')); }
    var opts={
      scale:scale,
      backgroundColor:'#FDFBF7',
      useCORS:true,
      allowTaint:false,
      logging:false,
      removeContainer:true,
      imageTimeout:3500,
      /* 이 지면 밖(랜딩 화면·다른 쪽·진행 카드)은 복제하지 않는다 — 아이폰이 여기서 멈춘다.
         단 head의 스타일·폰트 링크는 반드시 남긴다(지우면 지면이 CSS 없이 조판된다). */
      ignoreElements:pdfIgnoreOutside(page),
      onclone:function(doc){ fxApplyClone(doc); }
    };
    try{ window.html2canvas(page,opts).then(ok).catch(bad); }catch(e){ bad(e); }
  });
}
function isIOSDevice(){
  try{
    return /iPad|iPhone|iPod/.test(navigator.userAgent||'')||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  }catch(e){ return false; }
}
function isInAppBrowser(){
  try{ return /KAKAOTALK|NAVER|DaumApps|Instagram|FBAN|FBAV|Line\/|MicroMessenger/i.test(navigator.userAgent||''); }catch(e){ return false; }
}
function showPdfFallbackLink(url,filename){
  var note=$('#pdfNote'); if(!note) return;
  var msg=isInAppBrowser()
    ? '인앱 브라우저에서는 자동 저장이 막힐 수 있습니다. <a href="'+url+'" target="_blank" rel="noopener">PDF 열기</a>를 눌러 저장하거나 Safari/Chrome에서 다시 받아 주세요.'
    : '저장이 시작되지 않으면 <a href="'+url+'" target="_blank" rel="noopener">PDF 열기</a>를 눌러 저장해 주세요.';
  note.innerHTML=msg;
}
function savePdfFile(doc,filename){
  if(isIOSDevice()||isInAppBrowser()){
    var blob=doc.output('blob');
    var url=URL.createObjectURL(blob);
    try{
      var a=document.createElement('a');
      a.href=url; a.download=filename; a.rel='noopener'; a.style.display='none';
      document.body.appendChild(a); a.click();
      setTimeout(function(){ try{ if(a.parentNode) a.parentNode.removeChild(a); }catch(e){} },60000);
    }catch(e){}
    showPdfFallbackLink(url,filename);
    return;
  }
  doc.save(filename);
}
function makePdf(host,name){
  return new Promise(function(resolve,reject){
    var pages=[].slice.call(host.querySelectorAll('.pg'));
    var total=pages.length;
    if(!total){ reject(new Error('empty book')); return; }
    var jsPDF=window.jspdf.jsPDF;
    var doc=new jsPDF({orientation:'portrait',unit:'mm',format:'a4',compress:true});
    var scale=(window.innerWidth<560)?1.15:1.5;
    var i=0, restored=false, k;
    host.classList.add('pdf-shot');
    /* v102 · PDF 저장 중에는 문서 제목도 리포트 이름으로 — 인쇄/저장 기본 파일명이 된다 */
    var _pdfTitle0=document.title;
    try{ document.title=reportTitleOf(name); }catch(e){}
    /* 지금 그리는 한 장만 문서에 남긴다. 나머지는 떼어 두었다가 끝나면 제자리로 되돌린다. */
    var parked=document.createDocumentFragment();
    var parkedNow=false;
    function parkPages(){
      if(parkedNow) return; parkedNow=true;
      for(k=0;k<pages.length;k++){ parked.appendChild(pages[k]); }
    }
    function restoreDom(){
      if(restored) return; restored=true;
      for(var j=0;j<pages.length;j++){ try{ host.appendChild(pages[j]); }catch(e){} }
      try{ host.classList.remove('pdf-shot'); }catch(e){}
      try{ if(_pdfTitle0) document.title=_pdfTitle0; }catch(e){}
    }
    function finish(){
      restoreDom();
      prog('파일을 저장하고 있어요…',0.99,'');
      setTimeout(function(){
        var filename=reportTitleOf(name)+'.pdf';
        try{ savePdfFile(doc,filename); }
        catch(e){ reject(e); return; }
        prog('PDF가 저장되었습니다',1,'다운로드 폴더에서 확인해 주세요. 인앱 브라우저에서는 아래 링크로도 열 수 있습니다.');
        setTimeout(progOff,1500);
        resolve(true);
      },140);
    }
    function fail(e){
      restoreDom();
      e=e||new Error('pdf');
      e.pdfPage=i+1; e.pdfTotal=total;
      reject(e);
    }
    function step(){
      if(i>=total){ finish(); return; }
      var sh=$('#adminSheet');
      if(sh&&!sh.classList.contains('on')){ fail(new Error('sheet closed')); return; }
      prog('PDF 생성 중 ('+(i+1)+'/'+total+')…', i/total, '이 화면을 닫지 마세요. 1분 안팎 걸립니다.');
      var page=pages[i];
      try{ host.appendChild(page); }catch(e){ fail(e); return; }
      renderPageOnce(page,scale).then(function(cv){
        var img;
        try{ img=cv.toDataURL('image/jpeg',0.86); }catch(e){ fail(e); return; }
        try{
          if(i>0) doc.addPage('a4','portrait');
          doc.addImage(img,'JPEG',0,0,210,295);
        }catch(e){ fail(e); return; }
        try{ cv.width=0; cv.height=0; }catch(e){}
        try{ parked.appendChild(page); }catch(e){}
        i++;
        setTimeout(step,10);
      }).catch(fail);
    }
    fontsReady(1500).then(function(){ return calibratePdfText(scale); }).then(function(){ parkPages(); setTimeout(step,60); }).catch(fail);
  });
}
/* =====================================================================
   v53 · 우측 서랍 메뉴(≡)
   홈 · 인생사주 리포트 · 5대 테마 아코디언 · 마이페이지 · 문의하기
   ===================================================================== */
var drFocus=null;
function drSyncLock(){
  var any=false;
  ['#drawer','#mpModal','#ctModal','#lgModal'].forEach(function(s){ var e=$(s); if(e&&e.classList.contains('on')) any=true; });
  document.body.classList.toggle('dr-open',any);
}
/* 5대 테마 아코디언 — content.js의 테마·탭 순서를 그대로 따른다 */
function buildDrawerAcc(){
  var box=$('#drAcc');
  if(!box||!window.CT) return;
  var h='';
  for(var k in CT.THEMES){
    var th=CT.THEMES[k];
    h+='<li class="dr-item" data-theme="'+k+'">'+
         '<button type="button" class="dr-theme" aria-expanded="false" aria-controls="drSub-'+k+'">'+
           '<span class="th"><i class="ha" aria-hidden="true">'+(THEME_HA[k]||'')+'</i>'+(th.short||th.name)+'</span>'+
           '<span class="car" aria-hidden="true"></span>'+
         '</button>'+
         '<ul class="dr-subs" id="drSub-'+k+'">'+
           th.tabs.map(function(t){
             return '<li><button type="button" class="dr-sub" data-theme="'+k+'" data-tab="'+t+'" data-dr-sub="1">'+esc(CT.TABS[t].pill||CT.TABS[t].name)+'</button></li>';
           }).join('')+
         '</ul></li>';
  }
  box.innerHTML=h;
}
function drSetAcc(li,open){
  var subs=li.querySelector('.dr-subs'), btn=li.querySelector('.dr-theme');
  if(!subs||!btn) return;
  var was=li.classList.contains('open');
  li.classList.toggle('open',open);
  btn.setAttribute('aria-expanded',open?'true':'false');
  if(open===was) return;
  if(open){
    subs.style.height=subs.scrollHeight+'px';
    var done=function(e){
      if(e&&e.target!==subs) return;
      subs.removeEventListener('transitionend',done);
      if(li.classList.contains('open')) subs.style.height='auto';
    };
    subs.addEventListener('transitionend',done);
  }else{
    subs.style.height=subs.scrollHeight+'px';
    void subs.offsetHeight;
    subs.style.height='0px';
  }
}
/* v112 · 서랍 맨 위 로그인 배너 — 로그아웃: '간편 로그인' + 카카오·네이버·구글 알약 아이콘 3개 / 로그인: 닉네임·이메일·로그아웃만 */
var DRA_KAKAO_SVG='<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="#3A1C1C" d="M12 3C6.48 3 2 6.48 2 10.8c0 2.74 1.62 5.14 4.1 6.54l-.9 3.3c-.08.3.26.54.52.37l3.88-2.6c.78.13 1.58.19 2.4.19 5.52 0 10-3.48 10-7.8S17.52 3 12 3z"/></svg>';
var DRA_NAVER_SVG='<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="#FFFFFF" d="M5 4h4.6L15 13.4V4h4v16h-4.6L9 10.6V20H5z"/></svg>';
var DRA_GOOGLE_SVG='<svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>';
function drAuthHTML(){
  var M=window.SJ_MEMBER||null;
  var mem=(M&&M.get)?M.get():null;
  if(mem){
    var prov=(mem.provider==='naver'||mem.provider==='google')?mem.provider:'kakao';
    var nm=mem.nickname||((M&&M.providerLabel)?M.providerLabel(prov)+' 회원':'회원');
    var em=String(mem.email||'').trim();
    var pic=String(mem.profile_image||mem.avatar_url||mem.picture||mem.profileImage||mem.avatar||'').trim();
    var hasPic=/^https?:\/\//.test(pic);
    var ini=esc(String(nm).slice(0,1));
    /* v113 · 프로필 사진 — 동그란 사진, 못 불러오면(깨진 이미지) 조용히 첫 글자 원으로 */
    var av=hasPic
      ? '<span class="dra-av p-'+prov+' has-pic" aria-hidden="true"><span class="dra-ini">'+ini+'</span><img src="'+esc(pic)+'" alt="" referrerpolicy="no-referrer" onerror="this.parentNode.classList.remove(\'has-pic\');this.remove()"></span>'
      : '<span class="dra-av p-'+prov+'" aria-hidden="true">'+ini+'</span>';
    return '<div class="dra-me">'+
      '<button type="button" class="dra-id" data-dra-me aria-label="마이페이지 열기">'+av+
        '<span class="dra-info"><b class="dra-nm">'+esc(nm)+' 님</b>'+
        (em?'<span class="dra-em">'+esc(em)+'</span>':'')+'</span>'+
      '</button>'+
      '<button type="button" class="dra-out" data-dra-out>로그아웃</button>'+
    '</div>';
  }
  function pill(p, svg, label){
    var ok=!!(M&&M.providerReady&&M.providerReady(p));
    return '<button type="button" class="dra-pill '+p+'" data-dra-login="'+p+'" aria-label="'+label+'"'+(ok?'':' disabled')+'>'+svg+'</button>';
  }
  return '<div class="dra-card">'+
    '<p class="dra-t">로그인하면 언제든 다시 볼 수 있어요</p>'+
    '<p class="dra-lab"><span>간편 로그인</span></p>'+
    '<div class="dra-row" role="group" aria-label="간편 로그인">'+
      pill('kakao', DRA_KAKAO_SVG, '카카오로 로그인')+
      pill('naver', DRA_NAVER_SVG, '네이버로 로그인')+
      pill('google', DRA_GOOGLE_SVG, '구글로 로그인')+
    '</div>'+
  '</div>';
}
function refreshDrawerAuth(){
  var box=$('#drAuth'); if(!box) return;
  box.innerHTML=drAuthHTML();
}
window.SJ_REFRESH_DRAWER=refreshDrawerAuth;
function openDrawer(){
  var dr=$('#drawer'), veil=$('#drVeil'), mb=$('#menuBtn');
  if(!dr) return;
  refreshDrawerAuth();
  drFocus=document.activeElement;
  if(veil){ veil.classList.add('on'); veil.setAttribute('aria-hidden','false'); }
  dr.classList.add('on'); dr.setAttribute('aria-hidden','false');
  if(mb) mb.setAttribute('aria-expanded','true');
  drSyncLock();
  try{ $('#drClose').focus({preventScroll:true}); }catch(e){}
}
function closeDrawer(focusBack){
  var dr=$('#drawer'), veil=$('#drVeil'), mb=$('#menuBtn');
  if(!dr||!dr.classList.contains('on')) return;
  dr.classList.remove('on'); dr.setAttribute('aria-hidden','true');
  if(veil){ veil.classList.remove('on'); veil.setAttribute('aria-hidden','true'); }
  if(mb) mb.setAttribute('aria-expanded','false');
  drSyncLock();
  if(focusBack!==false){
   var to=(drFocus&&drFocus.focus)?drFocus:mb;
   try{ to.focus({preventScroll:true}); }catch(e){}
  }
}
/* 서랍에서 고른 탭으로 바로 이동 — 테마를 세우고 그 탭을 연 뒤 탭 카드로 스크롤 */
function drJump(themeKey,tabKey){
  var th=CT.THEMES[themeKey]; if(!th) return;
  state.theme=themeKey;
  state.tab=(tabKey&&th.tabs.indexOf(tabKey)>=0)?tabKey:th.tabs[0];
  $$('.tp-card').forEach(function(b){
    var on=b.getAttribute('data-theme')===state.theme;
    b.classList.toggle('on',on); b.setAttribute('aria-selected',on?'true':'false');
  });
  var cb=$('#ctxBlock');
  if(cb) cb.style.display=fieldsFor(state.theme,state.tab).ctx?'block':'none';
  renderTabs();
  var rv=$('#resultView'); if(rv) rv.innerHTML=''; if(typeof rscrubHide==='function') rscrubHide();
  setTrack('read');
  setTimeout(function(){
    try{
      /* v55 · 배너를 걷어낸 뒤에는 5대 테마 탭이 상단 바에 가리지 않도록 탭 줄을 기준으로 앉힌다 */
      var tv=$('.v8-pick')||$('.v8-tpanel')||$('#themeView');
      var ty=tv.getBoundingClientRect().top+window.pageYOffset-128;
      window.scrollTo({top:ty<0?0:ty,behavior:'smooth'});
    }catch(e){}
  },90);
}
function drGo(what){
  closeDrawer(false);
  if(what==='home'){
    /* v56d · ‘홈’은 맨 위로 스크롤이 아니라 첫 대문(인트로 영상) 화면을 다시 연다 */
    setTrack('read');
    if(window.GATE&&window.GATE.open){ window.GATE.open(); return; }
    try{ window.scrollTo({top:0,behavior:'smooth'}); }catch(e){ window.scrollTo(0,0); }
  }else if(what==='life'){
    setTrack('life');
  }else if(what==='mypage'){
    openMyPage();
  }else if(what==='contact'){
    openContact();
  }
}
/* ---------------- 마이페이지 ---------------- */
function fmtDay(iso){
  if(!iso) return '-';
  var d=new Date(iso);
  if(isNaN(d.getTime())) return String(iso).replace(/-/g,'.');
  return d.getFullYear()+'.'+pad2(d.getMonth()+1)+'.'+pad2(d.getDate());
}
function mpTabName(o){
  if(!o) return '사주 풀이';
  if(o.product_type!=='theme') return '인생사주 리포트';
  var parts=String(o.theme_key||'').split(':'); var t=parts[1];
  var tab=(t&&CT.TABS[t])?(CT.TABS[t].pill||CT.TABS[t].name):'';
  if(tab) return tab;
  var th=CT.THEMES[parts[0]]; return th?(th.short||th.name):'테마 풀이';
}
function mpThemeOf(o){
  if(!o||o.product_type!=='theme') return '';
  var parts=String(o.theme_key||'').split(':'); var th=CT.THEMES[parts[0]];
  return th?(th.name||th.short||''):'';
}
function mpOwnerLine(o){
  var si=(o&&o.saju_input)||{}, bits=[];
  var nm=si.name||o.buyer_name||''; if(nm) bits.push(nm);
  if(si.y) bits.push(si.y+'.'+pad2(si.m||1)+'.'+pad2(si.d||1));
  else if(o&&o.date) bits.push(String(o.date).replace(/-/g,'.'));
  if(si.gender) bits.push(si.gender==='f'?'여성':'남성');
  return bits.join(' · ')||'사주 정보 없음';
}
function myPageHTML(){
  var M=window.SJ_MEMBER||null;
  var all=orders();
  var os=M?M.cleanOrders(all):all;
  var paid=themeCredit(), em=savedEmail(), ph=savedPhone();
  var h='';
  if(M) h+=M.accountHTML();
  h+='<div class="mp-sec"><h4>내 구매 내역</h4>';
  if(os.length){
    h+=os.map(function(o){
      var bd=M?M.badgeOf(o):{t:stLabel(o.status),c:''};
      var life=(o.product_type==='life');
      var unlocked=(!M)||M.isUnlocked(o);
      var sub=[]; var thNm=mpThemeOf(o); if(thNm) sub.push(thNm);
      sub.push(fmtDay(o.created_at||o.paidAt||o.date));
      var btn;
      if(bd.c==='rf') btn='<button type="button" class="go" disabled>환불 처리됨</button>';
      else if(life&&!unlocked) btn='<button type="button" class="go" disabled>'+esc(M.remainText(o)||'발송 대기중')+'</button>';
      else btn='<button type="button" class="go" data-mp-open="'+esc(o.id||'')+'">'+(life?'리포트 열람':'풀이 다시 보기')+'</button>';
      return '<div class="mp-ord">'+
        '<div class="prod"><b>'+esc(mpTabName(o))+'</b><span class="st '+esc(bd.c)+'">'+esc(bd.t)+'</span></div>'+
        '<span class="who">'+esc(mpOwnerLine(o))+'</span>'+
        '<span class="m">'+esc(sub.join(' · '))+' · '+esc(o.id||'-')+'</span>'+
        '<div class="row"><span class="pr">'+won(o.amount||0)+'</span>'+btn+'</div>'+
      '</div>';
    }).join('');
  }else{
    h+='<p class="mp-empty">아직 구매하신 사주가 없습니다.<br>테마 풀이를 결제하면 이 자리에서 평생 다시 볼 수 있습니다.</p>';
  }
  h+='</div>';

  h+='<div class="mp-sec"><h4>테마 풀이 이용권</h4>'+
     '<p class="mp-line"><span>테마 풀이 이용권</span><b class="'+(paid?'gold':'')+'">'+(paid?'보유 중':'없음')+'</b></p>'+
     (paid?'<p class="mp-line"><span>인생사주 리포트 결제가</span><b class="gold">'+won(PRICE.life)+'</b></p>':'')+
     '</div>';

  h+='<div class="mp-sec"><h4>저장된 연락처</h4>';
  if(em||ph){
    if(em) h+='<p class="mp-line"><span>이메일</span><b>'+esc(em)+'</b></p>';
    if(ph) h+='<p class="mp-line"><span>연락처</span><b>'+esc(ph)+'</b></p>';
  }else{
    h+='<p class="mp-empty">리포트를 신청할 때 입력한 연락처가 여기에 저장됩니다.</p>';
  }
  h+='</div>';
  return h;
}
function bindMyPage(){
  $$('#mpBody [data-mp-open]').forEach(function(b){
    b.addEventListener('click',function(){
      var id=b.getAttribute('data-mp-open'), list=orders(), o=null;
      for(var i=0;i<list.length;i++){ if(String(list[i].id)===String(id)){ o=list[i]; break; } }
      if(!o) return;
      lastOrder=o;
      var M=window.SJ_MEMBER;
      if(o.product_type!=='theme' && M && !M.isUnlocked(o)){
        M.toast('인생사주 리포트 발송 대기중입니다. '+(M.remainText(o)||''));
        return;
      }
      closeMyPage(false);
      try{
        if(o.product_type==='theme') showReturned(o);
        else openCustomerReport();
      }catch(e){ if(window.console) console.error(e); }
    });
  });
}
function openMyPage(){
  var m=$('#mpModal'), body=$('#mpBody');
  if(!m) return;
  if(body) body.innerHTML=myPageHTML();
  tidyText(body);
  m.classList.add('on'); m.setAttribute('aria-hidden','false');
  drSyncLock(); bindMyPage();
  try{ $('#mpClose').focus({preventScroll:true}); }catch(e){}
}
window.SJ_REFRESH_MP=function(){
  var m=$('#mpModal'); if(!m||!m.classList.contains('on')) return;
  var body=$('#mpBody'); if(!body) return;
  body.innerHTML=myPageHTML(); tidyText(body); bindMyPage();
};
function closeMyPage(focusBack){
  var m=$('#mpModal'); if(!m||!m.classList.contains('on')) return;
  m.classList.remove('on'); m.setAttribute('aria-hidden','true');
  drSyncLock();
  if(focusBack!==false){ try{ $('#menuBtn').focus({preventScroll:true}); }catch(e){} }
}
/* ---------------- 문의하기 ---------------- */
function openContact(){
  var m=$('#ctModal'); if(!m) return;
  var emEl=$('#ctEmail');
  if(emEl&&!emEl.value){
    var mem=(window.SJ_MEMBER&&window.SJ_MEMBER.get())||null;
    emEl.value=(mem&&mem.email)||savedEmail()||'';
  }
  if(typeof ctShowErr==='function') ctShowErr('');
  m.classList.add('on'); m.setAttribute('aria-hidden','false');
  drSyncLock();
  try{ $('#ctClose').focus({preventScroll:true}); }catch(e){}
}
function closeContact(focusBack){
  var m=$('#ctModal'); if(!m||!m.classList.contains('on')) return;
  m.classList.remove('on'); m.setAttribute('aria-hidden','true');
  drSyncLock();
  if(focusBack!==false){ try{ $('#menuBtn').focus({preventScroll:true}); }catch(e){} }
}
function ctShowErr(msg){
  var e=$('#ctErr'); if(!e) return;
  if(!msg){ e.hidden=true; e.textContent=''; return; }
  e.hidden=false; e.textContent=msg;
}
function initContact(){
  var copy=$('#ctCopyMail');
  if(copy) copy.addEventListener('click',function(){
    var M=window.SJ_MEMBER;
    if(M&&M.copyText) M.copyText(CFG.email||'sajutome@gmail.com',copy);
  });
  var form=$('#ctForm'); if(!form) return;
  form.addEventListener('submit',function(e){
    if(e&&e.preventDefault) e.preventDefault();
    var emEl=$('#ctEmail'), msgEl=$('#ctMsg'), btn=$('#ctSend'), okEl=$('#ctOk'), fb=$('#ctFallback');
    var em=String(emEl?emEl.value:'').trim(), msg=String(msgEl?msgEl.value:'').trim();
    ctShowErr('');
    if(okEl) okEl.hidden=true;
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)){ ctShowErr('답변 받으실 이메일 주소를 정확히 적어 주세요.'); if(emEl) try{ emEl.focus(); }catch(x){} return; }
    if(msg.length<5){ ctShowErr('문의 내용을 다섯 글자 이상 적어 주세요.'); if(msgEl) try{ msgEl.focus(); }catch(x){} return; }
    var M=window.SJ_MEMBER;
    function done(){
      if(btn){ btn.disabled=false; btn.textContent='1:1 문의 남기기'; }
    }
    if(btn){ btn.disabled=true; btn.textContent='보내는 중…'; }
    if(!M||!M.submitInquiry){
      done();
      if(fb){ fb.hidden=false; fb.innerHTML='지금은 문의 접수 서버가 준비 중입니다.<br>위 <b>이메일 주소를 복사</b>해 아래 내용과 함께 보내주세요.'; }
      return;
    }
    M.submitInquiry(em,msg).then(function(){
      done();
      if(msgEl) msgEl.value='';
      if(fb) fb.hidden=true;
      if(okEl){ okEl.hidden=false; okEl.textContent='문의가 접수되었습니다. 확인하는 대로 '+em+' 로 답장드립니다.'; }
      saveContact(em,'');
    }).catch(function(err){
      done();
      if(err&&err.fallback){
        if(fb){ fb.hidden=false; fb.innerHTML='지금은 문의 접수 서버가 준비 중입니다.<br>위 <b>이메일 주소를 복사</b>해 아래 내용과 함께 보내주세요.'; }
        return;
      }
      ctShowErr('문의를 보내지 못했습니다: '+((err&&err.message)||'잠시 후 다시 시도해 주세요.'));
    });
  });
}
/* ---------------- v73 · 이용약관 · 개인정보처리방침 · 환불규정 ---------------- */
var LG_DOCS={
  terms:{cap:'TERMS OF SERVICE',title:'이용약관',tpl:'lgTerms'},
  privacy:{cap:'PRIVACY POLICY',title:'개인정보처리방침',tpl:'lgPrivacy'},
  refund:{cap:'REFUND POLICY',title:'환불규정',tpl:'lgRefund'}
};
var lgReturnFocus=null;
function openLegal(key){
  var d=LG_DOCS[key]; if(!d) return;
  var m=$('#lgModal'), body=$('#lgBody'), tpl=document.getElementById(d.tpl);
  if(!m||!body||!tpl) return;
  body.innerHTML=fillCfg(tpl.innerHTML);
  tidyText(body);
  body.scrollTop=0;
  if($('#lgCap')) $('#lgCap').textContent=d.cap;
  if($('#lgTitle')) $('#lgTitle').textContent=d.title;
  m.classList.add('on'); m.setAttribute('aria-hidden','false');
  drSyncLock();
  try{ $('#lgClose').focus({preventScroll:true}); }catch(e){}
}
function closeLegal(focusBack){
  var m=$('#lgModal'); if(!m||!m.classList.contains('on')) return;
  m.classList.remove('on'); m.setAttribute('aria-hidden','true');
  drSyncLock();
  if(focusBack!==false&&lgReturnFocus&&lgReturnFocus.focus){
    try{ lgReturnFocus.focus({preventScroll:true}); }catch(e){}
  }
}
function initLegal(){
  var m=$('#lgModal'); if(!m) return;
  $$('.ft-lk').forEach(function(b){
    b.addEventListener('click',function(){ lgReturnFocus=b; openLegal(b.getAttribute('data-doc')); });
  });
  if($('#lgClose')) $('#lgClose').addEventListener('click',function(){ closeLegal(); });
  m.addEventListener('click',function(e){ if(e.target&&e.target.id==='lgModal') closeLegal(); });
  document.addEventListener('keydown',function(e){
    if(e.key!=='Escape') return;
    if(m.classList.contains('on')) closeLegal();
  });
  /* ?doc=terms|privacy|refund — 심사·공유용 직렬 링크 */
  try{
    var mt=(location.search||'').match(/[?&]doc=(terms|privacy|refund)/);
    if(mt) setTimeout(function(){ openLegal(mt[1]); },80);
  }catch(e){}
}
function initDrawer(){
  var dr=$('#drawer'), mb=$('#menuBtn'), veil=$('#drVeil');
  if(!dr||!mb) return;
  buildDrawerAcc();
  mb.addEventListener('click',function(){ openDrawer(); });
  if($('#drClose')) $('#drClose').addEventListener('click',function(){ closeDrawer(); });
  if(veil) veil.addEventListener('click',function(){ closeDrawer(); });
  var dra=$('#drAuth');
  if(dra) dra.addEventListener('click',function(e){
    var t=e.target; if(!t||!t.closest) return;
    var M=window.SJ_MEMBER||null;
    if(t.closest('[data-dra-me]')){ closeDrawer(false); openMyPage(); return; }
    if(t.closest('[data-dra-out]')){
      if(M&&M.logout) M.logout();
      refreshDrawerAuth();
      try{ if(window.SJ_REFRESH_MP) window.SJ_REFRESH_MP(); }catch(x){}
      return;
    }
    if(t.closest('[data-dra-login]')){
      var btn=t.closest('[data-dra-login]');
      var prov=btn.getAttribute('data-dra-login')||'kakao';
      if(!M||!M.providerReady||!M.providerReady(prov)) return;
      btn.disabled=true; btn.classList.add('is-busy');
      M.login(prov, 'drawer').catch(function(err){
        btn.disabled=false; btn.classList.remove('is-busy');
        var msg=(err&&err.message)||'';
        if(/cancel|취소|closed/i.test(msg)) return;
        if(M.toast) M.toast((M.providerLabel?M.providerLabel(prov):'')+' 로그인을 시작하지 못했습니다: '+(msg||'잠시 후 다시 시도해 주세요.'));
      });
      return;
    }
  });
  $$('.dr-link').forEach(function(b){
    b.addEventListener('click',function(){ drGo(b.getAttribute('data-dr')); });
  });
  var acc=$('#drAcc');
  if(acc) acc.addEventListener('click',function(e){
    var t=e.target;
    var th=t.closest?t.closest('.dr-theme'):null;
    if(th){
      var li=th.parentNode, open=!li.classList.contains('open');
      /* 한 번에 하나만 펼친다 */
      $$('.dr-item.open',acc).forEach(function(x){ if(x!==li) drSetAcc(x,false); });
      drSetAcc(li,open);
      return;
    }
    var sb=t.closest?t.closest('.dr-sub'):null;
    if(sb){
      closeDrawer(false);
      drJump(sb.getAttribute('data-theme'),sb.getAttribute('data-tab'));
    }
  });
  if($('#mpClose')) $('#mpClose').addEventListener('click',function(){ closeMyPage(); });
  if($('#mpModal')) $('#mpModal').addEventListener('click',function(e){ if(e.target&&e.target.id==='mpModal') closeMyPage(); });
  if($('#ctClose')) $('#ctClose').addEventListener('click',function(){ closeContact(); });
  if($('#ctModal')) $('#ctModal').addEventListener('click',function(e){ if(e.target&&e.target.id==='ctModal') closeContact(); });
  document.addEventListener('keydown',function(e){
    if(e.key!=='Escape') return;
    if(dr.classList.contains('on')) closeDrawer();
    else if($('#mpModal').classList.contains('on')) closeMyPage();
    else if($('#ctModal').classList.contains('on')) closeContact();
  });
}

/* ---------------- v54 · 첫 대문(게이트) ----------------
   들어오면 9:16 영상이 먼저 펼쳐지고, 버튼을 눌러 홈으로 들어간다.
   ?admin=1 · ?gate=0 · #life · 이미 본 세션에서는 머리의 인라인 스크립트가 no-gate 를 붙여 아예 뜨지 않는다. */
function initGate(){
  var g=$('#gate'), html=document.documentElement;
  if(!g) return;
  var vid=$('#gateVideo');
  var closed=true, hideTimer=0;

  /* v56d · 서랍의 ‘홈’에서도 이 대문을 다시 연다 — 열기/닫기를 함수로 나눠 둔다 */
  function open(){
    if(!closed) return;
    closed=false;
    if(hideTimer){ clearTimeout(hideTimer); hideTimer=0; }
    g.style.display='';
    g.style.animation='';
    g.classList.remove('gate-out');
    g.setAttribute('aria-hidden','false');
    html.classList.remove('no-gate');
    html.classList.add('gate-on');
    document.body.classList.add('lock');
    try{
      if(vid){
        /* v60 · 대문 영상은 대문이 실제로 열릴 때만 받는다 (돌아온 손님이 보지도 않을 1MB를 미리 받지 않게) */
        if(!vid.getAttribute('src')){
          var gs=vid.getAttribute('data-src')||'./assets/videos/gate.mp4';
          vid.setAttribute('src',gs);
          vid.setAttribute('preload','auto');
          try{ vid.load(); }catch(e){}
        }
        try{ vid.currentTime=0; }catch(e){}
        var pr=vid.play(); if(pr&&pr.catch) pr.catch(function(){});
      }
    }catch(e){}
    try{ g.focus({preventScroll:true}); }catch(e){}
  }
  function close(opt){
    if(closed) return; closed=true;
    opt=opt||{};
    if(opt.never){ try{ localStorage.setItem('cl_gate','off'); }catch(e){} }
    try{ sessionStorage.setItem('cl_gate_seen','1'); }catch(e){}
    try{ if(vid) vid.pause(); }catch(e){}
    html.classList.remove('gate-on');
    document.body.classList.remove('lock');
    g.style.animation='none';
    g.classList.add('gate-out');
    g.setAttribute('aria-hidden','true');
    if(hideTimer) clearTimeout(hideTimer);
    hideTimer=setTimeout(function(){ g.style.display='none'; html.classList.add('no-gate'); hideTimer=0; },600);
    if(opt.track==='life'){
      /* 인생사주 리포트로 바로 가면 인트로 영상은 받지 않는다 — 그쪽 소개 영상만 받는다 */
      setTimeout(function(){ setTrack('life'); },90);
    }else{
      try{ window.scrollTo(0,0); }catch(e){}
      /* v60 · 이제서야 인트로 영상에 대역폭을 준다 (게이트 클래스가 빠진 뒤에 불러야 실제로 받는다) */
      try{ resumeIntro(); }catch(e){}
    }
  }
  var bEnter=$('#gateEnter'), bLife=$('#gateLife'), bSkip=$('#gateSkip'), bNever=$('#gateNever');
  if(bEnter) bEnter.addEventListener('click',function(){ close(); });
  if(bLife) bLife.addEventListener('click',function(){ close({track:'life'}); });
  if(bSkip) bSkip.addEventListener('click',function(){ close(); });
  if(bNever) bNever.addEventListener('click',function(){ close({never:true}); });
  document.addEventListener('keydown',function(e){ if(e.key==='Escape') close(); });
  g.addEventListener('click',function(e){ if(e.target===g) close(); });   /* 영상 바깥(좌우 여백)을 누르면 닫기 */
  window.GATE={open:open,close:close};
  /* 첫 방문(대문을 아직 안 본 경우)에만 자동으로 펼친다 */
  if(!html.classList.contains('no-gate')) open();
}

window.APP={init:init,state:state};
document.addEventListener('DOMContentLoaded',function(){
  try{ init(); }catch(e){ if(window.console) console.error('init',e); }
});
})();
