// Creature Garden — a glowing night garden beside the academy greenhouse, home to four baby magical creatures.
// The treat basket hands out star berries and moon carrots: drop one on a creature to make it happy.
// Feed all four for a star; another star hides under the hay bale. Tap the baby dragon for a sparkle puff,
// tap the glow-flowers to change their colour.
import { room, groundShell, floorPoly, isoItem, at, shades, proj, isoDef } from '../iso.js';
import { INK, svg, text, starPath } from './common.js';
import { PRESETS } from '../avatar.js';

const R = room({ cols: 10, rows: 9, ox: 768, oy: 214, wallH: 0 });
R.charScale = 0.56;

const WOOD = '#C99A6C', WOOD_L = '#E2C29C', WOOD_D = '#A87A5A', BARK = '#8B6450', CREAM = '#FBF7EF';
const LILAC = '#B79CF0', TEAL = '#7FCFC4', TURQ = '#3CC7B8', SKY = '#9CC8EE', SUN = '#F5DE7A', IRON = '#4F4B7A';
const LEAF = '#7FBF8A', LEAF_D = '#5E9E78', LEAF_L = '#A8D89A', HAY = '#EBCB86', ORANGE = '#F2B266';
const LN = 'stroke="#3E3252" stroke-opacity=".55" stroke-width="1.6" stroke-linejoin="round"';
const f1 = (n) => +n.toFixed(1);
const P = (a) => a.map(([x, y]) => `${f1(x)},${f1(y)}`).join(' ');
const XY = ([x, y]) => `${f1(x)} ${f1(y)}`;

// ---------- tiny drawing kit ----------
function box({ u = 0, v = 0, z = 0, w, d, h, top, left, right, topDecor = '', leftDecor = '', rightDecor = '', op = 1 }) {
  const bx = (u - v) * 64, by = (u + v) * 32 - z;
  const B = [bx, by], Rr = [bx + w * 64, by + w * 32], F = [bx + (w - d) * 64, by + (w + d) * 32], L = [bx - d * 64, by + d * 32];
  const up = ([x, y]) => [x, y - h];
  const o = op < 1 ? ` fill-opacity="${op}"` : '';
  let s = '';
  if (h > 0) {
    s += `<polygon points="${P([L, F, up(F), up(L)])}" fill="${left}"${o} ${LN}/>`;
    if (leftDecor) s += `<g transform="matrix(1,0.5,0,1,${f1(L[0])},${f1(L[1] - h)})">${leftDecor}</g>`;
    s += `<polygon points="${P([F, Rr, up(Rr), up(F)])}" fill="${right}"${o} ${LN}/>`;
    if (rightDecor) s += `<g transform="matrix(1,-0.5,0,1,${f1(F[0])},${f1(F[1] - h)})">${rightDecor}</g>`;
  }
  s += `<polygon points="${P([up(B), up(Rr), up(F), up(L)])}" fill="${top}"${o} ${LN}/>`;
  if (topDecor) s += `<g transform="matrix(64,32,-64,32,${f1(B[0])},${f1(B[1] - h)})">${topDecor}</g>`;
  return s;
}
function cyl(cx, cy, rx, h, col, top = shades(col).top) {
  const ry = rx / 2, t = cy - h;
  return `<path d="M${f1(cx - rx)} ${f1(t)} V${f1(cy)} A${rx} ${ry} 0 0 0 ${f1(cx + rx)} ${f1(cy)} V${f1(t)} Z" fill="${col}" ${LN}/>
    <ellipse cx="${f1(cx)}" cy="${f1(t)}" rx="${rx}" ry="${ry}" fill="${top}" ${LN}/>`;
}
const item = (fw, fd, h, body) => isoItem(fw, fd, h, [{ svg: body, u: 0, v: 0, w: 0, d: 0 }]);
const planeL = (u, v, z, body) => { const [x, y] = at(u, v, z); return `<g transform="matrix(1,0.5,0,1,${f1(x)},${f1(y)})">${body}</g>`; };
const shadow = (cx, cy, rx, ry = rx / 2.6) => `<ellipse cx="${f1(cx)}" cy="${f1(cy)}" rx="${rx}" ry="${f1(ry)}" fill="#1E1A40" opacity=".18"/>`;
const blob = (x, y, r, col) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${col}" ${LN}/>`;
const bump = (it, cls) => { it.el.classList.remove(cls); void it.el.offsetWidth; it.el.classList.add(cls); };
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const eyes = (x1, x2, y, r = 3.4) => `<circle cx="${f1(x1)}" cy="${f1(y)}" r="${r}" fill="${INK}"/><circle cx="${f1(x2)}" cy="${f1(y)}" r="${r}" fill="${INK}"/>
  <circle cx="${f1(x1 + r * 0.35)}" cy="${f1(y - r * 0.4)}" r="${f1(r * 0.38)}" fill="#fff"/><circle cx="${f1(x2 + r * 0.35)}" cy="${f1(y - r * 0.4)}" r="${f1(r * 0.38)}" fill="#fff"/>`;

// ---------- background ----------
function skyStars(n, maxY) {
  return `<g fill="#FFF8D6">${Array.from({ length: n }, (_, i) => `<circle cx="${(i * 211 + 37) % 1600}" cy="${(i * 83 + 11) % maxY}" r="${f1(0.8 + (i % 3) * 0.6)}" opacity="${0.45 + (i % 4) * 0.14}"/>`).join('')}</g>`;
}
// far-away academy on the hill: towers with pointy roofs and warm windows
function academy(x, y) {
  const tower = (dx, w, h, roof, col = '#3B3F7E') => `<rect x="${x + dx - w / 2}" y="${y - h}" width="${w}" height="${h}" fill="${col}"/>
    <path d="M${x + dx - w / 2 - 6} ${y - h} L${x + dx} ${y - h - roof} L${x + dx + w / 2 + 6} ${y - h} Z" fill="#4A4590"/>
    <circle cx="${x + dx}" cy="${y - h - roof - 6}" r="3.4" fill="${SUN}"/>
    ${[0.3, 0.6].map((k) => `<rect x="${x + dx - 4}" y="${y - h * (1 - k) - 8}" width="8" height="11" rx="4" fill="#FFE9A0" opacity=".9"/>`).join('')}`;
  return `${tower(-110, 40, 120, 60)}${tower(-50, 34, 90, 46)}<rect x="${x - 90}" y="${y - 70}" width="170" height="70" fill="#353876"/>
    ${[-70, -40, -10, 20, 50].map((dx) => `<rect x="${x + dx}" y="${y - 50}" width="9" height="13" rx="4.5" fill="#FFE9A0" opacity=".85"/>`).join('')}
    ${tower(10, 52, 150, 80, '#40448A')}${tower(80, 36, 104, 50)}<path d="M${x + 6} ${y - 260} l4 -18 l4 18 z" fill="${SUN}" opacity=".9"/>`;
}
function backFence() {
  let s = '';
  const posts = [];
  for (let g = 6.4; g <= 9.95; g += 0.6) posts.push(proj(R, g, 0.08));
  posts.slice(1).forEach((p, i) => { for (const z of [14, 30]) s += `<path d="M${XY([posts[i][0], posts[i][1] - z])} L${XY([p[0], p[1] - z])}" stroke="${WOOD_D}" stroke-width="4"/>`; });
  return s + posts.map(([x, y]) => `<rect x="${f1(x - 3.5)}" y="${f1(y - 40)}" width="7" height="40" rx="2" fill="${WOOD}" ${LN}/><circle cx="${f1(x)}" cy="${f1(y - 42)}" r="4" fill="${LILAC}"/>`).join('');
}
const mush = (gx, gy, s = 1, col = TEAL) => {
  const [x, y] = proj(R, gx, gy);
  return `<circle cx="${f1(x)}" cy="${f1(y - 10 * s)}" r="${f1(16 * s)}" fill="${col}" opacity=".22"/>
    ${[[-7, 0, 1], [6, 3, 0.8], [0, 6, 0.6]].map(([dx, dy, k]) => `<path d="M${f1(x + dx * s)} ${f1(y + dy * s)} v${f1(-9 * s * k)}" stroke="${CREAM}" stroke-width="${f1(3 * s * k)}"/><path d="M${f1(x + (dx - 7 * k) * s)} ${f1(y + (dy - 8 * k) * s)} q${f1(7 * k * s)} ${f1(-10 * k * s)} ${f1(14 * k * s)} 0 z" fill="${col}" ${LN}/>`).join('')}`;
};
const stone = (gx, gy, s = 1) => { const [x, y] = proj(R, gx, gy); return `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(20 * s)}" ry="${f1(9 * s)}" fill="#E9E0CC" ${LN}/><ellipse cx="${f1(x - 4 * s)}" cy="${f1(y - 2 * s)}" rx="${f1(8 * s)}" ry="${f1(3 * s)}" fill="#fff" opacity=".5"/>`; };
const pathAttr = 'fill="#E3D7BE" stroke="#E3D7BE" stroke-width="18" stroke-linejoin="round"';

