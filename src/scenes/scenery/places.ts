import { rand, tone, type Build, type V3 } from '../../models/build';
import { garland, palm, pol, tree } from './bits';
import { dot, fill, write, type Poster } from './Scenery';

/** A ring of famous landmarks round a traveller's square. */
export function placesSet(b: Build) {
  // ---- Eiffel Tower
  b.at([9.5, 0, -25], 0.1, 1, () => {
    const iron = '#a8805a';
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      b.body([[sx * 3.3, 0, sz * 3.3, 0.6], [sx * 2.2, 3.2, sz * 2.2, 0.48], [sx * 1.3, 6.4, sz * 1.3, 0.38], [sx * 0.6, 10.5, sz * 0.6, 0.3], [sx * 0.22, 15.5, sz * 0.22, 0.2]], iron, 4, 30);
      b.box('#d9cdb8', [sx * 3.3, -0.2, sz * 3.3], [1.7, 0.7, 1.7]);
    }
    for (let s = 0; s < 4; s++)
      b.at([0, 0, 0], (s * Math.PI) / 2, 1, () => {
        b.ring(iron, [0, 0.4, 3.1], 2.55, 0.13, [-0.3, 0, 0], Math.PI, false, 18);
        for (let i = 0; i < 9; i++) {
          const y = 3.8 + i * 1.15;
          const w = (k: number) => 2.15 * Math.exp(-(k - 3.2) * 0.15);
          b.rod(iron, [-w(y), y, w(y)], [w(y + 1.1), y + 1.1, w(y + 1.1)], 0.07, 0.07, 4);
          b.rod(iron, [w(y), y, w(y)], [-w(y + 1.1), y + 1.1, w(y + 1.1)], 0.07, 0.07, 4);
        }
      });
    b.box(tone(iron, 0.05), [0, 3.4, 0], [5.4, 0.45, 5.4]);
    b.box(tone(iron, 0.05), [0, 6.9, 0], [3.4, 0.4, 3.4]);
    b.box(tone(iron, 0.05), [0, 15.3, 0], [1.1, 0.5, 1.1]);
    b.cyl(iron, [0, 15.8, 0], 0.06, 0.2, 2.6, 8);
  });

  // ---- pyramids at Giza
  for (const [x, z, r, h] of [[-17, -21, 7.5, 8.6], [-25.5, -14.5, 5.4, 6.2], [-27, -24, 4, 4.6]] as const) {
    const n = 14;
    for (let i = 0; i < n; i++) {
      const k = 1 - i / n;
      b.box(tone('#e8c27a', (rand(i, r) - 0.5) * 0.05), [x, (i * h) / n - 0.2, z], [r * 2 * k * 0.8, h / n + 0.02, r * 2 * k * 0.8], [0, 0.5, 0]);
    }
  }
  for (const [x, z] of [[-11, -16.5], [-13.2, -15.2], [-21, -9.5]]) palm(b, x, z, 4.4 + rand(x) * 1.6, 0.7);

  // ---- Maqam Echahid, Algiers: three concrete palm fronds leaning together
  b.at([-7.2, 0, -24], 0.2, 1, () => {
    const c = '#f3f4f2';
    for (let i = 0; i < 3; i++)
      b.at([0, 0, 0], (i / 3) * Math.PI * 2, 1, () => {
        b.body([[0, -0.3, 4.4, 1.05, 0.42], [0, 2.6, 3.0, 0.95, 0.4], [0, 6, 1.7, 0.75, 0.36], [0, 9.4, 0.95, 0.6, 0.34], [0, 12.6, 0.8, 0.55, 0.3], [0, 15, 1.1, 0.4, 0.2], [0, 15.8, 1.3, 0.06, 0.06]], c, 10, 34);
        b.box('#7d8a6a', [0, -0.2, 5.4], [0.8, 1.5, 0.8]);
      });
    b.cyl(tone(c, -0.06), [0, 8.4, 0], 1.15, 0.95, 2.6, 20);
    b.ball(c, [0, 11, 0], [1.15, 0.75, 1.15]);
    b.disc('#e9e2d2', 0, 0, 6.6, 0, 0.03, 40);
  });

  // ---- torii and pagoda
  b.at([18, 0, -14.5], -0.85, 1, () => {
    const red = '#e0452f';
    for (const s of [-1, 1]) b.rod(red, [s * 2.2, 0, 0], [s * 1.95, 5, 0], 0.26, 0.22, 12);
    b.box(red, [0, 3.7, 0], [5, 0.36, 0.3]);
    b.body([[-3.4, 5.3, 0, 0.22, 0.2], [-2, 4.98, 0, 0.3, 0.2], [0, 4.9, 0, 0.3, 0.2], [2, 4.98, 0, 0.3, 0.2], [3.4, 5.3, 0, 0.22, 0.2]], red, 8, 24);
    b.body([[-3.6, 5.62, 0, 0.26, 0.12], [-2, 5.26, 0, 0.36, 0.12], [0, 5.17, 0, 0.36, 0.12], [2, 5.26, 0, 0.36, 0.12], [3.6, 5.62, 0, 0.26, 0.12]], '#2c2f3d', 8, 24);
    b.box('#2c2f3d', [0, 4.06, 0], [0.6, 0.85, 0.34]);
  });
  b.at([24, 0, -20], -0.6, 1, () => {
    for (let i = 0; i < 5; i++) {
      const k = 1 - i * 0.14;
      const y = i * 2.5;
      b.box('#fbf1e0', [0, y, 0], [4 * k, 1.8, 4 * k]);
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.box('#c9402c', [sx * 1.95 * k, y, sz * 1.95 * k], [0.26, 1.8, 0.26]);
      b.box('#8a5a34', [0, y, 2.01 * k], [1.2 * k, 1.3, 0.06]);
      b.turn('#3d5563', [0, y + 1.7, 0], [[4.5 * k, 0.28], [3.6 * k, 0.05], [2.4 * k, 0.45], [1.3 * k, 1.0], [0, 1.1]], 4, [0, Math.PI / 4, 0]);
    }
    b.rod('#e2b04a', [0, 12.9, 0], [0, 15.6, 0], 0.12, 0.04);
    for (let i = 0; i < 5; i++) b.ring('#e2b04a', [0, 13.4 + i * 0.38, 0], 0.3 - i * 0.04, 0.05, [Math.PI / 2, 0, 0], Math.PI * 2, false, 14);
  });

  // ---- white marble dome and minarets
  b.at([24, 0, 0], -1.57, 1, () => {
    const m = '#fffaf2';
    b.box(tone(m, -0.05), [0, -0.3, 0], [15, 1.1, 10]);
    b.box(m, [0, 0.8, 0], [8, 4, 6.4]);
    b.turn(m, [0, 4.7, 0], [[1.9, 0], [1.9, 0.8], [2.35, 1.6], [2.5, 2.5], [2.1, 3.6], [1.1, 4.5], [0.3, 5.1], [0.08, 5.8], [0, 6.1]], 26);
    b.cone('#e2b04a', [0, 10.7, 0], 0.12, 1, 8);
    for (const s of [-1, 1]) {
      b.turn(m, [s * 2.9, 4.7, 1.4], [[0.8, 0], [0.8, 0.5], [1.0, 0.9], [0.95, 1.5], [0.4, 2.1], [0, 2.6]], 18);
      for (const z of [-4.2, 4.2]) {
        b.cyl(m, [s * 6.6, 0.8, z], 0.36, 0.5, 7.4, 14);
        for (const y of [3.4, 5.8]) b.cyl(m, [s * 6.6, y, z], 0.62, 0.45, 0.25, 14);
        b.turn(m, [s * 6.6, 8.2, z], [[0.45, 0], [0.55, 0.4], [0.3, 0.9], [0, 1.2]], 14);
      }
      b.cut('#b9d3e0', arch(0.85, 1.5), 0.1, [s * 2.7, 1.2, 3.2]);
    }
    b.cut('#9fc2d4', arch(1.3, 2.4), 0.1, [0, 0.8, 3.2]);
    b.box('#6fcbe4', [0, -0.05, 10], [2, 0.12, 8]);
  });

  // ---- clock tower
  b.at([-22, 0, 1.5], 1.5, 1, () => {
    const st = '#d9b98a';
    b.box(st, [0, 0, 0], [2.8, 10.5, 2.8]);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.box(tone(st, 0.05), [sx * 1.35, 0, sz * 1.35], [0.45, 11.6, 0.45]);
    for (let i = 0; i < 5; i++) for (const s of [-0.6, 0, 0.6]) b.box('#8f7145', [s, 0.9 + i * 1.6, 1.38], [0.28, 1.1, 0.1]);
    b.box(tone(st, 0.06), [0, 10.5, 0], [3.5, 3, 3.5]);
    for (let s = 0; s < 4; s++)
      b.at([0, 12, 0], (s * Math.PI) / 2, 1, () => {
        b.cyl('#fffdf2', [0, 0, 1.72], 1.2, 1.2, 0.08, 28, [Math.PI / 2, 0, 0]);
        b.ring('#e2b04a', [0, 0, 1.8], 1.2, 0.09);
        for (let i = 0; i < 12; i++) b.box('#3d4a63', [Math.sin(i * 0.5236) * 0.98, Math.cos(i * 0.5236) * 0.98 - 0.06, 1.82], [0.07, 0.12, 0.03]);
        b.rod('#3d4a63', [0, 0, 1.84], [0.45, 0.4, 1.84], 0.06, 0.04, 6);
        b.rod('#3d4a63', [0, 0, 1.84], [-0.1, 0.85, 1.84], 0.045, 0.03, 6);
      });
    b.turn('#4f7f74', [0, 13.5, 0], [[2.4, 0], [1.5, 1.4], [1.3, 2.2], [0.25, 4.8], [0, 5]], 4, [0, Math.PI / 4, 0]);
    b.rod('#e2b04a', [0, 18.3, 0], [0, 19.6, 0], 0.06);
  });

  // ---- windmill among tulips
  b.at([-17, 0, 11.5], 2.2, 1, () => {
    b.turn('#fbf3e4', [0, 0, 0], [[2.1, 0], [1.75, 2.6], [1.35, 5.4], [1.3, 5.6]], 12);
    b.cyl('#c9402c', [0, 2.2, 0], 1.85, 1.9, 0.25, 12);
    b.cone('#8a5a34', [0, 5.6, 0], 1.6, 1.7, 12);
    b.box('#8a5a34', [0, 0, 1.95], [0.9, 1.6, 0.2]);
    b.ball('#3d4a63', [0, 5.6, 1.7], 0.28);
    for (let i = 0; i < 4; i++)
      b.at([0, 5.6, 1.8], [0, 0, (i * Math.PI) / 2 + 0.4], 1, () => {
        b.rod('#8a5a34', [0, 0, 0], [0, 4.2, 0], 0.08);
        b.box('#ffffff', [0.42, 0.9, 0], [0.8, 3.2, 0.04]);
        for (let k = 0; k < 6; k++) b.box('#c9a97a', [0.42, 1.1 + k * 0.55, 0.03], [0.82, 0.06, 0.04]);
      });
    for (let i = 0; i < 40; i++) b.ball(['#ff5f7e', '#ffc23d', '#ff8a3d', '#c86bff'][Math.floor(i / 10)], [-3.4 + (i % 10) * 0.7, 0.45, 3.4 + Math.floor(i / 10) * 0.6], [0.14, 0.2, 0.14]);
  });

  for (let i = 0; i < 16; i++) {
    const [x, z] = pol(0.5 + (i / 16) * 5.5, 12.6 + rand(i, 3) * 3);
    if (Math.abs(x) > 5 && z > -11) tree(b, x, z, 0.9 + rand(i, 5) * 0.5, i % 3 ? '#62bd58' : '#8fcf5a');
  }

  // ---- the traveller's square: signpost, cases, bunting
  b.cyl('#8a5a34', [-8.6, 0, 2.8], 0.08, 0.11, 3.5, 10);
  b.ball('#e2b04a', [-8.6, 3.56, 2.8], 0.14);
  for (const [y, t, c] of [[3.0, 0.5, '#ff6f61'], [2.52, 2.5, '#2fb7a8'], [2.04, 1.3, '#ffc23d'], [1.56, 3.6, '#5b8cff']] as const) b.cut(c, [[0.04, -0.17], [1.1, -0.17], [1.38, 0], [1.1, 0.17], [0.04, 0.17]], 0.07, [-8.6, y, 2.8], [0, t, 0]);
  const suitcase = (x: number, y: number, z: number, t: number, c: string, s: number) =>
    b.at([x, y, z], t, s, () => {
      b.soft(c, [0, 0, 0], [1.1, 0.72, 0.36], 0.08);
      for (const k of [-0.3, 0.3]) b.box('#7d4f29', [k, -0.005, 0], [0.09, 0.735, 0.375]);
      b.ring('#7d4f29', [0, 0.72, 0], 0.14, 0.03, undefined, Math.PI, false, 12);
      b.cyl('#fff3c0', [0.02, 0.38, 0.18], 0.12, 0.12, 0.012, 14, [Math.PI / 2, 0, 0]);
    });
  suitcase(8.4, 0, 3.9, -1.2, '#e8704a', 1);
  suitcase(8.5, 0.72, 3.85, -1.0, '#2fa59b', 0.85);
  suitcase(9.1, 0, 2.9, -1.6, '#5b7fd8', 0.9);
  const poles = [-1.15, -0.7, -0.25, 0.25, 0.7, 1.15].map((a) => pol(a, 10.3));
  for (const [x, z] of poles) {
    b.cyl('#f7f3ea', [x, 0, z], 0.06, 0.09, 4.4, 10);
    b.ball('#e2b04a', [x, 4.45, z], 0.13);
  }
  for (let i = 0; i < 5; i++) {
    const at = ([x, z]: [number, number]): V3 => [x, 4.35, z];
    garland(b, at(poles[i]), at(poles[i + 1]), 9, ['#ff6f61', '#ffc23d', '#2fb7a8', '#5b8cff', '#c86bff', '#ffffff']);
  }

  // ---- stone tablets that carry the four scripts
  for (const { at } of SCRIPTS) {
    const [x, , z] = at;
    b.cut('#e9f3f2', [[-0.68, 0], [0.68, 0], [0.68, 1.55], [0.5, 1.95], [0.2, 2.1], [-0.2, 2.1], [-0.5, 1.95], [-0.68, 1.55]], 0.32, [x, 0.2, z - 0.2], undefined, 1, 0.04);
    b.soft('#b9d6d4', [x, 0, z - 0.2], [1.75, 0.24, 0.8], 0.05);
  }
}

