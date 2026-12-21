/* =========================================================================
   사주봄 — 인생사주 리포트 발송 · 즉시발송 · 재발송 · 예약발송 (Supabase Edge Function)  ·  v92
   -------------------------------------------------------------------------
   흐름
     · 결제 직후(verify-and-save-order): life 주문에
         unlocked_at = now() + 30분, report_state = 'waiting'
     · 30분 뒤 pg_cron(또는 5분마다 호출)이 action:'due' 로 이 함수를 부른다
         → unlocked_at <= now() && sent_at is null 인 주문에 메일 발송
         → sent_at=now(), delivery_status='sent', report_state='unlocked'
     · 관리자 [즉시발송] → action:'send-now' (지금 열람 열림 + 메일 발송)
     · 관리자 [재발송]   → action:'resend'  (메일 다시 발송)

   들어오는 요청(POST, JSON)
     { action: "due", cronSecret: "..." }                       // 예약발송 (pg_cron / Supabase Cron)
     { action: "send-now" | "resend", password: "0808", id: "SB..." }   // 관리자 버튼
   돌려주는 값
     { ok: true, sent: n, orders: [...], unlocked_at, sent_at }

   필요한 시크릿
     ADMIN_PASSWORD     (관리자 비밀번호, 기본 0808)
     CRON_SECRET        (예약발송 호출용 임의 문자열)
     RESEND_API_KEY, MAIL_FROM, SITE_URL, BRAND_NAME
   예약발송 예시 (Supabase Dashboard > Database > Cron, 5분마다)
     select net.http_post(
       url := 'https://<project>.supabase.co/functions/v1/send-report',
       headers := '{"Authorization":"Bearer <anon key>","Content-Type":"application/json"}'::jsonb,
       body := jsonb_build_object('action','due','cronSecret','<CRON_SECRET>')
     );
   ========================================================================= */
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.4';

const CORS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const SUPABASE_URL = Deno.env.get('SUPABASE_URL') || '';
const SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
const RESEND_KEY = Deno.env.get('RESEND_API_KEY') || '';
const MAIL_FROM = Deno.env.get('MAIL_FROM') || '사주봄 <onboarding@resend.dev>';
const SITE_URL = (Deno.env.get('SITE_URL') || '').replace(/\/+$/, '');
const BRAND = Deno.env.get('BRAND_NAME') || '사주봄';
const ADMIN_PASSWORD = Deno.env.get('ADMIN_PASSWORD') || '0808';
const CRON_SECRET = Deno.env.get('CRON_SECRET') || '';

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS, 'Content-Type': 'application/json; charset=utf-8' },
  });
}

