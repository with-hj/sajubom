-- =========================================================================
--  사주봄 — 주문 · 매출 테이블 (Supabase)
--  Supabase 대시보드 > SQL Editor 에 이 파일을 그대로 붙여 넣고 RUN 하면 끝입니다.
--  (여러 번 실행해도 안전합니다 — if not exists / or replace)
-- =========================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- 1) 주문 한 건 = 한 줄
-- ---------------------------------------------------------------------------
create table if not exists public.sajubom_orders (
  id           text primary key default ('SB' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6))),
  product_type text not null check (product_type in ('theme', 'life')),   -- theme=6,900원 테마 풀이 / life=인생사주 리포트
  theme_key    text,                                                     -- 'general:newyear' 같은 테마:탭 표시
  buyer_name   text,
  buyer_email  text,
  buyer_phone  text,
  saju_input   jsonb not null default '{}'::jsonb,                        -- 고객이 입력한 사주 정보(다시 보기 복원용)
  amount       integer not null check (amount >= 0),                      -- 실제 결제 금액(원)
  status       text not null default 'paid' check (status in ('paid', 'refunded', 'pending')),
  payment_id   text,                                                     -- 포트원 paymentId
  access_token text not null,                                            -- 다시 보기 링크의 열쇠
  created_at   timestamptz not null default now(),
  refunded_at  timestamptz
);

comment on table  public.sajubom_orders is '사주봄 주문·매출 — Edge Function(service_role)만 읽고 쓴다';
comment on column public.sajubom_orders.access_token is '?order=ID&token=TOKEN 다시 보기 링크의 토큰';

-- 같은 결제가 두 번 저장되지 않게 (payment_id 가 빈 문자열이면 검사하지 않는다)
create unique index if not exists sajubom_orders_payment_id_key
  on public.sajubom_orders (payment_id)
  where payment_id is not null and payment_id <> '';

create index if not exists sajubom_orders_created_at_idx on public.sajubom_orders (created_at desc);
create index if not exists sajubom_orders_status_idx     on public.sajubom_orders (status);
create index if not exists sajubom_orders_email_idx      on public.sajubom_orders (lower(buyer_email));

-- ---------------------------------------------------------------------------
-- 2) 접근 차단 — 익명(anon)·로그인 사용자는 표를 직접 읽거나 쓸 수 없다.
--    모든 읽기·쓰기는 Edge Function(verify-and-save-order / admin-orders / get-order)이
--    service_role 키로만 한다. (anon 키가 공개되어도 주문·고객정보는 새지 않는다)
-- ---------------------------------------------------------------------------
alter table public.sajubom_orders enable row level security;

revoke all on public.sajubom_orders from anon, authenticated;
grant  all on public.sajubom_orders to service_role;

-- RLS 정책을 하나도 만들지 않았으므로, 혹시 권한이 남아 있어도 anon 은 어떤 행도 볼 수 없다.
drop policy if exists sajubom_orders_no_public on public.sajubom_orders;
create policy sajubom_orders_no_public on public.sajubom_orders
  for all to anon, authenticated using (false) with check (false);

-- ---------------------------------------------------------------------------
-- 3) 매출 요약 (관리자 대시보드 상단 카드) — 한국 시간(Asia/Seoul) 기준
--    지금은 'Asia/Seoul' 로 고정되어 있다. 다른 나라에서 장사하면 아래 tz 기본값을 바꾼다.
-- ---------------------------------------------------------------------------
create or replace function public.sajubom_summary(tz text default 'Asia/Seoul')
returns json
language sql
security definer
set search_path = public
as $$
  with o as (
    select amount, status, product_type, (created_at at time zone tz) as local_at
    from public.sajubom_orders
  )
  select json_build_object(
    'count',          (select count(*) from o),
    'paid_count',     (select count(*) from o where status = 'paid'),
    'refunded_count', (select count(*) from o where status = 'refunded'),
    'theme_count',    (select count(*) from o where product_type = 'theme'),
    'life_count',     (select count(*) from o where product_type = 'life'),
    'total_amount',   coalesce((select sum(amount) from o where status = 'paid'), 0),
    'month_amount',   coalesce((select sum(amount) from o where status = 'paid'
                                 and local_at >= date_trunc('month', (now() at time zone tz))), 0),
    'today_amount',   coalesce((select sum(amount) from o where status = 'paid'
                                 and local_at >= date_trunc('day',   (now() at time zone tz))), 0)
  );
$$;

revoke all on function public.sajubom_summary(text) from anon, authenticated;
grant execute on function public.sajubom_summary(text) to service_role;

-- ---------------------------------------------------------------------------
-- 4) (선택) 확인용 — 방금 만든 표가 보이는지
-- ---------------------------------------------------------------------------
select count(*) as orders_now from public.sajubom_orders;

