// Magic Academy planet map: a floating castle-school island at dusk, with towers, bridges,
// glowing windows and floating lanterns. Tap a place to go there.
import { INK, O, svg, label, starPath } from './common.js';

const WW = 2600;
const LILAC = '#B79CF0', TEAL = '#7FCFC4', TEAL_D = '#3CC7B8', SKY = '#9CC8EE', SUN = '#F5DE7A', CREAM = '#FBF7EF', WOOD = '#C99A6C', WOOD_D = '#8B6450', NIGHT = '#2E3266';

const stars = (n, seed) => Array.from({ length: n }, (_, i) =>
  `<circle cx="${(i * 211 + seed * 37) % WW}" cy="${(i * 83 + seed * 19) % 440}" r="${1.2 + ((i + seed) % 3) * 0.8}" fill="#FFF8D6" opacity="${0.45 + ((i * 7) % 5) / 10}"/>`).join('');
const lantern = (x, y, s = 1, c = SUN) => `<g transform="translate(${x} ${y}) scale(${s})">
  <circle r="26" fill="${c}" opacity=".25"/><path d="M-10 -14 H10 L13 10 Q0 18 -13 10 Z" fill="${c}" stroke="${INK}" stroke-width="2"/>
  <rect x="-7" y="-19" width="14" height="6" rx="2" fill="${WOOD_D}"/><path d="M-6 -2 H6" stroke="#fff" stroke-width="2" opacity=".6"/></g>`;
const silTower = (x, base, h, w, roof = '#5E5498') => `<rect x="${x - w / 2}" y="${base - h}" width="${w}" height="${h}" fill="#6E64A8"/>
  <path d="M${x - w / 2 - 8} ${base - h} L${x} ${base - h - w * 1.3} L${x + w / 2 + 8} ${base - h} Z" fill="${roof}"/>
  <rect x="${x - 6}" y="${base - h + 24}" width="12" height="18" rx="6" fill="${SUN}" opacity=".9"/><rect x="${x - 6}" y="${base - h + 64}" width="12" height="18" rx="6" fill="${SUN}" opacity=".75"/>`;
const crystal = (x, y, s, c) => `<path d="M${x} ${y} l${-10 * s} ${-14 * s} l${4 * s} ${-26 * s} l${6 * s} ${4 * s} l${6 * s} ${-4 * s} l${4 * s} ${26 * s} Z" transform="rotate(180 ${x} ${y})" fill="${c}" stroke="${INK}" stroke-width="2"/>`;

