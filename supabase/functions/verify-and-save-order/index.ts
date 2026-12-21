/* =========================================================================
   사주봄 — 결제 검증 + 주문 저장 + 다시 보기 링크 메일 (Supabase Edge Function)
   -------------------------------------------------------------------------
   들어오는 요청(POST, JSON)
     {
       paymentId:  "sajubom-theme-...",           // 포트원 paymentId (필수)
       productType:"theme" | "life",              // 필수
       themeKey:   "general:newyear",             // 선택
       buyer:      { name, email, phone },        // 선택
       sajuInput:  { y,m,d,hasTime,... },         // 주문에 담아 둘 사주 정보
       amount:     6900,                          // 선택 — 보내면 실제 결제액과 대조한다
       accessToken:"32자리 hex"                    // 선택 — 손님 기기가 만든 토큰을 그대로 쓴다
     }

   하는 일
     1) 포트원 V2 API로 그 결제가 정말 결제완료(PAID)인지, 금액이 상품 가격과 같은지 확인
     2) sajubom_orders 에 한 줄 저장하고 고유 access_token 발급
     3) RESEND_API_KEY 가 설정돼 있으면 손님 이메일로 ‘다시 보기 링크’ 발송
     4) { ok, order:{ id, access_token, amount, status, ... }, email_sent } 반환

   필요한 시크릿 (supabase secrets set …)
     PORTONE_API_SECRET          포트원 V2 API Secret (필수)
     SITE_URL                    https://내사이트주소/     (링크 만들 때 사용)
     BRAND_NAME                  사주봄                   (메일 제목·본문)
     PRICE_THEME                 6900                     (기본 6900)
     PRICE_LIFE_SALE             23800                    (테마 없이 리포트만 살 때)
     PRICE_LIFE_UPSELL           16900                    (테마 결제 후 업셀가)
     RESEND_API_KEY              re_…                     (없으면 메일을 보내지 않는다)
     MAIL_FROM                   사주봄 <no-reply@내도메인>  (Resend 인증 도메인)
   ========================================================================= */

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.4';

const CORS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const SUPABASE_URL = Deno.env.get('SUPABASE_URL') || '';
const SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
const PORTONE_SECRET = Deno.env.get('PORTONE_API_SECRET') || '';
const RESEND_KEY = Deno.env.get('RESEND_API_KEY') || '';
const MAIL_FROM = Deno.env.get('MAIL_FROM') || '사주봄 <onboarding@resend.dev>';
const SITE_URL = (Deno.env.get('SITE_URL') || '').replace(/\/+$/, '');
const BRAND = Deno.env.get('BRAND_NAME') || '사주봄';

const PRICE_THEME = Number(Deno.env.get('PRICE_THEME') || 6900);
const PRICE_LIFE_SALE = Number(Deno.env.get('PRICE_LIFE_SALE') || 23800);
const PRICE_LIFE_UPSELL = Number(Deno.env.get('PRICE_LIFE_UPSELL') || 16900);

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS, 'Content-Type': 'application/json; charset=utf-8' },
  });
}

function won(n: number) {
  return String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ',') + '원';
}

function publicOrder(row: Record<string, unknown>) {
  return {
    id: row.id,
    product_type: row.product_type,
    theme_key: row.theme_key,
    buyer_name: row.buyer_name,
    buyer_email: row.buyer_email,
    buyer_phone: row.buyer_phone,
    amount: row.amount,
    status: row.status,
    created_at: row.created_at,
    paid_at: row.paid_at || row.created_at,
    unlocked_at: row.unlocked_at || null,
    sent_at: row.sent_at || null,
    delivery_status: row.delivery_status || 'pending',
    report_state: row.report_state || 'unlocked',
    access_token: row.access_token,
  };
}

async function verifyPayment(paymentId: string) {
  const r = await fetch(`https://api.portone.io/payments/${encodeURIComponent(paymentId)}`, {
    headers: { Authorization: `PortOne ${PORTONE_SECRET}` },
  });
  const text = await r.text();
  if (!r.ok) throw new Error(`포트원 결제 조회 실패 (${r.status}) ${text.slice(0, 200)}`);
  return JSON.parse(text);
}

