/* =========================================================================
   사주봄 — 카카오 로그인 (Supabase Edge Function)  ·  v92
   -------------------------------------------------------------------------
   들어오는 요청(POST, JSON)
     { accessToken: "카카오 JS SDK 로 받은 access_token" }

   하는 일
     1) 카카오 API(https://kapi.kakao.com/v2/user/me)로 그 토큰이 진짜인지 확인
     2) sajubom_members 에 카카오 회원을 만들거나(있으면 갱신) 돌려준다
     3) { ok: true, member: { id, nickname, email, provider, created_at } }

   필요한 시크릿
     (기본 SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY 만 있으면 된다)
     KAKAO_REST_API_KEY  (선택) 카카오앱 키 — 있으면 토큰 검증 응답을 한 번 더 확인한다

   ※ client(anon) 키로는 이 함수만 부를 수 있고, 테이블은 service_role 만 만진다.
   ========================================================================= */
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.4';

const CORS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const SUPABASE_URL = Deno.env.get('SUPABASE_URL') || '';
const SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
const KAKAO_REST_KEY = Deno.env.get('KAKAO_REST_API_KEY') || '';

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS, 'Content-Type': 'application/json; charset=utf-8' },
  });
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return json({ error: 'POST 로 불러 주세요.' }, 405);

  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return json({ error: 'JSON 본문이 필요합니다.' }, 400); }

  const accessToken = String(body.accessToken || '').trim();
  if (!accessToken) return json({ error: '카카오 accessToken 이 없습니다.' }, 400);

  /* 1) 카카오 토큰 검증 + 프로필 조회 */
  let me: Record<string, any>;
  try {
    const r = await fetch('https://kapi.kakao.com/v2/user/me', {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        ...(KAKAO_REST_KEY ? { 'x-kakao-app-key': KAKAO_REST_KEY } : {}),
      },
    });
    const t = await r.text();
    if (!r.ok) return json({ error: `카카오 토큰이 유효하지 않습니다 (${r.status})` }, 401);
    me = JSON.parse(t);
  } catch (e) {
    return json({ error: `카카오 확인에 실패했습니다: ${String((e as Error)?.message || e)}` }, 502);
  }

  const kakaoId = String(me?.id || '').trim();
  if (!kakaoId) return json({ error: '카카오 회원번호를 받지 못했습니다.' }, 502);

  const account = me?.kakao_account || {};
  const profile = account?.profile || {};
  const nickname = String(profile?.nickname || me?.properties?.nickname || '카카오 회원').slice(0, 40);
  const email = String(account?.email || '').slice(0, 160) || null;

  /* 2) 회원 upsert */
  const db = createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false } });
  const now = new Date().toISOString();
  const { data: existing } = await db
    .from('sajubom_members').select('*').eq('kakao_id', kakaoId).maybeSingle();

  let row: Record<string, any> | null = null;
  if (existing) {
    const { data, error } = await db.from('sajubom_members')
      .update({ nickname, email: email || existing.email, last_login_at: now })
      .eq('id', existing.id).select('*').single();
    if (error) return json({ error: `회원 정보를 갱신하지 못했습니다: ${error.message}` }, 500);
    row = data;
  } else {
    const { data, error } = await db.from('sajubom_members')
      .insert({ kakao_id: kakaoId, nickname, email, provider: 'kakao', last_login_at: now })
      .select('*').single();
    if (error) return json({ error: `회원을 만들지 못했습니다: ${error.message}` }, 500);
    row = data;
  }

  return json({
    ok: true,
    member: {
      id: row!.id, kakao_id: row!.kakao_id, nickname: row!.nickname,
      email: row!.email || '', provider: row!.provider || 'kakao', created_at: row!.created_at,
    },
  });
});
