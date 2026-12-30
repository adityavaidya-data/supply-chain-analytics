{
const $ = id => document.getElementById(id), fmt = n => n.toLocaleString('en-US');
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const O = ORDERS, N = O.n, MODES = O.modes, PROMISE = O.promise;
let mode, tier, seg, wh, tr, from, to, rev, late, rnd, rn2, land;

/* ---------- plain page parts ---------- */
$('adv').innerHTML = [
  ['Speed up packing, not shipping', 'A faster van cannot win back 5 days lost before it leaves. The warehouse is where the time goes.', 93, 'On time when shipped in 2 days', 12, 'On time after 8 days or more'],
  ['Pause same-day, or keep it for stock that is ready', 'It only works when the order leaves the warehouse within one day. Today the average is 4.9.', 83, 'Sea orders on time', 13, 'Same-day orders on time'],
  ['Move orders away from the slowest suppliers', 'Five C suppliers handle one order in six and need more than a day longer to get goods out.', 70, 'On time, A suppliers', 60, 'On time, C suppliers'],
].map(a => `<div><div class="two"><div class="b"><i style="--v:${a[2] * .75}%"></i>${a[2]}%<small>${a[3]}</small></div><div><i style="--v:${a[4] * .75}%"></i>${a[4]}%<small>${a[5]}</small></div></div><h3>${a[0]}</h3><p>${a[1]}</p></div>`).join('');

const Q = [
 ['Ship modes', `SELECT
    ship_mode,
    COUNT(*)                                 AS orders,
    ROUND(AVG(promised_days), 0)             AS promised_days,
    ROUND(AVG(warehouse_days), 1)            AS warehouse_days,
    ROUND(AVG(transit_days), 1)              AS transit_days,
    ROUND(AVG(is_on_time) * 100, 1)          AS on_time_pct
FROM v_orders
GROUP BY ship_mode
ORDER BY on_time_pct;`, ['Mode', 'Promised', 'Warehouse', 'Travel', 'On time'], [['Same-day', '2', '4.9', '1.0', '12.5%'], ['Rail', '14', '4.8', '9.4', '57.4%'], ['Air', '7', '5.0', '2.5', '61.5%'], ['Road', '14', '4.9', '6.5', '81.8%'], ['Sea', '35', '5.0', '24.5', '83.2%']]],
 ['Warehouse days', `SELECT
    CASE
        WHEN warehouse_days <= 2 THEN '1. 1 to 2 days'
        WHEN warehouse_days <= 4 THEN '2. 3 to 4 days'
        WHEN warehouse_days <= 7 THEN '3. 5 to 7 days'
        ELSE                          '4. 8 days or more'
    END                                      AS time_in_warehouse,
    COUNT(*)                                 AS orders,
    ROUND(AVG(is_on_time) * 100, 1)          AS on_time_pct
FROM v_orders
GROUP BY time_in_warehouse
ORDER BY time_in_warehouse;`, ['Time in warehouse', 'Orders', 'On time'], [['1 to 2 days', '2,938', '92.9%'], ['3 to 4 days', '4,255', '84.0%'], ['5 to 7 days', '2,656', '51.1%'], ['8 days or more', '2,151', '12.3%']]],
 ['3-day limit', `SELECT
    ship_mode,
    ROUND(AVG(is_on_time) * 100, 1)          AS on_time_now_pct,
    ROUND(AVG(LEAST(warehouse_days, 3) + transit_days <= promised_days) * 100, 1) AS on_time_3_day_cap_pct
FROM v_orders
GROUP BY ship_mode
ORDER BY on_time_now_pct;`, ['Mode', 'Now', 'With limit'], [['Same-day', '12.5%', '12.5%'], ['Rail', '57.4%', '79.1%'], ['Air', '61.5%', '98.3%'], ['Road', '81.8%', '99.6%'], ['Sea', '83.2%', '94.5%']]],
 ['Who pays', `SELECT
    c.customer_segment,
    COUNT(*)                                 AS orders,
    ROUND(COUNT(*) * 100 / SUM(COUNT(*)) OVER (), 1)             AS orders_share_pct,
    ROUND(SUM(o.revenue), 2)                 AS revenue,
    ROUND(SUM(o.revenue) * 100 / SUM(SUM(o.revenue)) OVER (), 1) AS revenue_share_pct
FROM v_orders o
JOIN dim_customer c USING (customer_id)
GROUP BY c.customer_segment
ORDER BY revenue DESC;`, ['Customers', 'Orders', 'Revenue'], [['Wholesale', '14.8%', '69.0%'], ['Corporate', '27.6%', '26.0%'], ['Retail', '42.0%', '4.2%'], ['E-commerce', '15.6%', '0.8%']]],
];
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const paint = s => esc(s).replace(/('[^']*')|\b(SELECT|FROM|WHERE|GROUP BY|ORDER BY|OVER|WITH|AS|CASE|WHEN|THEN|ELSE|END|DESC|IN|AVG|SUM|COUNT|LEAST|JOIN|USING|LIMIT|ROUND|LAG|ROW_NUMBER|YEAR)\b/g, (m, a) => `<span class="${a ? 'st' : 'kw'}">${m}</span>`);
let cur = 0;
const showQ = i => { cur = i; $('q').innerHTML = paint(Q[i][1]); $('copy').textContent = 'Copy query';
  $('res').innerHTML = `<thead><tr>${Q[i][2].map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${Q[i][3].map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody>`;
  [...$('tabs').children].forEach((b, k) => b.setAttribute('aria-pressed', k === i)); };
$('tabs').innerHTML = Q.map((q, i) => `<button type="button" data-i="${i}">${q[0]}</button>`).join('');
$('tabs').onclick = e => e.target.dataset.i && showQ(+e.target.dataset.i); showQ(0);
$('copy').onclick = () => navigator.clipboard.writeText(Q[cur][1]).then(() => $('copy').textContent = 'Copied', () => $('copy').textContent = 'Select the text to copy');

function replay() {
  const cap = +$('cap').value, ok = [0, 0, 0, 0, 0], now = [0, 0, 0, 0, 0], n = [0, 0, 0, 0, 0]; let s = 0;
  for (let i = 0; i < N; i++) { const m = mode[i]; n[m]++; if (!late[i]) now[m]++; if (Math.min(wh[i], cap) + tr[i] <= PROMISE[m]) { ok[m]++; s++; } }
  $('capv').textContent = cap === 1 ? '1 day' : cap + ' days'; $('cap').setAttribute('aria-valuetext', $('capv').textContent);
  $('pct').textContent = Math.round(s / N * 100) + '%'; const was = now.reduce((a, b) => a + b);
  $('say').textContent = `of orders on time, up from ${Math.round(was / N * 100)}% today. That is ${fmt(s - was)} fewer late orders.`;
  $('modes').innerHTML || ($('modes').innerHTML = MODES.map(m => `<div class="m"><span>${m}</span><div><i></i><u></u></div><b></b></div>`).join(''));
  [...$('modes').children].forEach((e, k) => { const p = ok[k] / n[k] * 100; e.querySelector('i').style.width = p + '%'; e.querySelector('u').style.left = now[k] / n[k] * 100 + '%'; e.querySelector('b').textContent = Math.round(p) + '%'; });
}

/* ---------- scenes ---------- */
const stage = $('stage'), lab = $('lab'), gl = $('gl').getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' });
let W, H, box, big;
const size = () => { W = stage.clientWidth; H = stage.clientHeight; big = W > 820; box = big ? { x: W * .43, y: H * .1, w: W * .52, h: H * .78 } : { x: 18, y: 30, w: W - 36, h: H * .45 }; };
const L = (x, y, html, c = '', t = 'translate(-50%,0)') => `<span class="${c}" style="left:${x}px;top:${y}px;transform:${t}">${html}</span>`;
const line = (x1, y1, x2, y2) => `<i style="left:${x1}px;top:${y1}px;width:${Math.hypot(x2 - x1, y2 - y1)}px;transform:rotate(${Math.atan2(y2 - y1, x2 - x1)}rad)"></i>`;
const BLUE = [.3, .72, 1], RED = [1, .31, .45], GREY = [.42, .52, .67], WHITE = [.93, .96, 1];
const fill = (P, ids, x, y, w, h) => { const n = ids.length; if (!n || w <= 0 || h <= 0) return; const cols = Math.max(1, Math.round(Math.sqrt(n * w / h))), rows = Math.ceil(n / cols);
  for (let k = 0; k < n; k++) { const i = ids[k]; P[i * 2] = x + (k % cols + .5 + (rnd[i] - .5) * .55) * w / cols; P[i * 2 + 1] = y + h - ((k / cols | 0) + .5 + (rn2[i] - .5) * .55) * h / rows; } };
const groups = (n, f) => { const g = Array.from({ length: n }, () => []); for (let i = 0; i < N; i++) { const k = f(i); if (k >= 0) g[k].push(i); } return g; };
const col = (P, ids, x, w, b, h) => { const a = ids.filter(i => !late[i]), c = ids.filter(i => late[i]), f = a.length / ids.length; fill(P, a, x, b - h * f, w, h * f); fill(P, c, x, b - h, w, h * (1 - f) - 3); return f; };
const still = (build, sz) => ({ build, sz, at(i, o) { o.x = this.P[i * 2]; o.y = this.P[i * 2 + 1]; o.c = late[i] ? RED : BLUE; o.a = .95; o.s = this.r || sz; } });
const dot = (w, h, n) => Math.max(1.6, Math.min(7, Math.sqrt(w * h / n) * .74));

/* globe */
const V = (la, lo) => { la *= Math.PI / 180; lo *= Math.PI / 180; return [Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo)]; };
const city = O.cities.map(c => V(c[1], c[2])), G = { spin: 0 };
const cam = (v, o) => { const s = Math.sin(G.spin), c = Math.cos(G.spin), x = v[0] * c + v[2] * s, z = -v[0] * s + v[2] * c, t = .38, y = v[1] * Math.cos(t) - z * Math.sin(t), q = v[1] * Math.sin(t) + z * Math.cos(t); o.x = G.x + x * G.r; o.y = G.y - y * G.r; o.z = q; return o; };
const arc = (a, b, t, lift, out) => { const d = Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]), w = Math.acos(d), s = Math.sin(w) || 1, k = w < .001 ? 1 - t : Math.sin((1 - t) * w) / s, m = w < .001 ? t : Math.sin(t * w) / s, h = 1 + Math.sin(t * Math.PI) * Math.min(.3, w * .22 + lift); for (let i = 0; i < 3; i++) out[i] = (a[i] * k + b[i] * m) * h; return out; };
const tmp = [0, 0, 0];
const RACE = 42, X = d => box.x + (big ? 74 : 62) + d / RACE * (box.w - (big ? 90 : 70));