const bg = (w) => {
  const aur = w.weather === 'aurora';
  return svg(WW, 900, `
  <defs>
    <linearGradient id="ac-sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${aur ? '#18214E' : '#1E2350'}"/><stop offset=".42" stop-color="${aur ? '#2F3C7E' : '#3A3F86'}"/>
      <stop offset=".72" stop-color="${aur ? '#6F7FC8' : '#8E7FD0'}"/><stop offset="1" stop-color="${aur ? '#A9D8E6' : '#F3D9A8'}"/></linearGradient>
    <linearGradient id="ac-rock" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9A8CC8"/><stop offset="1" stop-color="#5C5596"/></linearGradient>
    <linearGradient id="ac-aur" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${TEAL}"/><stop offset=".5" stop-color="${SKY}"/><stop offset="1" stop-color="${LILAC}"/></linearGradient>
  </defs>
  <rect width="${WW}" height="900" fill="url(#ac-sky)"/>
  <g>${stars(110, 3)}</g>
  ${[[180, 90, 12], [620, 60, 9], [1080, 120, 11], [1560, 70, 10], [1980, 150, 8], [2440, 60, 12]].map(([x, y, r]) => starPath(x, y, r, SUN)).join('')}
  ${aur
    ? `<g fill="none" stroke="url(#ac-aur)" stroke-linecap="round" opacity=".5">
        <path d="M-40 230 Q300 90 640 200 T1300 150 T1960 190 T2660 120" stroke-width="56"/>
        <path d="M-40 300 Q420 190 820 280 T1600 240 T2660 260" stroke-width="30" opacity=".7"/></g>`
    : `<circle cx="2240" cy="140" r="110" fill="#FFF3C4" opacity=".12"/><circle cx="2240" cy="140" r="60" fill="#FFF3C4"/><circle cx="2266" cy="122" r="52" fill="#222859"/>`}
  ${lantern(420, 180, 0.9)}${lantern(900, 120, 0.7, '#FFE9A0')}${lantern(1250, 230, 0.8)}${lantern(1700, 140, 1)}${lantern(2050, 260, 0.75, '#FFE9A0')}${lantern(2460, 330, 0.9)}${lantern(140, 300, 0.7)}${lantern(1880, 380, 0.6)}
  <path d="M-20 760 Q300 700 640 740 T1300 730 T1960 750 T2620 720 V920 H-20 Z" fill="#C9B8F2" opacity=".55"/>
  <!-- little floating islets far away -->
  <g opacity=".85"><path d="M60 520 Q110 500 160 520 L110 580 Z" fill="#7E73B6"/><path d="M60 520 Q110 500 160 520" stroke="${TEAL}" stroke-width="8" fill="none"/>
    <path d="M2480 470 Q2530 450 2580 470 L2530 520 Z" fill="#7E73B6"/><path d="M2480 470 Q2530 450 2580 470" stroke="${TEAL}" stroke-width="8" fill="none"/></g>
  <!-- castle silhouettes behind the places -->
  ${silTower(110, 540, 170, 44)}${silTower(880, 540, 300, 60, '#4E4690')}${silTower(1270, 540, 210, 48)}${silTower(1720, 560, 180, 46)}${silTower(2440, 600, 160, 40)}
  <path d="M90 540 V430 H130 V540 M860 540 V380 H1290 V540" fill="#6E64A8"/>
  ${[920, 980, 1040, 1100, 1160, 1220].map((x) => `<rect x="${x}" y="400" width="14" height="22" rx="7" fill="${SUN}" opacity=".8"/>`).join('')}
  <!-- main island -->
  <path d="M70 560 Q120 520 260 530 Q520 500 800 528 Q1100 506 1400 530 Q1620 516 1760 552 Q1700 640 1560 690 Q1380 760 1200 790 Q1040 880 930 870 Q820 860 700 800 Q470 760 300 690 Q150 640 70 560 Z" fill="url(#ac-rock)" stroke="${INK}" stroke-width="3"/>
  <path d="M200 640 Q500 700 900 700 Q1300 700 1600 640 M400 740 Q800 800 1200 760" stroke="#4E4888" stroke-width="5" fill="none" opacity=".5"/>
  ${crystal(420, 730, 1.2, TEAL)}${crystal(760, 820, 1.5, LILAC)}${crystal(1090, 812, 1.1, SKY)}${crystal(1420, 720, 1.3, TEAL_D)}${crystal(930, 866, 1.8, '#9EDDD4')}
  <path d="M520 770 q-6 40 10 70 M1300 750 q8 36 -6 66" stroke="#6DBE7A" stroke-width="5" fill="none" stroke-linecap="round"/>
  <path d="M70 560 Q120 520 260 530 Q520 500 800 528 Q1100 506 1400 530 Q1620 516 1760 552 L1752 576 Q1600 548 1400 560 Q1100 538 800 558 Q520 532 260 562 Q140 556 80 580 Z" fill="#8FD3B0" stroke="${INK}" stroke-width="3"/>
  <!-- second island for the garden -->
  <path d="M1840 600 Q1960 570 2180 584 Q2400 572 2530 610 Q2480 690 2360 740 Q2240 830 2170 840 Q2080 830 2000 760 Q1900 700 1840 600 Z" fill="url(#ac-rock)" stroke="${INK}" stroke-width="3"/>
  ${crystal(2060, 770, 1.2, LILAC)}${crystal(2200, 830, 1.5, TEAL)}${crystal(2360, 740, 1.1, SKY)}
  <path d="M1840 600 Q1960 570 2180 584 Q2400 572 2530 610 L2524 632 Q2400 600 2180 612 Q1960 600 1846 624 Z" fill="#8FD3B0" stroke="${INK}" stroke-width="3"/>
  <!-- rope bridge between the islands -->
  <path d="M1740 560 Q1800 610 1860 604" stroke="${WOOD_D}" stroke-width="16" fill="none"/>
  <path d="M1740 560 Q1800 610 1860 604" stroke="${WOOD}" stroke-width="10" stroke-dasharray="10 5" fill="none"/>
  <path d="M1736 520 Q1800 568 1864 566" stroke="${INK}" stroke-width="2.5" fill="none"/>
  <path d="M1736 520 V560 M1864 566 V604" stroke="${WOOD_D}" stroke-width="6"/>${lantern(1736, 512, 0.5)}${lantern(1864, 558, 0.5)}
  <!-- cobble path -->
  <g stroke="#F2E6C9" stroke-width="14" stroke-linecap="round" stroke-dasharray="2 30" fill="none">
    <path d="M300 556 Q600 540 700 548 Q900 556 1100 545 Q1400 548 1740 562"/><path d="M1880 610 Q2050 600 2200 606"/></g>
  <!-- clouds in front of the island bottoms -->
  <path d="M-20 860 Q160 800 340 840 Q480 790 660 846 Q860 810 1040 856 Q1240 800 1440 850 Q1640 810 1840 852 Q2040 806 2240 848 Q2420 810 2620 840 V920 H-20 Z" fill="#E9E2FA"/>
  <path d="M-20 890 Q300 860 640 884 T1300 880 T1960 888 T2620 870 V920 H-20 Z" fill="#fff" opacity=".8"/>`);
};

