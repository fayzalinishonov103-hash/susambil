import type { CityId } from '../content/cities.ts';

/*
 * Every place is drawn from the same few parts, so the set reads as one city wall.
 * Colours are CSS variables: a scene can be shown lit or as a night silhouette.
 * Canvas is 200×240 with the ground at y=240.
 */
const WALL = 'var(--s-wall)', SHADE = 'var(--s-shade)', TILE = 'var(--s-tile)', DEEP = 'var(--s-deep)', LIGHT = 'var(--s-light)', RED = 'var(--s-red)';

const rect = (x: number, y: number, w: number, h: number, fill: string, extra = '') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${extra}/>`;
const path = (d: string, fill: string, extra = '') => `<path d="${d}" fill="${fill}" ${extra}/>`;
const line = (d: string, stroke: string, width = 2) => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round"/>`;
const range = (n: number) => Array.from({ length: n }, (_, i) => i);

/** Pointed arch standing on y. */
const arch = (cx: number, y: number, w: number, h: number, fill: string) => {
  const l = cx - w / 2, r = cx + w / 2, s = y - h * 0.58;
  return path(`M${l} ${y}V${s}Q${l} ${y - h * 0.84} ${cx} ${y - h}Q${r} ${y - h * 0.84} ${r} ${s}V${y}Z`, fill);
};

/** A row of diamonds, the simplest girih band. */
const diamonds = (x: number, y: number, w: number, size: number, fill: string) => {
  const n = Math.max(1, Math.floor(w / size)), step = w / n;
  return range(n).map((i) => {
    const cx = x + step * (i + 0.5), k = size * 0.42;
    return path(`M${cx} ${y - k}L${cx + k} ${y}L${cx} ${y + k}L${cx - k} ${y}Z`, fill);
  }).join('');
};

const dome = (cx: number, y: number, r: number, h: number, ribs = 5) => {
  const shape = `M${cx - r} ${y}C${cx - r * 1.22} ${y - h * 0.5} ${cx - r * 0.5} ${y - h * 0.8} ${cx} ${y - h}C${cx + r * 0.5} ${y - h * 0.8} ${cx + r * 1.22} ${y - h * 0.5} ${cx + r} ${y}Z`;
  const rib = range(ribs).map((i) => {
    const t = (i + 1) / (ribs + 1) * 2 - 1;
    return line(`M${cx + t * r} ${y}C${cx + t * r * 1.22} ${y - h * 0.5} ${cx + t * r * 0.5} ${y - h * 0.8} ${cx} ${y - h}`, DEEP, 1.6);
  }).join('');
  return `${path(shape, TILE)}${rib}${line(`M${cx} ${y - h}v-9`, LIGHT, 2)}<circle cx="${cx}" cy="${y - h - 10}" r="2.4" fill="${LIGHT}"/>`;
};
const drum = (cx: number, y: number, r: number, h: number) => rect(cx - r, y - h, r * 2, h, WALL) + rect(cx - r, y - h * 0.7, r * 2, h * 0.4, DEEP) + diamonds(cx - r, y - h * 0.5, r * 2, 7, LIGHT);

const portal = (cx: number, w: number, h: number) => {
  const x = cx - w / 2, y = 240 - h;
  return rect(x, y, w, h, WALL) + rect(x + 4, y + 4, w - 8, h - 4, DEEP) + rect(x + 9, y + 18, w - 18, h - 18, WALL)
    + diamonds(x + 6, y + 11, w - 12, 9, LIGHT)
    + arch(cx, 240, w * 0.62, h * 0.74, TILE) + arch(cx, 240, w * 0.5, h * 0.62, SHADE) + arch(cx, 240, w * 0.2, h * 0.26, DEEP);
};

const minaret = (cx: number, bottom: number, top: number, h: number, bands: number, bandFill = TILE) => {
  const at = (t: number) => bottom + (top - bottom) * t;
  const y = (t: number) => 240 - h * t;
  const band = range(bands).map((i) => {
    const a = (i + 0.55) / bands, b = a + 0.32 / bands;
    return path(`M${cx - at(a)} ${y(a)}L${cx + at(a)} ${y(a)}L${cx + at(b)} ${y(b)}L${cx - at(b)} ${y(b)}Z`, bandFill);
  }).join('');
  return path(`M${cx - bottom} 240L${cx - top} ${y(1)}H${cx + top}L${cx + bottom} 240Z`, WALL) + band;
};
const lantern = (cx: number, y: number, r: number) =>
  path(`M${cx - r} ${y}L${cx - r * 1.45} ${y - 7}H${cx + r * 1.45}L${cx + r} ${y}Z`, DEEP) + rect(cx - r * 1.2, y - 23, r * 2.4, 16, WALL)
  + range(3).map((i) => arch(cx - r * 0.8 + i * r * 0.8, y - 8, r * 0.5, 12, SHADE)).join('')
  + path(`M${cx - r * 1.45} ${y - 23}H${cx + r * 1.45}L${cx} ${y - 36}Z`, TILE);

