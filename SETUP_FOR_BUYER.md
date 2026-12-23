# 사주봄 구매자 세팅 안내 (v88)

이 폴더는 **결제·주문·매출 관리까지 들어 있는 완제품**입니다.
아래 1~4단계만 따라 하면 내 사업자 정보와 내 결제 계정으로 바로 장사할 수 있습니다.
(1~2단계만 해도 사이트는 바로 열립니다. 3~4단계에서 주문·매출이 서버에 쌓이고 실제 카드 결제가 됩니다.)

> 사이트 화면의 상호·사업자 정보·가격은 모두 `config.js` 값으로 채워집니다.
> 이 문서에 적힌 회사 정보(스앤빅)는 예시이니, 내 정보로 바꾸는 방법만 보시면 됩니다.

---

## 0. 폴더 구성 (무엇이 어디에 있나)

```
index.html        화면 (건드리지 않아도 됩니다 — {{BRAND}} 같은 표시는 config.js 값으로 채워집니다)
config.js         ★ 구매자가 고치는 유일한 파일 (상호·사업자·가격·결제·DB·관리자 비밀번호)
app.js            화면 동작 (테마·결제·관리자 대시보드·다시 보기)
styles.css        화면 스타일
book.css / book.js / book-more.js   인생사주 리포트(PDF 책자) 생성
engine.js         만세력 엔진 (사주 계산)
content*.js       테마별·장별 풀이 글
deep-core.js      심층 해석
assets/           이미지·영상·미리보기
supabase/         ★ 주문·매출 서버 패키지 (schema.sql + Edge Functions 3개)
SETUP_FOR_BUYER.md  이 안내문
```

---

## 1단계 · 호스팅에 올리기 (10분)

### 카페24 웹호스팅을 쓸 때
1. 카페24에서 **웹호스팅(10G 광호스팅 등 가장 저렴한 상품)** 을 신청합니다. (PHP·MySQL 필요 없음 — 정적 파일만 올리면 됩니다)
2. **FTP 주소 / 아이디 / 비밀번호**를 메일로 받습니다. (카페24 관리자 > 나의서비스관리 > 호스팅 관리)
3. FTP 프로그램(FileZilla, 알드라이브 등)으로 접속해 **`www` 폴더 안에 이 폴더의 파일 전부**를 올립니다.
   - `index.html`이 `www/index.html` 위치에 오면 정상입니다. (폴더째 넣지 말고 **안의 내용물**을 올립니다)
4. `https://내도메인/` 을 열어 첫 화면이 뜨는지 확인합니다.
   - 카페24에서 **무료 SSL(https)** 을 켜 주세요. 결제는 https에서만 됩니다.

### 다른 호스팅·서버를 쓸 때
- 정적 파일을 올릴 수 있는 곳이면 어디든 됩니다 (가비아, 닷홈, Netlify, Vercel, Cloudflare Pages, GitHub Pages …).
- 서버에 PHP·DB를 따로 설치할 필요는 없습니다. 주문·매출은 3단계의 Supabase가 맡습니다.

> **주의** — 예전 주소(`assets/videos/*.mp4`)가 그대로라 영상은 10MB 안팎입니다. 모바일 데이터가 걱정되면 `assets/videos/`의 영상을 바꿔도 되고, 지워도 사이트는 동작합니다(영상만 안 나옵니다).

---

## 2단계 · `config.js` 에 내 정보 넣기 (20분) ★ 가장 중요

`config.js`를 메모장(또는 VS Code)으로 열고 아래 값만 내 것으로 바꿉니다.

```js
brandName: '사주봄',                       // 사이트 이름 (머리글·푸터·약관·메일 제목에 모두 반영)
siteUrl: 'https://with-hj.github.io/sajubom/',  // 내 사이트 주소 (끝에 / 포함)
companyName: '스앤빅',                     // 상호
companyNote: '',                          // 상호 뒤 표기 — 필요 없으면 ''
ceoName: '황효진',                         // 대표자명
bizNo: '870-17-02481',                    // 사업자등록번호
salesNo: '제2026-용인기흥-02089호',          // 통신판매업 신고번호
address: '경기도 용인시 기흥구 공세로 226', // 사업장 주소 (도로명까지만 표기)
phone: '',                                // 고객 문의 전화 — 비워 두면 이메일만 표기
email: 'sajutome@gmail.com',              // 고객 문의 메일 (환불 요청도 이 주소로 옵니다)
kakaoChatUrl: '',                         // 카카오톡 채널 주소가 있으면 넣기 (없으면 이메일 버튼만)
prices: { theme:6900, life:16900, lifeSale:23800, lifeList:99000 },  // 가격
portone: { storeId:'…', channelKey:'…' }, // 4단계에서 발급
supabase: { url:'', anonKey:'' },         // 3단계에서 입력
adminPassword: '0808'                     // 관리자 화면 비밀번호 — 꼭 바꾸세요
```

