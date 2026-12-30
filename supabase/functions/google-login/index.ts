/* =========================================================================
   사주봄 — 구글 로그인 (Supabase Edge Function)  ·  v112
   -------------------------------------------------------------------------
   들어오는 요청(POST, JSON)
     { code: "구글이 돌려준 인가 코드", redirect_uri: "https://with-hj.github.io/sajubom/" }

   하는 일
     1) code 를 https://oauth2.googleapis.com/token 에서 access_token 으로 바꾼다
        (GOOGLE_CLIENT_ID · GOOGLE_CLIENT_SECRET · redirect_uri, 허용 목록만)
     2) 받은 access_token 으로 https://openidconnect.googleapis.com/v1/userinfo 를 불러 프로필을 확인한다
     3) sajubom_members 에 구글 회원을 만들거나(있으면 갱신) 돌려준다
        — 카카오 회원과 같은 표를 쓰되 kakao_id 에 'google:{sub}' 로 구분해 저장한다
     4) { ok: true, member: { id, kakao_id, nickname, email, provider, created_at } }
        (kakao-login 과 같은 응답 모양)

   필요한 시크릿
     SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY (기본 제공)
     GOOGLE_CLIENT_ID      88704390618-tqsqomvd0u0k77afnvi5lnopeq4o4erm.apps.googleusercontent.com
     GOOGLE_CLIENT_SECRET  구글 OAuth 클라이언트(sajubom-web) 시크릿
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
const GOOGLE_CLIENT_ID = Deno.env.get('GOOGLE_CLIENT_ID') || '';
const GOOGLE_CLIENT_SECRET = Deno.env.get('GOOGLE_CLIENT_SECRET') || '';

/* 사주봄이 쓰는 redirect_uri 만 허용한다 (Google Cloud 승인된 리디렉션 URI 와 같아야 한다) */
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
  if (!GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_SECRET) {
    return { error: '서버에 구글 로그인 키가 설정되지 않았습니다.', status: 500 };
  }
  const form = new URLSearchParams();
  form.set('grant_type', 'authorization_code');
  form.set('code', code);
  form.set('client_id', GOOGLE_CLIENT_ID);
  form.set('client_secret', GOOGLE_CLIENT_SECRET);
  form.set('redirect_uri', redirectUri);

  let r: Response;
  try {
    r = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: form.toString(),
    });
  } catch (e) {
    return { error: `구글 토큰 서버에 연결하지 못했습니다: ${String((e as Error)?.message || e)}`, status: 502 };
  }
  const text = await r.text();
  let d: Record<string, any> = {};
  try { d = JSON.parse(text); } catch { /* noop */ }
  if (!r.ok || !d.access_token) {
    const codeName = String(d.error || '');
    let hint = '구글 로그인 코드가 만료되었거나 이미 사용되었습니다. 다시 시도해 주세요.';
    if (/invalid_grant/i.test(codeName)) hint = '구글 로그인 코드가 만료되었거나 이미 사용되었습니다. 다시 시도해 주세요.';
    else if (/invalid_client|unauthorized_client/i.test(codeName)) hint = '구글 OAuth 클라이언트 설정을 확인해 주세요.';
    else if (/redirect_uri_mismatch/i.test(codeName)) hint = '구글 리디렉트 URI 가 등록값과 맞지 않습니다.';
    const tail = d.error_description ? ` (${String(d.error_description).slice(0, 140)})` : '';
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
  if (!code) return json({ error: '구글 인가 코드(code)가 없습니다.' }, 400);

  const redirects = allowedRedirects();
  let redirectUri = String(body.redirect_uri || body.redirectUri || '').trim();
  if (!redirectUri) redirectUri = redirects[0];
  if (!redirects.includes(redirectUri)) {
    return json({ error: '허용되지 않은 redirect_uri 입니다.' }, 400);
  }

  /* 1) 인가 코드 → 액세스 토큰 */
  const ex = await exchangeCode(code, redirectUri);
  if (!ex.token) return json({ error: ex.error || '구글 토큰 교환에 실패했습니다.' }, ex.status || 401);

  /* 2) 구글 프로필 조회 (OIDC userinfo) */
  let me: Record<string, any>;
  try {
    const r = await fetch('https://openidconnect.googleapis.com/v1/userinfo', {
      headers: { Authorization: `Bearer ${ex.token}` },
    });
    const t = await r.text();
    if (!r.ok) return json({ error: `구글 토큰이 유효하지 않습니다 (${r.status})` }, 401);
    me = JSON.parse(t);
  } catch (e) {
    return json({ error: `구글 확인에 실패했습니다: ${String((e as Error)?.message || e)}` }, 502);
  }

  const sub = String(me?.sub || '').trim();
  if (!sub) return json({ error: '구글 회원 번호를 받지 못했습니다.' }, 502);

  const googleId = 'google:' + sub;   /* 카카오 회원번호와 섞이지 않게 접두사 */
  const email = String(me?.email || '').slice(0, 160) || null;
  const nickname = String(me?.name || (email ? email.split('@')[0] : '') || '구글 회원').slice(0, 40);

  /* v113 · 프로필 사진 — me.picture, http 는 https 로 */
  let profileImage = String(me?.picture || '').trim();
  if (profileImage.startsWith('http://')) profileImage = 'https://' + profileImage.slice(7);
  if (!/^https:\/\//.test(profileImage)) profileImage = '';

  /* 3) 회원 upsert (카카오 로그인과 같은 sajubom_members 표) */
  const db = createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false } });
  const now = new Date().toISOString();
  const { data: existing } = await db
    .from('sajubom_members').select('*').eq('kakao_id', googleId).maybeSingle();

  let row: Record<string, any> | null = null;
  if (existing) {
    const upd: Record<string, any> = { nickname: nickname || existing.nickname, email: email || existing.email, provider: 'google', last_login_at: now };
    if (profileImage) upd.profile_image = profileImage;
    const { data, error } = await db.from('sajubom_members')
      .update(upd)
      .eq('id', existing.id).select('*').single();
    if (error) return json({ error: `회원 정보를 갱신하지 못했습니다: ${error.message}` }, 500);
    row = data;
  } else {
    const { data, error } = await db.from('sajubom_members')
      .insert({ kakao_id: googleId, nickname, email, provider: 'google', last_login_at: now, profile_image: profileImage || null })
      .select('*').single();
    if (error) return json({ error: `회원을 만들지 못했습니다: ${error.message}` }, 500);
    row = data;
  }

  return json({
    ok: true,
    member: {
      id: row!.id, kakao_id: row!.kakao_id, nickname: row!.nickname,
      email: row!.email || '', provider: row!.provider || 'google', created_at: row!.created_at,
      profile_image: row!.profile_image || '',
    },
  });
});
