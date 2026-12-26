/* The front door. Serves the game, opens rooms and lets people into them. */
export { Room } from './room.js';

const LETTERS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', CODE = /^[A-HJ-KM-NP-Z2-9]{6}$/;
/* six letters from the server's secure source: about 890 million possible codes */
const newCode = () => { let s = ''; const b = new Uint8Array(1); while (s.length < 6) { crypto.getRandomValues(b); if (b[0] < 248) s += LETTERS[b[0] % 31]; } return s; };

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith('/api/')) return page(request, env, url);
    const origin = request.headers.get('Origin'), friendly = origin !== null && (origin === url.origin || (env.ALSO_FROM || '').split(' ').includes(origin));
    const reply = (status, body) => new Response(body ? JSON.stringify(body) : null, { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', Vary: 'Origin', ...(friendly ? { 'Access-Control-Allow-Origin': origin } : {}) } });
    if (url.pathname === '/api/hello' && request.method === 'GET') return reply(200, { bermuda: 1 });
    /* only the game's own pages may talk to rooms */
    if (!friendly) return reply(403, { error: 'origin' });
    const person = request.headers.get('CF-Connecting-IP') || 'local', within = async gate => !gate || (await gate.limit({ key: person })).success;
    if (url.pathname === '/api/room' && request.method === 'POST') {
      if (!await within(env.NEW_ROOMS)) return reply(429, { error: 'slow' });
      for (let k = 0; k < 5; k++) { const code = newCode(), made = await env.ROOMS.get(env.ROOMS.idFromName(code)).create(); if (made) return reply(200, { code, ...made }); }
      return reply(503, { error: 'busy' });
    }
    const m = url.pathname.match(/^\/api\/room\/([A-Z0-9]{6})(\/join)?$/);
    if (!m || !CODE.test(m[1])) return reply(404, { error: 'gone' });
    if (!await within(env.KNOCKS)) return reply(429, { error: 'slow' });
    const room = env.ROOMS.get(env.ROOMS.idFromName(m[1]));
    if (m[2] && request.method === 'POST') { const got = await room.join(); return reply(got.error ? { gone: 404, started: 409, full: 409 }[got.error] : 200, got); }
    if (!m[2] && request.headers.get('Upgrade') === 'websocket') return room.fetch(request);
    return reply(404, { error: 'gone' });
  },
};

/* the game itself, with strict rules about what the page may load or talk to */
async function page(request, env, url) {
  const got = await env.ASSETS.fetch(request), headers = new Headers(got.headers);
  headers.set('Content-Security-Policy', `default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self' wss://${url.host}; base-uri 'none'; form-action 'none'; frame-ancestors 'none'`);
  headers.set('X-Content-Type-Options', 'nosniff'); headers.set('Referrer-Policy', 'no-referrer'); headers.set('X-Frame-Options', 'DENY'); headers.set('Cross-Origin-Opener-Policy', 'same-origin');
  headers.set('Strict-Transport-Security', 'max-age=31536000'); headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');
  return new Response(got.body, { status: got.status, headers });
}