const bg = (w) => {
  const aurora = w.weather === 'aurora';
  const tile = `patternUnits="userSpaceOnUse" patternTransform="matrix(64,32,-64,32,${R.ox},${R.oy})"`;
  const hedge = (x, y, s, col) => `<g transform="translate(${x} ${y}) scale(${s})">${blob(-40, -20, 34, col)}${blob(0, -34, 40, col)}${blob(44, -18, 32, col)}<rect x="-70" y="-22" width="140" height="22" fill="${col}"/></g>`;
  return svg(1600, 900, `
  <defs>
    <linearGradient id="gd-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1C2160"/><stop offset=".55" stop-color="#3E4294"/><stop offset="1" stop-color="${aurora ? '#5F8AAE' : '#8C80C8'}"/></linearGradient>
    <radialGradient id="gd-moon"><stop offset="0" stop-color="#FFF6D2" stop-opacity=".45"/><stop offset="1" stop-color="#FFF6D2" stop-opacity="0"/></radialGradient>
    <linearGradient id="gd-au1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7FF0D2" stop-opacity="0"/><stop offset=".5" stop-color="#7FF0D2" stop-opacity=".5"/><stop offset="1" stop-color="#7FF0D2" stop-opacity="0"/></linearGradient>
    <linearGradient id="gd-au2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C9B8F2" stop-opacity="0"/><stop offset=".5" stop-color="#C9B8F2" stop-opacity=".45"/><stop offset="1" stop-color="#C9B8F2" stop-opacity="0"/></linearGradient>
    <radialGradient id="gd-glow"><stop offset="0" stop-color="#FFE9A0" stop-opacity=".35"/><stop offset="1" stop-color="#FFE9A0" stop-opacity="0"/></radialGradient>
    <pattern id="gd-grass" width="1" height="1" ${tile}>
      <path d="M.2 .3 l.03 -.08 M.24 .3 l-.02 -.07 M.7 .65 l.03 -.08 M.74 .65 l-.02 -.07" stroke="#6FAE82" stroke-width=".02"/>
      <circle cx=".52" cy=".14" r=".025" fill="#C9F2E6"/><circle cx=".86" cy=".4" r=".02" fill="#E7DCFF"/><circle cx=".1" cy=".8" r=".02" fill="#FFF3B0"/></pattern>
  </defs>
  <rect width="1600" height="900" fill="url(#gd-sky)"/>
  ${aurora ? `<path d="M-40 200 Q260 50 600 150 T1200 110 T1640 170 L1640 260 Q1300 200 1180 220 T600 250 T-40 300 Z" fill="url(#gd-au1)"/>
    <path d="M-40 110 Q360 10 700 100 T1640 90 L1640 160 Q1200 140 900 170 T-40 200 Z" fill="url(#gd-au2)"/>` : ''}
  ${skyStars(aurora ? 50 : 85, 400)}
  ${[[260, 60], [600, 150], [980, 40], [1180, 200], [80, 230]].map(([x, y]) => starPath(x, y, 6, '#FFF3B0')).join('')}
  <circle cx="1360" cy="120" r="120" fill="url(#gd-moon)"/><circle cx="1360" cy="120" r="44" fill="#FFF6D2"/><circle cx="1346" cy="108" r="8" fill="#F0E6B8"/><circle cx="1376" cy="134" r="10" fill="#F0E6B8"/>
  <path d="M-20 470 Q160 360 360 410 T760 400 T1180 380 T1640 420 V640 H-20 Z" fill="#33467E"/>
  ${academy(250, 420)}
  <path d="M-20 520 Q240 450 520 490 T1080 470 T1640 500 V900 H-20 Z" fill="#3D5A86"/>
  <path d="M-20 700 Q400 650 800 690 T1640 680 V900 H-20 Z" fill="#456596"/>
  <g fill="#7E8CC4" opacity=".35"><ellipse cx="160" cy="820" rx="220" ry="40"/><ellipse cx="1440" cy="800" rx="220" ry="44"/><ellipse cx="800" cy="890" rx="420" ry="36"/></g>
  ${hedge(120, 560, 1.1, '#3F6E78')}${hedge(330, 590, 0.9, '#477A80')}${hedge(1300, 560, 1.2, '#3F6E78')}${hedge(1500, 600, 1, '#477A80')}
  <g fill="#FFE9A0">${[[80, 520], [470, 500], [1140, 470], [1460, 510], [980, 500]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6"/><circle cx="${x}" cy="${y}" r="7" opacity=".3"/>`).join('')}</g>
  ${groundShell(R, { top: '#8CC79A', pattern: 'gd-grass', sideL: '#9A7458', sideR: '#866248', layer: '#6A4C3C', depth: 46, edge: '#A8D89A' })}
  ${floorPoly(R, [[6.4, 0], [10, 0], [10, 3.3], [6.4, 3.3]], 'fill="#D9C78A" opacity=".55"')}
  ${floorPoly(R, [[4.6, 9], [5.4, 9], [5.4, 4.2], [6.6, 2.0], [6.2, 1.7], [4.6, 3.9]], pathAttr)}
  ${floorPoly(R, [[3.0, 3.6], [5.0, 3.6], [5.0, 4.2], [3.0, 4.2]], pathAttr)}
  ${[[3.6, 6.4], [2.9, 6.9], [3.3, 7.5], [0.6, 6.9], [7.4, 4.4], [8.2, 4.8], [8.9, 5.4]].map(([gx, gy], i) => stone(gx, gy, 0.8 + (i % 3) * 0.12)).join('')}
  <ellipse cx="${f1(proj(R, 5.8, 3.9)[0])}" cy="${f1(proj(R, 5.8, 3.9)[1])}" rx="150" ry="74" fill="url(#gd-glow)"/>
  ${backFence()}
  ${mush(0.4, 3.4, 1, TEAL)}${mush(9.6, 3.9, 0.9, LILAC)}${mush(2.6, 8.6, 1.1, SKY)}${mush(6.3, 8.6, 0.9, TEAL)}${mush(9.5, 8.4, 1, SUN)}${mush(3.3, 0.4, 0.8, LILAC)}`);
};

// ---------- props ----------
const greenhouse = () => {
  const fw = 2.6, fd = 2.4, h = 130;
  const glass = { top: '#CDEAF6', left: '#B9DFF1', right: '#A6D2EA' };
  const panes = (len, hh) => `<path d="${Array.from({ length: Math.floor(len / 32) }, (_, i) => `M${(i + 1) * 32} 0 V${hh}`).join(' ')} M0 ${hh / 2} H${len}" stroke="#fff" stroke-width="3" opacity=".9"/>`;
  const plant = (u, v, s, col) => { const [x, y] = at(u, v); return `<circle cx="${f1(x)}" cy="${f1(y - 34 * s)}" r="${f1(30 * s)}" fill="${col}" opacity=".35"/>${blob(x - 12 * s, y - 22 * s, 16 * s, LEAF_D)}${blob(x + 12 * s, y - 26 * s, 15 * s, LEAF)}${blob(x, y - 38 * s, 17 * s, LEAF)}<circle cx="${f1(x - 6 * s)}" cy="${f1(y - 44 * s)}" r="${f1(6 * s)}" fill="${col}" ${LN}/><circle cx="${f1(x + 10 * s)}" cy="${f1(y - 32 * s)}" r="${f1(5 * s)}" fill="${col}" ${LN}/>`; };
  // gable roof: ridge along u, at mid-depth
  const r1 = at(0, fd / 2, h + 70), r2 = at(fw, fd / 2, h + 70);
  const e = (u, v) => at(u, v, h);
  return item(fw, fd, h + 80, `${shadow(...at(fw / 2, fd / 2), 190, 74)}
    ${box({ u: 0, v: 0, w: fw, d: fd, h: 14, ...shades('#E3D7BE') })}
    ${plant(0.6, 0.6, 1.1, LILAC)}${plant(1.8, 0.7, 1, TEAL)}${plant(1.0, 1.6, 0.9, SUN)}${plant(2.0, 1.8, 1.1, SKY)}
    ${box({ u: 0, v: 0, z: 14, w: fw, d: fd, h: h - 14, ...glass, op: 0.45,
      leftDecor: `${panes(fw * 64, h - 14)}<path d="M${fw * 64 * 0.38} ${h - 14} V30 Q${fw * 64 * 0.5} 8 ${fw * 64 * 0.62} 30 V${h - 14}" fill="${WOOD_L}" stroke="#3E3252" stroke-opacity=".5" stroke-width="1.6"/><circle cx="${fw * 64 * 0.58}" cy="${h * 0.6}" r="3" fill="${SUN}"/>`,
      rightDecor: panes(fd * 64, h - 14) }).replace(/fill="#CDEAF6" fill-opacity="0.45"/, 'fill="none"')}
    <polygon points="${P([e(0, 0), e(fw, 0), r2, r1])}" fill="#BFE3F4" fill-opacity=".55" ${LN}/>
    <polygon points="${P([r1, r2, e(fw, fd), e(0, fd)])}" fill="#D6EEF8" fill-opacity=".6" ${LN}/>
    <polygon points="${P([e(fw, 0), e(fw, fd), r2])}" fill="#A6D2EA" fill-opacity=".6" ${LN}/>
    <path d="M${XY(r1)} L${XY(r2)}" stroke="${CREAM}" stroke-width="5" stroke-linecap="round"/>
    ${[0.5, 1.0, 1.5, 2.0].map((u) => `<path d="M${XY(at(u, 0, h))} L${XY(at(u, fd / 2, h + 70))} L${XY(at(u, fd, h))}" stroke="#fff" stroke-width="2.4" fill="none" opacity=".8"/>`).join('')}
    ${starPath(f1(r2[0]), f1(r2[1] - 12), 9, SUN, LN)}
    ${planeL(0.2, fd + 0.02, 120, `<rect width="96" height="22" rx="6" fill="${CREAM}" ${LN}/>${text(48, 15, 'Glow House', 11, '#7A64B0')}`)}`);
};

const fenceSeg = (len, axis) => () => {
  const fw = axis === 'u' ? len : 0.12, fd = axis === 'u' ? 0.12 : len;
  const pt = (t, z) => (axis === 'u' ? at(t, 0.06, z) : at(0.06, t, z));
  const n = Math.max(1, Math.round(len / 0.6));
  let s = '';
  for (const z of [14, 30]) s += `<path d="M${XY(pt(0.05, z))} L${XY(pt(len - 0.05, z))}" stroke="#2A2448" stroke-opacity=".5" stroke-width="6" stroke-linecap="round"/><path d="M${XY(pt(0.05, z))} L${XY(pt(len - 0.05, z))}" stroke="${WOOD}" stroke-width="4" stroke-linecap="round"/>`;
  for (let i = 0; i <= n; i++) { const [x, y] = pt(0.05 + ((len - 0.1) * i) / n, 0); s += `<rect x="${f1(x - 3.5)}" y="${f1(y - 40)}" width="7" height="40" rx="2" fill="${WOOD_L}" ${LN}/><circle cx="${f1(x)}" cy="${f1(y - 42)}" r="4" fill="${LILAC}"/>`; }
  return item(fw, fd, 50, s);
};

const nest = () => {
  const [cx, cy] = at(0.5, 0.5);
  const twigs = Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * Math.PI * 2; return `<path d="M${f1(cx + Math.cos(a) * 30)} ${f1(cy - 34 + Math.sin(a) * 12)} q${f1(Math.cos(a + 1) * 12)} ${f1(-4 + Math.sin(a) * 4)} ${f1(Math.cos(a + 2) * 16)} ${f1(Math.sin(a + 2) * 6)}" stroke="${i % 2 ? '#A07A52' : '#C49A6A'}" stroke-width="3" fill="none" stroke-linecap="round"/>`; }).join('');
  return item(1, 1, 70, `${shadow(cx, cy + 3, 52, 18)}${cyl(cx, cy, 40, 26, BARK, WOOD_L)}
    <ellipse cx="${cx}" cy="${cy - 26}" rx="26" ry="13" fill="none" stroke="${WOOD}" stroke-width="2"/>
    <ellipse cx="${cx}" cy="${cy - 32}" rx="36" ry="15" fill="#A07A52" ${LN}/><ellipse cx="${cx}" cy="${cy - 36}" rx="26" ry="9" fill="#7A5A3E"/>
    ${twigs}<path d="M${cx + 22} ${cy - 40} l6 -4 l3 6 z M${cx - 26} ${cy - 30} l-5 -5 l7 -2 z" fill="${CREAM}" ${LN}/>`);
};

const hay = () => {
  const straw = Array.from({ length: 12 }, (_, i) => { const [x, y] = at(0.08 + i * 0.085, 0.8, 4 + (i % 4) * 10); return `<path d="M${f1(x)} ${f1(y)} l${(i % 3) - 1} -9" stroke="#C9A35A" stroke-width="1.6"/>`; }).join('');
  return item(1.1, 0.8, 70, `${shadow(...at(0.55, 0.4), 72, 26)}
    ${box({ u: 0, v: 0, w: 1.1, d: 0.8, h: 46, ...shades(HAY),
      topDecor: '<path d="M.3 0 V.8 M.8 0 V.8" stroke="#B88A4A" stroke-width=".05"/><path d="M.1 .2 l.12 .05 M.5 .5 l.1 -.04 M.9 .3 l.08 .06 M.2 .62 l.1 .03" stroke="#C9A35A" stroke-width=".025"/>',
      leftDecor: '<path d="M19 0 V46 M51 0 V46" stroke="#B88A4A" stroke-width="3"/>', rightDecor: '<path d="M14 0 V46 M38 0 V46" stroke="#B88A4A" stroke-width="3"/>' })}
    ${straw}`);
};

const pond = () => {
  const [x, y] = at(1.2, 1.0);
  const rx = 1.05 * 90.5, ry = 1.0 * 45.25;
  const pad = (dx, dy, s, fl) => `<path d="M${f1(x + dx)} ${f1(y + dy)} m${-12 * s} 0 a${12 * s} ${6 * s} 0 1 0 ${24 * s} 0 l${-12 * s} -1 z" fill="${LEAF}" ${LN}/>${fl ? `<circle cx="${f1(x + dx + 2)}" cy="${f1(y + dy - 4)}" r="10" fill="${fl}" opacity=".3"/><circle cx="${f1(x + dx + 2)}" cy="${f1(y + dy - 3)}" r="4.5" fill="${fl}" ${LN}/>` : ''}`;
  // the tiny water dragon peeking out of the water
  const dx = x + 34, dy = y - 4;
  const dragon = `<path d="M${dx - 54} ${dy + 6} q8 -16 16 0" fill="${TURQ}" ${LN}/><path d="M${dx - 30} ${dy + 6} q8 -18 16 0" fill="${TURQ}" ${LN}/>
    <path d="M${dx - 8} ${dy + 6} Q${dx - 8} ${dy - 34} ${dx + 6} ${dy - 38} Q${dx + 22} ${dy - 40} ${dx + 22} ${dy - 26} Q${dx + 18} ${dy - 16} ${dx + 8} ${dy - 18} Q${dx + 6} ${dy - 6} ${dx + 8} ${dy + 6} Z" fill="${TURQ}" ${LN}/>
    <path d="M${dx + 2} ${dy - 38} l-6 -10 l9 4 z M${dx + 10} ${dy - 40} l0 -11 l6 9 z" fill="${LILAC}" ${LN}/>
    <circle cx="${dx + 12}" cy="${dy - 30}" r="2.8" fill="${INK}"/><circle cx="${dx + 13}" cy="${dy - 31}" r="1" fill="#fff"/>
    <ellipse cx="${dx}" cy="${dy + 6}" rx="20" ry="4" fill="#fff" opacity=".45"/>`;
  return item(2.4, 2.0, 70, `
    <ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(rx + 10)}" ry="${f1(ry + 7)}" fill="#D7CFE6" ${LN}/>
    ${Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * Math.PI * 2; return `<ellipse cx="${f1(x + Math.cos(a) * (rx + 6))}" cy="${f1(y + Math.sin(a) * (ry + 4))}" rx="11" ry="6" fill="${i % 2 ? '#E9E0CC' : '#D9CFE2'}" ${LN}/>`; }).join('')}
    <ellipse cx="${f1(x)}" cy="${f1(y + 2)}" rx="${f1(rx - 4)}" ry="${f1(ry - 3)}" fill="#5E9FD6" ${LN}/>
    <ellipse cx="${f1(x - 10)}" cy="${f1(y + 4)}" rx="${f1(rx - 26)}" ry="${f1(ry - 16)}" fill="#7DB8E6" opacity=".6"/>
    <ellipse cx="${f1(x - 40)}" cy="${f1(y - 10)}" rx="26" ry="4" fill="#fff" opacity=".4"/>
    ${pad(-50, 14, 1, LILAC)}${pad(-12, 24, 0.9, SUN)}${pad(56, 16, 1.1, TEAL)}${pad(-70, -8, 0.8, '')}
    ${dragon}
    ${[[-96, -4], [-88, 8], [92, -6]].map(([ox, oy]) => `<path d="M${f1(x + ox)} ${f1(y + oy)} v-18 M${f1(x + ox + 4)} ${f1(y + oy)} v-13" stroke="${LEAF_D}" stroke-width="2.6" stroke-linecap="round"/><ellipse cx="${f1(x + ox)}" cy="${f1(y + oy - 20)}" rx="2.8" ry="6" fill="${BARK}"/>`).join('')}`);
};

const basket = () => {
  const [cx, cy] = at(0.45, 0.35);
  const wick = shades('#E0B07A');
  return item(0.9, 0.7, 90, `${shadow(cx, cy + 4, 50, 18)}
    ${box({ u: 0, v: 0, w: 0.9, d: 0.7, h: 34, ...wick,
      leftDecor: `<path d="M0 11 H57.6 M0 22 H57.6" stroke="#C99772" stroke-width="2.4"/>${Array.from({ length: 6 }, (_, i) => `<path d="M${6 + i * 9} 2 V32" stroke="#C99772" stroke-width="1.4" opacity=".6"/>`).join('')}`,
      rightDecor: '<path d="M0 11 H44.8 M0 22 H44.8" stroke="#C99772" stroke-width="2.4"/>' })}
    ${[[-18, -38, SUN], [-4, -42, LILAC], [10, -38, SUN]].map(([dx, dy, c]) => starPath(cx + dx, cy + dy, 7, c, LN)).join('')}
    <path d="M${cx + 16} ${cy - 30} q6 -16 10 -18 q2 6 -4 20 z" fill="${SKY}" ${LN}/><path d="M${cx + 26} ${cy - 48} l4 -8 M${cx + 26} ${cy - 48} l-3 -8" stroke="${LEAF_D}" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M${cx - 30} ${cy - 30} Q${cx} ${cy - 76} ${cx + 30} ${cy - 30}" stroke="#C99772" stroke-width="5" fill="none" stroke-linecap="round"/>
    ${planeL(-0.05, 0.85, 26, `<rect width="56" height="20" rx="6" fill="${CREAM}" ${LN}/>${text(28, 14, 'Treats', 10, '#7A64B0')}`)}`);
};

const GLOW = [SKY, LILAC, TEAL, SUN, '#B7E8A0'];
const glowFlower = (it) => {
  const c = GLOW[(it?.data.c || 0) % GLOW.length];
  const [x, y] = at(0.3, 0.3);
  const heads = [[-12, -50, 1], [12, -40, 0.85], [0, -28, 0.7]];
  return item(0.6, 0.6, 70, `<ellipse cx="${x}" cy="${y}" rx="22" ry="8" fill="#1E1A40" opacity=".14"/>
    <circle cx="${x}" cy="${y - 40}" r="34" fill="${c}" opacity=".22"/>
    ${heads.map(([dx, dy]) => `<path d="M${x} ${y} Q${x + dx * 0.3} ${y + dy * 0.5} ${x + dx} ${y + dy}" stroke="${LEAF_D}" stroke-width="2.6" fill="none"/>`).join('')}
    <path d="M${x} ${y} Q${x - 16} ${y - 10} ${x - 18} ${y - 4} Q${x - 8} ${y + 2} ${x} ${y} Z M${x} ${y} Q${x + 14} ${y - 12} ${x + 18} ${y - 6} Q${x + 8} ${y + 2} ${x} ${y} Z" fill="${LEAF}" ${LN}/>
    ${heads.map(([dx, dy, s]) => `<path d="M${f1(x + dx - 9 * s)} ${f1(y + dy - 2)} Q${f1(x + dx)} ${f1(y + dy - 18 * s)} ${f1(x + dx + 9 * s)} ${f1(y + dy - 2)} Q${f1(x + dx + 6 * s)} ${f1(y + dy + 6 * s)} ${f1(x + dx)} ${f1(y + dy + 3 * s)} Q${f1(x + dx - 6 * s)} ${f1(y + dy + 6 * s)} ${f1(x + dx - 9 * s)} ${f1(y + dy - 2)} Z" fill="${c}" ${LN}/><circle cx="${f1(x + dx)}" cy="${f1(y + dy + 4 * s)}" r="${f1(2.6 * s)}" fill="#FFF8D6"/>`).join('')}`);
};

const lantern = (it) => {
  const on = it?.data.on !== false;
  const [cx, cy] = at(0.2, 0.2, 120);
  return item(0.4, 0.4, 170, `${shadow(...at(0.2, 0.2), 20, 8)}
    ${box({ u: 0.15, v: 0.15, w: 0.1, d: 0.1, h: 124, ...shades(IRON) })}
    <path d="M${cx} ${cy - 4} q16 -6 22 6" stroke="${IRON}" stroke-width="3" fill="none"/>
    ${on ? `<circle cx="${cx + 22}" cy="${cy + 20}" r="48" fill="#FFF0A8" opacity=".22"/>` : ''}
    <rect x="${cx + 12}" y="${cy + 4}" width="20" height="28" rx="6" fill="${on ? '#FFE9A0' : '#C9C3E6'}" fill-opacity=".85" ${LN}/>
    ${on ? [[18, 12], [26, 18], [20, 24], [27, 27]].map(([dx, dy]) => `<circle cx="${cx + dx}" cy="${cy + dy}" r="2" fill="#FFF8D6"/>`).join('') : ''}
    <rect x="${cx + 10}" y="${cy}" width="24" height="6" rx="3" fill="${IRON}" ${LN}/>`);
};

const sign = () => {
  const [x, y] = at(0.25, 0.25);
  return item(0.5, 0.5, 140, `${shadow(x, y + 2, 18, 7)}<rect x="${x - 4}" y="${y - 110}" width="8" height="110" fill="${WOOD_D}" ${LN}/>
    ${planeL(0.25, 0.25, 118, `<path d="M-60 0 H44 L58 14 L44 28 H-60 Z" fill="${WOOD_L}" ${LN}/>${text(-6, 19, 'Creature Garden', 11, '#7A64B0')}`)}
    ${planeL(0.25, 0.25, 84, `<path d="M-50 0 H40 V24 H-50 L-62 12 Z" fill="${CREAM}" ${LN}/>${text(-6, 16, 'Be gentle 💚', 10, '#4E9B5A')}`)}`);
};

// ---------- the creatures (our own baby magical friends) ----------
const dragonArt = () => {
  const [x, y] = at(0.45, 0.4);
  const body = '#8FD9C9', dark = '#5BB3A7';
  return item(0.9, 0.8, 120, `${shadow(x, y + 2, 40, 13)}
    <path d="M${x + 16} ${y - 12} Q${x + 58} ${y - 4} ${x + 52} ${y - 30} Q${x + 48} ${y - 44} ${x + 60} ${y - 48}" stroke="#3E3252" stroke-opacity=".55" stroke-width="15" fill="none" stroke-linecap="round"/>
    <path d="M${x + 16} ${y - 12} Q${x + 58} ${y - 4} ${x + 52} ${y - 30} Q${x + 48} ${y - 44} ${x + 60} ${y - 48}" stroke="${body}" stroke-width="12" fill="none" stroke-linecap="round"/>
    <path d="M${x + 60} ${y - 48} l2 -14 l10 10 z" fill="${LILAC}" ${LN}/>
    <path d="M${x - 14} ${y - 54} Q${x - 52} ${y - 88} ${x - 44} ${y - 46} Q${x - 38} ${y - 54} ${x - 30} ${y - 40} Z" fill="${LILAC}" ${LN}/>
    <path d="M${x + 14} ${y - 54} Q${x + 50} ${y - 90} ${x + 44} ${y - 48} Q${x + 38} ${y - 56} ${x + 30} ${y - 42} Z" fill="${LILAC}" ${LN}/>
    <ellipse cx="${x}" cy="${y - 30}" rx="27" ry="28" fill="${body}" ${LN}/>
    <ellipse cx="${x}" cy="${y - 26}" rx="15" ry="19" fill="#FBF3D0" ${LN}/>
    <path d="M${x - 11} ${y - 32} H${x + 11} M${x - 13} ${y - 22} H${x + 13} M${x - 10} ${y - 12} H${x + 10}" stroke="#E2D3A0" stroke-width="2"/>
    <ellipse cx="${x - 15}" cy="${y - 3}" rx="10" ry="6" fill="${body}" ${LN}/><ellipse cx="${x + 15}" cy="${y - 3}" rx="10" ry="6" fill="${body}" ${LN}/>
    <ellipse cx="${x - 22}" cy="${y - 34}" rx="6" ry="9" fill="${body}" ${LN} transform="rotate(25 ${x - 22} ${y - 34})"/><ellipse cx="${x + 22}" cy="${y - 34}" rx="6" ry="9" fill="${body}" ${LN} transform="rotate(-25 ${x + 22} ${y - 34})"/>
    <path d="M${x - 14} ${y - 92} l-6 -14 l12 8 z M${x + 14} ${y - 92} l6 -14 l-12 8 z" fill="${SUN}" ${LN}/>
    <path d="M${x - 6} ${y - 96} l6 -10 l6 10 z" fill="${LILAC}" ${LN}/>
    <ellipse cx="${x}" cy="${y - 74}" rx="29" ry="24" fill="${body}" ${LN}/>
    <ellipse cx="${x}" cy="${y - 62}" rx="15" ry="9" fill="#B5E8DE" ${LN}/>
    <circle cx="${x - 5}" cy="${y - 63}" r="1.6" fill="${dark}"/><circle cx="${x + 5}" cy="${y - 63}" r="1.6" fill="${dark}"/>
    <path d="M${x - 5} ${y - 57} q5 4 10 0" stroke="${INK}" stroke-width="1.6" fill="none" stroke-linecap="round"/>
    ${eyes(x - 12, x + 12, y - 78, 5)}
    <ellipse cx="${x - 21}" cy="${y - 66}" rx="5" ry="3" fill="${LILAC}" opacity=".55"/><ellipse cx="${x + 21}" cy="${y - 66}" rx="5" ry="3" fill="${LILAC}" opacity=".55"/>`);
};

const unicornArt = () => {
  const [x, y] = at(0.5, 0.35);
  const coat = '#FBF7EF', mane = [LILAC, TEAL, SKY];
  const leg = (dx) => `<rect x="${x + dx - 4}" y="${y - 36}" width="9" height="34" rx="4" fill="${coat}" ${LN}/><rect x="${x + dx - 4}" y="${y - 8}" width="9" height="7" rx="2" fill="${LILAC}" ${LN}/>`;
  return item(1.0, 0.7, 160, `${shadow(x, y + 2, 48, 14)}
    ${leg(16)}${leg(-26)}
    <path d="M${x + 32} ${y - 54} Q${x + 58} ${y - 56} ${x + 52} ${y - 30} Q${x + 48} ${y - 16} ${x + 60} ${y - 10} Q${x + 40} ${y - 8} ${x + 38} ${y - 30} Z" fill="${mane[0]}" ${LN}/>
    <path d="M${x + 36} ${y - 50} Q${x + 50} ${y - 46} ${x + 46} ${y - 28}" stroke="${mane[1]}" stroke-width="4" fill="none" stroke-linecap="round"/>
    <ellipse cx="${x + 4}" cy="${y - 50}" rx="36" ry="21" fill="${coat}" ${LN}/>
    ${starPath(x + 16, y - 52, 7, SUN, LN)}
    ${leg(26)}${leg(-16)}
    <path d="M${x - 22} ${y - 60} L${x - 34} ${y - 94} L${x - 16} ${y - 100} L${x - 4} ${y - 64} Z" fill="${coat}" ${LN}/>
    <ellipse cx="${x - 32}" cy="${y - 104}" rx="19" ry="15" fill="${coat}" ${LN}/>
    <ellipse cx="${x - 46}" cy="${y - 97}" rx="11" ry="9" fill="#F1ECE0" ${LN}/>
    <circle cx="${x - 51}" cy="${y - 98}" r="1.4" fill="${INK}"/>
    <path d="M${x - 50} ${y - 91} q4 3 8 0" stroke="${INK}" stroke-width="1.5" fill="none" stroke-linecap="round"/>
    <path d="M${x - 24} ${y - 116} l2 -14 l8 11 z" fill="${coat}" ${LN}/>
    <path d="M${x - 36} ${y - 116} L${x - 42} ${y - 142} L${x - 30} ${y - 118} Z" fill="${SUN}" ${LN}/>
    <path d="M${x - 38} ${y - 124} l6 -1 M${x - 39} ${y - 131} l4 -1" stroke="#D9B84A" stroke-width="1.6"/>
    ${[[-20, -114, 0], [-14, -102, 1], [-10, -88, 2], [-6, -74, 0], [-24, -118, 1]].map(([dx, dy, k]) => `<circle cx="${x + dx}" cy="${y + dy}" r="${k === 0 ? 8 : 7}" fill="${mane[k]}" ${LN}/>`).join('')}
    <path d="M${x - 40} ${y - 109} q4 -4 8 0" stroke="${INK}" stroke-width="2" fill="none" stroke-linecap="round"/>
    <ellipse cx="${x - 36}" cy="${y - 100}" rx="4" ry="2.6" fill="${LILAC}" opacity=".5"/>`);
};

const bunnyArt = () => {
  const [x, y] = at(0.3, 0.3);
  const fur = '#E4E8FA', inner = '#C9B8F2';
  return item(0.6, 0.6, 110, `${shadow(x, y + 2, 26, 9)}
    <circle cx="${x + 20}" cy="${y - 22}" r="9" fill="#fff" ${LN}/>
    ${blob(x - 10, y - 18, 14, fur)}${blob(x + 10, y - 18, 14, fur)}${blob(x, y - 28, 18, fur)}
    <ellipse cx="${x - 8}" cy="${y - 6}" rx="7" ry="4.6" fill="${fur}" ${LN}/><ellipse cx="${x + 8}" cy="${y - 6}" rx="7" ry="4.6" fill="${fur}" ${LN}/>
    <ellipse cx="${x - 9}" cy="${y - 76}" rx="7" ry="20" fill="${fur}" ${LN} transform="rotate(-16 ${x - 9} ${y - 66})"/>
    <ellipse cx="${x - 9}" cy="${y - 74}" rx="3.4" ry="14" fill="${inner}" transform="rotate(-16 ${x - 9} ${y - 66})"/>
    <ellipse cx="${x + 10}" cy="${y - 74}" rx="7" ry="19" fill="${fur}" ${LN} transform="rotate(22 ${x + 10} ${y - 62})"/>
    <ellipse cx="${x + 10}" cy="${y - 72}" rx="3.4" ry="13" fill="${inner}" transform="rotate(22 ${x + 10} ${y - 62})"/>
    <circle cx="${x}" cy="${y - 50}" r="18" fill="${fur}" ${LN}/>
    <path d="M${x - 3} ${y - 66} a6 6 0 1 0 6 8 a4.4 5 0 1 1 -6 -8 z" fill="${SUN}"/>
    ${eyes(x - 7, x + 7, y - 50, 3.2)}
    <path d="M${x - 2} ${y - 44} l2 2 l2 -2 z" fill="#9A80D8"/>
    <path d="M${x - 14} ${y - 44} h-10 M${x - 14} ${y - 41} l-9 3 M${x + 14} ${y - 44} h10 M${x + 14} ${y - 41} l9 3" stroke="#9AA3C8" stroke-width="1.2"/>
    <ellipse cx="${x - 12}" cy="${y - 45}" rx="3.6" ry="2.2" fill="${inner}" opacity=".6"/><ellipse cx="${x + 12}" cy="${y - 45}" rx="3.6" ry="2.2" fill="${inner}" opacity=".6"/>
    ${starPath(x - 22, y - 66, 4, '#FFF3B0')}${starPath(x + 24, y - 54, 3, '#FFF3B0')}`);
};

const phoenixArt = () => {
  const [x, y] = at(0.25, 0.25);
  return item(0.5, 0.5, 80, `${shadow(x, y + 2, 18, 6)}
    <path d="M${x + 12} ${y - 14} q16 -2 20 -14 q-4 12 -10 18 z" fill="${TEAL}" ${LN}/><path d="M${x + 10} ${y - 8} q16 4 22 -6 q-2 12 -14 14 z" fill="${LILAC}" ${LN}/>
    <circle cx="${x}" cy="${y - 20}" r="18" fill="${SUN}" ${LN}/>
    <ellipse cx="${x}" cy="${y - 14}" rx="10" ry="9" fill="#FFF3C8"/>
    <ellipse cx="${x - 16}" cy="${y - 18}" rx="5" ry="8" fill="${ORANGE}" ${LN} transform="rotate(20 ${x - 16} ${y - 18})"/>
    <ellipse cx="${x + 16}" cy="${y - 18}" rx="5" ry="8" fill="${ORANGE}" ${LN} transform="rotate(-20 ${x + 16} ${y - 18})"/>
    <path d="M${x - 8} ${y - 36} Q${x - 14} ${y - 52} ${x - 6} ${y - 58} Q${x - 6} ${y - 46} ${x - 2} ${y - 38} Z" fill="${ORANGE}" ${LN}/>
    <path d="M${x - 2} ${y - 38} Q${x - 2} ${y - 58} ${x + 6} ${y - 64} Q${x + 4} ${y - 50} ${x + 6} ${y - 38} Z" fill="${SUN}" ${LN}/>
    <path d="M${x + 5} ${y - 37} Q${x + 10} ${y - 52} ${x + 18} ${y - 54} Q${x + 12} ${y - 44} ${x + 10} ${y - 35} Z" fill="${TEAL}" ${LN}/>
    ${eyes(x - 7, x + 7, y - 24, 2.8)}
    <path d="M${x - 4} ${y - 19} L${x + 4} ${y - 19} L${x} ${y - 13} Z" fill="${ORANGE}" ${LN}/>
    <path d="M${x - 6} ${y - 2} v4 M${x + 6} ${y - 2} v4" stroke="${ORANGE}" stroke-width="2.4" stroke-linecap="round"/>`);
};

// ---------- treats & feeding ----------
const TREATS = {
  starberry: { name: 'star berries', w: 56, h: 50, art: `<ellipse cx="28" cy="40" rx="22" ry="7" fill="${LEAF}" stroke="${INK}" stroke-width="1.6"/>${starPath(18, 30, 11, SUN, `stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"`)}${starPath(38, 28, 11, LILAC, `stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"`)}${starPath(28, 16, 10, SUN, `stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"`)}<circle cx="25" cy="13" r="2" fill="#fff" opacity=".8"/>` },
  mooncarrot: { name: 'a moon carrot', w: 56, h: 50, art: `<path d="M14 44 Q8 20 30 10 Q40 6 44 12 Q30 16 26 30 Q24 40 14 44 Z" fill="${SKY}" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/><path d="M22 34 l5 1 M26 24 l5 2 M30 17 l4 2" stroke="#6E9ECB" stroke-width="2"/><path d="M42 11 q8 -8 10 -8 M42 11 q4 -10 4 -10 M42 11 q10 -2 12 0" stroke="${LEAF_D}" stroke-width="3" fill="none" stroke-linecap="round"/>${starPath(16, 10, 4, '#FFF3B0')}` },
};
const CREATURES = { dragon: 'the baby dragon', unicorn: 'the unicorn foal', bunny: 'the moon-bunny', phoenix: 'the phoenix chick' };
const HAPPY = {
  dragon: ['Nom nom! *happy little puff* 🐉', 'Rawr-yum! Thank you! 💚', 'Crunchy! My tummy feels sparkly ✨'],
  unicorn: ['Neee-hee-yum! 🦄', '*happy hoof stomp* Thank you! ✨', 'My horn is all glowy now! 🌟'],
  bunny: ['*nibble nibble* Moon-tastic! 🌙', 'Boing! Thank you! 💙', 'Yummy! *floats a little higher* ✨'],
  phoenix: ['Cheep cheep! So warm and yummy! 🧡', '*fluffs up happily* ✨', 'Peep! My crest is glowing! 🔥'],
};
let visit = { coins: 0, fed: new Set() }; // reset each time you enter the garden
const MAX_COINS = 10;

function creatureUnder(api, t) {
  const cx = t.gx + t.fw / 2, cy = t.gy + t.fd / 2, pad = 0.35;
  for (const id of Object.keys(CREATURES)) {
    const c = api.get(id);
    if (c && cx > c.gx - pad && cx < c.gx + c.fw + pad && cy > c.gy - pad && cy < c.gy + c.fd + pad) return c;
  }
  // or dropped right onto its body on screen
  const pt = [t.x + t.w / 2, t.y + t.h / 2];
  for (const id of Object.keys(CREATURES)) { const c = api.get(id); if (c && api.inside(pt, c, 4)) return c; }
  return null;
}
function feed(api, t, c) {
  api.remove(t);
  api.sfx.yum();
  bump(c, 'hop');
  const mx = c.x + c.w / 2;
  api.sparkle(mx, c.y + c.h * 0.35, ['💜', '💛', '✨', '💚']);
  api.bubble(mx, c.y - 4, pick(HAPPY[c.id]));
  if (visit.coins < MAX_COINS) { visit.coins += 2; api.earn(2, mx, c.y - 50); }
  visit.fed.add(c.id);
  if (visit.fed.size === Object.keys(CREATURES).length && !api.starFound('garden-dragon') && !api.get('garden-dragon')) {
    api.later(() => {
      const d = api.get('dragon');
      api.bubble(800, 170, 'All four creatures are full and happy! ⭐');
      api.addStar('garden-dragon', 0, 0, { spawned: true, gx: d ? Math.min(R.cols - 0.5, d.gx + 1.0) : 4.6, gy: d ? d.gy + 0.4 : 4.8 });
    }, 900);
  }
}
function treat(api, kind, spot) {
  const f = TREATS[kind];
  return api.add({
    id: api.uid(kind), x: 0, y: 0, w: f.w, h: f.h, cls: 'food', small: true,
    gx: spot.gx, gy: spot.gy, gz: 0, fw: 0.3, fd: 0.3, ax: f.w / 2, ay: f.h - 4,
    art: () => svg(f.w, f.h, f.art),
    onGive: (i, a, who) => a.eat(i, who, kind === 'starberry' ? 'Star berries taste like sparkles! ✨' : 'A moon carrot? Crunchy! 🌙'),
    onDrop: (i, a) => {
      const c = creatureUnder(a, i);
      if (c) feed(a, i, c);
    },
  }, { spawned: true });
}

// ---------- characters ----------
const G = PRESETS.girl, B = PRESETS.boy;
const LOOKS = {
  fennick: { ...B, hairStyle: 'fluffy', hair: '#7A5A3E', skin: '#E9C3A3', eyes: '#4E9B5A', glasses: 'round', hat: 'straw', top: 'sweater', topColor: '#7FBF8A', collar: 'round', collarColor: '#F5DE7A', neck: 'scarf', neckColor: '#F5DE7A', bottom: 'widePants', bottomColor: '#8B6450', socks: 'none', shoes: 'boots', shoesColor: '#5E9E78' },
  saffi: { ...G, hairStyle: 'pigtails', hair: '#2E2A3A', skin: '#9A6B4C', eyes: '#8B6450', hairAcc: 'bow', glasses: 'none', hat: 'none', top: 'hoodie', topColor: '#F5DE7A', collar: 'hood', collarColor: '#7FCFC4', neck: 'none', badge: false, bottom: 'skirt', bottomColor: '#7FCFC4', socks: 'knee', socksColor: '#FFFFFF', shoes: 'sneakers', shoesColor: '#B79CF0' },
};

const I = isoDef;
const happyTap = (cls, lines, glyphs) => (it, api) => { bump(it, cls); api.sfx.boing(); api.bubble(it.x + it.w / 2, it.y - 4, pick(lines)); api.sparkle(it.x + it.w / 2, it.y + it.h * 0.4, glyphs); };
const flowerTap = (it, api) => { it.data.c++; api.setArt(it); api.sfx.click(); api.sparkle(it.x + it.w / 2, it.y + 20, ['✨', '🌼', '💫']); };

export const GARDEN = {
  id: 'garden', posKey: 'garden-iso', title: 'Creature Garden 🐉', back: ['scene', { id: 'academy' }], backLabel: 'Map',
  weather: { key: 'academyWeather', options: [['stars', '✨', 'Starry'], ['aurora', '🌌', 'Magic lights']] },
  outdoor: true, light: 'outdoor', iso: R, avatar: [4.6, 6.3],
  frame: 'linear-gradient(#1C2160, #3E4294 55%, #8C80C8)',
  bg,
  // under the hay bale by the nest
  stars: [{ id: 'garden-nest', gx: 5.45, gy: 1.7 }],
  characters: [
    { id: 'fennick', look: LOOKS.fennick, gx: 4.9, gy: 3.1, say: ["Evening! I'm Mister Fennick Bramblewood, keeper of the Creature Garden 🌿", 'Take a treat from the basket and drop it on a hungry creature! 🧺', 'Our baby dragon puffs sparkles when you tap it — never fire, only sparkles ✨', 'The phoenix chick hatched last week. The hay by her nest is a bit messy…'] },
    { id: 'saffi', look: LOOKS.saffi, gx: 8.6, gy: 5.6, say: ["Hi! I'm Saffi. The moon-bunny is my favourite! 🌙", 'Tap the glow-flowers, they change colour! 🌼', 'The unicorn foal LOVES moon carrots 🥕✨', 'Did you see the tiny water dragon in the pond? 💧'] },
  ],
  init: (api) => {
    visit = { coins: 0, fed: new Set() };
    for (const it of api.items.values()) if (it.def.thru) it.el.style.pointerEvents = 'none';
  },
  items: [
    I('greenhouse', 0.3, 0.3, 2.6, 2.4, greenhouse, { drag: false, onTap: (it, api) => { api.sfx.click(); api.sparkle(it.x + it.w / 2, it.y + 120, ['🌸', '✨', '🌿']); api.bubble(it.x + it.w / 2, it.y + 60, 'The Glow House — moonflowers grow in here! 🌙'); } }),
    I('nest', 3.5, 0.5, 1, 1, nest, { drag: false, surface: 40, onTap: (it, api) => { api.sfx.click(); api.bubble(it.x + it.w / 2, it.y, 'A cosy nest! 🪺'); } }),
    I('phoenix', 3.75, 0.75, 0.5, 0.5, phoenixArt, { gz: 40, small: true, onTap: happyTap('waddle', ['Cheep! 🐣', 'Peep peep! *warm wiggle*', 'Cheep cheep! ✨'], ['✨', '🧡', '💛']) }),
    I('hay', 4.9, 1.3, 1.1, 0.8, hay, { onTap: (it, api) => { bump(it, 'boing'); api.bubble(it.x + it.w / 2, it.y, 'Prickly hay! Is something under it? 👀'); } }),
    I('fence1', 6.3, 0.1, 0.12, 1.1, fenceSeg(1.1, 'v'), { drag: false, thru: true }),
    I('fence2', 6.3, 2.1, 0.12, 1.1, fenceSeg(1.1, 'v'), { drag: false, thru: true }),
    I('fence3', 6.3, 3.2, 1.2, 0.12, fenceSeg(1.2, 'u'), { drag: false, thru: true }),
    I('fence4', 7.5, 3.2, 1.2, 0.12, fenceSeg(1.2, 'u'), { drag: false, thru: true }),
    I('fence5', 8.7, 3.2, 1.2, 0.12, fenceSeg(1.2, 'u'), { drag: false, thru: true }),
    I('unicorn', 8.0, 1.1, 1.0, 0.7, unicornArt, { onTap: happyTap('boing', ['Neee-hee! 🦄', '*shakes sparkly mane* ✨', 'Want to see me prance? 🌟'], ['✨', '🌟', '💜']) }),
    I('pond', 0.7, 4.4, 2.4, 2.0, pond, { floor: true, drag: false,
      onTap: (it, api) => {
        const [x, y] = proj(R, it.gx + 1.4, it.gy + 1.0);
        api.effect(x, y, 'wx-ripple', '<svg viewBox="0 0 120 60" width="120" height="60"><ellipse cx="60" cy="30" rx="54" ry="24" fill="none" stroke="#fff" stroke-width="4" opacity=".8"/></svg>', 1400);
        api.sfx.pour(); api.bubble(x, y - 50, pick(['Blub blub! says the tiny water dragon 💧', 'Splish! 🐉💦', 'The water dragon waves a fin! 👋']));
      } }),
    I('dragon', 3.5, 4.5, 0.9, 0.8, dragonArt, {
      onTap: (it, api) => {
        bump(it, 'boing'); api.sfx.pop();
        const mx = it.x + it.w / 2, my = it.y + 20;
        api.effect(mx + 10, my, 'wx-puff', `<svg viewBox="0 0 90 70" width="90" height="70"><g fill="#E9E2FA" stroke="#B79CF0" stroke-width="2">${[[30, 40, 18], [50, 30, 20], [64, 44, 15], [42, 50, 14]].map(([cx, cy, r]) => `<circle cx="${cx}" cy="${cy}" r="${r}"/>`).join('')}</g>${starPath(36, 30, 6, SUN)}${starPath(60, 42, 5, TEAL)}</svg>`, 1300);
        api.sparkle(mx + 10, my, ['✨', '⭐', '💫']);
        api.bubble(mx, it.y - 4, pick(['Puff! ✨', '*sparkly sneeze* ✨', 'Pff-pff! Look, sparkles! 💫']));
      } }),
    I('bunny', 6.4, 5.4, 0.6, 0.6, bunnyArt, { cls: 'wx-float', onTap: happyTap('hop', ['Boing boing! 🌙', '*twitchy nose* Hello!', 'I hop all the way to the moon! 🌙'], ['🌙', '✨', '⭐']) }),
    I('basket', 4.4, 7.2, 0.9, 0.7, basket, { drag: false, data: { n: 0 },
      onTap: (it, api) => {
        if (api.count('starberry') + api.count('mooncarrot') >= 3) { api.bubble(it.x + it.w / 2, it.y, 'Give those treats to the creatures first! 🧺'); return; }
        const k = it.data.n++;
        const kind = k % 2 ? 'mooncarrot' : 'starberry';
        treat(api, kind, { gx: it.gx + 1.05, gy: Math.min(R.rows - 0.4, it.gy - 0.2 + (k % 3) * 0.55) });
        api.bubble(it.x + it.w / 2, it.y, kind === 'starberry' ? 'Star berries! Drop them on a creature 🌟' : 'A moon carrot! Who is hungry? 🌙');
      } }),
    I('glow1', 0.6, 7.6, 0.6, 0.6, glowFlower, { small: true, data: { c: 0 }, onTap: flowerTap }),
    I('glow2', 3.0, 2.9, 0.6, 0.6, glowFlower, { small: true, data: { c: 1 }, onTap: flowerTap }),
    I('glow3', 9.1, 4.4, 0.6, 0.6, glowFlower, { small: true, data: { c: 2 }, onTap: flowerTap }),
    I('glow4', 7.8, 7.6, 0.6, 0.6, glowFlower, { small: true, data: { c: 3 }, onTap: flowerTap }),
    I('lantern', 5.8, 3.7, 0.4, 0.4, lantern, { drag: false, data: { on: true }, onTap: (it, api) => { it.data.on = !it.data.on; api.setArt(it); api.sfx.click(); } }),
    I('sign', 2.2, 8.2, 0.5, 0.5, sign, { drag: false, onTap: (it, api) => { api.sfx.click(); api.bubble(it.x + it.w / 2, it.y + 20, 'Creature Garden — be gentle, and bring treats! 💚'); } }),
  ],
};