const arch = (w: number, h: number): [number, number][] => [[-w, 0], [w, 0], [w, h * 0.6], [w * 0.75, h * 0.82], [0, h], [-w * 0.75, h * 0.82], [-w, h * 0.6]];

/** Latin, Arabic, Chinese and Cyrillic. */
export const SCRIPTS: Poster[] = (
  [
    ['A', 2.3, '#1f6fd0'],
    ['ع', 4.1, '#12877f'],
    ['字', 5.9, '#c9402c'],
    ['Ж', 7.7, '#7a4fc0'],
  ] as const
).map(([glyph, x, color]) => ({
  at: [x, 1.2, -8.1 + Math.abs(x - 2.3) * 0.28 + 0.01] as V3,
  size: [1.1, 1.3] as [number, number],
  draw: (c: CanvasRenderingContext2D, w: number, h: number) => {
    fill(c, '#e9f3f2', 0, 0, w, h);
    c.strokeStyle = color;
    c.lineWidth = 8;
    c.strokeRect(12, 12, w - 24, h - 24);
    write(c, glyph, color, w / 2, h * 0.5, h * 0.56);
    for (const [px, py] of [[26, 26], [w - 26, 26], [26, h - 26], [w - 26, h - 26]]) dot(c, color, px, py, 6);
  },
}));

