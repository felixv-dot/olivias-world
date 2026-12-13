// Astronomy Tower — the round open-air top of the academy's tallest tower, high above a sea of clouds.
// Brass telescope → a space fact; the planet model → "Planet Path" ordering puzzle; a comet that zooms when tapped;
// a pile of cushions hides a star. Everything stays on the round stone floor.
import { room, isoItem, at, shades, proj, isoDef } from '../iso.js';
import { INK, svg, text, starPath } from './common.js';
import { PRESETS } from '../avatar.js';

const R = room({ cols: 9, rows: 9, ox: 800, oy: 196, wallH: 0 });
R.charScale = 0.58;

const WOOD = '#C99A6C', WOOD_L = '#E2C29C', WOOD_D = '#A87A5A', CREAM = '#FBF7EF';
const LILAC = '#B79CF0', TEAL = '#7FCFC4', TURQ = '#3CC7B8', SKY = '#9CC8EE', SUN = '#F5DE7A', GREEN = '#9BD08A';
const NIGHT = '#1E2150', BRASS = '#D9A54A', BRASS_L = '#F0C86A', BRASS_D = '#A8792E', IRON = '#4F4B7A';
const STONE = '#CFC6E6';
const LN = 'stroke="#3E3252" stroke-opacity=".55" stroke-width="1.6" stroke-linejoin="round"';
const f1 = (n) => +n.toFixed(1);
const P = (a) => a.map(([x, y]) => `${f1(x)},${f1(y)}`).join(' ');

// ---------- tiny drawing kit ----------
function box({ u = 0, v = 0, z = 0, w, d, h, top, left, right, topDecor = '' }) {
  const bx = (u - v) * 64, by = (u + v) * 32 - z;
  const B = [bx, by], Rr = [bx + w * 64, by + w * 32], F = [bx + (w - d) * 64, by + (w + d) * 32], L = [bx - d * 64, by + d * 32];
  const up = ([x, y]) => [x, y - h];
  let s = '';
  if (h > 0) s += `<polygon points="${P([L, F, up(F), up(L)])}" fill="${left}" ${LN}/><polygon points="${P([F, Rr, up(Rr), up(F)])}" fill="${right}" ${LN}/>`;
  s += `<polygon points="${P([up(B), up(Rr), up(F), up(L)])}" fill="${top}" ${LN}/>`;
  if (topDecor) s += `<g transform="matrix(64,32,-64,32,${f1(B[0])},${f1(B[1] - h)})">${topDecor}</g>`;
  return s;
}
function cyl(cx, cy, rx, h, col, top = shades(col).top) {
  const ry = rx / 2, t = cy - h;
  return `<path d="M${f1(cx - rx)} ${f1(t)} V${f1(cy)} A${rx} ${ry} 0 0 0 ${f1(cx + rx)} ${f1(cy)} V${f1(t)} Z" fill="${col}" ${LN}/>
    <path d="M${f1(cx + rx * 0.35)} ${f1(t + ry * 0.94)} V${f1(cy + ry * 0.94)} A${rx} ${ry} 0 0 0 ${f1(cx + rx)} ${f1(cy)} V${f1(t)} A${rx} ${ry} 0 0 1 ${f1(cx + rx * 0.35)} ${f1(t + ry * 0.94)} Z" fill="#3E3252" opacity=".12"/>
    <ellipse cx="${f1(cx)}" cy="${f1(t)}" rx="${rx}" ry="${ry}" fill="${top}" ${LN}/>`;
}
const item = (fw, fd, h, body) => isoItem(fw, fd, h, [{ svg: body, u: 0, v: 0, w: 0, d: 0 }]);
const planeL = (u, v, z, body) => { const [x, y] = at(u, v, z); return `<g transform="matrix(1,0.5,0,1,${f1(x)},${f1(y)})">${body}</g>`; };
const shadow = (cx, cy, rx, ry = rx / 2.4) => `<ellipse cx="${f1(cx)}" cy="${f1(cy)}" rx="${rx}" ry="${f1(ry)}" fill="#1E1A40" opacity=".2"/>`;
const bump = (it, cls) => { it.el.classList.remove(cls); void it.el.offsetWidth; it.el.classList.add(cls); };
const crescent = (x, y, r, col) => `<path d="M${f1(x)} ${f1(y - r)} A${r} ${r} 0 1 0 ${f1(x)} ${f1(y + r)} A${f1(r * 0.72)} ${r} 0 1 1 ${f1(x)} ${f1(y - r)} Z" fill="${col}" ${LN}/>`;

// ---------- background: night sky, sea of clouds, the round tower top ----------
const C = proj(R, 4.5, 4.5); // centre of the round floor
const RT = 4.4, RX = f1(RT * 90.51), RY = f1(RT * 45.25), HP = 24, RIM = 30;
const ell = (dy, sweep, toRight = true) => `A${RX} ${RY} 0 0 ${sweep} ${f1(C[0] + (toRight ? RX : -RX))} ${f1(C[1] + dy)}`;

