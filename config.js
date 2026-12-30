/* =========================================================================
   사주봄 — 구매자 설정 파일 (v89)
   -------------------------------------------------------------------------
   ★ 이 파일 하나만 고치면 사이트 전체가 그대로 바뀝니다.
     index.html · app.js · styles.css 는 손대지 않아도 됩니다.

   1) 상호·사업자 정보  2) 가격  3) 포트원(결제)  4) Supabase(주문·매출 DB)
   5) 관리자 비밀번호  6) 약관·방침 시행일

   [처음 넘겨받은 분이 할 일 — 순서대로]
   ① brandName·companyName·ceoName·bizNo·salesNo·address·phone·email 을 내 정보로 바꾼다.
      (kakaoChatUrl 에 카카오톡 채널 주소를 넣으면 ‘문의하기’에 카카오 버튼이 함께 뜹니다.
       비워 두면 이메일 버튼만 뜹니다.)
   ② siteUrl 을 내 사이트 주소로 바꾼다. (예: https://sajubom.co.kr/)
      결제 후 고객에게 보내는 ‘다시 보기 링크’와 안내 메일 주소가 이 값으로 만들어진다.
   ③ portone.storeId · portone.channelKey 를 내 포트원 상점/채널 값으로 바꾼다.
   ④ supabase.url · supabase.anonKey 를 넣으면 주문·매출·회원·문의가 서버 DB에 쌓인다.
      비워 두면 예전처럼 손님 기기(브라우저)에만 쌓인다.
   ④-1 kakao.jsKey 를 함께 넣으면 결제 전 카카오 로그인 게이트가 켜진다.
   ⑤ adminPassword 를 내 비밀번호로 바꾼다. (관리자 화면 여는 비밀번호)

   ※ 가격은 네 가지입니다.
      theme      — 테마별 풀이 가격
      life       — 테마를 결제한 손님이 인생사주 리포트를 받을 때 내는 금액(업셀가)
      lifeSale   — 테마 없이 리포트만 살 때의 판매가
      lifeList   — 리포트 정가(취소선으로 보이는 금액)
      lifeSale 을 바꿀 때는 life 도 lifeSale − theme 으로 맞춰 주세요.
   ========================================================================= */
window.SAJUBOM_CONFIG = {

  /* ---- 사이트 ---- */
  version: '113',
  brandName: '사주봄',
  siteUrl: 'https://with-hj.github.io/sajubom/',

  /* ---- 사업자 정보 (푸터 · 이용약관 · 개인정보처리방침 · 환불규정 · 문의하기에 자동 반영) ---- */
  companyName: '스앤빅',
  companyNote: '',                       /* 상호 뒤에 붙는 표기 — 없애려면 '' */
  ceoName: '황효진',
  bizNo: '870-17-02481',
  salesNo: '제2026-용인기흥-02089호',
  address: '경기도 용인시 기흥구 공세로 226',
  phone: '',                             /* 고객 문의 전화 — 없으면 이메일만 표기 */
  email: 'sajutome@gmail.com',
  kakaoChatUrl: '',                      /* 예: https://pf.kakao.com/_xxxxx  (없으면 이메일만) */

  /* ---- 결제 수탁자 (개인정보처리방침 제5조에 자동 반영) ---- */
  pgCompanyName: '주식회사 KG이니시스',
  pgLinkCompanyName: '주식회사 코리아포트원',

  /* ---- 제공 기간 · 약관 시행일 ---- */
  reportAccessDays: 30,
  policySince: {
    terms: '2026년 11월 26일',
    privacy: '2026년 12월 5일',
    refund: '2026년 11월 26일'
  },

  /* ---- 가격 (원) ---- */
  prices: {
    theme: 6900,
    life: 19900,
    lifeSale: 26800,
    lifeList: 99000
  },

  /* ---- 포트원(PortOne) V2 결제 — 내 상점·채널 값으로 교체 ---- */
  portone: {
    storeId: 'store-c8e476ea-fb1d-4f0e-8a47-ede1b790ffe2',
    channelKey: 'channel-key-f8ad861f-28c7-4bc8-94bb-afa435d1c784'
  },

  /* ---- Supabase (주문·매출·회원 DB) — 비워 두면 이 기기 저장 모드로 동작 ---- */
  supabase: {
    url: 'https://llmheszmnqzvyteufafy.supabase.co',   /* sajuzoo 프로젝트 공용 (테이블은 sajubom_* 로 분리) */
    anonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxsbWhlc3ptbnF6dnl0ZXVmYWZ5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTcyMDUwNTUsImV4cCI6MjExMjc4MTA1NX0.waKuFJ4cFkR80NtR83BPhO0ytS_q41Z3be95HCmX4x8'   /* anon public key */
  },

  /* ---- 간편 로그인 3종 (카카오 · 네이버 · 구글) ----
     supabase.url·anonKey 와 함께 아래 키들을 넣고 Edge Function
     (kakao-login / naver-login / google-login)을 배포하면 결제 전 간편 로그인 게이트가 켜진다.
     셋 다 비워 두면 로그인 없이 예전처럼 기기 저장 모드로 동작한다. */
  kakao: {
    jsKey: '2545dd03eb7d28fc986c886135435922'   /* 카카오 앱 1693697 JavaScript 키 — JS SDK v2 리다이렉트 로그인(authorize) + Edge Function kakao-login 이 REST 키로 코드→토큰 교환 */
  },
  naver: {
    clientId: 'l6owZeHN72mEFHcZrsHo'            /* 네이버 개발자센터 앱 Client ID — Edge Function naver-login 이 시크릿으로 코드→토큰 교환 */
  },
  google: {
    clientId: '88704390618-tqsqomvd0u0k77afnvi5lnopeq4o4erm.apps.googleusercontent.com'   /* Google Cloud OAuth 클라이언트 sajubom-web — Edge Function google-login 이 시크릿으로 코드→토큰 교환 */
  },

  /* ---- 인생사주 리포트 발송 대기(분) — 결제 후 이 시간이 지나면 웹 열람 열림 ---- */
  reportWaitMinutes: 30,
  reportDeliveryNote: '자동 분석·조판 후 1시간 내 입력하신 메일로 발송해 드립니다.',

  /* ---- 관리자 화면 비밀번호 ---- */
  adminPassword: '0808'
};

