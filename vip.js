/* =========================================================================
   v83 · 지인용 무료 체험 링크 — 임시 기능 (2026-12-15 23:59 KST까지)
   -------------------------------------------------------------------------
   ?vip=hj1208 로 들어온 탭 세션에서만 테마 운세 전체와 인생사주 리포트를
   결제 없이 연다. 일반 주소(https://with-hj.github.io/sajubom/)는 그대로다.

   · localStorage에 남기지 않는다 — sessionStorage(sajubom_vip_trial_v1)만 쓴다.
     탭을 닫으면 사라지고, 일반 주소를 새로 열면 원래 유료 화면으로 돌아간다.
   · ?vip=0 으로 들어오면 같은 탭에서도 즉시 해제된다.
   · 끝나는 시각(UNTIL)이 지나면 주소에 코드가 남아 있어도 열리지 않는다.

   [테스트 종료 후 지울 곳 — 이 파일과 아래 네 곳만 지우면 v82 동작으로 돌아간다]
   1) index.html : <script src="./vip.js?v=83"></script> 한 줄
   2) app.js     : function vipTrial(){…} 정의
   3) app.js     : renderResult()의 VIP_TRIAL 두 줄, rdMoreMarkup()의 체험 분기
   4) app.js     : showPayStep()의 vipTrial() 분기, vipPayStep(), onLifePay()의 첫 줄
                  (openFastConfirm()의 체험 문구, completePayment/showDone의 '무료 체험' 표기도 함께)
   ========================================================================= */
(function(){
  var KEY='sajubom_vip_trial_v1';
  var CODE='hj1208';
  var UNTIL=Date.parse('2026-12-15T23:59:59+09:00');

  function param(name){
    var m=new RegExp('[?&]'+name+'=([^&]*)').exec(location.search||'');
    if(!m) return null;
    try{ return decodeURIComponent(m[1].replace(/\+/g,' ')); }catch(e){ return m[1]; }
  }
  function clear(){ try{ sessionStorage.removeItem(KEY); }catch(e){} }
  function remember(){
    try{ sessionStorage.setItem(KEY,JSON.stringify({exp:UNTIL,at:Date.now()})); }catch(e){}
  }
  function stored(){
    var raw=null;
    try{ raw=sessionStorage.getItem(KEY); }catch(e){ return false; }
    if(!raw) return false;
    var o=null;
    try{ o=JSON.parse(raw); }catch(e){ o=null; }
    if(!o||o.exp!==UNTIL){ clear(); return false; }   /* 다른 값으로 바꿔 넣은 흔적은 버린다 */
    return true;
  }

  /* 주소에 붙은 코드를 먼저 본다 — 맞으면 이 탭 세션에 기억하고, 0이면 지운다 */
  var v=param('vip');
  if(v==='0'||v===''){ clear(); }
  else if(v&&v===CODE&&Date.now()<UNTIL){ remember(); }

  window.SAJUBOM_VIP={
    until:UNTIL, code:CODE,
    active:function(){
      if(Date.now()>=UNTIL){ clear(); return false; }
      if(param('vip')===CODE){ remember(); return true; }
      return stored();
    },
    clear:clear
  };
})();