function floorArt() {
  // drawn in floor-tile units, then laid flat with the isometric matrix (a circle becomes the round floor)
  const ring = (r1, r2, n, off = 0) => Array.from({ length: n }, (_, i) => {
    const a = ((i + off) / n) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
    return `M${(4.5 + c * r1).toFixed(3)} ${(4.5 + s * r1).toFixed(3)} L${(4.5 + c * r2).toFixed(3)} ${(4.5 + s * r2).toFixed(3)}`;
  }).join(' ');
  let star = '';
  for (let i = 0; i < 16; i++) {
    const r = i % 2 ? 0.34 : (i % 4 ? 0.9 : 1.25), a = (i / 16) * Math.PI * 2 - Math.PI / 2;
    star += `${i ? 'L' : 'M'}${(4.5 + Math.cos(a) * r).toFixed(3)} ${(4.5 + Math.sin(a) * r).toFixed(3)}`;
  }
  const dots = Array.from({ length: 22 }, (_, i) => {
    const a = (i / 22) * Math.PI * 2, r = 2.0 + (i % 3) * 0.08;
    return `<circle cx="${(4.5 + Math.cos(a) * r).toFixed(3)}" cy="${(4.5 + Math.sin(a) * r).toFixed(3)}" r="${i % 2 ? 0.05 : 0.075}" fill="${i % 3 ? TEAL : SUN}"/>`;
  }).join('');
  return `<g transform="matrix(64,32,-64,32,${R.ox},${R.oy})">
    <circle cx="4.5" cy="4.5" r="${RT}" fill="${STONE}"/>
    <g fill="none" stroke="#A99DCE" stroke-width=".045"><circle cx="4.5" cy="4.5" r="1.6"/><circle cx="4.5" cy="4.5" r="2.5"/><circle cx="4.5" cy="4.5" r="3.4"/>
      <path d="${ring(1.6, 2.5, 9)} ${ring(2.5, 3.4, 13, 0.5)} ${ring(3.4, RT, 18, 0.25)}"/></g>
    <circle cx="5.6" cy="2.4" r=".5" fill="#C2B8DE"/><circle cx="7.4" cy="5.2" r=".35" fill="#C2B8DE"/><circle cx="2.2" cy="3.4" r=".4" fill="#C2B8DE"/>
    <circle cx="4.5" cy="4.5" r="1.6" fill="#343A86"/><circle cx="4.5" cy="4.5" r="1.48" fill="none" stroke="${SUN}" stroke-width=".05"/>
    <path d="${star}Z" fill="${SUN}" stroke="#3E3252" stroke-opacity=".4" stroke-width=".03"/>
    <circle cx="4.5" cy="4.5" r=".22" fill="${TEAL}"/>${dots}
    <circle cx="2.3" cy="6.7" r=".58" fill="${WOOD_D}"/><circle cx="2.3" cy="6.7" r=".5" fill="${WOOD}" stroke="${IRON}" stroke-width=".06"/>
    <path d="M1.95 6.42 L2.65 6.98 M1.86 6.62 L2.5 7.14 M2.1 6.26 L2.74 6.78" stroke="${WOOD_D}" stroke-width=".04"/><circle cx="2.55" cy="6.5" r=".07" fill="${IRON}"/>
  </g>`;
}

function skyStars(n, maxY, col = '#FFF8D6') {
  return `<g fill="${col}">${Array.from({ length: n }, (_, i) => `<circle cx="${(i * 233 + 41) % 1600}" cy="${(i * 97 + 13) % maxY}" r="${f1(0.8 + (i % 3) * 0.7)}" opacity="${0.5 + (i % 4) * 0.15}"/>`).join('')}</g>`;
}

