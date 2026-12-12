import { TorusKnotGeometry } from 'three';
import { rand, tone, type Build, type V3 } from '../../models/build';
import { bush, flower, plinth, pol } from './bits';
import { dot, fill, type Poster } from './Scenery';

const PAINT = ['#ff4d5e', '#ff9a3d', '#ffd23e', '#4fc36a', '#3f9bff', '#9a62e8', '#ff7ac0'];

/** Three gallery walls: centre, turn, half-width. */
const WALLS: [V3, number, number][] = [
  [[-6.6, 0, -8.4], 0.66, 2.7],
  [[0, 0, -10.6], 0, 3.4],
  [[6.6, 0, -8.4], -0.66, 2.7],
];
/** A spot on wall `w`, `x` metres along it and `y` up. */
const hang = (w: number, x: number, y: number, out = 0.24): V3 => {
  const [[cx, , cz], t] = WALLS[w];
  return [cx + Math.cos(t) * x + Math.sin(t) * out, y, cz - Math.sin(t) * x + Math.cos(t) * out];
};

/** Where the Mona Lisa hangs. */
export const MONA = { position: hang(2, 0.7, 2.45, 0.3), rotationY: WALLS[2][1] };

// Every picture here is drawn by this file: no borrowed artwork.
const PICTURES: [w: number, x: number, y: number, width: number, height: number, draw: Poster['draw']][] = [
  // sunset over the sea
  [0, -1.3, 2.4, 1.9, 1.9, (c, w, h) => {
    ['#3b2a78', '#7a3f94', '#c9527f', '#f4795b', '#ffb35c'].forEach((k, i) => fill(c, k, 0, (i * h * 0.62) / 5, w, h * 0.13 + 1));
    dot(c, '#fff0b0', w * 0.5, h * 0.5, w * 0.14);
    fill(c, '#23517f', 0, h * 0.6, w, h * 0.4);
    for (let i = 0; i < 26; i++) fill(c, i % 3 ? '#ffcf8a' : '#ff9a6b', w * (0.5 - rand(i) * 0.28 * (0.3 + i / 26)), h * (0.62 + i * 0.0145), w * 0.28 * rand(i, 3), h * 0.009);
    c.fillStyle = '#182a4a';
    c.beginPath();
    c.moveTo(w * 0.14, h * 0.66);
    c.lineTo(w * 0.36, h * 0.66);
    c.lineTo(w * 0.31, h * 0.72);
    c.lineTo(w * 0.18, h * 0.72);
    c.fill();
    c.fillStyle = '#fff3df';
    c.beginPath();
    c.moveTo(w * 0.25, h * 0.42);
    c.lineTo(w * 0.25, h * 0.64);
    c.lineTo(w * 0.38, h * 0.64);
    c.fill();
  }],
  // tile pattern in the zellij spirit
  [0, 1.15, 2.4, 1.6, 1.9, (c, w, h) => {
    fill(c, '#f6f1e4', 0, 0, w, h);
    const s = w / 4;
    for (let y = 0; y * s < h + s; y++)
      for (let x = 0; x < 5; x++) {
        const cx = x * s;
        const cy = y * s;
        for (const [r, k, t] of [[0.62, '#1d7f86', 0], [0.62, '#1d7f86', Math.PI / 4], [0.3, '#f2b53c', 0], [0.3, '#f2b53c', Math.PI / 4], [0.14, '#c9462f', 0]] as const) {
          c.save();
          c.translate(cx, cy);
          c.rotate(t);
          fill(c, k, (-r * s) / 1.5, (-r * s) / 1.5, (2 * r * s) / 1.5, (2 * r * s) / 1.5);
          c.restore();
        }
        dot(c, '#2f56a8', cx + s / 2, cy + s / 2, s * 0.13);
      }
  }],
  // blocks of colour
  [1, -2.35, 2.5, 1.5, 2.1, (c, w, h) => {
    fill(c, '#fffaf0', 0, 0, w, h);
    for (const [x, y, a, d, k] of [[0, 0, 0.55, 0.42, '#e63b3b'], [0.6, 0, 0.4, 0.2, '#f7d13d'], [0.6, 0.48, 0.4, 0.3, '#2459c9'], [0, 0.8, 0.3, 0.2, '#f7d13d'], [0.35, 0.83, 0.65, 0.17, '#e63b3b']] as const) fill(c, k, x * w, y * h, a * w, d * h);
    c.fillStyle = '#15151c';
    for (const x of [0.3, 0.57]) c.fillRect(x * w - 4, x === 0.3 ? h * 0.44 : 0, 8, h);
    for (const y of [0.21, 0.45, 0.8]) c.fillRect(y === 0.21 ? w * 0.57 : 0, y * h - 4, w, 8);
  }],
  // swirling night
  [1, 0, 2.5, 2.6, 2.1, (c, w, h) => {
    fill(c, '#14296b', 0, 0, w, h);
    for (let i = 0; i < 260; i++) {
      const k = i % 3;
      const [sx, sy] = [[0.3, 0.38], [0.62, 0.3], [0.85, 0.5]][k];
      const a = i * 0.35;
      const r = (0.02 + (i / 260) * 0.26) * w;
      c.strokeStyle = ['#3f7fe0', '#7ec3ff', '#254bb0', '#d7ecff'][i % 4];
      c.lineWidth = 3.5;
      c.beginPath();
      c.arc(sx * w, sy * h, r, a, a + 0.42);
      c.stroke();
    }
    for (const [x, y, r] of [[0.3, 0.38, 0.045], [0.62, 0.3, 0.06], [0.85, 0.5, 0.035], [0.13, 0.15, 0.028], [0.48, 0.12, 0.026], [0.93, 0.14, 0.06]]) {
      dot(c, 'rgba(255,221,120,0.35)', x * w, y * h, r * w * 1.7);
      dot(c, '#ffe58a', x * w, y * h, r * w);
    }
    c.fillStyle = '#0b1638';
    c.beginPath();
    c.moveTo(0, h);
    for (let i = 0; i <= 20; i++) c.lineTo((i / 20) * w, h * (0.82 - Math.sin(i * 0.6) * 0.06));
    c.lineTo(w, h);
    c.fill();
    for (let i = 0; i < 11; i++) fill(c, '#ffcf5a', w * (0.08 + i * 0.085), h * (0.87 + rand(i) * 0.06), 6, 6);
  }],
  // a cat looking at the moon
  [1, 2.35, 2.5, 1.5, 2.1, (c, w, h) => {
    fill(c, '#ffd9b8', 0, 0, w, h);
    dot(c, '#fff6dd', w * 0.64, h * 0.3, w * 0.24);
    fill(c, '#e4785a', 0, h * 0.74, w, h * 0.26);
    c.fillStyle = '#2c2440';
    c.beginPath();
    c.ellipse(w * 0.42, h * 0.65, w * 0.2, h * 0.16, 0, 0, 7);
    c.fill();
    dot(c, '#2c2440', w * 0.42, h * 0.44, w * 0.14);
    c.beginPath();
    c.moveTo(w * 0.29, h * 0.42);
    c.lineTo(w * 0.31, h * 0.31);
    c.lineTo(w * 0.42, h * 0.37);
    c.lineTo(w * 0.53, h * 0.31);
    c.lineTo(w * 0.55, h * 0.42);
    c.fill();
    c.strokeStyle = '#2c2440';
    c.lineWidth = 13;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(w * 0.58, h * 0.76);
    c.quadraticCurveTo(w * 0.86, h * 0.8, w * 0.78, h * 0.6);
    c.stroke();
  }],
  // flowers in a vase
  [2, -1.35, 2.4, 1.5, 1.9, (c, w, h) => {
    fill(c, '#cfeae4', 0, 0, w, h);
    fill(c, '#e9b98a', 0, h * 0.76, w, h * 0.24);
    c.strokeStyle = '#3f8f54';
    c.lineWidth = 5;
    const heads = [[0.5, 0.2], [0.28, 0.3], [0.72, 0.3], [0.36, 0.44], [0.64, 0.45], [0.5, 0.36]];
    for (const [x, y] of heads) {
      c.beginPath();
      c.moveTo(w * 0.5, h * 0.62);
      c.quadraticCurveTo(w * 0.5, h * y + 30, w * x, h * y);
      c.stroke();
    }
    heads.forEach(([x, y], i) => {
      for (let k = 0; k < 8; k++) dot(c, PAINT[i % 7], w * x + Math.cos(k * 0.785) * w * 0.065, h * y + Math.sin(k * 0.785) * w * 0.065, w * 0.045);
      dot(c, '#ffe58a', w * x, h * y, w * 0.045);
    });
    c.fillStyle = '#3f6fc9';
    c.beginPath();
    c.moveTo(w * 0.38, h * 0.58);
    c.lineTo(w * 0.62, h * 0.58);
    c.quadraticCurveTo(w * 0.78, h * 0.76, w * 0.6, h * 0.88);
    c.lineTo(w * 0.4, h * 0.88);
    c.quadraticCurveTo(w * 0.22, h * 0.76, w * 0.38, h * 0.58);
    c.fill();
  }],
];

