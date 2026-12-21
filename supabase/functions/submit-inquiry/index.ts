/* =========================================================================
   사주봄 — 1:1 문의 접수 (Supabase Edge Function)  ·  v92
   -------------------------------------------------------------------------
   들어오는 요청(POST, JSON)
     { email: "답변받을@이메일", message: "문의 내용", memberId?: uuid, page?: "..." }

   하는 일
     1) 이메일·내용 형식을 확인한다
     2) sajubom_inquiries 에 한 줄 저장
     3) RESEND_API_KEY 와 OWNER_EMAIL 이 있으면 운영자에게 새 문의 알림 메일을 보낸다
     4) { ok: true, id }

   필요한 시크릿 (선택)
     RESEND_API_KEY, MAIL_FROM, OWNER_EMAIL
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
const OWNER_EMAIL = Deno.env.get('OWNER_EMAIL') || '';

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS, 'Content-Type': 'application/json; charset=utf-8' },
  });
}
function esc(s: string) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return json({ error: 'POST 로 불러 주세요.' }, 405);

  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return json({ error: 'JSON 본문이 필요합니다.' }, 400); }

  const email = String(body.email || '').trim().slice(0, 160);
  const message = String(body.message || '').trim().slice(0, 3000);
  const memberId = String(body.memberId || '').trim() || null;
  const page = String(body.page || '').slice(0, 300);

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return json({ error: '이메일 주소가 올바르지 않습니다.' }, 400);
  if (message.length < 5) return json({ error: '문의 내용을 다섯 글자 이상 적어 주세요.' }, 400);

  const db = createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false } });
  const { data, error } = await db.from('sajubom_inquiries')
    .insert({ email, message, member_id: memberId && /^[0-9a-f-]{36}$/i.test(memberId) ? memberId : null, page })
    .select('id, created_at').single();
  if (error) return json({ error: `문의를 저장하지 못했습니다: ${error.message}` }, 500);

  if (RESEND_KEY && OWNER_EMAIL) {
    try {
      await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${RESEND_KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from: MAIL_FROM, to: [OWNER_EMAIL],
          subject: `[사주봄] 새 1:1 문의 #${data.id}`,
          html: `<div style="font-family:-apple-system,'Apple SD Gothic Neo','Noto Sans KR',sans-serif;line-height:1.8">
            <p><b>답변 받을 이메일</b>: ${esc(email)}</p>
            <p><b>문의 내용</b></p>
            <pre style="white-space:pre-wrap;font:inherit;background:#FAF7F2;padding:12px;border-radius:8px">${esc(message)}</pre>
            <p style="color:#8a7a63;font-size:12px">접수번호 ${data.id} · ${data.created_at}${page ? ' · ' + esc(page) : ''}</p></div>`,
        }),
      });
    } catch (e) { console.error('inquiry mail', e); }
  }

  return json({ ok: true, id: data.id });
});