function mailHtml(opts: {
  name: string; productLabel: string; amount: number; link: string; orderId: string;
}) {
  const nm = opts.name || '고객';
  return `<!doctype html><html lang="ko"><body style="margin:0;padding:24px;background:#FAF7F2;font-family:-apple-system,'Apple SD Gothic Neo','Noto Sans KR',sans-serif;color:#2b2620">
  <div style="max-width:520px;margin:0 auto;background:#fff;border:1px solid #E2D7C2;border-radius:14px;padding:26px 22px">
    <p style="margin:0 0 4px;font-size:12px;letter-spacing:.18em;color:#a9853f">${BRAND}</p>
    <h1 style="margin:0 0 14px;font-size:20px;line-height:1.5">결제가 확인되었습니다</h1>
    <p style="margin:0 0 16px;font-size:14px;line-height:1.8;color:#4a4238">
      ${nm} 님, ${opts.productLabel} 결제가 정상적으로 처리되었습니다.<br>
      결제 금액 <b>${won(opts.amount)}</b> · 접수번호 <b>${opts.orderId}</b>
    </p>
    <p style="margin:0 0 20px;font-size:14px;line-height:1.8;color:#4a4238">
      ${opts.productLabel === '인생사주 리포트'
        ? '사주명리 전문 검수·조판을 거쳐 <b>1시간 내(평균 30분)</b> 입력하신 이 메일로 완성본을 다시 보내드립니다.<br>아래 버튼은 발송되는 시점부터 열람하실 수 있습니다.'
        : '아래 버튼을 누르면 풀이를 바로 다시 열어볼 수 있습니다.'}<br>
      이 링크는 나만의 주소이니 다른 사람에게는 보내지 마세요.
    </p>
    <p style="margin:0 0 22px"><a href="${opts.link}" style="display:inline-block;background:#B5472C;color:#fff;text-decoration:none;font-weight:700;font-size:15px;padding:13px 22px;border-radius:10px">내 리포트 다시 보기</a></p>
    <p style="margin:0;font-size:12px;line-height:1.7;color:#8A7A63">
      버튼이 열리지 않으면 아래 주소를 브라우저에 붙여 넣어 주세요.<br>
      <span style="word-break:break-all;color:#4a4238">${opts.link}</span>
    </p>
  </div>
  <p style="max-width:520px;margin:14px auto 0;font-size:11px;color:#9a8f7e;text-align:center">
    사주명리 기반의 참고 해석입니다. 의학적 진단·법률·투자 판단을 대신하지 않습니다.
  </p>
  </body></html>`;
}