const bg = (w) => {
  const aurora = w.weather === 'aurora';
  const [cx, cy] = C;
  // lanterns standing on the back half of the low wall
  const lanterns = [0.62, 0.8, 1.2, 1.38].map((t) => {
    const a = Math.PI + (t * Math.PI) / 2, x = cx + Math.cos(a) * RX, y = cy + Math.sin(a) * RY - HP;
    return `<circle cx="${f1(x)}" cy="${f1(y - 26)}" r="26" fill="#FFE9A0" opacity=".18"/><path d="M${f1(x)} ${f1(y)} V${f1(y - 16)}" stroke="${IRON}" stroke-width="3"/>
      <rect x="${f1(x - 7)}" y="${f1(y - 36)}" width="14" height="20" rx="4" fill="#FFE9A0" ${LN}/><path d="M${f1(x - 9)} ${f1(y - 36)} L${f1(x)} ${f1(y - 45)} L${f1(x + 9)} ${f1(y - 36)} Z" fill="${IRON}" ${LN}/>`;
  }).join('');
  const frontStars = [0.2, 0.38, 0.62, 0.8].map((t) => {
    const a = t * Math.PI, x = cx - Math.cos(a) * RX * 0.985, y = cy + Math.sin(a) * RY + 2;
    return starPath(f1(x), f1(y), 7, SUN, 'opacity=".9"');
  }).join('');
  const cloud = (x, y, s, col, hi) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-120 30 Q-128 -6 -84 -8 Q-70 -44 -24 -34 Q6 -64 48 -40 Q96 -50 104 -10 Q140 -6 134 24 Q130 40 110 40 H-100 Q-122 40 -120 30 Z" fill="${col}"/>
    <path d="M-84 -8 Q-70 -44 -24 -34 Q6 -64 48 -40" stroke="${hi}" stroke-width="5" fill="none" stroke-linecap="round" opacity=".8"/></g>`;
  return svg(1600, 900, `
  <defs>
    <linearGradient id="tw-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#10123A"/><stop offset=".5" stop-color="#232766"/><stop offset="1" stop-color="#3D3A82"/></linearGradient>
    <radialGradient id="tw-moon"><stop offset="0" stop-color="#FFF6D2" stop-opacity=".45"/><stop offset="1" stop-color="#FFF6D2" stop-opacity="0"/></radialGradient>
    <linearGradient id="tw-au1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7FF0D2" stop-opacity="0"/><stop offset=".5" stop-color="#7FF0D2" stop-opacity=".5"/><stop offset="1" stop-color="#7FF0D2" stop-opacity="0"/></linearGradient>
    <linearGradient id="tw-au2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C9B8F2" stop-opacity="0"/><stop offset=".5" stop-color="#C9B8F2" stop-opacity=".5"/><stop offset="1" stop-color="#C9B8F2" stop-opacity="0"/></linearGradient>
    <radialGradient id="tw-milky"><stop offset="0" stop-color="#C9C3F0" stop-opacity=".22"/><stop offset=".6" stop-color="#C9C3F0" stop-opacity=".1"/><stop offset="1" stop-color="#C9C3F0" stop-opacity="0"/></radialGradient>
    <linearGradient id="tw-body" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6E62A8"/><stop offset=".55" stop-color="#7D72B8"/><stop offset="1" stop-color="#5A4F92"/></linearGradient>
  </defs>
  <rect width="1600" height="900" fill="url(#tw-sky)"/>
  ${aurora ? `<path d="M-40 230 Q260 60 560 170 T1120 130 T1640 200 L1640 300 Q1300 230 1100 250 T560 290 T-40 350 Z" fill="url(#tw-au1)"/>
    <path d="M-40 120 Q320 10 640 110 T1240 70 T1640 120 L1640 200 Q1320 150 1240 170 T640 200 T-40 230 Z" fill="url(#tw-au2)"/>
    <path d="M-40 380 Q500 240 1000 300 T1640 290 L1640 340 Q1200 330 900 350 T-40 420 Z" fill="url(#tw-au1)" opacity=".7"/>`
    : `<g transform="rotate(-14 800 260)"><ellipse cx="800" cy="260" rx="900" ry="70" fill="url(#tw-milky)"/></g>${skyStars(40, 360, '#E8E2FF')}`}
  ${skyStars(aurora ? 60 : 90, 560)}
  ${[[330, 70], [690, 140], [1060, 40], [1480, 250], [120, 330], [1380, 400]].map(([x, y]) => starPath(x, y, 7, '#FFF3B0')).join('')}
  <circle cx="190" cy="140" r="120" fill="url(#tw-moon)"/>${crescent(190, 140, 50, '#FFF6D2')}<circle cx="168" cy="124" r="5" fill="#F0E6B8"/><circle cx="176" cy="162" r="7" fill="#F0E6B8"/>
  ${cloud(140, 640, 1.4, '#3E3C80', '#5C58A0')}${cloud(1460, 610, 1.5, '#3E3C80', '#5C58A0')}${cloud(330, 560, 0.8, '#47458C', '#6460A8')}${cloud(1260, 540, 0.7, '#47458C', '#6460A8')}
  <rect x="${cx - 300}" y="${cy}" width="600" height="${900 - cy}" fill="url(#tw-body)" ${LN}/>
  ${[0, 1, 2, 3, 4].map((k) => `<path d="M${cx - 300} ${cy + 260 + k * 34} Q${cx} ${cy + 300 + k * 34} ${cx + 300} ${cy + 260 + k * 34}" stroke="#5A4F92" stroke-width="2" fill="none" opacity=".7"/>`).join('')}
  ${[[-170, 330], [40, 340], [200, 325]].map(([dx, dy]) => `<path d="M${cx + dx - 18} ${cy + dy + 40} V${cy + dy + 12} A18 18 0 0 1 ${cx + dx + 18} ${cy + dy + 12} V${cy + dy + 40} Z" fill="#FFE9A0" ${LN}/><path d="M${cx + dx} ${cy + dy - 6} V${cy + dy + 40} M${cx + dx - 18} ${cy + dy + 20} H${cx + dx + 18}" stroke="#7D72B8" stroke-width="3"/>`).join('')}
  ${floorArt()}
  <path d="M${f1(cx - RX)} ${cy} ${ell(0, 1)} L${f1(cx + RX)} ${cy - HP} ${ell(-HP, 0, false)} Z" fill="#A79CD2" ${LN}/>
  <path d="M${f1(cx - RX)} ${cy - HP / 2} ${ell(-HP / 2, 1)}" stroke="#968AC4" stroke-width="1.6" fill="none" stroke-dasharray="22 10"/>
  <path d="M${f1(cx - RX)} ${cy - HP} ${ell(-HP, 0)} L${f1(cx + RX)} ${cy + RIM} ${ell(RIM, 1, false)} Z" fill="#8C80C2" ${LN}/>
  <path d="M${f1(cx - RX)} ${cy + 4} ${ell(4, 0)} L${f1(cx + RX)} ${cy + RIM} ${ell(RIM, 1, false)} Z" fill="#6E62A8" opacity=".9"/>
  ${frontStars}
  <ellipse cx="${cx}" cy="${cy - HP}" rx="${RX}" ry="${RY}" fill="none" stroke="#3E3252" stroke-opacity=".5" stroke-width="10"/>
  <ellipse cx="${cx}" cy="${cy - HP}" rx="${RX}" ry="${RY}" fill="none" stroke="#E6DFF7" stroke-width="7"/>
  ${lanterns}
  ${cloud(560, 860, 1.3, '#5D58A0', '#8A84C8')}${cloud(1060, 880, 1.5, '#5D58A0', '#8A84C8')}${cloud(800, 930, 1.2, '#6E69B0', '#9C96D6')}
  ${cloud(170, 880, 1.1, '#4D4A92', '#6F6AB2')}${cloud(1470, 860, 1.0, '#4D4A92', '#6F6AB2')}`);
};

// ---------- props ----------
const telescope = () => {
  const [cx, cy] = at(0.7, 0.7), hx = cx, hy = cy - 112;
  const legs = `M${hx} ${hy} L${cx - 48} ${cy + 6} M${hx} ${hy} L${cx + 46} ${cy + 4} M${hx} ${hy} L${cx + 4} ${cy + 24}`;
  return item(1.4, 1.4, 250, `${shadow(cx, cy + 8, 62, 22)}
    <path d="${legs}" stroke="#2A2448" stroke-opacity=".7" stroke-width="10" stroke-linecap="round"/><path d="${legs}" stroke="${BRASS_D}" stroke-width="7" stroke-linecap="round"/>
    <path d="M${cx - 30} ${cy - 30} L${cx + 30} ${cy - 30}" stroke="${BRASS_D}" stroke-width="3" opacity=".8"/>
    <g transform="translate(${hx} ${hy}) rotate(-36)">
      <rect x="-96" y="-7" width="26" height="14" rx="4" fill="${BRASS_D}" ${LN}/><rect x="-104" y="-10" width="10" height="20" rx="3" fill="${IRON}" ${LN}/>
      <rect x="-72" y="-17" width="182" height="34" rx="13" fill="${BRASS}" ${LN}/>
      <rect x="-40" y="-17" width="8" height="34" fill="${LILAC}"/><rect x="30" y="-17" width="8" height="34" fill="${LILAC}"/>
      ${starPath(0, 1, 8, CREAM)}${starPath(68, 0, 6, CREAM)}
      <rect x="104" y="-21" width="26" height="42" rx="8" fill="${BRASS_L}" ${LN}/><ellipse cx="130" cy="0" rx="6" ry="17" fill="#CDEAF6" ${LN}/>
      <path d="M-60 -9 H96" stroke="#fff" stroke-opacity=".45" stroke-width="5" stroke-linecap="round"/></g>
    <circle cx="${hx}" cy="${hy}" r="12" fill="${BRASS_L}" ${LN}/><circle cx="${hx}" cy="${hy}" r="4" fill="${BRASS_D}"/>
    ${planeL(-0.05, 1.3, 40, `<path d="M10 24 V40 M64 24 V40" stroke="${WOOD_D}" stroke-width="3"/><rect width="74" height="24" rx="6" fill="${CREAM}" ${LN}/>${text(37, 16, 'Peek! 🔭', 11, '#7A64B0')}`)}`);
};

const orrery = () => {
  const [cx, cy] = at(0.6, 0.6), oy = cy - 120;
  const orbit = (rx, half) => `<path d="M${cx - rx} ${oy} A${rx} ${rx * 0.32} 0 0 ${half} ${cx + rx} ${oy}" stroke="${BRASS}" stroke-width="2.6" fill="none"/>`;
  const pl = [[-56, 6, 7, LILAC], [40, -10, 9, SKY], [-28, -8, 6, TEAL], [76, 7, 5, GREEN], [-82, -6, 11, SUN]];
  return item(1.2, 1.2, 200, `${shadow(cx, cy + 4, 54, 20)}
    ${cyl(cx, cy, 36, 54, '#8C80C2', '#B3A8DA')}
    <path d="M${cx - 30} ${cy - 30} Q${cx} ${cy - 16} ${cx + 30} ${cy - 30}" stroke="${SUN}" stroke-width="3" fill="none" opacity=".7"/>
    <rect x="${cx - 3}" y="${oy}" width="6" height="${cy - 54 - oy}" fill="${BRASS_D}" ${LN}/>
    ${orbit(84, 1)}${orbit(60, 1)}${orbit(36, 1)}
    <circle cx="${cx}" cy="${oy - 4}" r="28" fill="#FFE9A0" opacity=".3"/><circle cx="${cx}" cy="${oy - 4}" r="16" fill="${SUN}" ${LN}/>
    <path d="M${cx - 6} ${oy - 6} q2 -3 4 0 M${cx + 2} ${oy - 6} q2 -3 4 0 M${cx - 5} ${oy + 1} q5 4 10 0" stroke="${INK}" stroke-width="1.8" fill="none" stroke-linecap="round"/>
    ${orbit(84, 0)}${orbit(60, 0)}${orbit(36, 0)}
    ${pl.map(([dx, dy, r, c]) => `<path d="M${cx + dx} ${oy + dy} V${oy + dy + 12}" stroke="${BRASS_D}" stroke-width="2"/><circle cx="${cx + dx}" cy="${oy + dy}" r="${r}" fill="${c}" ${LN}/>`).join('')}
    ${planeL(0.15, 1.15, 36, `<rect width="80" height="24" rx="6" fill="${CREAM}" ${LN}/>${text(40, 16, 'Planet Path', 11, '#7A64B0')}`)}`);
};

const desk = () => {
  const leg = (u, v) => box({ u, v, w: 0.1, d: 0.1, h: 52, ...shades(WOOD_D) });
  const chart = `<rect x=".42" y=".16" width=".72" height=".56" fill="#283070" stroke="#3E3252" stroke-opacity=".5" stroke-width=".02"/>
    <path d="M.52 .3 L.7 .42 L.86 .34 L1.02 .56 M.7 .42 L.66 .6" stroke="${SUN}" stroke-width=".02" fill="none"/>
    ${[[0.52, 0.3], [0.7, 0.42], [0.86, 0.34], [1.02, 0.56], [0.66, 0.6]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".03" fill="#FFF3B0"/>`).join('')}
    <circle cx=".95" cy=".24" r=".05" fill="none" stroke="${TEAL}" stroke-width=".015"/>`;
  const [rx, ry] = at(0.2, 0.25, 60), [kx, ky] = at(1.35, 0.7, 58), [ix, iy] = at(0.25, 0.68, 58);
  return item(1.6, 0.9, 130, `${shadow(...at(0.8, 0.45), 96, 30)}
    ${leg(0.04, 0.04)}${leg(1.46, 0.04)}${leg(0.04, 0.76)}${leg(1.46, 0.76)}
    ${box({ u: 0.06, v: 0.06, z: 22, w: 1.48, d: 0.78, h: 4, ...shades(WOOD_D) })}
    ${box({ u: 0, v: 0, z: 52, w: 1.6, d: 0.9, h: 8, ...shades(WOOD), topDecor: chart })}
    <g transform="translate(${f1(rx)} ${f1(ry)}) rotate(26)"><rect x="-30" y="-7" width="60" height="14" rx="7" fill="#EFE6CF" ${LN}/><ellipse cx="30" cy="0" rx="4" ry="7" fill="#D9CDAE" ${LN}/><rect x="-6" y="-7" width="5" height="14" fill="${LILAC}"/></g>
    <g transform="translate(${f1(rx + 8)} ${f1(ry - 12)}) rotate(14)"><rect x="-24" y="-6" width="48" height="12" rx="6" fill="#DCEFF6" ${LN}/><rect x="2" y="-6" width="4" height="12" fill="${TURQ}"/></g>
    <rect x="${f1(ix - 9)}" y="${f1(iy - 16)}" width="18" height="16" rx="5" fill="${IRON}" ${LN}/><path d="M${f1(ix + 2)} ${f1(iy - 14)} Q${f1(ix + 14)} ${f1(iy - 40)} ${f1(ix + 26)} ${f1(iy - 52)} Q${f1(ix + 16)} ${f1(iy - 34)} ${f1(ix + 4)} ${f1(iy - 14)} Z" fill="${CREAM}" ${LN}/>
    <circle cx="${f1(kx)}" cy="${f1(ky - 30)}" r="22" fill="#FFE9A0" opacity=".25"/>
    <rect x="${f1(kx - 6)}" y="${f1(ky - 26)}" width="12" height="24" rx="3" fill="${CREAM}" ${LN}/><ellipse cx="${f1(kx)}" cy="${f1(ky - 2)}" rx="12" ry="5" fill="${BRASS}" ${LN}/>
    <path d="M${f1(kx)} ${f1(ky - 27)} Q${f1(kx - 6)} ${f1(ky - 36)} ${f1(kx)} ${f1(ky - 44)} Q${f1(kx + 6)} ${f1(ky - 36)} ${f1(kx)} ${f1(ky - 27)} Z" fill="${SUN}" ${LN}/>`);
};

const GLOBE_COLS = [NIGHT, '#2E7F86', '#5B48A8', '#3D6FB0'];
const globeArt = (s, h) => (it) => {
  const c = GLOBE_COLS[(it?.data.c || 0) % GLOBE_COLS.length], fw = 0.2 * s + 0.2;
  const [cx, cy] = at(fw / 2, fw / 2), gy = cy - 40 * s, r = 22 * s;
  return item(fw, fw, h, `${shadow(cx, cy + 2, 18 * s, 7 * s)}
    <path d="M${f1(cx - 14 * s)} ${f1(cy)} H${f1(cx + 14 * s)} L${f1(cx + 9 * s)} ${f1(cy - 7 * s)} H${f1(cx - 9 * s)} Z" fill="${BRASS}" ${LN}/>
    <path d="M${f1(cx)} ${f1(cy - 7 * s)} V${f1(gy + r)}" stroke="${BRASS_D}" stroke-width="${f1(4 * s)}"/>
    <circle cx="${f1(cx)}" cy="${f1(gy)}" r="${f1(r)}" fill="${c}" ${LN}/>
    <ellipse cx="${f1(cx)}" cy="${f1(gy)}" rx="${f1(r * 0.45)}" ry="${f1(r)}" fill="none" stroke="${TEAL}" stroke-width="1.4" opacity=".8"/>
    <path d="M${f1(cx - r)} ${f1(gy)} H${f1(cx + r)}" stroke="${TEAL}" stroke-width="1.4" opacity=".8"/>
    ${[[-0.4, -0.4], [0.3, -0.5], [0.5, 0.2], [-0.2, 0.45], [0.05, -0.05]].map(([dx, dy], i) => (i === 4 ? starPath(f1(cx + dx * r), f1(gy + dy * r), f1(5 * s), SUN) : `<circle cx="${f1(cx + dx * r)}" cy="${f1(gy + dy * r)}" r="${f1(1.8 * s)}" fill="#FFF3B0"/>`)).join('')}
    <path d="M${f1(cx - r - 5 * s)} ${f1(gy + 8 * s)} A${f1(r + 6 * s)} ${f1(r + 6 * s)} 0 0 1 ${f1(cx + r * 0.6)} ${f1(gy - r - 3 * s)}" stroke="${BRASS}" stroke-width="${f1(3.4 * s)}" fill="none" stroke-linecap="round"/>
    <ellipse cx="${f1(cx - r * 0.4)}" cy="${f1(gy - r * 0.45)}" rx="${f1(r * 0.22)}" ry="${f1(r * 0.12)}" fill="#fff" opacity=".35"/>`);
};

const vane = () => {
  const [cx, cy] = at(0.2, 0.2), ty = cy - 250;
  return item(0.4, 0.4, 310, `${shadow(cx, cy + 2, 16, 6)}
    <path d="M${cx} ${cy} V${ty + 20}" stroke="#2A2448" stroke-opacity=".6" stroke-width="7"/><path d="M${cx} ${cy} V${ty + 20}" stroke="${IRON}" stroke-width="4.5"/>
    <path d="M${cx - 34} ${cy - 168} L${cx + 34} ${cy - 152} M${cx - 18} ${cy - 146} L${cx + 18} ${cy - 174}" stroke="${IRON}" stroke-width="3"/>
    ${[['N', cx + 40, cy - 148], ['S', cx - 42, cy - 168], ['E', cx + 22, cy - 178], ['W', cx - 24, cy - 136]].map(([t, x, y]) => text(x, y, t, 12, SUN)).join('')}
    <circle cx="${cx}" cy="${cy - 196}" r="6" fill="${BRASS}" ${LN}/>
    <path d="M${cx - 48} ${cy - 206} L${cx + 40} ${cy - 206}" stroke="${IRON}" stroke-width="4" stroke-linecap="round"/>
    <path d="M${cx + 40} ${cy - 216} L${cx + 58} ${cy - 206} L${cx + 40} ${cy - 196} Z" fill="${SUN}" ${LN}/>
    <path d="M${cx - 48} ${cy - 206} l-14 -12 h12 l8 12 l-8 12 h-12 z" fill="${LILAC}" ${LN}/>
    <circle cx="${cx}" cy="${ty}" r="34" fill="#FFF3B0" opacity=".16"/>
    ${crescent(cx - 4, ty, 24, SUN)}${starPath(cx + 16, ty - 14, 8, '#FFF8D6', LN)}`);
};

const CUSH = { lilac: [LILAC, '#9A80D8'], teal: [TEAL, '#5BB3A7'], sun: [SUN, '#E2C65A'], sky: [SKY, '#7AAEDC'] };
function cushionShape(x, y, s, [col, dark]) {
  const hw = 48 * s, hh = 24 * s, t = 12 * s;
  const shape = (yy) => `M${f1(x - hw)} ${f1(yy)} Q${f1(x - hw * 0.55)} ${f1(yy - hh * 0.95)} ${f1(x)} ${f1(yy - hh)} Q${f1(x + hw * 0.55)} ${f1(yy - hh * 0.95)} ${f1(x + hw)} ${f1(yy)} Q${f1(x + hw * 0.55)} ${f1(yy + hh * 0.95)} ${f1(x)} ${f1(yy + hh)} Q${f1(x - hw * 0.55)} ${f1(yy + hh * 0.95)} ${f1(x - hw)} ${f1(yy)} Z`;
  return `<path d="${shape(y)}" fill="${dark}" ${LN}/><path d="${shape(y - t)}" fill="${col}" ${LN}/>
    <path d="M${f1(x - hw * 0.6)} ${f1(y - t)} Q${f1(x)} ${f1(y - t - hh * 0.35)} ${f1(x + hw * 0.6)} ${f1(y - t)}" stroke="#fff" stroke-opacity=".55" stroke-width="2" fill="none" stroke-dasharray="5 4"/>
    <circle cx="${f1(x)}" cy="${f1(y - t)}" r="${f1(4 * s)}" fill="${dark}" ${LN}/>
    ${[[-hw, 0], [hw, 0]].map(([dx]) => `<circle cx="${f1(x + dx)}" cy="${f1(y - t / 2)}" r="${f1(4.5 * s)}" fill="${CREAM}" ${LN}/>`).join('')}`;
}
const cushion = (c) => () => { const [x, y] = at(0.4, 0.4); return item(0.8, 0.8, 40, `${shadow(x, y + 4, 44, 16)}${cushionShape(x, y - 2, 0.85, CUSH[c])}`); };
// A big comfy heap: three cushions and a rolled star chart (something shiny is hiding underneath…)
const pile = () => {
  const [x, y] = at(0.55, 0.55);
  return item(1.1, 1.1, 110, `${shadow(x, y + 6, 64, 24)}
    ${cushionShape(x - 4, y + 4, 1.12, CUSH.sky)}${cushionShape(x + 6, y - 16, 1, CUSH.lilac)}${cushionShape(x - 2, y - 34, 0.9, CUSH.sun)}
    <g transform="translate(${x + 4} ${y - 62}) rotate(-12)"><rect x="-34" y="-8" width="68" height="16" rx="8" fill="#EFE6CF" ${LN}/><ellipse cx="34" cy="0" rx="4.6" ry="8" fill="#D9CDAE" ${LN}/><rect x="-4" y="-8" width="6" height="16" fill="${TURQ}"/></g>`);
};
const books = () => {
  const [x, y] = at(0.3, 0.3);
  const bk = (dy, w, col, rot) => `<g transform="translate(${x} ${y - dy}) rotate(${rot})"><rect x="${-w / 2}" y="-8" width="${w}" height="12" rx="2" fill="${col}" ${LN}/><path d="M${-w / 2 + 4} -2 H${w / 2 - 4}" stroke="#fff" stroke-opacity=".6" stroke-width="2"/></g>`;
  return item(0.6, 0.6, 60, `${shadow(x, y + 2, 30, 11)}${bk(2, 50, LILAC, -4)}${bk(14, 44, TEAL, 5)}${bk(26, 46, NIGHT, -2)}${starPath(x, y - 27, 4, SUN)}`);
};

// The comet lives in the sky (plain screen-space item, behind everything on the floor).
const cometArt = () => svg(240, 110, `
  <defs><linearGradient id="tw-tail" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#FFF3B0" stop-opacity="0"/><stop offset="1" stop-color="#FFF3B0" stop-opacity=".85"/></linearGradient>
    <linearGradient id="tw-tail2" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#9EDDD4" stop-opacity="0"/><stop offset="1" stop-color="#9EDDD4" stop-opacity=".8"/></linearGradient></defs>
  <path d="M6 100 Q120 60 196 30 L204 50 Q120 82 6 100 Z" fill="url(#tw-tail)"/>
  <path d="M30 70 Q120 40 192 28 L196 40 Q120 56 30 70 Z" fill="url(#tw-tail2)"/>
  <circle cx="200" cy="38" r="30" fill="#FFF3B0" opacity=".25"/>
  <circle cx="200" cy="38" r="18" fill="#FFF6D2" ${LN}/>
  <circle cx="194" cy="36" r="2.4" fill="${INK}"/><circle cx="206" cy="36" r="2.4" fill="${INK}"/><path d="M195 43 q5 4 10 0" stroke="${INK}" stroke-width="1.8" fill="none" stroke-linecap="round"/>
  ${starPath(222, 16, 5, '#FFF8D6')}${starPath(170, 20, 3.5, '#FFF8D6')}`);

// ---------- facts ----------
const FACTS = [
  'Sunlight takes about 8 minutes to zoom all the way to Earth! ☀️',
  'There is no wind on the Moon, so footprints there can stay for a very, very long time! 👣',
  'Jupiter is SO big that more than a thousand Earths could fit inside it! 🪐',
  'A day on Venus is longer than its whole year! 🌗',
  'Some stars are so far away, their light set off before the dinosaurs! 🦕',
  'Saturn is so light for its size, it would float in a giant bathtub! 🛁',
  'The Sun is a star too — it just looks big because it is our closest one! ⭐',
];

// ---------- Planet Path (mini-game) ----------
// Our own little sky: the Lantern Sun and its five planets.
const PLANETS = [
  { id: 'plum', name: 'Plum', r: 22, col: LILAC, sun: 1, moons: 2, ring: true },
  { id: 'drizzle', name: 'Drizzle', r: 28, col: SKY, sun: 2, moons: 4 },
  { id: 'fizz', name: 'Fizz', r: 16, col: TEAL, sun: 3, moons: 3 },
  { id: 'moss', name: 'Moss', r: 12, col: GREEN, sun: 4, moons: 0 },
  { id: 'bumble', name: 'Bumble', r: 34, col: SUN, sun: 5, moons: 1, stripes: true },
];
const ROUNDS = [
  { hint: 'Tap the planets from the SMALLEST to the BIGGEST!', key: (p) => p.r },
  { hint: 'Look at the sky map: tap them from NEAREST the Lantern Sun to FARTHEST!', key: (p) => p.sun, map: true },
  { hint: 'Count the little moons: tap from FEWEST moons to MOST moons!', key: (p) => p.moons },
];
function planetSvg(p, x, y, num) {
  const moons = Array.from({ length: p.moons }, (_, i) => {
    const a = -Math.PI / 2 + (i - (p.moons - 1) / 2) * 0.62, d = p.r + 13;
    return `<circle cx="${f1(x + Math.cos(a) * d)}" cy="${f1(y + Math.sin(a) * d)}" r="4.5" fill="#E8E4F2" ${LN}/>`;
  }).join('');
  return `${p.ring ? `<ellipse cx="${x}" cy="${y}" rx="${p.r * 1.7}" ry="${p.r * 0.42}" fill="none" stroke="${SUN}" stroke-width="4" opacity=".9"/>` : ''}
    <circle cx="${x}" cy="${y}" r="${p.r}" fill="${p.col}" ${LN}/>
    ${p.stripes ? `<path d="M${x - p.r * 0.85} ${y - p.r * 0.35} Q${x} ${y - p.r * 0.15} ${x + p.r * 0.85} ${y - p.r * 0.35} M${x - p.r * 0.9} ${y + p.r * 0.3} Q${x} ${y + p.r * 0.5} ${x + p.r * 0.9} ${y + p.r * 0.3}" stroke="#E2B24A" stroke-width="4" fill="none"/>` : ''}
    ${p.ring ? `<path d="M${x - p.r * 1.7} ${y} A${p.r * 1.7} ${p.r * 0.42} 0 0 0 ${x + p.r * 1.7} ${y}" fill="none" stroke="${SUN}" stroke-width="4"/>` : ''}
    <circle cx="${x - p.r * 0.32}" cy="${y - p.r * 0.1}" r="${f1(Math.max(1.6, p.r * 0.09))}" fill="${INK}"/><circle cx="${x + p.r * 0.32}" cy="${y - p.r * 0.1}" r="${f1(Math.max(1.6, p.r * 0.09))}" fill="${INK}"/>
    <path d="M${x - p.r * 0.2} ${y + p.r * 0.22} q${p.r * 0.2} ${p.r * 0.18} ${p.r * 0.4} 0" stroke="${INK}" stroke-width="1.6" fill="none" stroke-linecap="round"/>
    ${moons}
    ${text(x, y + 62, p.name, 14, '#FFF3B0')}
    ${num ? `<circle cx="${x + p.r * 0.8}" cy="${y - p.r * 0.8}" r="12" fill="${TURQ}" ${LN}/>${text(x + p.r * 0.8, y - p.r * 0.8 + 5, num, 14, '#fff')}` : ''}`;
}
function skyMap() {
  const sx = 46, sy = 66;
  let s = `<circle cx="${sx}" cy="${sy}" r="40" fill="#FFE9A0" opacity=".25"/><circle cx="${sx}" cy="${sy}" r="24" fill="${SUN}" ${LN}/>${text(sx, sy + 46, 'Lantern Sun', 11, '#FFF3B0')}`;
  for (const p of PLANETS) {
    const d = 30 + p.sun * 88, a = Math.asin(48 / d);
    s += `<path d="M${f1(sx + Math.cos(-a) * d)} ${f1(sy - 48)} A${d} ${d} 0 0 1 ${f1(sx + Math.cos(a) * d)} ${f1(sy + 48)}" stroke="#6E6AB6" stroke-width="2" fill="none" stroke-dasharray="5 5"/>
      <circle cx="${sx + d}" cy="${sy}" r="${Math.min(14, p.r * 0.5)}" fill="${p.col}" ${LN}/>${text(sx + d, sy + 32, p.name, 11, '#E8E4F2')}`;
  }
  return s + `<path d="M8 124 H552" stroke="#4E4A96" stroke-width="2"/>`;
}
function planetPath(api) {
  api.modal((card) => {
    let round = 0, done = [], order = [];
    card.innerHTML += `<h2>Planet Path 🪐</h2><p class="m-status"></p><div class="tw-hold"></div>`;
    const hold = card.querySelector('.tw-hold'), status = card.querySelector('.m-status');
    const sorted = () => [...PLANETS].sort((a, b) => ROUNDS[round].key(a) - ROUNDS[round].key(b)).map((p) => p.id);
    function deal() {
      done = [];
      do { order = [...PLANETS].sort(() => Math.random() - 0.5); } while (order.map((p) => p.id).join() === sorted().join());
      status.textContent = `Round ${round + 1} of 3 — ${ROUNDS[round].hint}`;
      draw();
    }
    function draw() {
      const rd = ROUNDS[round], top = rd.map ? 130 : 0, H = top + 190, finished = done.length === PLANETS.length;
      hold.innerHTML = `<svg viewBox="0 0 560 ${H}" style="display:block;margin:0 auto;width:min(86vw,560px);max-height:calc(100vh - 190px);background:${NIGHT};border-radius:18px">
        ${Array.from({ length: 34 }, (_, i) => `<circle cx="${(i * 137 + 23) % 560}" cy="${(i * 71 + 17) % H}" r="1.2" fill="#fff" opacity=".45"/>`).join('')}
        ${rd.map ? skyMap() : ''}
        ${order.map((p, i) => { const n = done.indexOf(p.id); return `<g class="tw-pl" data-id="${p.id}" style="cursor:pointer;opacity:${n >= 0 ? 0.55 : 1}"><circle cx="${64 + i * 108}" cy="${top + 96}" r="52" fill="transparent"/>${planetSvg(p, 64 + i * 108, top + 96, n >= 0 ? n + 1 : 0)}</g>`; }).join('')}
      </svg>${finished ? `<button class="btn tw-next" style="margin-top:10px">${round < ROUNDS.length - 1 ? 'Next round ▶' : 'Play again'}</button>` : ''}`;
      hold.querySelectorAll('.tw-pl').forEach((g) => { g.onclick = () => tap(g.dataset.id); });
      const nb = hold.querySelector('.tw-next');
      if (nb) nb.onclick = () => { round = (round + 1) % ROUNDS.length; deal(); };
    }
    function tap(id) {
      if (done.includes(id) || done.length === PLANETS.length) return;
      if (sorted()[done.length] !== id) { api.sfx.drop(); status.textContent = `Hmm, not that one yet! ${ROUNDS[round].hint}`; return; }
      done.push(id); api.sfx.click();
      if (done.length === PLANETS.length) {
        api.sfx.win();
        if (round < ROUNDS.length - 1) status.textContent = `Stellar! Round ${round + 1} done ✨`;
        else {
          status.textContent = 'You walked the whole Planet Path! 🌟';
          api.earn(10);
          if (!api.starFound('tower-planets')) {
            const o = api.get('orrery');
            api.addStar('tower-planets', 0, 0, { spawned: true, gx: o ? o.gx + 0.3 : 6.0, gy: o ? o.gy + 1.7 : 3.4 });
            status.textContent += ' A star landed by the planet model! ⭐';
          }
        }
      }
      draw();
    }
    deal();
  });
}

// ---------- keep things on the round floor (the grid corners are open sky!) ----------
const MAXR = 3.75;
function keepOn(api, it) {
  if (!it?.iso) return;
  const dx = it.gx + it.fw / 2 - 4.5, dy = it.gy + it.fd / 2 - 4.5, d = Math.hypot(dx, dy), max = MAXR - Math.max(it.fw, it.fd) / 2;
  if (d <= max) return;
  it.gx = +(4.5 + (dx * max) / d - it.fw / 2).toFixed(2);
  it.gy = +(4.5 + (dy * max) / d - it.fd / 2).toFixed(2);
  it.gz = 0; it.on = null;
  api.place(it);
  const saved = api.state.pos?.[TOWER.posKey];
  if (saved && saved[it.id]) { saved[it.id] = [it.gx, it.gy, 0]; api.save(); }
}

// ---------- characters ----------
const G = PRESETS.girl, B = PRESETS.boy;
const LOOKS = {
  wren: { ...G, hairStyle: 'long', hair: '#E8E4F2', skin: '#C99772', eyes: '#7A64B0', hairAcc: 'star', glasses: 'round', hat: 'none', top: 'sweater', topColor: '#3D4290', collar: 'round', collarColor: SUN, neck: 'scarf', neckColor: SUN, badge: false, bottom: 'skirt', bottomColor: '#2A2E6E', socks: 'knee', socksColor: '#C9B8F2', shoes: 'boots', shoesColor: '#7A64B0' },
  ollie: { ...B, hairStyle: 'fluffy', hair: '#C9774A', skin: '#F3D2B8', eyes: '#4E9B5A', glasses: 'none', hat: 'none', top: 'hoodie', topColor: '#9CC8EE', collar: 'hood', collarColor: '#3CC7B8', neck: 'none', bottom: 'widePants', bottomColor: '#4D5C9A', socks: 'none', shoes: 'sneakers', shoesColor: '#F5DE7A' },
};

const I = isoDef;
const drop = (it, api) => keepOn(api, it);

export const TOWER = {
  id: 'tower', posKey: 'tower-iso', title: 'Astronomy Tower 🔭', back: ['scene', { id: 'academy' }], backLabel: 'Map',
  weather: { key: 'academyWeather', options: [['stars', '✨', 'Starry'], ['aurora', '🌌', 'Magic lights']] },
  outdoor: true, light: 'night', iso: R, avatar: [5.3, 4.7],
  frame: 'linear-gradient(#10123A, #232766 50%, #3D3A82)',
  bg,
  // under the cushion heap: move the cushions to find it
  stars: [{ id: 'tower-cushion', gx: 6.95, gy: 5.75 }],
  characters: [
    { id: 'wren', look: LOOKS.wren, gx: 4.5, gy: 3.3, say: ["I'm Professor Wren Starling — welcome to the top of the tower! 🔭", 'Can you walk the Planet Path? Tap the planet model! 🪐', 'Peek through the big brass telescope for a space secret ✨', 'Stargazers are always losing things under the cushions… 😉'] },
    { id: 'ollie', look: LOOKS.ollie, gx: 3.4, gy: 5.3, say: ["Hi, I'm Ollie! One day I'll name a star after my cat ⭐", 'Tap the comet — it goes WHOOSH! 🌠', 'Bumble is the biggest planet in our sky. It only has one moon though!', 'Moss is tiny but it has the cutest name 🌱'] },
  ],
  onCharacterDrop: (api, it) => keepOn(api, it),
  init: (api) => { for (const it of api.items.values()) if (it.iso && it.def.drag !== false && !it.def.star) keepOn(api, it); },
  items: [
    { id: 'comet', x: 1110, y: 56, w: 240, h: 110, drag: false, cls: 'wx-float', art: cometArt, data: { busy: false },
      onTap: (it, api) => {
        if (it.data.busy) return;
        it.data.busy = true;
        const e = it.el.style;
        api.sfx.star(); api.bubble(it.x + 200, it.y + 120, 'Whoooosh! Make a wish! 🌠');
        e.transition = 'transform 1s ease-in, opacity 1s ease-in'; e.transform = 'translate(-560px, 260px) scale(.5)'; e.opacity = '0';
        api.later(() => { e.transition = 'none'; e.transform = 'translate(240px, -90px) scale(.6)'; void it.el.offsetWidth; e.transition = 'transform 1.3s ease-out, opacity 1.3s ease-out'; e.transform = ''; e.opacity = '1'; }, 1050);
        api.later(() => { e.transition = ''; it.data.busy = false; }, 2500);
      } },
    I('vane', 1.35, 1.35, 0.4, 0.4, vane, { drag: false, onTap: (it, api) => { bump(it, 'shake'); api.sfx.click(); api.bubble(it.x + it.w / 2, it.y + 20, ['The moon vane says: clear skies tonight! 🌙', 'The wind is blowing from the Lantern Sun! ✨', 'Spin, little moon, spin! 🌙'][Math.floor(Math.random() * 3)]); } }),
    I('desk', 3.3, 1.3, 1.6, 0.9, desk, { drag: false, surface: 60, onTap: (it, api) => { api.sfx.click(); api.bubble(it.x + it.w / 2, it.y + 30, 'Star charts! The planet model next door has a puzzle 🪐'); } }),
    I('globe1', 4.45, 1.55, 0.4, 0.4, globeArt(1, 70), { gz: 60, small: true, data: { c: 0 }, onDrop: drop,
      onTap: (it, api) => { it.data.c++; api.setArt(it); api.sfx.click(); api.sparkle(it.x + it.w / 2, it.y + 20, ['✨', '⭐', '🌙']); } }),
    I('orrery', 6.2, 2.2, 1.2, 1.2, orrery, { drag: false, onTap: (it, api) => planetPath(api) }),
    I('telescope', 1.5, 3.4, 1.4, 1.4, telescope, { drag: false, data: { n: 0 },
      onTap: (it, api) => { bump(it, 'boing'); api.sfx.star(); api.bubble(it.x + it.w / 2, it.y + 40, FACTS[it.data.n++ % FACTS.length]); } }),
    I('globe2', 1.6, 5.2, 0.6, 0.6, globeArt(1.6, 120), { data: { c: 2 }, onDrop: drop,
      onTap: (it, api) => { it.data.c++; api.setArt(it); api.sfx.click(); api.sparkle(it.x + it.w / 2, it.y + 30, ['✨', '⭐', '🪐']); } }),
    I('books', 5.6, 6.4, 0.6, 0.6, books, { onDrop: drop, onTap: (it, api) => { bump(it, 'boing'); api.bubble(it.x + it.w / 2, it.y, 'Moons, Meteors & Me 📚'); } }),
    I('cushion1', 2.4, 5.9, 0.8, 0.8, cushion('teal'), { onDrop: drop }),
    I('cushion2', 4.3, 6.6, 0.8, 0.8, cushion('lilac'), { onDrop: drop }),
    I('pile', 6.4, 5.2, 1.1, 1.1, pile, { onDrop: drop, onTap: (it, api) => { bump(it, 'boing'); api.sfx.boing(); api.bubble(it.x + it.w / 2, it.y + 10, 'Squishy! Something is under there… 👀'); } }),
  ],
};