// ---------- places ----------
const greatHall = () => svg(420, 400, `
  ${[[60, '#9A80D8'], [360, '#9A80D8']].map(([x, roof]) => `<rect ${O} x="${x - 34}" y="110" width="68" height="220" fill="#EFE8F8"/>
    <path ${O} d="M${x - 44} 112 L${x} 20 L${x + 44} 112 Z" fill="${roof}"/><path d="M${x} 20 V2" stroke="${INK}" stroke-width="3"/><path d="M${x} 2 l22 7 -22 7 z" fill="${SUN}" stroke="${INK}" stroke-width="2"/>
    <rect ${O} x="${x - 12}" y="150" width="24" height="40" rx="12" fill="${SUN}"/><rect ${O} x="${x - 12}" y="220" width="24" height="40" rx="12" fill="${SUN}"/>`).join('')}
  <rect ${O} x="80" y="150" width="260" height="180" fill="#F3EBDD"/>
  <path d="M80 200 H340 M80 250 H340 M80 300 H340" stroke="#E0D4C2" stroke-width="3"/>
  <path ${O} d="M66 156 L210 52 L354 156 Z" fill="${LILAC}" style="stroke-width:3"/>
  <circle ${O} cx="210" cy="118" r="26" fill="${NIGHT}"/>${starPath(210, 118, 15, SUN)}
  ${[110, 150, 270, 310].map((x) => `<path ${O} d="M${x - 14} 260 V200 Q${x - 14} 180 ${x} 180 Q${x + 14} 180 ${x + 14} 200 V260 Z" fill="#FFE9A0"/><path d="M${x} 182 V260" stroke="${INK}" stroke-width="1.6" opacity=".5"/>`).join('')}
  <path ${O} d="M176 330 V240 Q176 200 210 200 Q244 200 244 240 V330 Z" fill="${WOOD}"/><path d="M210 202 V330" stroke="${INK}" stroke-width="2" opacity=".6"/>
  <circle cx="200" cy="280" r="4" fill="${SUN}"/><circle cx="220" cy="280" r="4" fill="${SUN}"/>
  <path ${O} d="M150 330 H270 L282 344 H138 Z" fill="#DCD3EE"/>
  ${label(210, 372, 'Great Hall', 190)}`);

const potions = () => svg(320, 310, `
  <g opacity=".85"><circle cx="232" cy="44" r="12" fill="#9EDDD4"/><circle cx="246" cy="20" r="8" fill="#C9B8F2"/><circle cx="222" cy="8" r="6" fill="#9EDDD4"/></g>
  <path ${O} d="M214 60 H250 L246 110 H218 Z" fill="#6E64A8"/><ellipse ${O} cx="232" cy="60" rx="22" ry="7" fill="${TEAL_D}"/>
  <rect ${O} x="46" y="120" width="210" height="130" rx="18" fill="#EFE8F8"/>
  <path ${O} d="M26 132 Q150 10 276 132 Z" fill="${TEAL_D}" style="stroke-width:3"/>
  <path d="M60 116 Q150 52 242 116" stroke="#fff" stroke-width="6" fill="none" opacity=".5" stroke-linecap="round"/>
  <path ${O} d="M128 250 V196 Q128 170 152 170 Q176 170 176 196 V250 Z" fill="${WOOD}"/>
  <circle ${O} cx="88" cy="184" r="22" fill="#FFE9A0"/><path d="M88 162 V206 M66 184 H110" stroke="${INK}" stroke-width="2" opacity=".5"/>
  <rect ${O} x="198" y="170" width="40" height="30" rx="6" fill="#FFE9A0"/>
  <path ${O} d="M250 220 Q250 262 280 262 Q310 262 310 220 Z" fill="#4A4470"/><ellipse ${O} cx="280" cy="220" rx="32" ry="8" fill="#9EDDD4"/>
  <circle cx="272" cy="208" r="6" fill="#C9F3EC" stroke="${INK}" stroke-width="1.6"/><circle cx="288" cy="198" r="4" fill="#C9F3EC" stroke="${INK}" stroke-width="1.6"/>
  ${[[20, LILAC], [40, SUN]].map(([x, c]) => `<path ${O} d="M${x - 8} 250 V232 L${x - 4} 224 V216 H${x + 4} V224 L${x + 8} 232 V250 Z" fill="${c}"/>`).join('')}
  ${label(160, 286, 'Potions Class', 220)}`);