async function sendMail(to: string, subject: string, html: string) {
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${RESEND_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: MAIL_FROM, to: [to], subject, html }),
  });
  if (!r.ok) throw new Error(`메일 발송 실패 (${r.status}) ${(await r.text()).slice(0, 200)}`);
  return true;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return json({ error: 'POST 로 불러 주세요.' }, 405);

  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return json({ error: 'JSON 본문이 필요합니다.' }, 400); }

  const paymentId = String(body.paymentId || '').trim();
  const productType = String(body.productType || '').trim();
  if (!paymentId) return json({ error: 'paymentId 가 없습니다.' }, 400);
  if (productType !== 'theme' && productType !== 'life') {
    return json({ error: 'productType 은 theme 또는 life 입니다.' }, 400);
  }
  if (!PORTONE_SECRET) return json({ error: 'PORTONE_API_SECRET 시크릿이 설정되지 않았습니다.' }, 500);

  const db = createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false } });

  /* 이미 저장된 결제면 그대로 돌려준다 — 손님이 새로고침하거나 재시도해도 한 건만 남는다 */
  const { data: dup } = await db
    .from('sajubom_orders').select('*').eq('payment_id', paymentId).maybeSingle();
  if (dup) return json({ ok: true, order: publicOrder(dup), duplicated: true, email_sent: false });

  /* 1) 포트원에 실제 결제 내용을 물어본다 */
  let pay: Record<string, any>;
  try { pay = await verifyPayment(paymentId); }
  catch (e) { return json({ error: String((e as Error).message || e) }, 502); }

  const amount = Number(pay?.amount?.total ?? pay?.amount?.paid ?? 0);
  const allowed = productType === 'theme' ? [PRICE_THEME] : [PRICE_LIFE_SALE, PRICE_LIFE_UPSELL];

  if (String(pay?.status) !== 'PAID') {
    return json({ error: `결제가 완료되지 않았습니다 (상태: ${pay?.status})` }, 400);
  }
  if (!allowed.includes(amount)) {
    return json({ error: `결제 금액이 상품 가격과 다릅니다 (결제 ${amount}원)` }, 400);
  }
  if (body.amount != null && Number(body.amount) !== amount) {
    return json({ error: '요청한 금액과 실제 결제 금액이 다릅니다.' }, 400);
  }

  /* 2) 주문 저장 */
  const buyer = (body.buyer || {}) as Record<string, unknown>;
  const tokenIn = String(body.accessToken || '');
  const accessToken = /^[a-f0-9]{32}$/i.test(tokenIn) ? tokenIn : crypto.randomUUID().replace(/-/g, '');

  /* v92 · 인생사주 리포트는 결제 후 30분 대기(검수·조판) 뒤 열람. 테마는 즉시 열람. */
  const WAIT_MIN = Number(Deno.env.get('REPORT_WAIT_MINUTES') || 30);
  const nowMs = Date.now();
  const nowIso = new Date(nowMs).toISOString();
  const isLife = productType === 'life';
  const unlockedIso = new Date(nowMs + (isLife ? WAIT_MIN * 60000 : 0)).toISOString();
  const memberIn = String(body.memberId || '').trim();
  const memberId = /^[0-9a-f-]{36}$/i.test(memberIn) ? memberIn : null;

  const row = {
    product_type: productType,
    theme_key: String(body.themeKey || (productType === 'life' ? 'life' : '')).slice(0, 120),
    buyer_name: String(buyer.name || '').slice(0, 60),
    buyer_email: String(buyer.email || pay?.customer?.email || '').slice(0, 160),
    buyer_phone: String(buyer.phone || pay?.customer?.phoneNumber || '').slice(0, 40),
    saju_input: (body.sajuInput && typeof body.sajuInput === 'object') ? body.sajuInput : {},
    amount,
    status: 'paid',
    payment_id: paymentId,
    access_token: accessToken,
    paid_at: nowIso,
    unlocked_at: unlockedIso,
    sent_at: isLife ? null : nowIso,
    delivery_status: isLife ? 'waiting' : 'sent',
    report_state: isLife ? 'waiting' : 'unlocked',
    member_id: memberId,
  };

  const { data: saved, error } = await db.from('sajubom_orders').insert(row).select('*').single();
  if (error) {
    /* 같은 결제가 동시에 두 번 들어온 경우 — 먼저 저장된 줄을 돌려준다 */
    const { data: again } = await db
      .from('sajubom_orders').select('*').eq('payment_id', paymentId).maybeSingle();
    if (again) return json({ ok: true, order: publicOrder(again), duplicated: true, email_sent: false });
    return json({ error: `주문 저장에 실패했습니다: ${error.message}` }, 500);
  }

  /* 3) 다시 보기 링크 메일 (RESEND_API_KEY 가 있을 때만) */
  let emailSent = false;
  const to = String(row.buyer_email || '');
  if (RESEND_KEY && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(to) && SITE_URL) {
    const link = `${SITE_URL}/?order=${encodeURIComponent(String(saved.id))}&token=${encodeURIComponent(accessToken)}`;
    const productLabel = productType === 'theme' ? '테마별 풀이' : '인생사주 리포트';
    try {
      await sendMail(
        to,
        `[${BRAND}] ${productLabel} 결제가 확인되었습니다 · 접수번호 ${saved.id}`,
        mailHtml({ name: String(row.buyer_name || ''), productLabel, amount, link, orderId: String(saved.id) }),
      );
      emailSent = true;
    } catch (e) {
      console.error('mail', e);
    }
  }

  return json({ ok: true, order: publicOrder(saved), email_sent: emailSent });
});
