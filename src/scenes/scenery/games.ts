import { rand, tone, type Build } from '../../models/build';
import { inward, pol } from './bits';

const NEON = ['#3df0ff', '#ff5ac8', '#ffd23e', '#7dff8a', '#a98bff'];

/** Pixel pictures: one letter is one coloured cube. */
const PIXELS: [string[], Record<string, string>][] = [
  [['..r.....r..', '...r...r...', '..rrrrrrr..', '.rrwrrrwrr.', 'rrrrrrrrrrr', 'r.rrrrrrr.r', 'r.r.....r.r', '...rr.rr...'], { r: '#ff5ac8', w: '#15204a' }],
  [['..hh.hh..', '.hhhhhhh.', 'hhwhhhhhh', 'hhhhhhhhh', '.hhhhhhh.', '..hhhhh..', '...hhh...', '....h....'], { h: '#ff4d6d', w: '#ffffff' }],
  [['....y....', '....y....', '...yyy...', 'yyyyyyyyy', '.yyyyyyy.', '..yyyyy..', '.yyy.yyy.', '.y.....y.'], { y: '#ffd23e' }],
];

function pixels(b: Build, art: number, x: number, y: number, z: number, turn: number, s: number) {
  const [rows, pal] = PIXELS[art];
  b.at([x, y, z], turn, s, () => {
    rows.forEach((row, r) => [...row].forEach((ch, i) => pal[ch] && b.box(pal[ch], [i - row.length / 2 + 0.5, rows.length - r, 0], [0.94, 0.94, 0.94])));
  });
}

function cabinet(b: Build, x: number, z: number, shell: string, art: number) {
  b.at([x, 0, z], inward(x, z), 1, () => {
    const side: [number, number][] = [[-0.5, 0], [0.5, 0], [0.5, 1.05], [0.68, 1.12], [0.62, 1.26], [0.22, 1.36], [0.06, 2.0], [0.4, 2.12], [0.4, 2.5], [-0.5, 2.5]];
    for (const s of [-1, 1]) b.cut(shell, side, 0.08, [s * 0.5, 0, 0], [0, -Math.PI / 2, 0]);
    b.cut(tone(shell, -0.14), side.map(([px, py]) => [px * 0.96 - 0.01, py * 0.985 + 0.01]), 0.94, [0, 0, 0], [0, -Math.PI / 2, 0]);
    b.box('#0d1638', [0, 1.4, 0.2], [0.82, 0.66, 0.05], [-0.25, 0, 0]);
    const [rows, pal] = PIXELS[art];
    rows.forEach((row, r) => [...row].forEach((ch, i) => pal[ch] && pal[ch] !== '#15204a' && b.box(pal[ch], [(i - row.length / 2 + 0.5) * 0.06, 1.92 - r * 0.06, 0.1 + r * 0.0152], [0.054, 0.054, 0.03], [-0.25, 0, 0], true)));
    b.box(NEON[art + 1], [0, 2.17, 0.41], [0.9, 0.26, 0.04], undefined, true);
    for (let i = 0; i < 3; i++) b.box('#ffffff', [-0.2 + i * 0.2, 2.23, 0.44], [0.12, 0.13, 0.02]);
    b.rod('#dfe6ee', [-0.24, 1.2, 0.46], [-0.26, 1.42, 0.5], 0.022);
    b.ball('#ff4d6d', [-0.26, 1.45, 0.5], 0.065);
    for (let i = 0; i < 3; i++) b.cyl(NEON[i + 1], [0.05 + i * 0.14, 1.2 - (i % 2) * 0.0, 0.5 - (i % 2) * 0.08], 0.045, 0.045, 0.06, 12, [0.25, 0, 0], true);
    b.box('#ffd23e', [0.18, 0.55, 0.5], [0.16, 0.2, 0.02]);
    b.box('#0d1638', [0.18, 0.62, 0.515], [0.02, 0.08, 0.01]);
  });
}