const scenes = [
  { build() { G.r = big ? Math.min(W * .27, H * .43) : Math.min(W * .43, H * .235); G.x = big ? W * .7 : W / 2; G.y = big ? H * .5 : H * .255; return ''; },
    at(i, o, time) { const u = (time * (.05 + .06 * rn2[i]) + rnd[i] * 7) % 1; arc(city[from[i]], city[to[i]], u, .012 + .05 * rn2[i], tmp); cam(tmp, o); const back = o.z < 0 && Math.hypot(o.x - G.x, o.y - G.y) < G.r;
      o.c = late[i] ? RED : BLUE; o.a = (back ? 0 : .85) * Math.min(1, Math.sin(u * Math.PI) * 3); o.s = big ? 2.7 : 1.9; } },
  { race: 1, build() { const lh = box.h / 5; let s = ''; this.P = new Float32Array(N); const c = {};
      const ord = [...Array(N).keys()].sort((a, b) => rnd[a] - rnd[b]); for (const i of ord) { const k = mode[i] + '_' + (wh[i] + tr[i]); c[k] = (c[k] || 0) + 1; this.P[i] = c[k]; } this.c = c; let mx = 0; for (const k in c) mx = Math.max(mx, c[k]); this.lh = lh;
      this.cols = i => { const n = c[mode[i] + '_' + (wh[i] + tr[i])]; return n; };
      MODES.forEach((m, k) => { const y = box.y + lh * k; s += L(box.x, y + lh / 2, `<b>${m}</b>`, '', 'translate(0,-50%)') + line(X(PROMISE[k] + .93), y + lh * .06, X(PROMISE[k] + .93), y + lh * .94) + L(X(PROMISE[k] + .93) + 6, y + lh * .04, big ? `promised in ${PROMISE[k]} days` : PROMISE[k] + ' days', 'ax', 'none'); });
      for (let d = 0; d <= 40; d += 10) s += L(X(d), box.y + box.h + 6, d ? d : 'Day 0', 'ax'); return s; },
    at(i, o, time, day) { const m = mode[i], T = wh[i] + tr[i], done = day >= T, d = Math.min(day, T), n = this.cols(i), slot = X(1) - X(0), per = Math.max(1, Math.min(6, Math.ceil(n / 34))), k = this.P[i] - 1, y0 = box.y + this.lh * (m + .97), rows = Math.ceil(n / per), st = Math.min(this.lh * .74 / rows, 5.2);
      const px = X(d) + ((done ? (k % per + .5) / per : rnd[i]) - (done ? 0 : .5)) * slot * .82, py = done ? y0 - (Math.floor(k / per) + .5) * st : box.y + this.lh * (m + .24 + .68 * rn2[i]);
      const e = done ? Math.min(1, (day - T) * 1.6) : 1; o.x = px; o.y = done ? (box.y + this.lh * (m + .24 + .68 * rn2[i])) * (1 - e) + py * e : py;
      o.c = d > PROMISE[m] ? RED : day < wh[i] ? GREY : BLUE; o.a = done ? .9 : day < wh[i] ? .5 : .95; o.s = Math.min(big ? 3.4 : 2.1, Math.max(1.7, st)); } },
  still(function () { const g = groups(5, i => mode[i]), w = box.w / 5, b = box.y + box.h - 34, h = box.h - 80; let s = ''; this.R = [];
    [0, 2, 1, 3, 4].forEach((m, k) => { const cw = w * .86, x = box.x + w * k; const f = col(this.P, g[m], x, cw, b, h); this.R[m] = dot(cw, h, g[m].length); s += L(x + cw / 2, b - h - 34, `<b>${Math.round(f * 100)}%</b>`) + L(x + cw / 2, b + 8, MODES[m]); }); return s; }),
  still(function () { const g = groups(15, i => Math.min(15, wh[i]) - 1), w = box.w / 15, b = box.y + box.h - 44, h = box.h - 90; let s = ''; this.R = [];
    g.forEach((ids, k) => { const x = box.x + w * k, cw = w * .84, f = col(this.P, ids, x, cw, b, h); this.R[k] = dot(cw, h, ids.length); if (big || k % 2 === 0) s += L(x + cw / 2, b - h - 26, `<strong>${Math.round(f * 100)}%</strong>`) + L(x + cw / 2, b + 6, k === 14 ? '15+' : k + 1, 'ax'); });
    return s + L(box.x + box.w / 2, b + 26, 'Days in the warehouse. Numbers on top: share on time', 'ax'); }),
  still(function () { const g = groups(3, i => tier[i]), n = N, gap = 14, b = box.y + box.h - 44, h = box.h - 90; let s = '', x = box.x; this.R = [];
    g.forEach((ids, k) => { const w = (box.w - gap * 2) * ids.length / n, f = col(this.P, ids, x, w, b, h); this.R[k] = dot(w, h, ids.length); s += L(x + w / 2, b - h - 34, `<b>${Math.round(f * 100)}%</b>`) + L(x + w / 2, b + 8, `${O.tiers[k]} suppliers`); x += w + gap; }); return s; }),
  still(function () { const g = groups(4, i => seg[i]).map(a => a.sort((p, q) => rnd[p] - rnd[q])), h = box.h - 80, y = box.y + 30, gap = 8; let s = ''; this.R = []; const w1 = (box.w - gap) * .69, w2 = box.w - gap - w1, x2 = box.x + w1 + gap, h2 = (h - gap) * .84, put = (k, x, yy, w, hh) => { fill(this.P, g[k], x, yy, w, hh); this.R[k] = dot(w, hh, g[k].length); };
    put(0, box.x, y, w1, h); put(1, x2, y, w2, h2); const rest = g[2].concat(g[3]).sort((p, q) => rn2[p] - rn2[q]); fill(this.P, rest, x2, y + h2 + gap, w2, h - h2 - gap); this.R[2] = this.R[3] = dot(w2, h - h2 - gap, rest.length);
    return L(box.x + w1 / 2, y + h + 8, '<b>69%</b>Wholesale') + L(x2 + w2 / 2, y - 42, '<b>26%</b>Corporate') + L(x2 + w2 / 2, y + h + 8, '<b>5%</b>Retail and online'); }),
];
const key = [null, null, i => mode[i], i => Math.min(15, wh[i]) - 1, i => tier[i], i => seg[i]];
scenes.forEach((s, k) => { if (!key[k]) return; const b = s.build; s.build = function () { this.P = new Float32Array(N * 2); return b.call(this); }; s.at = function (i, o) { o.x = this.P[i * 2]; o.y = this.P[i * 2 + 1]; o.c = late[i] ? RED : BLUE; o.a = .95; o.s = this.R[key[k](i)]; }; });

