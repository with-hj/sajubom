/* =========================================================================
   사주봄 — 관리자 주문·매출 조회 / 상태 변경 (Supabase Edge Function)
   -------------------------------------------------------------------------
   들어오는 요청(POST, JSON)
     { action: "list",       password: "0808", q?: "홍길동", status?: "paid"|"refunded", limit?: 500 }
     { action: "set-status", password: "0808", id: "SB12AB34", status: "refunded"|"paid" }

   돌려주는 값
     list       → { ok, orders: [...], summary: { count, paid_count, refunded_count,
                    theme_count, life_count, total_amount, month_amount, today_amount } }
     set-status → { ok, order: {...} }

   필요한 시크릿
     ADMIN_PASSWORD   관리자 비밀번호 (config.js 의 adminPassword 와 같은 값, 기본 0808)
   ========================================================================= */

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.4';

const CORS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const SUPABASE_URL = Deno.env.get('SUPABASE_URL') || '';
const SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
const ADMIN_PASSWORD = Deno.env.get('ADMIN_PASSWORD') || '0808';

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

  const given = String(body.password || req.headers.get('x-admin-password') || '');
  if (!given || given !== ADMIN_PASSWORD) return json({ error: '관리자 비밀번호가 맞지 않습니다.' }, 401);

  const db = createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false } });
  const action = String(body.action || 'list');

  if (action === 'list') {
    const limit = Math.min(Math.max(Number(body.limit) || 500, 1), 2000);
    let q = db.from('sajubom_orders').select('*').order('created_at', { ascending: false }).limit(limit);

    const status = String(body.status || '').trim();
    if (status === 'paid' || status === 'refunded' || status === 'pending') q = q.eq('status', status);

    const find = String(body.q || '').replace(/[%,()]/g, ' ').trim();
    if (find) {
      /* 이름 · 이메일 · 연락처 · 주문번호로 찾기 */
      const like = `%${find}%`;
      q = q.or(
        `buyer_name.ilike.${like},buyer_email.ilike.${like},buyer_phone.ilike.${like},id.ilike.${like}`,
      );
    }

    const { data: orders, error } = await q;
    if (error) return json({ error: `주문을 불러오지 못했습니다: ${error.message}` }, 500);

    const { data: summary, error: e2 } = await db.rpc('sajubom_summary', { tz: 'Asia/Seoul' });
    if (e2) console.error('summary', e2);

    return json({ ok: true, orders: orders || [], summary: summary || null });
  }

  if (action === 'set-status') {
    const id = String(body.id || '').trim();
    const status = String(body.status || '').trim();
    if (!id) return json({ error: '주문번호가 없습니다.' }, 400);
    if (!['paid', 'refunded', 'pending'].includes(status)) return json({ error: '상태는 paid·refunded·pending 중 하나입니다.' }, 400);

    const patch: Record<string, unknown> = { status };
    patch.refunded_at = status === 'refunded' ? new Date().toISOString() : null;

    const { data, error } = await db.from('sajubom_orders').update(patch).eq('id', id).select('*').single();
    if (error) return json({ error: `상태를 바꾸지 못했습니다: ${error.message}` }, 500);
    return json({ ok: true, order: data });
  }

  if (action === 'members') {
    /* v92 · 가입자 탭 — 회원(sajubom_members) + 주문을 이메일·회원ID 로 묶어 집계 */
    const limit = Math.min(Math.max(Number(body.limit) || 2000, 1), 5000);
    const [memRes, ordRes] = await Promise.all([
      db.from('sajubom_members').select('*').order('created_at', { ascending: false }).limit(limit),
      db.from('sajubom_orders').select('id, product_type, theme_key, buyer_name, buyer_email, amount, status, created_at, member_id').order('created_at', { ascending: false }).limit(limit),
    ]);
    if (memRes.error) return json({ error: `회원을 불러오지 못했습니다: ${memRes.error.message}` }, 500);
    const orders = ordRes.data || [];
    const members = memRes.data || [];
    const byEmail: Record<string, any> = {};
    const byId: Record<string, any> = {};
    const out: any[] = [];

    function labelOf(o: any) {
      if (o.product_type !== 'theme') return '인생사주 리포트';
      const key = String(o.theme_key || '');
      const tab = key.split(':')[1] || '';
      const tabNames: Record<string, string> = {
        newyear: '신년운세', life: '평생사주', sseom: '썸 속마음', love: '연애운', reunion: '재회운',
        couple: '커플궁합', wedding: '결혼운', divorce: '이혼·별거운', birth: '임신운', child: '자녀운',
        parent: '부모자리', money: '금전운', job: '직업운', startup: '사업운', estate: '부동산운',
      };
      return tabNames[tab] || (key ? key : '테마 풀이');
    }
    members.forEach((m: any) => {
      const row = {
        id: m.id, nickname: m.nickname || '이름 없음', email: m.email || '',
        provider: m.provider || 'kakao', created_at: m.created_at, last_login_at: m.last_login_at,
        total_amount: 0, orders_count: 0, purchases: [] as any[],
      };
      out.push(row);
      byId[m.id] = row;
      if (m.email) byEmail[String(m.email).toLowerCase()] = row;
    });
    orders.forEach((o: any) => {
      if (o.status === 'refunded') return;
      let row = (o.member_id && byId[o.member_id]) || (o.buyer_email && byEmail[String(o.buyer_email).toLowerCase()]) || null;
      if (!row) {
        row = {
          id: 'guest-' + String(o.buyer_email || o.buyer_name || o.id).toLowerCase(),
          nickname: o.buyer_name || '비회원', email: o.buyer_email || '',
          provider: 'guest', created_at: o.created_at, total_amount: 0, orders_count: 0, purchases: [] as any[],
        };
        out.push(row);
        if (o.buyer_email) byEmail[String(o.buyer_email).toLowerCase()] = row;
      }
      row.total_amount += Number(o.amount || 0);
      row.orders_count++;
      row.purchases.push({ id: o.id, label: labelOf(o), amount: Number(o.amount || 0), created_at: o.created_at, status: o.status });
    });
    out.sort((a, b) => String(b.created_at || '').localeCompare(String(a.created_at || '')));
    const today = new Date().toISOString().slice(0, 10);
    const summary = {
      total: out.length,
      buyers: out.filter((m: any) => m.orders_count > 0).length,
      today: out.filter((m: any) => String(m.created_at || '').slice(0, 10) === today).length,
    };
    return json({ ok: true, members: out, summary });
  }

  return json({ error: `알 수 없는 action 입니다: ${action}` }, 400);
});
