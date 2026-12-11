#!/usr/bin/env node
// Writes public/data/home.json for the home page from the prod API (guest token).
// API down or broken: keep the existing file and exit 0, so a build never fails on it.
const fs = require('fs');
const path = require('path');

const API = process.env.API_BASE || 'https://api.trendbag.in';
const OUT = path.join(__dirname, '..', 'public', 'data', 'home.json');
const SHARE = 'https://share.trendbag.in';
const APP = 'https://app.trendbag.in';
// Hand-picked public looks, in page order: real photos only (no AI images, no mirror selfies).
const CURATED = [
  '102344867975172099', '102419446894596096', '102395447087108096', '102075723681796100',
  '119331920429043712', '102647927410692096', '102371426308100099', '102363692011524099',
  '102347753656324099', '102649772904452100', '102079074930692096', '102642135076868096',
  '102390736883716096'
];
const TEST_SHOPS = new Set(['trendbagfr']); // Shopify dev store, never shown publicly

let token = '';
async function api(p, { method = 'GET', body, ok404 = false } = {}) {
  const res = await fetch(API + p, {
    method,
    headers: {
      'content-type': 'application/json',
      'X-APP': 'MOBILE',
      ...(token && { Authorization: `Bearer ${token}` })
    },
    body: body && JSON.stringify(body),
    signal: AbortSignal.timeout(15000)
  });
  if (res.status === 404 && ok404) return null;
  if (!res.ok) throw new Error(`${method} ${p}: ${res.status}`);
  return res.json();
}
// optional reads: a failure drops that piece, not the snapshot
const tryApi = (p) => api(p, { ok404: true }).catch((e) => { console.warn(`snapshot-home: ${e.message}`); return null; });

const ageOn = (birthday, now = new Date()) => {
  const b = new Date(birthday);
  if (Number.isNaN(b.getTime())) return -1;
  let a = now.getUTCFullYear() - b.getUTCFullYear();
  if (now.getUTCMonth() < b.getUTCMonth() || (now.getUTCMonth() === b.getUTCMonth() && now.getUTCDate() < b.getUTCDate())) a -= 1;
  return a;
};

// Handle of a poster we may credit: active, adult (unknown age = skip), cached per profile.
const posters = new Map();
function poster(id) {
  if (!posters.has(id)) {
    posters.set(id, tryApi(`/api/user/profiles/${id}`).then((r) => {
      const p = r && r.profile;
      if (!p || r.deactivated || !p.username || ageOn(p.birthday) < 18) return null;
      return p.username;
    }));
  }
  return posters.get(id);
}

const product = (p) => ({
  id: p.id,
  title: p.title,
  image: (p.images && p.images[0]) || p.image_url || '',
  shop: p.shop_name || '',
  href: `${SHARE}/product/${p.id}`
});

async function look(top) {
  const cid = top.content_post_id;
  if (!cid) return null;
  const d = await tryApi(`/api/wardrobe/public/ootd/${encodeURIComponent(cid)}`);
  if (!d || d.visibility !== 'published' || d.status !== 'processed') return null;
  const handle = await poster(d.user_profile_id);
  if (!handle) return null;
  const ins = await tryApi(`/api/discovery/content/${encodeURIComponent(cid)}/insights`);
  return {
    id: cid,
    image: d.image_url,
    title: d.title || '',
    summary: d.summary || '',
    color_story: d.color_story || '',
    handle,
    href: `${SHARE}/ootd/${cid}`,
    aesthetics: (d.aesthetics || []).map(({ slug, name, weight }) => ({ slug, name, weight: Math.round(weight) })),
    palette: (d.palette || []).map(({ name, hex, percentage }) => ({ name, hex, percentage })),
    garments: (d.garments || [])
      .filter((g) => g.image_url)
      .map((g) => ({ name: g.name, image: g.image_url, note: g.note || '', point: g.point || null })),
    products: ((ins && ins.products) || []).filter((p) => p.id && !TEST_SHOPS.has(p.shop_name)).map(product)
  };
}

async function theme() {
  const cur = await tryApi('/api/content/themes/current');
  const t = cur && cur.theme;
  if (!t || !t.id) return null;
  const res = await tryApi(`/api/discovery/themes/${t.id}/looks?sort=top&page=0&limit=12`);
  const entries = [];
  for (const c of (res && res.content) || []) {
    const handle = await poster(c.owner_profile_id || c.author_id);
    const image = c.cover_thumbnail_url || c.thumbnail_url;
    if (handle && image) entries.push({ id: c.id, image, title: c.title || '', handle, href: `${SHARE}/ootd/${c.id}` });
    if (entries.length === 6) break;
  }
  return {
    slug: t.slug,
    title: t.title,
    issue: `Issue ${t.issue_no}, ${t.year}`,
    lede: (t.essay || '').split(/\n\s*\n/)[0].trim(),
    think: t.think || [],
    moodboard: (t.moodboard_urls || []).slice(0, 4),
    prize: t.prize_title || '',
    phase: cur.phase,
    phase_ends_at: cur.phase_ends_at || null,
    entries_count: cur.entries_count || 0,
    entries,
    href: `${APP}/theme/${t.slug}`
  };
}

async function main() {
  token = (await api('/api/user/auth/guest', { method: 'POST', body: { device_id: 'site-build-snapshot-01', platform: 'web' } })).access_token;
  if (!token) throw new Error('guest auth returned no token');
  const looks = [];
  for (const id of CURATED) {
    const l = await look({ content_post_id: id });
    if (l) looks.push(l);
  }
  if (!looks.length) throw new Error('no public looks came back');
  const data = { generated_at: new Date().toISOString(), theme: await theme(), looks };
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, JSON.stringify(data, null, 1) + '\n');
  console.log(`snapshot-home: ${looks.length} looks, theme ${data.theme ? data.theme.slug : 'none'} -> public/data/home.json`);
}

main().catch((e) => {
  console.warn(`snapshot-home: skipped, keeping the existing file (${e.message})`);
});
