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
  product_type text not null check (product_type in ('theme', 'life')),   -- theme=3,900원 테마 풀이 / life=인생사주 리포트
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