const library = () => {
  const cols = [LILAC, TEAL, SUN, SKY, '#E58F6A', '#C9B8F2', TEAL_D];
  const spines = Array.from({ length: 9 }, (_, i) => {
    const x = 50 + i * 27, top = 120 + ((i * 13) % 22);
    return `<rect ${O} x="${x}" y="${top}" width="25" height="${310 - top}" rx="3" fill="${cols[i % cols.length]}"/><path d="M${x + 4} ${top + 16} H${x + 21} M${x + 4} ${top + 24} H${x + 21}" stroke="#fff" stroke-width="2" opacity=".7"/>`;
  }).join('');
  return svg(340, 370, `
    <path ${O} d="M40 116 Q100 60 170 100 Q240 60 300 116 L300 130 Q240 80 170 116 Q100 80 40 130 Z" fill="${CREAM}" style="stroke-width:3"/>
    <path d="M170 100 V122" stroke="${INK}" stroke-width="2.5"/>
    <path d="M70 100 Q110 80 150 100 M190 100 Q230 80 270 100" stroke="#C9B8F2" stroke-width="3" fill="none"/>
    ${spines}
    <rect ${O} x="40" y="306" width="262" height="14" rx="4" fill="${WOOD}"/>
    <path ${O} d="M146 310 V250 Q146 226 170 226 Q194 226 194 250 V310 Z" fill="${NIGHT}"/>${starPath(170, 262, 10, SUN)}
    ${starPath(70, 70, 9, SUN)}${starPath(280, 60, 7, SUN)}${starPath(170, 46, 11, '#FFF3C4')}
    ${label(170, 346, 'Spell Library', 220)}`);
};

const tower = () => svg(280, 560, `
  ${starPath(40, 60, 10, SUN)}${starPath(250, 30, 8, SUN)}${starPath(230, 140, 6, '#FFF3C4')}
  <path ${O} d="M150 96 L236 40" style="stroke-width:14;stroke:${WOOD_D}"/><path ${O} d="M150 96 L236 40" style="stroke-width:9;stroke:${SUN}"/>
  <path ${O} d="M70 140 Q70 60 140 60 Q210 60 210 140 Z" fill="${NIGHT}" style="stroke-width:3"/>
  ${starPath(110, 108, 7, SUN)}${starPath(160, 90, 5, SUN)}${starPath(178, 124, 6, SUN)}
  <path d="M140 60 V40" stroke="${INK}" stroke-width="3"/><circle ${O} cx="140" cy="36" r="7" fill="${SUN}"/>
  <rect ${O} x="58" y="138" width="164" height="20" rx="6" fill="${LILAC}"/>
  ${[64, 92, 120, 148, 176, 204].map((x) => `<rect x="${x}" y="158" width="6" height="22" fill="${CREAM}" stroke="${INK}" stroke-width="1.5"/>`).join('')}
  <path ${O} d="M58 180 H222" style="stroke-width:3"/>
  <path ${O} d="M84 180 L76 500 H204 L196 180 Z" fill="#EFE8F8"/>
  <path d="M82 260 H198 M80 340 H200 M78 420 H202" stroke="${TEAL}" stroke-width="10"/>
  <rect ${O} x="124" y="212" width="32" height="36" rx="16" fill="#FFE9A0"/>
  <rect ${O} x="124" y="290" width="32" height="36" rx="16" fill="#FFE9A0"/>
  <rect ${O} x="124" y="370" width="32" height="36" rx="16" fill="#FFE9A0"/>
  <path ${O} d="M118 500 V454 Q118 434 140 434 Q162 434 162 454 V500 Z" fill="${WOOD}"/>
  ${label(140, 530, 'Astronomy Tower', 290)}`);