/** Hot-air balloon, striped. */
export function balloonSet(colors: [string, string]) {
  return (b: Build) => {
    const prof: [number, number][] = [[0.32, 1.5], [0.8, 2.3], [1.45, 3.3], [1.75, 4.3], [1.55, 5.3], [0.95, 6.0], [0, 6.25]];
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const d = (Math.PI * 2) / 12;
      b.gore(colors[i % 2], prof, a, d);
    }
    b.ring('#fff3d0', [0, 1.5, 0], 0.33, 0.05, [Math.PI / 2, 0, 0]);
    b.soft('#a9713f', [0, 0, 0], [0.75, 0.6, 0.75], 0.08);
    b.soft('#7d4f29', [0, 0.54, 0], [0.84, 0.1, 0.84], 0.05);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.rod('#7d4f29', [sx * 0.33, 0.6, sz * 0.33], [sx * 0.24, 1.5, sz * 0.24], 0.02, 0.02, 5);
    b.ball('#ffc24a', [0, 1.15, 0], [0.1, 0.2, 0.1], undefined, true);
  };
}
export const balloonA = balloonSet(['#ff6f61', '#fff6e0']);
export const balloonB = balloonSet(['#5b8cff', '#ffd257']);
export const balloonC = balloonSet(['#2fb7a8', '#ffb3d1']);