### 이 값들이 자동으로 바뀌는 곳
| 값 | 바뀌는 곳 |
|---|---|
| `brandName` | 제목·검색·공유 카드, 머리글, 대문, 서랍, 푸터 저작권, 약관·방침·환불규정, 결제창, PDF 파일명, 메일 |
| `companyName`·`ceoName`·`bizNo`·`salesNo`·`address`·`phone`·`email` | 푸터 사업자 정보, 이용약관 제13조, 개인정보처리방침(보호책임자·권리행사), 환불규정 제9조, 문의하기 창 |
| `kakaoChatUrl` | 서랍 > 문의하기 (카카오 버튼 생성/숨김) |
| `prices` | 상단 트랙 가격, 랜딩 가격, 업셀 카드, 결제창, 결제 완료 화면, 마이페이지, 보고서 문구, 약관·환불규정 금액 |
| `adminPassword` | 푸터 [관리자] 비밀번호 |
| `supabase` | 주문·매출 DB 사용 여부 (비어 있으면 ‘이 기기 저장’ 모드) |
| `portone` | 실제 카드 결제 |
| `siteUrl` | 다시 보기 링크(`?order=…&token=…`)와 안내 메일 속 주소 |

### 가격을 바꾸고 싶을 때
- 테마만 바꿀 때: `theme`만 고칩니다.
- 리포트를 바꿀 때: `lifeSale`(리포트 단독가)과 `life`(테마 결제 후 업셀가)를 함께 고칩니다.
  `life`는 **`lifeSale − theme`** 으로 맞추는 것이 기본입니다. (예: 29,000 / 25,100)
- `lifeList`는 취소선으로 보이는 정가입니다.

### 가격·정책 문구를 직접 고치고 싶다면
`index.html` 안의 `{{PRICE_THEME}}` `{{ACCESS_DAYS}}` `{{TERMS_SINCE}}` 같은 표시가 그 자리입니다.
`config.js`의 `prices`·`reportAccessDays`·`policySince` 값을 바꾸면 문구가 함께 바뀝니다.

---

## 3단계 · 주문·매출 DB 연결 (Supabase, 무료로 시작) (30분)

지금 상태로도 결제와 리포트 열람은 됩니다. 다만 **주문이 손님 기기(브라우저)에만 남습니다.**
3단계를 하면 **모든 주문이 서버에 쌓이고, 관리자 화면에서 매출·환불·CSV를 관리**할 수 있습니다.

### 3-1. Supabase 프로젝트 만들기
1. https://supabase.com 가입 → **New project**
2. 이름(예: sajubom), 지역 **Northeast Asia (Seoul)** 선택, DB 비밀번호는 따로 적어 둡니다.
3. 프로젝트가 만들어지면 **Project Settings > API** 에서 두 값을 복사합니다.
   - `Project URL` → `config.js`의 `supabase.url`
   - `anon public` 키 → `config.js`의 `supabase.anonKey`

### 3-2. 표 만들기 (1분)
1. Supabase 왼쪽 메뉴 **SQL Editor** → **New query**
2. 이 폴더의 `supabase/schema.sql` 내용을 전부 붙여 넣고 **RUN**
3. `sajubom_orders` 표와 `sajubom_summary()` 함수가 만들어집니다.
   (익명 사용자는 이 표를 직접 읽을 수 없게 잠겨 있습니다 — 주문·고객정보는 안전합니다)

### 3-3. Edge Function 3개 올리기
컴퓨터에 **Supabase CLI**가 필요합니다. (Node.js 설치 후 `npm i -g supabase`)

```bash
# 이 폴더(사이트 루트)에서
supabase login
supabase link --project-ref 내프로젝트ref      # Project Settings > General > Reference ID
supabase functions deploy verify-and-save-order
supabase functions deploy admin-orders
supabase functions deploy get-order
```

### 3-4. 시크릿(키) 넣기
```bash
supabase secrets set \
  PORTONE_API_SECRET=내_포트원_V2_API_SECRET \
  SITE_URL=https://내도메인/ \
  BRAND_NAME=사주봄 \
  PRICE_THEME=6900 \
  PRICE_LIFE_SALE=23800 \
  PRICE_LIFE_UPSELL=16900 \
  ADMIN_PASSWORD=내_관리자_비밀번호 \
  RESEND_API_KEY=re_내키 \
  MAIL_FROM="사주봄 <no-reply@내도메인>"
```
- `PORTONE_API_SECRET` — 포트원 콘솔 > **결제연동 > API Keys** 의 **V2 API Secret**
- `RESEND_API_KEY` — https://resend.com 무료 가입 후 발급. **없으면 메일만 안 갑니다** (화면의 ‘다시 보기 링크’는 그대로 동작).
  `MAIL_FROM`은 Resend에 인증한 도메인이어야 합니다. 도메인 없이 시험하려면 `onboarding@resend.dev`를 쓰세요(내 가입 메일로만 발송됨).