const juniper = (x: number, y: number, h: number) => path(`M${x} ${y - h}Q${x + h * 0.32} ${y - h * 0.3} ${x + h * 0.2} ${y}H${x - h * 0.2}Q${x - h * 0.32} ${y - h * 0.3} ${x} ${y - h}Z`, TILE);

const yurt = (cx: number, r: number, y = 240) => {
  const wall = r * 0.62, top = y - wall - r * 0.72;
  return path(`M${cx - r} ${y}V${y - wall}Q${cx - r * 0.75} ${top + 8} ${cx - r * 0.2} ${top}H${cx + r * 0.2}Q${cx + r * 0.75} ${top + 8} ${cx + r} ${y - wall}V${y}Z`, LIGHT)
    + rect(cx - r, y - wall - 3, r * 2, 8, RED) + diamonds(cx - r, y - wall + 1, r * 2, 8, LIGHT)
    + rect(cx - r * 0.24, top - 3, r * 0.48, 4, SHADE)
    + line(`M${cx - r * 0.8} ${y - wall - 6}L${cx - r * 0.2} ${top + 2}M${cx + r * 0.8} ${y - wall - 6}L${cx + r * 0.2} ${top + 2}`, WALL, 2)
    + rect(cx - r * 0.24, y - wall * 0.86, r * 0.48, wall * 0.86, DEEP) + rect(cx - r * 0.17, y - wall * 0.76, r * 0.34, wall * 0.76, RED);
};