/* ---------- drawing ---------- */
let prog, U = {}, buf, D, now = -1, prev = 0, t0 = 0, raceT = 0, live = true, NL, route = [];
function start() {
  const sh = (k, s) => { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); return o; };
  prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, 'attribute vec2 p;attribute vec4 c;attribute float s;uniform vec2 res;uniform float dpr;varying vec4 v;varying float z;void main(){gl_Position=vec4(p/res*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);gl_PointSize=s*dpr;z=s*dpr;v=c;}'));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, 'precision mediump float;varying vec4 v;varying float z;void main(){float d=length(gl_PointCoord-.5);float a=v.a*(z>2.5?smoothstep(.5,.36,d):1.);gl_FragColor=vec4(v.rgb*a,a);}'));
  gl.linkProgram(prog); gl.useProgram(prog); U.res = gl.getUniformLocation(prog, 'res'); U.dpr = gl.getUniformLocation(prog, 'dpr');
  const m = {}; for (let i = 0; i < N; i++) if (from[i] !== to[i]) { const k = from[i] * 99 + to[i]; m[k] = (m[k] || 0) + 1; }
  route = Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, 260).map(e => [Math.floor(e[0] / 99), e[0] % 99]);
  NL = land.length / 3; D = new Float32Array((N + NL + route.length * 26) * 7); buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, D.byteLength, gl.DYNAMIC_DRAW);
  [['p', 2, 0], ['c', 4, 8], ['s', 1, 24]].forEach(a => { const l = gl.getAttribLocation(prog, a[0]); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, a[1], gl.FLOAT, false, 28, a[2]); });
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(8 / 255, 17 / 255, 31 / 255, 1);
}
function go(s, jump) {
  if (s === now && !jump) return; prev = jump || now < 0 ? s : now; now = s; t0 = performance.now() - (jump ? 5000 : 0); const html = scenes[s].build(); if (prev !== s && jump) scenes[prev].build();
  if (scenes[s].race) raceT = performance.now() + (jump ? 0 : 900); lab.style.opacity = 0; $('clock').style.opacity = scenes[s].race ? 1 : 0; clearTimeout(go.k); go.k = setTimeout(() => { lab.innerHTML = html; lab.style.opacity = 1; }, jump || calm ? 0 : 900);
}
function resize() { size(); const d = Math.min(devicePixelRatio || 1, 2), c = $('gl'); c.width = W * d; c.height = H * d; gl.viewport(0, 0, c.width, c.height); gl.uniform2f(U.res, W, H); gl.uniform1f(U.dpr, d); scenes[0].build(); if (now >= 0) go(now, true); }
const a = { x: 0, y: 0, z: 0, c: BLUE, a: 1, s: 2 }, b = { ...a };
function frame(ms) {
  requestAnimationFrame(frame); if (!live) return;
  const steps = $('steps').children, mid = innerHeight * (big ? .62 : .8); let s = 0; for (let i = 0; i < steps.length; i++) if (steps[i].getBoundingClientRect().top < mid) s = i; go(s);
  const time = calm ? 3 : ms / 1000, t = calm ? 1 : Math.min(1, (ms - t0) / 1700); G.spin = (calm ? -1.5 : time * .08 - 1.75);
  let day = calm ? 60 : Math.max(0, (ms - raceT) / 1000 * 3); if (day > 78) { raceT = ms; day = 0; } day = Math.min(day, 60); if (scenes[now].race) $('clock').textContent = 'Day ' + Math.min(RACE, Math.floor(day));
  let q = 0; const S = scenes[now], R = scenes[prev], same = t >= 1 || prev === now, put = (x, y, c, al, z) => { D[q++] = x; D[q++] = y; D[q++] = c[0]; D[q++] = c[1]; D[q++] = c[2]; D[q++] = al; D[q++] = z; };
  const g = (now === 0 ? (prev === 0 ? 1 : t) : 0) + (prev === 0 && now !== 0 ? 1 - t : 0);
  if (g > 0) { for (let i = 0; i < NL; i++) { cam([land[i * 3], land[i * 3 + 1], land[i * 3 + 2]], a); if (a.z > 0) put(a.x, a.y, GREY, g * (.3 + .55 * a.z), big ? 2.3 : 1.5); }
    for (const r of route) for (let k = 1; k < 26; k++) { arc(city[r[0]], city[r[1]], k / 26, .03, tmp); cam(tmp, a); if (a.z > 0) put(a.x, a.y, GREY, g * .3, 1); } }
  for (let i = 0; i < N; i++) { S.at(i, b, time, day); if (!same) { R.at(i, a, time, 60); let k = Math.min(1, Math.max(0, t * 1.5 - rnd[i] * .5)); k = k * k * (3 - 2 * k); const w = Math.sin(k * 3.1416) * 40 * (rn2[i] - .5); put(a.x + (b.x - a.x) * k + w, a.y + (b.y - a.y) * k + w, k > .5 ? b.c : a.c, a.a + (b.a - a.a) * k, a.s + (b.s - a.s) * k); } else put(b.x, b.y, b.c, b.a, b.s); }
  gl.bufferSubData(gl.ARRAY_BUFFER, 0, D.subarray(0, q)); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.POINTS, 0, q / 7);
}