/** Unfinished canvases on the two easels. */
const EASELS: [V3, number, number][] = [
  [[-8.6, 0, -4.2], 1.1, 0],
  [[8.5, 0, 4.4], -2.1, 1],
];

export const GALLERY: Poster[] = [
  ...PICTURES.map(([wall, x, y, w, h, draw]): Poster => ({ at: hang(wall, x, y, 0.27), turn: WALLS[wall][1], size: [w, h], draw })),
  ...EASELS.map(([[x, , z], t, k]): Poster => ({
    at: [x + Math.sin(t) * 0.12, 1.55, z + Math.cos(t) * 0.12],
    turn: [-0.14, t, 0],
    size: [1.3, 1.0],
    draw: (c, w, h) => {
      fill(c, '#fffdf6', 0, 0, w, h);
      if (k) {
        // a rainbow, still wet
        PAINT.slice(0, 6).forEach((p, i) => {
          c.strokeStyle = p;
          c.lineWidth = 15;
          c.beginPath();
          c.arc(w / 2, h * 0.95, w * 0.42 - i * 15, Math.PI, 0);
          c.stroke();
        });
        dot(c, '#ffd23e', w * 0.12, h * 0.16, 24);
      } else {
        fill(c, '#a9dcff', 0, 0, w, h * 0.6);
        fill(c, '#7fcf6a', 0, h * 0.6, w, h * 0.4);
        fill(c, '#e8604a', w * 0.36, h * 0.42, w * 0.28, h * 0.32);
        c.fillStyle = '#7a4a2c';
        c.beginPath();
        c.moveTo(w * 0.3, h * 0.43);
        c.lineTo(w * 0.5, h * 0.22);
        c.lineTo(w * 0.7, h * 0.43);
        c.fill();
        dot(c, '#ffd23e', w * 0.84, h * 0.18, 24);
      }
    },
  })),
];