const SCENES: Record<CityId, () => string> = {
  tashkent: () =>
    // TV tower and the Chorsu dome
    path('M118 240L141 118H149L172 240H162L145 140L128 240Z', WALL) + rect(141.5, 40, 7, 82, WALL) + line('M145 40V8', LIGHT, 2.5)
    + path('M130 122H160L155 108H135Z', TILE) + rect(133, 100, 24, 8, DEEP) + path('M137 76H153L150 66H140Z', TILE) + rect(140, 24, 10, 4, RED) + rect(141, 46, 8, 4, RED)
    + rect(10, 206, 116, 34, WALL) + range(7).map((i) => arch(20 + i * 16, 240, 10, 26, SHADE)).join('')
    + path('M6 208C10 158 42 138 68 138C94 138 126 158 130 208Z', TILE)
    + range(5).map((i) => line(`M${20 + i * 24} 206C${32 + i * 18} 170 ${52 + i * 8} 148 68 139`, DEEP, 1.8)).join('')
    + rect(4, 203, 128, 7, DEEP) + diamonds(6, 206.5, 124, 9, LIGHT) + rect(60, 128, 16, 11, WALL) + path('M57 129H79L68 118Z', DEEP),

  samarkand: () =>
    minaret(24, 10, 8, 150, 5) + path('M12 92H36L33 82H15Z', DEEP) + rect(15, 76, 18, 7, WALL)
    + minaret(176, 10, 8, 150, 5) + path('M164 92H188L185 82H167Z', DEEP) + rect(167, 76, 18, 7, WALL)
    + drum(58, 150, 19, 28) + dome(58, 122, 21, 42) + drum(142, 150, 19, 28) + dome(142, 122, 21, 42)
    + rect(34, 150, 132, 90, WALL) + rect(34, 150, 132, 9, DEEP) + diamonds(34, 154.5, 132, 9, LIGHT)
    + range(2).map((i) => arch(47, 196 + i * 44, 15, 32, TILE) + arch(153, 196 + i * 44, 15, 32, TILE) + arch(47, 196 + i * 44, 9, 22, SHADE) + arch(153, 196 + i * 44, 9, 22, SHADE)).join('')
    + portal(100, 78, 138),

  bukhara: () =>
    drum(134, 172, 25, 24) + dome(134, 148, 28, 50, 6) + rect(72, 172, 128, 68, WALL) + rect(72, 172, 128, 6, DEEP)
    + range(3).map((i) => arch(122 + i * 28, 240, 18, 46, TILE) + arch(122 + i * 28, 240, 12, 36, SHADE)).join('')
    + portal(84, 44, 96)
    + minaret(38, 19, 12.5, 178, 8, SHADE) + diamonds(24, 98, 28, 7, TILE) + lantern(38, 62, 13),

  khiva: () =>
    minaret(158, 13, 6, 186, 9, DEEP) + lantern(158, 54, 6)
    + rect(116, 176, 84, 64, WALL)
    + path('M22 240L32 128H86L96 240Z', TILE)
    + [[226, 7, DEEP], [212, 5, LIGHT], [197, 10, DEEP], [180, 6, LIGHT], [165, 9, DEEP], [150, 5, LIGHT], [138, 7, DEEP]]
      .map(([y, h, fill]) => { const e = (240 - Number(y)) * 0.0893; return rect(22 + e, Number(y) - Number(h) / 2, 74 - 2 * e, Number(h), String(fill)); }).join('')
    + diamonds(29, 197, 60, 9, LIGHT) + diamonds(32, 165, 54, 8, LIGHT) + rect(31, 124, 56, 5, WALL)
    // crenellated mud-brick wall in front
    + path(`M0 240V214${range(10).map((i) => `H${i * 20 + 3}Q${i * 20 + 10} ${200} ${i * 20 + 17} 214`).join('')}H200V240Z`, SHADE)
    + arch(140, 240, 20, 34, DEEP),

  fergana: () => {
    // a Rishtan dish behind poplars
    const petals = (n: number, r1: number, r2: number, w: number, fill: string) => range(n).map((i) =>
      `<path transform="rotate(${(360 / n) * i} 104 128)" d="M104 ${128 - r1}Q${104 + w} ${128 - (r1 + r2) / 2} 104 ${128 - r2}Q${104 - w} ${128 - (r1 + r2) / 2} 104 ${128 - r1}Z" fill="${fill}"/>`).join('');
    const ring = (r: number, fill: string) => `<circle cx="104" cy="128" r="${r}" fill="${fill}"/>`;
    return ring(84, DEEP) + ring(79, LIGHT) + petals(24, 62, 77, 7, TILE) + ring(60, DEEP) + ring(57, LIGHT) + petals(12, 22, 55, 13, DEEP) + petals(12, 28, 48, 6, TILE) + ring(21, TILE) + ring(16, LIGHT) + petals(8, 2, 14, 5, RED)
      + path('M0 240V214Q50 192 104 210T200 204V240Z', SHADE)
      + [16, 34, 178].map((x, i) => path(`M${x} ${112 + i * 14}Q${x + 13} ${180 + i * 4} ${x + 5} 224H${x - 5}Q${x - 13} ${180 + i * 4} ${x} ${112 + i * 14}Z`, TILE)).join('');
  },

  zaamin: () =>
    path('M0 240V150L38 84L70 134L112 52L160 138L178 112L200 146V240Z', DEEP)
    + path('M112 52L130 84L119 80L111 92L102 78L96 83ZM38 84L49 101L40 99L33 104L29 100Z', LIGHT)
    + path('M0 240V180Q30 164 62 190L74 240ZM200 240V172Q170 162 144 188L130 240Z', WALL)
    + line('M44 176Q102 216 162 174', LIGHT, 2) + line('M44 188Q102 226 162 186', LIGHT, 3)
    + range(9).map((i) => { const t = (i + 1) / 10; return line(`M${44 + 118 * t} ${176 + 78 * t * (1 - t) - 2 * t}V${188 + 76 * t * (1 - t) - 2 * t}`, LIGHT, 1.4); }).join('')
    + rect(41, 164, 5, 28, RED) + rect(160, 162, 5, 28, RED)
    + juniper(16, 212, 44) + juniper(34, 236, 40) + juniper(184, 210, 46) + juniper(166, 238, 42) + juniper(196, 240, 34),

  nurata: () =>
    path('M150 52A26 26 0 1 0 172 92A21 21 0 1 1 150 52Z', LIGHT)
    + [[30, 60], [62, 104], [92, 44], [112, 118], [24, 132], [184, 128]].map(([x, y]) => path(`M${x} ${y - 6}L${x + 1.8} ${y - 1.8}L${x + 6} ${y}L${x + 1.8} ${y + 1.8}L${x} ${y + 6}L${x - 1.8} ${y + 1.8}L${x - 6} ${y}L${x - 1.8} ${y - 1.8}Z`, LIGHT)).join('')
    + path('M0 240V182Q46 150 98 176T200 160V240Z', SHADE) + path('M0 240V206Q60 184 120 204T200 194V240Z', WALL)
    + yurt(142, 34, 214) + yurt(62, 46, 236)
    + path('M118 240Q122 226 128 220Q128 230 134 226Q138 234 136 240Z', RED),

  muynak: () =>
    path('M0 240V212Q60 200 110 210T200 204V240Z', WALL)
    + `<g transform="rotate(-6 100 200)">${path('M18 162H184L166 216H44Z', RED)}${path('M22 174H180L177 183H26Z', LIGHT)}${path('M34 200H172L166 216H44Z', SHADE)}`
    + `${rect(104, 124, 48, 38, LIGHT)}${rect(98, 118, 60, 7, DEEP)}${range(3).map((i) => rect(110 + i * 14, 132, 9, 10, DEEP)).join('')}${rect(120, 92, 14, 27, TILE)}${rect(120, 97, 14, 6, LIGHT)}`
    + `${line('M58 162V78M58 84L22 162M58 84L104 140', LIGHT, 2)}${rect(52, 100, 12, 3, LIGHT)}</g>`
    + path('M0 240V226Q50 208 100 224T200 218V240Z', SHADE) + line('M14 226v-10M20 226v-14M26 226v-8M176 222v-10M182 222v-14', TILE, 2),
};

export const scene = (id: CityId) => `<svg viewBox="0 0 200 240" aria-hidden="true" focusable="false">${SCENES[id]()}</svg>`;