/** Inside the machine: a city of servers with the arcade at its heart. */
export function gamesSet(b: Build) {
  // server towers, windows lit on the side that faces you
  for (let i = 0; i < 44; i++) {
    const a = 0.36 + ((i % 22) / 22) * 5.6;
    const row = i < 22 ? 0 : 1;
    const [x, z] = pol(a + row * 0.12, 13.4 + row * 7 + rand(i, 3) * 3.4);
    if (z > 12 && Math.abs(x) < 5) continue;
    const w = 1.5 + rand(i, 5) * 1.4;
    const h = 2.6 + rand(i, 7) * (row ? 11 : 5.5);
    const shell = ['#2b3f86', '#39368c', '#24507f', '#4a3a8f'][i % 4];
    b.at([x, 0, z], Math.round(inward(x, z) / 0.4) * 0.4, 1, () => {
      b.box(shell, [0, -0.2, 0], [w, h, w]);
      b.box(tone(shell, 0.12), [0, h - 0.2, 0], [w * 0.8, 0.22, w * 0.8]);
      const glow = NEON[i % 5];
      b.box(glow, [0, h - 0.34, 0], [w + 0.05, 0.07, w + 0.05], undefined, true);
      const n = Math.floor((h - 0.9) / 0.62);
      for (let r = 0; r < n; r++) {
        const len = (0.25 + rand(i * 13 + r, 3) * 0.6) * w;
        const off = (rand(i * 7 + r, 5) - 0.5) * (w - len) * 0.8;
        b.box(rand(i * 3 + r, 9) > 0.72 ? NEON[(i + r) % 5] : '#8fdcff', [off, 0.4 + r * 0.62, w / 2 + 0.01], [len, 0.12, 0.03], undefined, true);
      }
      if (i % 5 === 0) {
        b.rod('#8fa4d8', [0, h, 0], [0, h + 1.6, 0], 0.04);
        b.ball('#ff4d6d', [0, h + 1.65, 0], 0.13, undefined, true);
      }
    });
  }

  // circuit tracks glowing in the floor, leading to each stop
  const track = (pts: [number, number][], c: string) => {
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, az] = pts[i];
      const [cx, cz] = pts[i + 1];
      b.box(c, [(ax + cx) / 2, 0.015, (az + cz) / 2], [Math.abs(cx - ax) + 0.09, 0.01, Math.abs(cz - az) + 0.09], undefined, true);
    }
    const [x, z] = pts[pts.length - 1];
    b.disc(c, x, z, 1.02, 0.92, 0.022, 32, true);
  };
  track([[-0.6, 5.5], [-0.6, 1], [-4, 1], [-4, -2.9]], NEON[0]);
  track([[0.6, 5.5], [0.6, 1], [4, 1], [4, -2.9]], NEON[1]);
  track([[0, 5.5], [0, -5.4]], NEON[2]);
  track([[-1.2, 5.5], [-1.2, 2.2], [-6.2, 2.2], [-6.2, 1.6]], NEON[3]);
  track([[1.2, 5.5], [1.2, 2.2], [6.2, 2.2], [6.2, 1.6]], NEON[4]);
  for (const r of [9.3, 9.05]) b.disc(r > 9.1 ? NEON[1] : NEON[0], 0, 0, r, r - 0.06, 0.02, 96, true);

  // arcade row
  cabinet(b, -9.1, -2.1, '#ff5ac8', 0);
  cabinet(b, -9.4, -0.6, '#3f7dff', 1);
  cabinet(b, -8.4, -3.5, '#ffb02e', 2);

  // pixel heroes standing over the skyline
  pixels(b, 0, -11.5, 1.5, -15.5, 0.6, 0.62);
  pixels(b, 1, 0, 3.4, -18, 0, 0.72);
  pixels(b, 2, 12, 1.5, -15, -0.65, 0.66);

  // noughts and crosses, big enough to climb
  b.at([9.2, 0, -1.4], -1.5, 1, () => {
    b.soft('#24346f', [0, 0, -0.16], [3.1, 3.2, 0.16], 0.08);
    for (const k of [-0.48, 0.48]) {
      b.box('#8fdcff', [k, 0.2, -0.06], [0.07, 2.8, 0.05], undefined, true);
      b.box('#8fdcff', [0, 1.6 + k - 0.035, -0.06], [2.8, 0.07, 0.05], undefined, true);
    }
    const cell = (i: number): [number, number] => [((i % 3) - 1) * 0.95, 2.55 - Math.floor(i / 3) * 0.95];
    for (const i of [0, 4, 5]) {
      const [x, y] = cell(i);
      for (const r of [0.785, -0.785]) b.rod('#ff5ac8', [x - 0.28 * Math.sign(r), y - 0.28, -0.04], [x + 0.28 * Math.sign(r), y + 0.28, -0.04], 0.06, 0.06, 8, true);
    }
    for (const i of [2, 3, 8]) {
      const [x, y] = cell(i);
      b.ring('#ffd23e', [x, y, -0.04], 0.27, 0.06, undefined, Math.PI * 2, true);
    }
  });

  // falling blocks, piled up by the entrance
  const tetro = (x: number, y: number, z: number, turn: number, c: string, cells: [number, number][]) =>
    b.at([x, y, z], turn, 0.62, () => cells.forEach(([i, j]) => b.soft(c, [i, j, 0], [0.97, 0.97, 0.97], 0.1)));
  tetro(8.9, 0, 4.4, -0.9, '#ff5ac8', [[-1, 0], [0, 0], [1, 0], [0, 1]]);
  tetro(8.6, 0.62, 5.1, -0.7, '#3df0ff', [[1, 0], [1, 1], [1, 2], [1, 3]]);
  tetro(8.2, 0, 5.8, -0.9, '#ffd23e', [[0, 0], [1, 0], [0, 1], [1, 1]]);
  tetro(-8.7, 0, 4.2, 0.9, '#7dff8a', [[-1, 0], [0, 0], [0, 1], [1, 1]]);
  tetro(-8.2, 0, 5.2, 0.7, '#a98bff', [[-1, 0], [0, 0], [1, 0], [1, 1]]);

  // a game pad the size of a sofa
  b.at([8.6, 0.28, -5.4], [-0.35, -1.0, 0], 1, () => {
    b.soft('#eef3ff', [0, 0, 0], [1.7, 0.42, 1], 0.2);
    for (const s of [-1, 1]) b.soft('#eef3ff', [s * 0.72, -0.14, 0.28], [0.56, 0.5, 0.95], 0.22, [0, s * 0.25, 0]);
    b.box('#39466e', [-0.5, 0.41, 0], [0.42, 0.06, 0.14]);
    b.box('#39466e', [-0.5, 0.41, 0], [0.14, 0.06, 0.42]);
    for (let i = 0; i < 4; i++) b.cyl(NEON[i], [0.5 + Math.sin(i * 1.57) * 0.15, 0.41, Math.cos(i * 1.57) * 0.15], 0.075, 0.075, 0.07, 14, undefined, true);
    for (const s of [-1, 1]) {
      b.cyl('#39466e', [s * 0.2, 0.4, 0.28], 0.06, 0.09, 0.1, 14);
      b.ball('#54639a', [s * 0.2, 0.52, 0.28], [0.12, 0.05, 0.12]);
    }
  });
}

/** Floor of the robot's grid: pads you can step on, walls you cannot. */
export function gridSet(grid: string[], size: number) {
  return (b: Build) => {
    const n = grid.length;
    grid.forEach((row, r) =>
      [...row].forEach((c, i) => {
        const x = (i - (n - 1) / 2) * size;
        const z = r * size;
        if (c === '#') {
          b.soft('#5266b8', [x, 0, z], [size * 0.94, 0.75, size * 0.94], 0.1);
          b.box('#a98bff', [x, 0.74, z], [size * 0.6, 0.03, size * 0.6], undefined, true);
        } else {
          b.soft(c === 'G' ? '#ffd23e' : '#49c6f2', [x, 0, z], [size * 0.94, 0.1, size * 0.94], 0.04);
          b.box(c === 'G' ? '#fff3b8' : '#b5f1ff', [x, 0.092, z], [size * 0.74, 0.012, size * 0.74], undefined, c === 'G');
        }
      }),
    );
  };
}