(async () => {
  const un = async s => new Uint8Array(await new Response(new Blob([Uint8Array.from(atob(s), c => c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
  const u = await un(O.data), c = k => u.subarray(N * k, N * (k + 1)); mode = c(0).map(v => v & 7); tier = c(0).map(v => v >> 3 & 3); seg = c(0).map(v => v >> 5); wh = c(1); tr = c(2); from = c(3); to = c(4); rev = c(6);
  late = mode.map((m, i) => +(wh[i] + tr[i] > PROMISE[m]));
  let r = 7; const f = () => (r = (r * 16807) % 2147483647) / 2147483647; rnd = new Float32Array(N).map(f); rn2 = new Float32Array(N).map(f);
  const l = new Int16Array((await un(O.land)).buffer); land = new Float32Array(l.length / 2 * 3); for (let i = 0; i < l.length / 2; i++) land.set(V(l[i * 2] / 180, l[i * 2 + 1] / 180), i * 3);
  $('cap').oninput = replay; replay();
  if (!gl) { $('load').textContent = 'The moving orders need WebGL, which this browser has turned off. The findings are all in the text.'; return; }
  start(); resize(); new ResizeObserver(resize).observe(stage);
  new IntersectionObserver(e => live = e[0].isIntersecting).observe($('story')); $('load').remove(); requestAnimationFrame(frame);
})().catch(e => { $('load').textContent = 'The moving orders could not start here. The findings are all in the text.'; console.error(e); });
}