- `ADMIN_PASSWORD`는 `config.js`의 `adminPassword`와 **같은 값**으로 넣습니다.
  (관리자 화면이 이 비밀번호로 서버에 주문을 요청합니다)

### 3-5. 확인
1. `config.js`의 `supabase.url`·`anonKey`를 채우고 사이트를 새로고침합니다.
2. 푸터 [관리자] → 비밀번호 입력 → 상단에 **총 매출 / 이번 달 / 오늘** 카드가 뜨고,
   아래에 `서버 DB에서 불러왔습니다.` 라고 나오면 성공입니다.
3. 결제 테스트를 한 번 하면 그 주문이 목록에 나타납니다.

> 서버 연결 전에는 `이 기기에 저장된 주문만 보입니다.` 라고 표시되고, 그 상태에서도 대시보드·CSV·상태 변경이 모두 동작합니다(그 브라우저 안에서만).

---

## 4단계 · 포트원 실제 카드 결제 연결 (30분)

1. https://portone.io 가입 → **내 상점** 생성 (사업자 심사는 PG사 계약에서 진행됩니다)
2. **결제연동 > 채널** 에서 사용할 PG(예: KG이니시스, 토스페이먼츠, 나이스페이)를 **실연동 채널**로 추가합니다.
   PG사와 계약할 때 받은 상점아이디(MID)·키를 넣으면 채널이 만들어집니다.
   - 결제수단: **카드(신용카드)** 기준으로 만들어 주세요. 카드 결제창 안에서 카카오페이·네이버페이·토스페이를 함께 고를 수 있습니다.
3. **결제연동 > 식별코드·API Keys** 에서 복사합니다.
   - **상점 ID(storeId)** → `config.js`의 `portone.storeId`
   - 채널의 **채널 키(channelKey)** → `config.js`의 `portone.channelKey`
   - **V2 API Secret** → 3-4단계의 `PORTONE_API_SECRET` 시크릿
4. 사이트에서 결제 테스트를 합니다. (관리자 비밀번호를 모르는 상태의 일반 브라우저 권장)
   - 테스트 결제 → 결제 완료 화면에 **내 풀이 다시 보기 / 링크 복사**가 뜨는지
   - 그 링크를 눌렀을 때 리포트가 다시 열리는지
   - 관리자 화면에 주문이 쌓이고 **CSV 저장**이 되는지
   - **환불은 포트원 콘솔 > 결제내역에서 취소**한 뒤, 관리자 화면에서 그 주문을 **환불 처리**로 바꿉니다.

### 결제가 안 될 때 체크
| 증상 | 확인 |
|---|---|
| 결제창이 안 뜬다 | `config.js`의 storeId·channelKey가 비었는지, 사이트가 **https**인지 |
| `결제 모듈을 불러오지 못했습니다` | 인터넷 차단(광고차단 앱), 새로고침 후 재시도 |
| 결제는 됐는데 주문이 서버에 안 쌓인다 | `supabase.url`·`anonKey`, `PORTONE_API_SECRET`, 함수 배포 여부 |
| 관리자 화면이 ‘이 기기’로만 보인다 | `supabase` 값이 비었거나, `ADMIN_PASSWORD` 시크릿과 `config.js` 값이 다름 |
| 메일이 안 온다 | `RESEND_API_KEY`, `MAIL_FROM` 도메인 인증 여부(스팸함도 확인) |

---

## 판매 전에 꼭 확인할 것 (사업자)

- [ ] `config.js`의 상호·대표·사업자등록번호·통신판매업 신고번호를 **내 것**으로 바꿨다
- [ ] `email`·`phone`을 내 연락처로 바꿨다 (환불·민원이 이리로 옵니다)
- [ ] `adminPassword`를 바꿨다 (기본값 `0808`은 누구나 압니다)
- [ ] 이용약관·개인정보처리방침·환불규정의 사업자 정보·시행일이 내 기준으로 맞다 (`config.js`에서 자동 반영)
- [ ] 상품 가격과 `prices`가 같다
- [ ] 개인정보처리방침 제5조의 결제 수탁자(`pgCompanyName`·`pgLinkCompanyName`)가 내가 쓴 PG사와 같다
- [ ] 실제 카드 결제 1건 + 취소 1건을 해 봤다
- [ ] 손님 이메일로 ‘다시 보기 링크’ 메일이 왔다