-- =========================================================================
--  v92 추가 — 회원(카카오 로그인) · 1:1 문의 · 리포트 발송 대기(30분) · 발송 기록
-- =========================================================================

-- 1) 주문에 발송·열람 시각과 회원 연결을 붙인다
alter table public.sajubom_orders add column if not exists paid_at         timestamptz;
alter table public.sajubom_orders add column if not exists unlocked_at     timestamptz;   -- 이 시각부터 웹 열람 열림 (결제+30분)
alter table public.sajubom_orders add column if not exists sent_at         timestamptz;   -- 리포트 메일이 실제로 나간 시각
alter table public.sajubom_orders add column if not exists delivery_status text not null default 'pending'; -- pending | sent
alter table public.sajubom_orders add column if not exists report_state    text not null default 'unlocked'; -- waiting | unlocked
alter table public.sajubom_orders add column if not exists member_id       uuid;

-- 기존 주문은 이미 열람하던 주문이므로 그대로 unlocked 로 둔다
update public.sajubom_orders set paid_at = coalesce(paid_at, created_at) where paid_at is null;
create index if not exists sajubom_orders_member_idx on public.sajubom_orders(member_id);
create index if not exists sajubom_orders_due_idx on public.sajubom_orders(product_type, status, sent_at)
  where product_type = 'life' and sent_at is null;

-- 2) 회원 — 카카오·네이버·구글 로그인(kakao-login / naver-login / google-login Edge Function)이 만든다
--    v112: kakao_id 열에는 카카오 회원번호 또는 'naver:{네이버 id}' · 'google:{구글 sub}' 가 들어가고,
--    제공자는 provider 열('kakao' | 'naver' | 'google')로 구분한다.
create table if not exists public.sajubom_members (
  id            uuid primary key default gen_random_uuid(),
  kakao_id      text unique not null,
  nickname      text not null default '',
  email         text,
  provider      text not null default 'kakao',
  profile_image text,                               -- v113 · 카카오·네이버·구글 프로필 사진 주소
  created_at    timestamptz not null default now(),
  last_login_at timestamptz
);
create index if not exists sajubom_members_email_idx on public.sajubom_members(lower(email));
alter table public.sajubom_members enable row level security;
revoke all on public.sajubom_members from anon, authenticated;
grant  all on public.sajubom_members to service_role;
drop policy if exists sajubom_members_no_public on public.sajubom_members;
create policy sajubom_members_no_public on public.sajubom_members
  for all to anon, authenticated using (false) with check (false);

-- 3) 1:1 문의 — submit-inquiry Edge Function 이 한 줄씩 쌓는다
create table if not exists public.sajubom_inquiries (
  id         bigserial primary key,
  email      text not null,
  message    text not null,
  member_id  uuid,
  page       text,
  status     text not null default 'new',   -- new | answered
  created_at timestamptz not null default now()
);
create index if not exists sajubom_inquiries_created_idx on public.sajubom_inquiries(created_at desc);
alter table public.sajubom_inquiries enable row level security;
revoke all on public.sajubom_inquiries from anon, authenticated;
grant  all on public.sajubom_inquiries to service_role;
drop policy if exists sajubom_inquiries_no_public on public.sajubom_inquiries;
create policy sajubom_inquiries_no_public on public.sajubom_inquiries
  for all to anon, authenticated using (false) with check (false);

-- 4) 매출 요약에 ‘발송대기 건수’를 더한다
create or replace function public.sajubom_summary(tz text default 'Asia/Seoul')
returns json
language sql
security definer
set search_path = public
as $$
  with o as (
    select amount, status, product_type, report_state, (created_at at time zone tz) as local_at
    from public.sajubom_orders
  )
  select json_build_object(
    'count',          (select count(*) from o),
    'paid_count',     (select count(*) from o where status = 'paid'),
    'refunded_count', (select count(*) from o where status = 'refunded'),
    'waiting_count',  (select count(*) from o where status = 'paid' and report_state = 'waiting'),
    'theme_count',    (select count(*) from o where product_type = 'theme'),
    'life_count',     (select count(*) from o where product_type = 'life'),
    'total_amount',   coalesce((select sum(amount) from o where status = 'paid'), 0),
    'month_amount',   coalesce((select sum(amount) from o where status = 'paid'
                                 and local_at >= date_trunc('month', (now() at time zone tz))), 0),
    'today_amount',   coalesce((select sum(amount) from o where status = 'paid'
                                 and local_at >= date_trunc('day',   (now() at time zone tz))), 0)
  );
$$;
revoke all on function public.sajubom_summary(text) from anon, authenticated;
grant execute on function public.sajubom_summary(text) to service_role;
