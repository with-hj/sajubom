/* =========================================================================
   사주봄 — 카카오 로그인 (Supabase Edge Function)  ·  v110
   -------------------------------------------------------------------------
   들어오는 요청(POST, JSON)
     (A) 인가 코드 방식 — 카카오 JS SDK v2 리다이렉트 로그인
         { code: "카카오가 돌려준 인가 코드", redirect_uri: "https://with-hj.github.io/sajubom/" }
     (B) 액세스 토큰 방식 — 예전(JS SDK v1) 호환
         { accessToken: "카카오 access_token" }

   하는 일
     (A) code 를 https://kauth.kakao.com/oauth/token 에서 access_token 으로 바꾼다
         (KAKAO_REST_API_KEY · KAKAO_CLIENT_SECRET 사용, redirect_uri 는 허용 목록만)
     (B) 받은 access_token 으로 https://kapi.kakao.com/v2/user/me 를 불러 프로필을 확인한다
     2) sajubom_members 에 카카오 회원을 만들거나(있으면 갱신) 돌려준다
     3) { ok: true, member: { id, kakao_id, nickname, email, provider, created_at } }

   필요한 시크릿
     SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY (기본 제공)
     KAKAO_REST_API_KEY    카카오 앱 1693697 Default REST API 키
     KAKAO_CLIENT_SECRET   (있으면) REST API 키에 켜 둔 클라이언트 시크릿
     SITE_URL              (있으면) 허용할 redirect_uri 기본값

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
const KAKAO_CLIENT_SECRET = Deno.env.get('KAKAO_CLIENT_SECRET') || '';

/* 사주봄이 쓰는 redirect_uri 만 허용한다 (카카오 콘솔에 등록한 값과 같아야 한다) */
function allowedRedirects(): string[] {
  const list = [
    'https://with-hj.github.io/sajubom/',
    'https://with-hj.github.io/sajubom/index.html',
  ];
  const site = (Deno.env.get('SITE_URL') || '').trim();
  if (site) {
    const u = site.replace(/\/+$/, '') + '/';
    if (!list.includes(u)) list.push(u);
  }
  return list;
}

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS, 'Content-Type': 'application/json; charset=utf-8' },
  });
}

/* 인가 코드 → 액세스 토큰 */
async function exchangeCode(code: string, redirectUri: string): Promise<{ token?: string; error?: string; status?: number }> {
  if (!KAKAO_REST_KEY) return { error: '서버에 카카오 REST API 키가 설정되지 않았습니다.', status: 500 };
  const form = new URLSearchParams();
  form.set('grant_type', 'authorization_code');
  form.set('client_id', KAKAO_REST_KEY);
  form.set('redirect_uri', redirectUri);
  form.set('code', code);
  if (KAKAO_CLIENT_SECRET) form.set('client_secret', KAKAO_CLIENT_SECRET);

  let r: Response;
  try {
    r = await fetch('https://kauth.kakao.com/oauth/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=utf-8' },
      body: form.toString(),
    });
  } catch (e) {
    return { error: `카카오 토큰 서버에 연결하지 못했습니다: ${String((e as Error)?.message || e)}`, status: 502 };
  }
  const text = await r.text();
  let d: Record<string, any> = {};
  try { d = JSON.parse(text); } catch { /* noop */ }
  if (!r.ok || !d.access_token) {
    const codeName = String(d.error_code || d.error || '');
    let hint = '카카오 로그인 코드가 만료되었거나 이미 사용되었습니다. 다시 시도해 주세요.';
    if (/KOE303/.test(codeName)) hint = '카카오 리다이렉트 URI 가 등록값과 맞지 않습니다.';
    else if (/KOE010|KOE101|KOE102/.test(codeName)) hint = '카카오 앱 키·클라이언트 시크릿 설정을 확인해 주세요.';
    else if (/KOE320|invalid_grant/.test(codeName)) hint = '카카오 로그인 코드가 만료되었거나 이미 사용되었습니다. 다시 시도해 주세요.';
    const tail = d.error_description ? ` (${String(d.error_description).slice(0, 120)})` : '';
    return { error: `${hint}${codeName ? ' [' + codeName + ']' : ''}${tail}`, status: 401 };
  }
  return { token: String(d.access_token) };
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return json({ error: 'POST 로 불러 주세요.' }, 405);

  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return json({ error: 'JSON 본문이 필요합니다.' }, 400); }

  const code = String(body.code || '').trim();
  let accessToken = String(body.accessToken || '').trim();

  /* 0) 인가 코드가 들어오면 액세스 토큰으로 바꾼다 */
  if (!accessToken) {
    if (!code) return json({ error: '카카오 인가 코드(code)가 없습니다.' }, 400);
    const redirects = allowedRedirects();
    let redirectUri = String(body.redirect_uri || body.redirectUri || '').trim();
    if (!redirectUri) redirectUri = redirects[0];
    if (!redirects.includes(redirectUri)) {
      return json({ error: '허용되지 않은 redirect_uri 입니다.' }, 400);
    }
    const ex = await exchangeCode(code, redirectUri);
    if (!ex.token) return json({ error: ex.error || '카카오 토큰 교환에 실패했습니다.' }, ex.status || 401);
    accessToken = ex.token;
  }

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

  /* v113 · 프로필 사진 — account.profile 보다 me.properties 를 우선하되 둘 다 확인, http 는 https 로 */
  let profileImage = String(
    profile?.thumbnail_image_url || profile?.profile_image_url ||
    me?.properties?.thumbnail_image || me?.properties?.profile_image || '',
  ).trim();
  if (profileImage.startsWith('http://')) profileImage = 'https://' + profileImage.slice(7);
  if (!/^https:\/\//.test(profileImage)) profileImage = '';

  /* 2) 회원 upsert */
  const db = createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false } });
  const now = new Date().toISOString();
  const { data: existing } = await db
    .from('sajubom_members').select('*').eq('kakao_id', kakaoId).maybeSingle();

  let row: Record<string, any> | null = null;
  if (existing) {
    const upd: Record<string, any> = { nickname, email: email || existing.email, last_login_at: now };
    if (profileImage) upd.profile_image = profileImage;
    const { data, error } = await db.from('sajubom_members')
      .update(upd)
      .eq('id', existing.id).select('*').single();
    if (error) return json({ error: `회원 정보를 갱신하지 못했습니다: ${error.message}` }, 500);
    row = data;
  } else {
    const { data, error } = await db.from('sajubom_members')
      .insert({ kakao_id: kakaoId, nickname, email, provider: 'kakao', last_login_at: now, profile_image: profileImage || null })
      .select('*').single();
    if (error) return json({ error: `회원을 만들지 못했습니다: ${error.message}` }, 500);
    row = data;
  }

  return json({
    ok: true,
    member: {
      id: row!.id, kakao_id: row!.kakao_id, nickname: row!.nickname,
      email: row!.email || '', provider: row!.provider || 'kakao', created_at: row!.created_at,
      profile_image: row!.profile_image || '',
    },
  });
});
