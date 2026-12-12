import { Shape, SplineCurve, Vector2 } from 'three';
import { rand, tone, type Build } from '../../models/build';
import { bookStack, garland, inward, pol, tree } from './bits';

const SPINES = ['#d8434f', '#3572d8', '#3fa65a', '#f0b232', '#8d56d6', '#f07a4c', '#1f9a96', '#c9488e', '#5b6bd0', '#8a5a34'];

/** A tall oak bookcase, full, with a few treasures between the books. */
function bookcase(b: Build, seed: number) {
  const W = 3.5;
  const H = 4.5;
  const D = 0.62;
  const oak = '#a9713f';
  const dark = '#7d4f29';
  b.box(dark, [0, 0, -D / 2 + 0.03], [W, H, 0.06]);
  for (const s of [-1, 1]) {
    b.box(oak, [s * (W / 2 - 0.08), 0, 0], [0.16, H, D]);
    b.ball('#e2b04a', [s * (W / 2 - 0.08), H + 0.42, 0.08], 0.14);
  }
  b.box(oak, [0, 0, 0], [W + 0.14, 0.22, D + 0.1]);
  b.box(oak, [0, H, 0], [W + 0.26, 0.14, D + 0.18]);
  b.box(dark, [0, H + 0.14, 0], [W + 0.06, 0.12, D + 0.06]);
  b.cut(oak, [[-1.1, 0], [1.1, 0], [0.7, 0.32], [0, 0.5], [-0.7, 0.32]], 0.2, [0, H + 0.24, 0.1]);
  for (let row = 0; row < 5; row++) {
    const y = 0.22 + row * 0.86;
    if (row) b.box(oak, [0, y - 0.07, 0], [W - 0.3, 0.07, D - 0.04]);
    let x = -W / 2 + 0.2;
    let i = 0;
    while (x < W / 2 - 0.34) {
      const k = seed * 97 + row * 31 + i * 7;
      const t = 0.09 + rand(k, 3) * 0.11;
      const h = 0.5 + rand(k, 5) * 0.2;
      const gap = rand(k, 11) > 0.93;
      if (gap && x < W / 2 - 0.75) {
        // a gap: a little vase or globe instead of a book
        if (rand(k, 13) > 0.5) b.turn('#4fb3c9', [x + 0.2, y, 0.08], [[0.08, 0], [0.15, 0.14], [0.09, 0.3], [0.12, 0.38]], 14);
        else {
          b.ball('#3f8fe0', [x + 0.2, y + 0.25, 0.08], 0.16);
          b.cyl('#e2b04a', [x + 0.2, y, 0.08], 0.03, 0.1, 0.1, 10);
        }
        x += 0.42;
      } else {
        const c = SPINES[Math.floor(rand(k, 17) * SPINES.length)];
        const lean = rand(k, 19) > 0.9 ? -0.16 : 0;
        b.box(c, [x + t / 2, y, 0.02], [t * 0.94, h, 0.42], [0, 0, lean]);
        b.box(rand(k, 23) > 0.5 ? '#ffe6a0' : tone(c, 0.14), [x + t / 2 + lean * -h * 0.75, y + h * 0.74, 0.235], [t * 0.94, 0.05, 0.012], [0, 0, lean]);
        x += t + (lean ? 0.09 : 0);
      }
      i++;
    }
  }
}

function armchair(b: Build, x: number, z: number, turn: number, c: string) {
  b.at([x, 0, z], turn, 1, () => {
    b.soft(c, [0, 0.22, 0], [1.25, 0.36, 1.15], 0.12);
    b.soft(tone(c, 0.06), [0, 0.5, 0.1], [0.86, 0.22, 0.9], 0.1);
    b.soft(c, [0, 0.3, -0.5], [1.25, 1.25, 0.34], 0.16, [-0.12, 0, 0]);
    for (const s of [-1, 1]) {
      b.soft(c, [s * 0.58, 0.3, 0.05], [0.3, 0.56, 1.1], 0.14);
      for (const d of [-0.42, 0.45]) b.cyl('#7d4f29', [s * 0.5, 0, d], 0.05, 0.035, 0.24, 8);
    }
    b.soft('#ffd27a', [0.12, 0.7, -0.22], [0.5, 0.42, 0.16], 0.07, [-0.35, 0.2, 0.15]);
  });
}

