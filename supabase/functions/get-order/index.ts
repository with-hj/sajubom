/* =========================================================================
   사주봄 — 고객 ‘다시 보기’ 조회 (Supabase Edge Function)
   -------------------------------------------------------------------------
   손님이 메일·화면에서 받은  ?order=주문번호&token=토큰  주소로 들어왔을 때
   그 주문 한 건을 돌려준다.

   들어오는 요청(POST, JSON)
     { order: "SB12AB34", token: "32자리 hex" }   또는   { id: ..., token: ... }

   돌려주는 값
     { ok: true, order: { id, product_type, theme_key, buyer_name, saju_input,
                          amount, status, created_at, access_token } }
     없거나 토큰이 다르면 { ok: false } (404)

   주문번호와 토큰이 둘 다 맞아야만 열린다. 주문번호만으로는 아무것도 볼 수 없다.
   ========================================================================= */

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.4';

const CORS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const SUPABASE_URL = Deno.env.get('SUPABASE_URL') || '';
const SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS, 'Content-Type': 'application/json; charset=utf-8' },
  });
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return json({ error: 'POST 로 불러 주세요.' }, 405);

  let body: Record<string, any>;
  try { body = await req.json(); } catch { return json({ error: 'JSON 본문이 필요합니다.' }, 400); }

  const id = String(body.order || body.id || '').trim();
  const token = String(body.token || '').trim();
  if (!id || !token) return json({ ok: false, error: '주문번호와 토큰이 필요합니다.' }, 400);

  const db = createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false } });
  const { data, error } = await db
    .from('sajubom_orders')
    .select('id, product_type, theme_key, buyer_name, buyer_email, saju_input, amount, status, created_at, paid_at, unlocked_at, sent_at, delivery_status, report_state, access_token')
    .eq('id', id)
    .maybeSingle();

  if (error) return json({ ok: false, error: `주문을 불러오지 못했습니다: ${error.message}` }, 500);
  if (!data || String(data.access_token) !== token) {
    return json({ ok: false, error: '링크가 맞지 않습니다.' }, 404);
  }
  if (data.status === 'refunded') {
    return json({ ok: false, error: '환불 처리된 주문입니다.' }, 403);
  }

  return json({ ok: true, order: data });
});