/** Gallery of small masters in a garden of giant pencils. */
export function artsSet(b: Build) {
  for (const [[x, , z], t, half] of WALLS)
    b.at([x, 0, z], t, 1, () => {
      b.box('#fffaf3', [0, 0, 0], [half * 2, 4.3, 0.34]);
      b.box('#e9dccb', [0, 0, 0.02], [half * 2 + 0.06, 0.36, 0.42]);
      b.box('#f3e8da', [0, 4.3, 0], [half * 2 + 0.3, 0.2, 0.6]);
      b.box('#e2b04a', [0, 4.22, 0.02], [half * 2 + 0.14, 0.07, 0.46]);
    });
  const frame = (wall: number, x: number, y: number, w: number, h: number, c = '#d9a63f') =>
    b.at(hang(wall, x, y - h / 2, 0.2), WALLS[wall][1], 1, () => {
      for (const s of [-1, 1]) {
        b.soft(c, [s * (w / 2 + 0.06), -0.12, 0.02], [0.15, h + 0.24, 0.14], 0.04);
        b.soft(c, [0, s > 0 ? h - 0.015 : -0.135, 0.02], [w + 0.24, 0.15, 0.14], 0.04);
      }
      b.box('#f7edd8', [0, -0.42, 0.0], [0.42, 0.13, 0.04]);
      // picture light
      b.rod('#e2b04a', [0, h + 0.14, 0], [0, h + 0.3, 0.28], 0.018, 0.018, 6);
      b.cyl('#fff3c4', [-0.22, h + 0.3, 0.3], 0.04, 0.04, 0.44, 10, [0, 0, -Math.PI / 2], true);
    });
  for (const [wall, x, y, w, h] of PICTURES) frame(wall, x, y, w, h);

  // easels
  for (const [[x, , z], t] of EASELS)
    b.at([x, 0, z], t, 1, () => {
      const oak = '#b9834d';
      for (const s of [-1, 1]) b.rod(oak, [s * 0.55, 0, 0.2], [s * 0.1, 2.3, -0.12], 0.04, 0.035, 6);
      b.rod(oak, [0, 0, -0.75], [0, 2.1, -0.1], 0.04, 0.035, 6);
      b.box(oak, [0, 0.98, 0.16], [1.5, 0.07, 0.16]);
      b.box('#f3ead9', [0, 1.05, 0.055], [1.36, 1.04, 0.05], [-0.14, 0, 0]);
    });

  // paint pots with a drip down each side
  const pots: [number, number, string][] = [[-5.5, -6.2, '#ff4d5e'], [-4.5, -6.75, '#ffd23e'], [-3.5, -7.1, '#3f9bff']];
  for (const [x, z, c] of pots) {
    b.turn('#f4f6fa', [x, 0, z], [[0.36, 0], [0.42, 0.04], [0.44, 0.66], [0.47, 0.7], [0.44, 0.74]], 24);
    b.cyl(c, [x, 0.66, z], 0.43, 0.43, 0.05, 24);
    for (const [a, l] of [[0.2, 0.4], [0.75, 0.24], [-0.5, 0.3]]) b.body([[x + Math.sin(a) * 0.45, 0.74, z + Math.cos(a) * 0.45, 0.07, 0.03], [x + Math.sin(a) * 0.46, 0.72 - l * 0.6, z + Math.cos(a) * 0.46, 0.05, 0.03], [x + Math.sin(a) * 0.46, 0.72 - l, z + Math.cos(a) * 0.46, 0.065, 0.035], [x + Math.sin(a) * 0.45, 0.68 - l, z + Math.cos(a) * 0.45, 0.005]], c, 8, 12);
    b.rod('#c99254', [x + 0.1, 0.5, z], [x + 0.36, 1.35, z - 0.1], 0.025);
    b.ring('#b9c4d2', [x, 0.74, z], 0.42, 0.015, [0.5, 0, 0], Math.PI, false, 16);
  }

  // splashes on the floor
  for (let i = 0; i < 15; i++) {
    const a = rand(i, 3) * 6.28;
    const r = 2.2 + rand(i, 5) * 5.6;
    const [x, z] = pol(a, r);
    const c = PAINT[i % 7];
    const s = 0.22 + rand(i, 7) * 0.34;
    b.disc(c, x, z, s, 0, 0.014 + i * 0.0006, 22);
    for (let k = 0; k < 7; k++) {
      const d = s * (1.05 + rand(i * 9 + k, 3) * 0.55);
      b.disc(c, x + Math.sin(k * 0.9 + i) * d, z + Math.cos(k * 0.9 + i) * d, s * (0.12 + rand(i * 5 + k, 7) * 0.2), 0, 0.014 + i * 0.0006, 10);
    }
  }

  // forest of pencils
  for (let i = 0; i < 26; i++) {
    const a = 0.5 + (i / 25) * 5.28;
    const [x, z] = pol(a, 13 + rand(i, 3) * 6);
    if (z > 11 && Math.abs(x) < 5) continue;
    const c = PAINT[i % 7];
    const h = 4 + rand(i, 5) * 4.4;
    const r = 0.42 + rand(i, 7) * 0.2;
    b.at([x, -0.2, z], [(rand(i, 9) - 0.5) * 0.16, rand(i) * 3, (rand(i, 11) - 0.5) * 0.16], 1, () => {
      b.cyl(c, [0, 0, 0], r, r, h, 6);
      b.cyl(tone(c, -0.08), [0, 0.4, 0], r * 1.02, r * 1.02, 0.3, 6);
      b.cone('#f5d9ad', [0, h, 0], r, r * 2.3, 6);
      b.cone(c, [0, h + r * 1.5, 0], r * 0.35, r * 0.81, 6);
    });
  }
  // brushes and paint tubes between them
  for (const [x, z, c] of [[-13.5, -12.5, '#4fc36a'], [13.8, -12, '#ff7ac0'], [0, -16.5, '#ff9a3d']] as const)
    b.at([x, -0.3, z], [0, 0, x * -0.008], 1.25, () => {
      b.cyl('#a5673a', [0, 0, 0], 0.26, 0.16, 5.4, 14);
      b.cyl('#d5dde8', [0, 5.2, 0], 0.36, 0.28, 1.1, 14);
      b.body([[0, 6.2, 0, 0.36], [0, 6.9, 0, 0.5], [0, 7.7, 0, 0.34], [0, 8.3, 0.1, 0.02]], (u, _, out) => out.set(u > 0.35 ? c : '#5a3b28'), 14, 22);
    });

  // rainbow across the far hills
  for (let i = 0; i < 6; i++) b.ring(PAINT[i], [0, -4, -44], 25 - i * 1.1, 0.58, undefined, Math.PI, true, 48);

  // sculpture corner, and steps of colour for the echo game
  plinth(b, 8.5, -3.4, 0.8, 0.55);
  b.add(new TorusKnotGeometry(0.48, 0.15, 110, 12, 2, 3), '#ff8a5c', [8.5, 1.65, -3.4]);
  for (let i = 0; i < 4; i++) {
    const c = PAINT[[0, 2, 4, 3][i]];
    b.cyl('#ffffff', [8.7, 0, -1.6 + i * 1.02], 0.48, 0.5, 0.1, 26);
    b.cyl(c, [8.7, 0.1, -1.6 + i * 1.02], 0.4, 0.43, 0.12, 26);
  }
  // round stage for the instruments
  b.cyl('#c98f58', [-8.9, 0, 1.6], 2.0, 2.1, 0.12, 40);
  b.cyl('#e0ad76', [-8.9, 0.12, 1.6], 1.84, 1.84, 0.02, 40);

  for (let i = 0; i < 20; i++) {
    const [x, z] = pol(0.35 + (i / 20) * 5.6, 10.7 + rand(i, 3) * 1.4);
    if (z > 8.5 && Math.abs(x) < 4) continue;
    if (i % 3 === 0) bush(b, x, z, 0.9 + rand(i, 5) * 0.4, '#6cc26a', PAINT[i % 7]);
    else for (let k = 0; k < 3; k++) flower(b, x + (rand(i * 3 + k) - 0.5) * 1.2, z + (rand(i * 5 + k, 3) - 0.5) * 1.2, PAINT[(i + k) % 7], 1.3);
  }
}