function readingLamp(b: Build, x: number, z: number) {
  b.cyl('#e2b04a', [x, 0, z], 0.2, 0.26, 0.06, 18);
  b.cyl('#e2b04a', [x, 0.06, z], 0.025, 0.025, 1.9, 8);
  b.turn('#ffe9b0', [x, 1.75, z], [[0.36, 0], [0.2, 0.42]], 20);
  b.ball('#fff6d0', [x, 1.86, z], 0.13, undefined, true);
}

/** Storybook library: a wall of books, a castle on the hill behind it. */
export function readingSet(b: Build) {
  for (let i = 0; i < 7; i++) {
    const a = -1.32 + (i / 6) * 2.64;
    const [x, z] = pol(a, 11.4);
    b.at([x, 0, z], inward(x, z), 1, () => bookcase(b, i + 1));
  }
  // ladder on its rail
  b.at([...((p) => [p[0], 0, p[1]] as [number, number, number])(pol(0.46, 10.35))], inward(...pol(0.46, 10.35)), 1, () => {
    for (const s of [-1, 1]) b.rod('#c99254', [s * 0.3, 0, 0.5], [s * 0.26, 4.3, -0.25], 0.045, 0.04, 8);
    for (let i = 1; i < 11; i++) b.rod('#c99254', [-0.29, i * 0.38, 0.5 - i * 0.066], [0.29, i * 0.38, 0.5 - i * 0.066], 0.032, 0.032, 6);
  });
  // lights strung along the top of the shelves
  for (let i = 0; i < 6; i++) {
    const p = (k: number) => pol(-1.32 + (k / 6) * 2.64, 11.1);
    const [ax, az] = p(i);
    const [cx, cz] = p(i + 1);
    garland(b, [ax, 5.3, az], [cx, 5.3, cz], 8, ['#ffd86b', '#ff9ecb', '#8fe3ff', '#b7f29a'], true, 0.5);
  }

  // rug: rings of colour with a starry middle
  const rug: [string, number, number][] = [['#8d3b4f', 3.5, 3.25], ['#f3d9a0', 3.25, 3.1], ['#b8475e', 3.1, 2.1], ['#f3d9a0', 2.1, 1.95], ['#2f6a8f', 1.95, 0]];
  for (const [c, r1, r0] of rug) b.disc(c, 0, 0.2, r1, r0, 0.016, 64);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    b.disc('#f3d9a0', Math.sin(a) * 2.6, 0.2 + Math.cos(a) * 2.6, 0.16, 0, 0.0175, 4);
  }
  for (let i = 0; i < 8; i++) b.at([0, 0.0175, 0.2], (i / 8) * Math.PI * 2, 1, () => b.cut('#f3d9a0', [[-0.2, 0.25], [0.2, 0.25], [0, i % 2 ? 1.1 : 1.6]], 0.002, [0, 0, 0], [-Math.PI / 2, 0, 0]));

  armchair(b, -8, 4.2, 2.1, '#3f8f86');
  armchair(b, 8, 4.4, -2.1, '#c9566a');
  for (const s of [-1, 1]) {
    readingLamp(b, s * 9.1, 2.9);
    b.cyl('#a9713f', [s * 7.1, 0.5, 5.7], 0.42, 0.42, 0.06, 20);
    b.cyl('#7d4f29', [s * 7.1, 0, 5.7], 0.06, 0.2, 0.5, 10);
    bookStack(b, s * 7.1, 5.7, 3, 0.56, 0.7);
  }
  for (const [x, z, n] of [[-8.6, -1.6, 7], [-8.1, -2.5, 4], [8.8, -1.7, 6], [8.2, -2.6, 3], [2.4, -9.2, 5], [-1.9, -9.1, 8], [-6.9, -7.1, 4], [7.6, -6.1, 6], [5.1, 7.6, 4], [-5.1, 7.7, 5]] as const) bookStack(b, x, z, n);

  // writing desk with ink, quill and a half-written page
  b.at([-8.7, 0, 0.7], Math.PI / 2, 1, () => {
    b.soft('#a9713f', [0, 0.82, 0], [1.7, 0.08, 0.85], 0.03);
    for (const [x, z] of [[-0.75, -0.34], [0.75, -0.34], [-0.75, 0.34], [0.75, 0.34]]) b.cyl('#7d4f29', [x, 0, z], 0.05, 0.035, 0.84, 8);
    b.box('#fff8e6', [-0.1, 0.9, 0.08], [0.5, 0.012, 0.62], [0, 0.15, 0]);
    for (let i = 0; i < 5; i++) b.box('#7a6a8a', [-0.14, 0.914, -0.1 + i * 0.07], [0.34 - (i % 2) * 0.08, 0.002, 0.014], [0, 0.15, 0]);
    b.turn('#2c3a66', [0.45, 0.9, -0.1], [[0.1, 0], [0.12, 0.08], [0.05, 0.14], [0.06, 0.17]], 14);
    b.body([[0.46, 1.0, -0.1, 0.008], [0.56, 1.25, -0.14, 0.05, 0.006], [0.72, 1.5, -0.2, 0.06, 0.006], [0.86, 1.62, -0.24, 0.004]], '#ffffff', 6, 12);
  });

  // the castle from the last page of every story
  b.at([-13, 2.6, -31], 0.35, 1, () => {
    const wall = '#f1e4ee';
    const tower = (x: number, z: number, r: number, h: number, roof: string) => {
      b.cyl(wall, [x, 0, z], r, r * 1.08, h, 16);
      b.cyl(tone(wall, -0.06), [x, h - 0.3, z], r * 1.2, r * 1.05, 0.6, 16);
      for (let i = 0; i < 8; i++) b.box(wall, [x + Math.sin(i * 0.785) * r * 1.08, h + 0.28, z + Math.cos(i * 0.785) * r * 1.08], [r * 0.34, r * 0.34, r * 0.34], [0, i * 0.785, 0]);
      b.cone(roof, [x, h + 0.3, z], r * 1.08, r * 2.7, 16);
      b.rod('#e2b04a', [x, h + r * 2.9, z], [x, h + r * 2.9 + 1.2, z], 0.05);
      b.cut('#ffcf4a', [[0, 0], [1.1, 0.3], [0, 0.6]], 0.04, [x + 0.04, h + r * 2.9 + 0.6, z]);
      for (let i = 0; i < 3; i++) b.box('#5a4a7a', [x + Math.sin(i * 0.5 - 0.5) * r, h * (0.45 + i * 0.16), z + Math.cos(i * 0.5 - 0.5) * r], [r * 0.2, r * 0.5, 0.2], [0, i * 0.5 - 0.5, 0]);
    };
    b.box(wall, [0, -3, 0], [13, 8.5, 5]);
    for (let i = 0; i < 9; i++) b.box(wall, [-6 + i * 1.5, 5.5, 2.4], [0.8, 0.8, 0.5]);
    tower(-6.5, 1, 1.9, 9, '#7a5fd0');
    tower(6.5, 1, 1.9, 9, '#7a5fd0');
    tower(-2.4, -1.5, 1.5, 12.5, '#e0689c');
    tower(2.6, -1.5, 2.1, 15, '#5b8be8');
    b.cut('#8a5a34', [[-1.3, 0], [1.3, 0], [1.3, 2.2], [0.8, 3], [0, 3.4], [-0.8, 3], [-1.3, 2.2]], 0.3, [0, -2.2, 2.55]);
  });

  // books as big as houses, and a pencil for a watchtower
  const giant = (x: number, z: number, turn: number, y: number, w: number, t: number, c: string) =>
    b.at([x, y, z], turn, 1, () => {
      b.box(c, [0, 0, 0], [w, 0.22, w * 0.72]);
      b.box(c, [0, t - 0.22, 0], [w, 0.22, w * 0.72]);
      b.box('#fff6e2', [0.12, 0.22, 0], [w - 0.35, t - 0.44, w * 0.69]);
      b.box(c, [-w / 2 + 0.1, 0, 0], [0.24, t, w * 0.72]);
      for (const s of [-1, 1]) b.box('#ffd76a', [-w / 2 - 0.03, t * 0.12, s * w * 0.22], [0.06, t * 0.76, 0.3]);
    });
  giant(19, -14, 1.1, 0.6, 8, 1.9, '#3f8f86');
  giant(19.4, -14.2, 0.7, 2.5, 7, 1.6, '#f0b232');
  giant(18.8, -14, 1.3, 4.1, 6, 1.5, '#d8434f');
  giant(-20, -2, 2.1, 0.6, 7.5, 1.8, '#5b6bd0');
  giant(-20.3, -2.2, 1.7, 2.4, 6.4, 1.5, '#f07a4c');
  giant(20, 6, 2.7, 0.6, 7, 1.7, '#8d56d6');
  b.at([23.5, 0.5, -5], [0, 0, 0.08], 1, () => {
    b.cyl('#ffc23d', [0, 0, 0], 0.9, 0.9, 10, 6);
    b.cyl('#b9c4d2', [0, -0.2, 0], 0.95, 0.95, 0.9, 12);
    b.cone('#f3d6a6', [0, 10, 0], 0.9, 1.8, 6);
    b.cone('#39465f', [0, 11.3, 0], 0.26, 0.52, 6);
  });
  for (let i = 0; i < 12; i++) {
    const a = 1.75 + (i / 11) * 2.8;
    const [x, z] = pol(a, 14 + rand(i, 3) * 4);
    if (Math.abs(x) > 4) tree(b, x, z, 1.1 + rand(i, 5) * 0.5, i % 2 ? '#79b7a0' : '#a58be0');
  }
}