/* -------------------------------------------------------------------------
   아래는 설정값을 화면 문구로 바꿔 주는 도우미입니다. 고치지 않아도 됩니다.
   index.html 의 {{BRAND}} {{COMPANY}} {{PRICE_THEME}} 같은 표시를 이 값으로 채웁니다.
   ------------------------------------------------------------------------- */
window.SAJUBOM_FILL = (function(){
  var c = window.SAJUBOM_CONFIG || {};
  /* 주소는 끝에 / 를 붙여 둔다 — 공유 카드·다시 보기 링크가 이어 붙이기로 만들어진다 */
  if(c.siteUrl && !/\/$/.test(c.siteUrl)) c.siteUrl += '/';
  function won(n){ return String(Math.round(Number(n)||0)).replace(/\B(?=(\d{3})+(?!\d))/g,',') + '원'; }
  var p = c.prices || {};
  var list = Number(p.lifeList) || 1;
  var sale = Number(p.lifeSale) || 0;
  var rate = Math.round((1 - sale/list) * 100);
  var since = c.policySince || {};
  var T = {
    BRAND: c.brandName || '사주봄',
    SITE_URL: c.siteUrl || '',
    COMPANY: c.companyName || '',
    COMPANY_NOTE: c.companyNote || '',
    CEO: c.ceoName || '',
    BIZ_NO: c.bizNo || '',
    SALES_NO: c.salesNo || '',
    ADDRESS: c.address || '',
    PHONE: c.phone || '',
    EMAIL: c.email || '',
    PG_COMPANY: c.pgCompanyName || '',
    PG_LINK: c.pgLinkCompanyName || '',
    PRICE_THEME: won(p.theme),
    PRICE_LIFE_SALE: won(p.lifeSale),
    PRICE_LIFE_UPSELL: won(p.life),
    PRICE_LIFE_LIST: won(p.lifeList),
    DISCOUNT: rate + '%',
    ACCESS_DAYS: (Number(c.reportAccessDays) || 30) + '일',
    TERMS_SINCE: since.terms || '',
    PRIVACY_SINCE: since.privacy || '',
    REFUND_SINCE: since.refund || ''
  };
  return function(s){
    return String(s == null ? '' : s).replace(/\{\{([A-Z_]+)\}\}/g, function(m, k){
      return (T[k] !== undefined) ? T[k] : m;
    });
  };
})();