const garden = () => svg(460, 330, `
  <path ${O} d="M150 230 V150 Q150 60 240 60 Q330 60 330 150 V230 Z" fill="#CFEAF7" fill-opacity=".85" style="stroke-width:3"/>
  <path d="M240 60 V230 M196 70 Q186 140 190 230 M284 70 Q294 140 290 230 M150 150 H330" stroke="${INK}" stroke-width="2" opacity=".5" fill="none"/>
  <path d="M170 228 Q180 180 200 200 Q210 160 230 196 M250 228 Q262 170 280 196 Q296 176 308 228" stroke="#6DBE7A" stroke-width="6" fill="none" stroke-linecap="round"/>
  <circle cx="206" cy="176" r="8" fill="${SUN}"/><circle cx="276" cy="168" r="8" fill="${LILAC}"/>
  <path ${O} d="M236 60 L240 40 L244 60" fill="${SUN}"/>
  <g stroke="${INK}" stroke-width="2">${[20, 52, 84, 116, 348, 380, 412, 444].map((x) => `<path d="M${x - 9} 262 V214 L${x} 204 L${x + 9} 214 V262 Z" fill="${CREAM}"/>`).join('')}</g>
  <path d="M10 228 H130 M10 250 H130 M340 228 H456 M340 250 H456" stroke="${INK}" stroke-width="2"/>
  <path ${O} d="M42 214 Q42 186 70 186 Q98 186 98 214 Z" fill="${LILAC}"/><rect ${O} x="62" y="214" width="16" height="30" rx="4" fill="${CREAM}"/>
  <circle cx="56" cy="200" r="5" fill="#fff"/><circle cx="82" cy="204" r="4" fill="#fff"/>
  <path ${O} d="M386 222 Q386 202 404 202 Q422 202 422 222 Z" fill="${TEAL_D}"/><rect ${O} x="398" y="222" width="12" height="22" rx="4" fill="${CREAM}"/>
  <!-- a fluffy moon-puff creature -->
  <ellipse cx="150" cy="268" rx="40" ry="8" fill="${INK}" opacity=".15"/>
  <path ${O} d="M118 266 Q110 226 136 218 Q150 200 166 218 Q192 226 182 266 Z" fill="#E9E2FA"/>
  <path ${O} d="M130 222 L122 200 L140 214 Z M170 222 L178 200 L160 214 Z" fill="${SKY}"/>
  <circle cx="141" cy="240" r="3.5" fill="${INK}"/><circle cx="159" cy="240" r="3.5" fill="${INK}"/>
  <circle cx="134" cy="250" r="5" fill="#F0B39A" opacity=".5"/><circle cx="166" cy="250" r="5" fill="#F0B39A" opacity=".5"/>
  <path d="M145 250 Q150 255 155 250" stroke="${INK}" stroke-width="2" fill="none" stroke-linecap="round"/>
  <!-- a little moth with star wings -->
  <g transform="translate(360 110)"><path ${O} d="M0 0 Q-22 -22 -26 4 Q-14 12 0 0 Z M0 0 Q22 -22 26 4 Q14 12 0 0 Z" fill="${SUN}"/><ellipse ${O} cx="0" cy="2" rx="4" ry="10" fill="${LILAC}"/></g>
  ${label(240, 304, 'Creature Garden', 280)}`);

const goTo = (id) => (it, api) => { it.el.classList.add('press'); setTimeout(() => api.go('scene', { id }), 200); };
const place = (id, x, y, w, h, art) => ({ id, x, y, w, h, drag: false, cls: 'place', art, onTap: goTo(id) });

export const ACADEMY_MAP = {
  id: 'academy', isMap: true, width: WW, startX: 900, title: 'Magic Academy ✨', backLabel: 'Galaxy', back: ['galaxy'], outdoor: true, noAvatar: true,
  weather: { key: 'academyWeather', options: [['stars', '✨', 'Starry'], ['aurora', '🌌', 'Magic lights']] },
  frame: (w) => `linear-gradient(${w === 'aurora' ? '#18214E' : '#1E2350'} 50%, #E9E2FA 50%)`,
  bg,
  items: [
    place('potions', 130, 270, 320, 310, potions),
    place('hall', 480, 180, 420, 400, greatHall),
    place('library', 950, 210, 340, 370, library),
    place('tower', 1340, 30, 280, 560, tower),
    place('garden', 1950, 330, 460, 330, garden),
  ],
};