/** The shady oak the hare falls asleep under. */
export const oakSet = (b: Build) => void tree(b, 0, 0, 1.25, '#5cb84a');

/** The "sea" half of the Star + Sea riddle: one curling wave. */
export function seaSet(b: Build) {
  const curl: [number, number][] = [[-1.35, -0.6], [-1.25, -0.2], [-0.95, 0.35], [-0.5, 0.75], [0.05, 0.9], [0.55, 0.72], [0.8, 0.35], [0.72, 0.05], [0.5, 0], [0.5, 0.28], [0.22, 0.42], [-0.05, 0.25], [-0.02, -0.08], [0.35, -0.3], [0.9, -0.34], [1.35, -0.25], [1.35, -0.6]];
  const smooth = new Shape().setFromPoints(new SplineCurve(curl.map(([x, y]) => new Vector2(x, y))).getPoints(90));
  b.cut('#2f9fe8', smooth, 0.7, [0, 0, 0], undefined, 1, 0.05);
  b.cut('#7fd0fb', smooth, 0.84, [0.05, -0.1, 0], undefined, 0.8, 0.03);
  for (let i = 0; i < 9; i++) {
    const [x, y] = curl[2 + Math.floor(i * 0.67)];
    for (const z of [-0.25, 0.05, 0.3]) b.ball('#ffffff', [x + rand(i, 3) * 0.1, y + 0.06, z], 0.12 + rand(i * 3 + z * 10, 5) * 0.08);
  }
}