function reportMailHtml(opts: { name: string; link: string; orderId: string }) {
  const nm = opts.name || '고객';
  return `<!doctype html><html lang="ko"><body style="margin:0;padding:24px;background:#FAF7F2;font-family:-apple-system,'Apple SD Gothic Neo','Noto Sans KR',sans-serif;color:#2b2620">
  <div style="max-width:520px;margin:0 auto;background:#fff;border:1px solid #E2D7C2;border-radius:14px;padding:26px 22px">
    <p style="margin:0 0 4px;font-size:12px;letter-spacing:.18em;color:#a9853f">${BRAND}</p>
    <h1 style="margin:0 0 14px;font-size:20px;line-height:1.5">인생사주 리포트가 완성되었습니다</h1>
    <p style="margin:0 0 16px;font-size:14px;line-height:1.8;color:#4a4238">
      ${nm} 님, 기다려 주셔서 감사합니다.<br>
      사주명리 전문 검수·조판을 마친 <b>인생사주 리포트</b>가 준비되었습니다.<br>
      지금부터 아래 버튼으로 웹에서도 전체를 읽고, 인쇄하거나 PDF로 소장하실 수 있습니다.
    </p>
    <p style="margin:0 0 22px"><a href="${opts.link}" style="display:inline-block;background:#B5472C;color:#fff;text-decoration:none;font-weight:700;font-size:15px;padding:13px 22px;border-radius:10px">내 인생사주 리포트 열기</a></p>
    <p style="margin:0;font-size:12px;line-height:1.7;color:#8A7A63">
      버튼이 열리지 않으면 아래 주소를 브라우저에 붙여 넣어 주세요.<br>
      <span style="word-break:break-all;color:#4a4238">${opts.link}</span><br>
      접수번호 ${opts.orderId}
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

function orderLink(row: Record<string, any>) {
  const base = SITE_URL || '';
  return `${base}/?order=${encodeURIComponent(String(row.id))}&token=${encodeURIComponent(String(row.access_token || ''))}`;
}

async function deliver(db: any, row: Record<string, any>, now: string) {
  const to = String(row.buyer_email || '').trim();
  const patch: Record<string, unknown> = {
    unlocked_at: now, sent_at: now, delivery_status: 'sent', report_state: 'unlocked',
  };
  let mailOk = false;
  if (RESEND_KEY && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(to) && SITE_URL) {
    try {
      await sendMail(
        to,
        `[${BRAND}] 인생사주 리포트가 도착했습니다 · 접수번호 ${row.id}`,
        reportMailHtml({ name: String(row.buyer_name || ''), link: orderLink(row), orderId: String(row.id) }),
      );
      mailOk = true;
    } catch (e) { console.error('report mail', e); }
  }
  const { data: updated, error } = await db.from('sajubom_orders').update(patch).eq('id', row.id).select('*').single();
  if (error) throw new Error(`주문을 갱신하지 못했습니다: ${error.message}`);
  return { order: updated, mail_ok: mailOk };
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return json({ error: 'POST 로 불러 주세요.' }, 405);

  let body: Record<string, any>;
  try { body = await req.json(); } catch { return json({ error: 'JSON 본문이 필요합니다.' }, 400); }

  const action = String(body.action || 'due');
  const db = createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false } });
  const now = new Date().toISOString();

  if (action === 'due') {
    if (CRON_SECRET && String(body.cronSecret || '') !== CRON_SECRET) return json({ error: 'cronSecret 이 맞지 않습니다.' }, 401);
    const { data: due, error } = await db.from('sajubom_orders').select('*')
      .eq('product_type', 'life').eq('status', 'paid').is('sent_at', null)
      .lte('unlocked_at', now).limit(20);
    if (error) return json({ error: error.message }, 500);
    const done: unknown[] = [];
    for (const row of due || []) {
      try { const r = await deliver(db, row, now); done.push({ id: row.id, mail_ok: r.mail_ok }); }
      catch (e) { console.error('due deliver', row.id, e); }
    }
    return json({ ok: true, sent: done.length, orders: done });
  }

  const given = String(body.password || req.headers.get('x-admin-password') || '');
  if (!given || given !== ADMIN_PASSWORD) return json({ error: '관리자 비밀번호가 맞지 않습니다.' }, 401);
  if (action !== 'send-now' && action !== 'resend') return json({ error: `알 수 없는 action 입니다: ${action}` }, 400);

  const id = String(body.id || '').trim();
  if (!id) return json({ error: '주문번호가 없습니다.' }, 400);
  const { data: row, error: e1 } = await db.from('sajubom_orders').select('*').eq('id', id).maybeSingle();
  if (e1) return json({ error: e1.message }, 500);
  if (!row) return json({ error: '주문을 찾지 못했습니다.' }, 404);
  if (row.product_type !== 'life') return json({ error: '인생사주 리포트 주문만 발송할 수 있습니다.' }, 400);

  try {
    if (action === 'send-now') {
      const r = await deliver(db, row, now);
      return json({ ok: true, order: r.order, unlocked_at: r.order.unlocked_at, sent_at: r.order.sent_at, mail_ok: r.mail_ok });
    }
    /* resend — 이미 보낸 적이 있어도 같은 주소로 다시 보낸다 */
    const r = await deliver(db, row, row.unlocked_at && row.unlocked_at <= now ? now : now);
    return json({ ok: true, order: r.order, unlocked_at: r.order.unlocked_at, sent_at: r.order.sent_at, mail_ok: r.mail_ok });
  } catch (e) {
    return json({ error: String((e as Error)?.message || e) }, 500);
  }
});