---

## 자주 묻는 것

**Q. 서버(Supabase)를 꼭 써야 하나요?**
A. 아니요. `supabase`를 비워 두면 예전처럼 손님 브라우저에만 주문이 남습니다. 다만 그 상태에서는 손님이 기기를 바꾸면 다시 보기 링크가 열리지 않고, 사장님도 전체 매출을 한눈에 볼 수 없습니다. **장사할 생각이면 3단계를 권합니다.** (Supabase 무료 플랜으로 충분합니다)

**Q. 리포트(PDF)는 누가 만드나요?**
A. 자동입니다. 손님이 결제하면 그 자리에서 A4 책자형 리포트가 만들어져 화면에 열리고, `PDF 파일 다운로드`로 저장합니다. 서버에서 따로 만들 것이 없습니다.

**Q. 손님이 ‘다시 보기’를 잃어버렸다고 합니다.**
A. 관리자 화면에서 이름·연락처로 찾은 뒤, 그 주문 줄의 **[다시 보기 링크]** 버튼을 누르면 고객용 주소가 복사됩니다. 그 주소를 문자·카카오로 보내 주세요. (`?order=주문번호&token=토큰`)

**Q. 주문이 두 번 결제된 것 같습니다.**
A. 포트원 콘솔에서 중복분을 취소한 뒤 관리자 화면에서 `환불 처리`로 바꿉니다. 같은 paymentId는 서버에 한 번만 저장됩니다.

**Q. 사이트 문구를 바꾸고 싶습니다.**
A. 가격·상호·연락처·시행일은 `config.js`에서 바꿉니다. 그 외의 문구는 `index.html`(화면 글)과 `content*.js`(풀이 글)에 있습니다.

**Q. 영상·이미지를 내 것으로 바꾸고 싶습니다.**
A. `assets/` 폴더의 같은 이름 파일을 덮어쓰면 됩니다. (`assets/videos/gate.mp4`는 첫 대문 영상, `assets/themes-web/t-*.jpg`는 5대 테마 카드)

---

## 파일 버전

- `v88` — 판매용 완제품: `config.js` 설정 분리, 주문·매출 DB(supabase/), 결제 검증 Edge Function, 고객 다시 보기 링크, 관리자 매출 대시보드(요약·필터·CSV·환불), 무료 체험 링크(`vip.js`) 제거

---

## v92 · 카카오 로그인 · 1:1 문의 · 리포트 30분 발송/열람 (선택 연동)

v92는 설정이 비어 있어도 예전처럼 동작합니다(이 기기 저장 모드). 서버 기능을 켜려면 아래 순서대로 채웁니다.

1. **Supabase** — `supabase/schema.sql` 전체를 SQL Editor에 붙여 넣고 RUN (v92 추가분: 발송·열람 시각 컬럼, `sajubom_members`, `sajubom_inquiries`).
2. **Edge Functions 배포** (Supabase CLI)
   - `verify-and-save-order` (수정됨) · `get-order` (수정됨) · `admin-orders` (수정됨 — 가입자 탭)
   - `kakao-login` (신규) — 카카오 토큰 검증 → 회원 생성
   - `submit-inquiry` (신규) — 1:1 문의 저장 (선택: `OWNER_EMAIL` 로 알림 메일)
   - `send-report` (신규) — 발송·즉시발송·재발송·예약발송
3. **시크릿** (`supabase secrets set …`)
   `ADMIN_PASSWORD` · `CRON_SECRET` · `RESEND_API_KEY` · `MAIL_FROM` · `SITE_URL` · `OWNER_EMAIL` (선택) · `REPORT_WAIT_MINUTES` (기본 30)
4. **예약발송(30분 뒤)** — Supabase Database > Cron 에 5분마다 `send-report` 의 `{action:'due', cronSecret:'…'}` 를 부르는 HTTP 작업 하나를 등록합니다. (파일 첫 주석에 SQL 예시)
5. **config.js**
   - `supabase.url` / `supabase.anonKey` — Supabase 프로젝트 값
   - `kakao.jsKey` — 카카오 Developers > 내 애플리케이션 > JavaScript 키 (사이트 도메인 등록 필요)
   - `reportWaitMinutes` — 기본 30분
6. **동작 요약**
   - 테마(6,900원): 결제 즉시 열람
   - 인생사주 리포트(23,800원 / 16,900원): 결제 후 `발송 대기중` → 30분 뒤(설정값) 열람 가능 + 메일 발송. 관리자 모드는 즉시 열람.
   - 관리자 화면 [매출·주문]에서 **[즉시발송] / [재발송]** 으로 대기 상태를 바로 열어 줄 수 있습니다.
