import { CanvasTexture, Color, Group, Mesh, SRGBColorSpace, SphereGeometry } from 'three';
import { Build, assemble, hide, meshes, tone, type Hide, type Station, type V3 } from './build';
import { M } from './kit';

/** Props built as one mesh each. Face +Z, stand on y = 0. */

let earth: CanvasTexture | null = null;
/**
 * The atlas map of the map puzzles, repainted in globe colours and wrapped
 * round a ball. Plain blue until the picture arrives.
 */
export function earthTexture() {
  if (earth) return earth;
  const cv = document.createElement('canvas');
  cv.width = 1024;
  cv.height = 512;
  const ctx = cv.getContext('2d')!;
  ctx.fillStyle = '#2f8fe0';
  ctx.fillRect(0, 0, 1024, 512);
  const map = new CanvasTexture(cv);
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 4;
  const img = new Image();
  img.onload = () => {
    ctx.drawImage(img, 0, 0, 1024, 512);
    const d = ctx.getImageData(0, 0, 1024, 512);
    const p = d.data;
    for (let i = 0; i < p.length; i += 4) {
      const lat = 90 - (Math.floor(i / 4096) / 512) * 180;
      const land = p[i] > p[i + 2];
      // ice at the poles, sand across the dry belts, green everywhere else
      const dry = Math.max(0, 1 - Math.abs(Math.abs(lat) - 23) / 13);
      const ice = Math.abs(lat) > 66 ? 1 : 0;
      const [r, g, b] = !land ? [38, 132 + lat * 0.15, 214] : ice ? [244, 250, 255] : [88 + dry * 140, 178 + dry * 14, 84 + dry * 26];
      p[i] = r;
      p[i + 1] = g;
      p[i + 2] = b;
      p[i + 3] = 255;
    }
    ctx.putImageData(d, 0, 0);
    map.needsUpdate = true;
  };
  img.src = './images/map/world.png';
  return (earth = map);
}

export const globe = () => {
  const g = assemble((b) => {
    b.turn('#8a5a34', [0, 0, 0], [[0.3, 0], [0.31, 0.04], [0.26, 0.08], [0.12, 0.11], [0.06, 0.16], [0.045, 0.22], [0, 0.22]], 28);
    b.ring('#e2b04a', [0, 0.64, 0], 0.4, 0.016, [0, 0, -0.41 + Math.PI / 2], Math.PI * 1.02);
    b.rod('#e2b04a', [0.172, 1.02, 0], [-0.172, 0.26, 0], 0.013);
    b.ball('#e2b04a', [0.172, 1.03, 0], 0.03);
  }, 0.2);
  const ball = new Mesh(new SphereGeometry(0.345, 36, 24), M('#ffffff', { rough: 0.35, coat: 0.6, map: earthTexture() }));
  ball.position.set(0, 0.64, 0);
  ball.rotation.set(0, -1.75, -0.41, 'ZYX');
  g.add(ball);
  return g;
};

export function star5(R: number, r = R * 0.45): [number, number][] {
  return Array.from({ length: 10 }, (_, i) => {
    const a = (i / 10) * Math.PI * 2 + Math.PI / 2;
    const k = i % 2 ? r : R;
    return [Math.cos(a) * k, Math.sin(a) * k];
  });
}

export const book = () =>
  assemble((b) => {
    b.at([0, 0, 0], [0, 0, -0.12], 1, () => {
      for (const s of [-1, 1]) b.soft('#2f6fe0', [s * 0.07, 0, 0], [0.025, 0.84, 0.62], 0.012);
      b.body([[0, 0, -0.31, 0.083, 0.03], [0, 0.84, -0.31, 0.083, 0.03]], '#2559b8', 12, 2);
      b.box('#fffaf0', [0, 0.025, 0.01], [0.115, 0.79, 0.57]);
      for (let i = 0; i < 6; i++) b.box('#e9dfc8', [-0.05 + i * 0.02, 0.02, 0.01], [0.003, 0.8, 0.573]);
      for (const y of [0.12, 0.68]) b.box('#ffcf4a', [0, y, -0.3], [0.168, 0.025, 0.09]);
      b.cut('#ffcf4a', star5(0.14), 0.008, [0.085, 0.44, 0.02], [0, Math.PI / 2, 0]);
    });
  }, 0.1);

/** An open storybook on its stand, pages curling from the spine. */
export const openBook = () =>
  assemble((b) => {
    b.at([0, 0.32, 0], [0.62, 0, 0], 1, () => {
      for (const s of [-1, 1]) {
        b.soft('#8a4fd0', [s * 0.36, -0.035, 0], [0.72, 0.03, 0.94], 0.014, [0, 0, s * 0.05]);
        for (let i = 0; i < 9; i++) {
          const x = 0.04 + i * 0.075;
          const y = 0.085 * Math.sin(Math.min(1, (i + 0.6) / 3) * Math.PI * 0.5) * (1 - i * 0.055);
          b.box(i % 2 ? '#fffaf0' : '#fdf5e4', [s * x, -0.005, 0], [0.077, 0.02 + y, 0.88]);
          if (i > 0 && i < 8) for (let r = 0; r < 6; r++) if (s > 0 || r > 2) b.box('#8b7a68', [s * x, 0.016 + y, -0.3 + r * 0.12], [0.078, 0.002, 0.018]);
        }
      }
      b.ball('#ffc933', [-0.36, 0.085, -0.22], [0.1, 0.012, 0.1]);
      b.body([[0.02, 0.085, 0.36, 0.02, 0.003], [0.02, 0.06, 0.5, 0.02, 0.003], [0.03, -0.06, 0.6, 0.02, 0.003]], '#e8444c', 6, 6);
    });
    b.soft('#9a6236', [0, 0, -0.1], [0.7, 0.05, 0.6], 0.02);
    b.rod('#9a6236', [0, 0.04, -0.15], [0, 0.4, -0.12], 0.06, 0.05);
  }, 0.4);

export const bust = () =>
  assemble((b) => {
    const st = '#efe8dc';
    b.turn(st, [0, 0, 0], [[0.3, 0], [0.3, 0.06], [0.26, 0.08], [0.19, 0.12], [0.16, 0.2], [0.21, 0.26], [0, 0.26]], 28);
    b.body([[0, 0.24, 0, 0.12, 0.1], [0, 0.34, 0.01, 0.27, 0.17], [0, 0.48, 0, 0.36, 0.2], [0, 0.6, -0.01, 0.26, 0.16], [0, 0.68, 0, 0.1, 0.1]], st, 22, 18);
    b.body([[0, 0.62, -0.01, 0.1], [0, 0.78, 0.01, 0.085], [0, 0.84, 0.02, 0.085]], st, 14, 8);
    b.body([[0, 0.8, 0.07, 0.04], [0, 0.86, 0.05, 0.115, 0.12], [0, 0.98, 0.03, 0.15, 0.165], [0, 1.1, 0.01, 0.15, 0.17], [0, 1.2, -0.01, 0.08, 0.09], [0, 1.225, -0.01, 0.005]], st, 20, 24);
    b.body([[0, 1.06, 0.18, 0.02], [0, 1.0, 0.215, 0.026], [0, 0.96, 0.205, 0.034], [0, 0.945, 0.18, 0.01]], st, 8, 8);
    b.ball(tone(st, -0.06), [0, 0.9, 0.175], [0.045, 0.012, 0.02]);
    for (const s of [-1, 1]) {
      b.ball(tone(st, -0.1), [s * 0.058, 1.035, 0.165], [0.03, 0.016, 0.02]);
      b.ball(st, [s * 0.058, 1.068, 0.17], [0.045, 0.012, 0.022], [0, 0, -s * 0.1]);
      b.ball(st, [s * 0.15, 1.0, 0.02], [0.02, 0.045, 0.03]);
      b.body([[s * 0.28, 0.6, 0.06, 0.03], [s * 0.14, 0.46, 0.18, 0.045], [-s * 0.02, 0.32, 0.19, 0.03]], st, 8, 12);
    }
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * Math.PI * 2;
      b.ball(st, [Math.sin(a) * 0.135, 1.14 + Math.cos(i * 2.1) * 0.035, -0.02 + Math.cos(a) * 0.14], 0.052);
      if (i < 9) b.ball(st, [Math.sin(a * 2.4) * 0.07, 1.215, -0.02 + Math.cos(a * 2.4) * 0.07], 0.05);
    }
  }, 0.5);

export const speaker = () =>
  assemble((b) => {
    b.soft('#ff9b3d', [0, 0, 0], [0.62, 0.96, 0.4], 0.1);
    b.soft('#2a3550', [0, 0.06, 0.04], [0.54, 0.84, 0.36], 0.08);
    for (const [y, r] of [[0.36, 0.2], [0.72, 0.11]] as const) {
      b.ring('#dfe7f2', [0, y, 0.222], r, 0.02);
      b.turn('#5a6b8c', [0, y, 0.205], [[0, 0], [r * 0.3, 0.008], [r * 0.95, 0.03]], 24, [Math.PI / 2, 0, 0]);
      b.ball('#eef3fb', [0, y, 0.215], [r * 0.34, r * 0.34, 0.03]);
    }
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) b.ring(['#ffd257', '#7ce3ff', '#ff8ac4'][i], [s * (0.34 + i * 0.08), 0.55, 0.05], 0.12 + i * 0.07, 0.012, [0, 0, s > 0 ? -0.6 : Math.PI - 0.6], 1.2, true);
  }, 0.3);

/** Vintage computer with a friendly program on its screen. */
export const computer = () =>
  assemble((b) => {
    const shell = '#f1e6d0';
    b.soft(shell, [0, 0, 0], [1.05, 0.2, 0.8], 0.04);
    b.soft(shell, [0, 0.2, -0.06], [0.95, 0.82, 0.66], 0.07);
    b.soft('#c9bb9f', [0, 0.29, 0.24], [0.79, 0.64, 0.06], 0.03);
    b.soft('#12243f', [0, 0.33, 0.255], [0.7, 0.56, 0.06], 0.05);
    const line = (y: number, parts: [string, number][], indent = 0) => {
      let x = -0.28 + indent;
      for (const [c, w] of parts) {
        b.box(c, [x + w / 2, y, 0.288], [w, 0.03, 0.004], undefined, true);
        x += w + 0.025;
      }
    };
    line(0.8, [['#ff8ac4', 0.1], ['#7ce3ff', 0.16]]);
    line(0.73, [['#ffd257', 0.12], ['#8df29a', 0.14]], 0.06);
    line(0.66, [['#7ce3ff', 0.2]], 0.06);
    line(0.59, [['#ff8ac4', 0.08], ['#ffffff', 0.12], ['#ffd257', 0.08]], 0.12);
    line(0.52, [['#8df29a', 0.18]], 0.06);
    line(0.45, [['#ff8ac4', 0.1]]);
    b.soft(shell, [0, 0, 0.62], [1.0, 0.07, 0.34], 0.03, [0.08, 0, 0]);
    for (let r = 0; r < 4; r++) for (let i = 0; i < 12; i++) b.box(r === 3 && i > 2 && i < 9 ? '#8fb7ff' : '#ffffff', [-0.43 + i * 0.078, 0.065 - r * 0.005, 0.52 + r * 0.07], [0.064, 0.025, 0.055]);
    b.box('#39465f', [0.28, 0.1, 0.4], [0.28, 0.02, 0.01]);
    b.ball('#69f08a', [-0.4, 0.1, 0.4], 0.018, undefined, true);
  }, 0.3);

export const robot = () =>
  assemble((b) => {
    const shell = '#f4f7fb';
    const pink = '#ff5ac8';
    const steel = '#8a97a8';
    b.soft(shell, [0, 0.34, 0], [0.56, 0.5, 0.42], 0.13);
    b.soft('#dbe6f2', [0, 0.42, 0.18], [0.34, 0.28, 0.06], 0.05);
    for (const [x, c] of [[-0.08, '#69f08a'], [0, '#ffd257'], [0.08, '#7ce3ff']] as const) b.ball(c, [x, 0.6, 0.215], 0.022, undefined, true);
    b.box(pink, [0, 0.49, 0.212], [0.2, 0.025, 0.01], undefined, true);
    b.cyl(steel, [0, 0.82, 0], 0.07, 0.09, 0.07);
    b.soft(shell, [0, 0.88, 0], [0.68, 0.48, 0.5], 0.17);
    b.soft('#15233c', [0, 0.95, 0.06], [0.54, 0.34, 0.42], 0.13);
    for (const s of [-1, 1]) {
      b.ball('#7cf0ff', [s * 0.12, 1.14, 0.262], [0.05, 0.065, 0.018], undefined, true);
      b.cyl(pink, [s * 0.33, 1.12, 0], 0.09, 0.09, 0.08, 18, [0, 0, (-s * Math.PI) / 2]);
      b.ball(steel, [s * 0.3, 0.72, 0], 0.075);
      b.body([[s * 0.3, 0.72, 0, 0.05], [s * 0.45, 0.6, 0.04, 0.05], [s * 0.46, 0.44, 0.12, 0.05]], steel, 10, 12);
      b.ball(pink, [s * 0.46, 0.41, 0.13], 0.085);
      for (const a of [-0.5, 0.5]) b.body([[s * 0.46 + a * 0.06, 0.38, 0.17, 0.028], [s * 0.46 + a * 0.12, 0.33, 0.24, 0.026], [s * 0.46 + a * 0.06, 0.29, 0.28, 0.016]], pink, 8, 8);
      b.cyl(steel, [s * 0.15, 0.12, 0], 0.06, 0.06, 0.26, 12);
      b.soft(pink, [s * 0.16, 0, 0.04], [0.23, 0.14, 0.36], 0.06);
    }
    b.ring('#7cf0ff', [0, 1.06, 0.268], 0.08, 0.012, [0, 0, Math.PI + 0.5], Math.PI - 1, true);
    b.body([[0, 1.34, 0, 0.018], [0.02, 1.45, 0, 0.014], [0, 1.54, 0, 0.012]], steel, 8, 8);
    b.ball('#ffd257', [0, 1.58, 0], 0.06, undefined, true);
  }, 0.5);

/** Classic 32-panel ball: each point takes the colour of its nearest panel. */
export function soccerBall() {
  const t = (1 + Math.sqrt(5)) / 2;
  const unit = ([x, y, z]: V3): V3 => {
    const l = Math.hypot(x, y, z);
    return [x / l, y / l, z / l];
  };
  const pent: V3[] = [];
  const hex: V3[] = [];
  for (const a of [-1, 1]) for (const b of [-t, t]) pent.push(unit([0, a, b]), unit([a, b, 0]), unit([b, 0, a]));
  for (const a of [-1, 1])
    for (const b of [-1, 1]) {
      for (const c of [-1, 1]) hex.push(unit([a, b, c]));
      hex.push(unit([a / t, 0, b * t]), unit([0, a * t, b / t]), unit([a * t, b / t, 0]));
    }
  const W = 512;
  const H = 256;
  const cv = document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  const ctx = cv.getContext('2d')!;
  const img = ctx.createImageData(W, H);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const th = (y / H) * Math.PI;
      const ph = (x / W) * Math.PI * 2;
      const p: V3 = [-Math.cos(ph) * Math.sin(th), Math.cos(th), Math.sin(ph) * Math.sin(th)];
      let best = -9;
      let next = -9;
      let dark = false;
      const look = (list: V3[], bonus: number, isPent: boolean) => {
        for (const c of list) {
          const d = p[0] * c[0] + p[1] * c[1] + p[2] * c[2] + bonus;
          if (d > best) [next, best, dark] = [best, d, isPent];
          else if (d > next) next = d;
        }
      };
      look(pent, 0, true);
      look(hex, 0.028, false);
      const v = best - next < 0.009 ? 120 : dark ? 30 : 250;
      img.data.set([v, v, v + (dark ? 6 : -4), 255], (y * W + x) * 4);
    }
  ctx.putImageData(img, 0, 0);
  const map = new CanvasTexture(cv);
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 4;
  const g = new Group();
  const m = new Mesh(new SphereGeometry(0.35, 32, 22), M('#ffffff', { rough: 0.4, coat: 0.5, map }));
  m.position.y = 0.35;
  m.rotation.set(0.3, 0.5, 0.2);
  g.add(m);
  return g;
}

/** Scroll with rolled ends and a wax seal. */
export const scroll = () =>
  assemble((b) => {
    b.box('#f7e6bd', [0, 0.14, 0], [0.78, 0.76, 0.012]);
    for (const y of [0.1, 0.92]) {
      b.cyl('#f0d9a4', [-0.39, y, 0.02], 0.065, 0.065, 0.78, 18, [0, 0, -Math.PI / 2]);
      b.cyl('#9a6236', [-0.47, y, 0.02], 0.03, 0.03, 0.94, 12, [0, 0, -Math.PI / 2]);
      for (const s of [-1, 1]) b.ball('#e2b04a', [s * 0.49, y, 0.02], 0.048);
    }
    for (let i = 0; i < 6; i++) b.box('#7a5230', [(i % 2) * -0.04, 0.76 - i * 0.085, 0.008], [0.56 - (i % 3) * 0.08, 0.02, 0.006]);
    b.cyl('#d8363f', [0.24, 0.24, 0], 0.07, 0.07, 0.025, 14, [Math.PI / 2, 0, 0]);
  }, 0.2);

// ---------------------------------------------------------------- sea life

export const jellyfish = () => {
  const bell = new Build();
  bell.turn('#ffffff', [0, 0.6, 0], [[0.32, -0.02], [0.36, 0], [0.35, 0.1], [0.28, 0.24], [0.16, 0.32], [0, 0.345]], 28);
  const b = new Build();
  b.ball('#ff9ad8', [0, 0.72, 0], [0.16, 0.12, 0.16]);
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    b.ball('#f3dcff', [Math.cos(a) * 0.35, 0.585, Math.sin(a) * 0.35], [0.05, 0.035, 0.05]);
    if (i % 2) continue;
    const w = (k: number) => Math.sin(i * 1.7 + k * 2.2) * 0.07;
    const x = Math.cos(a) * 0.3;
    const z = Math.sin(a) * 0.3;
    b.body([[x, 0.58, z, 0.013], [x + w(1), 0.38, z + w(2), 0.011], [x - w(2), 0.16, z + w(3), 0.009], [x + w(3), -0.1, z - w(1), 0.003]], '#e3c2ff', 6, 14);
  }
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.4;
    const x = Math.cos(a) * 0.1;
    const z = Math.sin(a) * 0.1;
    b.body([[x, 0.66, z, 0.05, 0.02], [x * 1.6, 0.46, z * 0.8, 0.06, 0.02], [x * 0.9, 0.28, z * 1.7, 0.045, 0.02], [x * 1.5, 0.08, z, 0.01, 0.005]], '#ffb8e4', 8, 18);
  }
  const g = meshes(b.done(0.01));
  g.add(new Mesh(bell.done(0.01).solid!, M('#c9a4ff', { rough: 0.15, opacity: 0.62, side: 2 })));
  return g;
};

/** Kelp: one long stipe with ruffled blades and little gas floats. */
export const kelp = () =>
  assemble((b) => {
    const stem = (t: number): V3 => [Math.sin(t * 5) * 0.07, t * 1.7, Math.cos(t * 4) * 0.05];
    b.body([0, 0.2, 0.4, 0.6, 0.8, 1].map((t) => [...stem(t), 0.022 - t * 0.014] as Station), '#5f9440', 7, 24);
    const paint = hide('#97c853', '#6da648');
    for (let i = 0; i < 13; i++) {
      const t = 0.06 + i * 0.072;
      const [x, y, z] = stem(t);
      const a = i * 2.4;
      const L = 0.34 - t * 0.14;
      const dx = Math.cos(a);
      const dz = Math.sin(a);
      b.body([[x, y, z, 0.008, 0.004], [x + dx * L * 0.3, y + 0.05, z + dz * L * 0.3, 0.05, 0.006], [x + dx * L * 0.7, y + 0.03, z + dz * L * 0.7, 0.045, 0.006], [x + dx * L, y - 0.07, z + dz * L, 0.004, 0.003]], paint, 8, 12);
      b.ball('#b9d96a', [x + dx * 0.025, y + 0.012, z + dz * 0.025], [0.022, 0.03, 0.022]);
    }
  }, 0.5);

/** Branching coral: every arm forks, and the tips are pale. */
export const coral = () =>
  assemble((b) => {
    const pal = ['#ff6f9c', '#ff9d5c', '#b06bff'];
    const grow = (p: V3, a: number, tilt: number, len: number, r: number, level: number, c: string) => {
      const q: V3 = [p[0] + Math.sin(tilt) * Math.cos(a) * len, p[1] + Math.cos(tilt) * len, p[2] + Math.sin(tilt) * Math.sin(a) * len];
      const paint: Hide = (u, _, out) => {
        out.set(c);
        if (!level) out.lerp(new Color('#fff0f4'), Math.max(0, u - 0.4));
      };
      const rings: Station[] = [[...p, r], [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 + 0.02, (p[2] + q[2]) / 2, r * 0.85], [...q, r * 0.75]];
      if (!level) rings.push([q[0], q[1] + r * 0.7, q[2], 0.004]);
      b.body(rings, paint, 8, 8);
      if (level) for (const s of [-1, 1]) grow(q, a + s * 0.9, Math.max(0.1, tilt + s * 0.3), len * 0.72, r * 0.72, level - 1, c);
    };
    b.lump('#e9c9a6', [0, 0.02, 0], [0.34, 0.1, 0.32]);
    for (let i = 0; i < 6; i++) grow([Math.cos(i * 1.05) * 0.12, 0.05, Math.sin(i * 1.05) * 0.12], i * 1.05, 0.35 + (i % 2) * 0.2, 0.26, 0.05, 2, pal[i % 3]);
  }, 0.3);

// ---------------------------------------------------------------- science

export const microscope = () =>
  assemble((b) => {
    const navy = '#3a4f86';
    const steel = '#dfe6ee';
    b.soft(navy, [0, 0, 0], [0.62, 0.1, 0.8], 0.05);
    b.body([[0, 0.08, -0.28, 0.1, 0.08], [0, 0.5, -0.36, 0.085, 0.09], [0, 0.85, -0.28, 0.08, 0.1], [0, 1.05, -0.06, 0.08, 0.09]], navy, 14, 22);
    b.soft('#22304f', [0, 0.46, 0.06], [0.46, 0.05, 0.46], 0.02);
    b.box('#bfeaff', [0.02, 0.512, 0.08], [0.3, 0.008, 0.1]);
    b.ball('#ff6fa5', [0.02, 0.522, 0.08], [0.035, 0.005, 0.03]);
    b.cyl('#ffe9a0', [0, 0.1, 0.08], 0.09, 0.12, 0.07, 20, undefined, true);
    b.at([0, 1.02, 0.06], [-0.35, 0, 0], 1, () => {
      b.cyl(steel, [0, 0, 0], 0.095, 0.095, 0.5, 22);
      b.cyl(navy, [0, 0.46, 0], 0.11, 0.11, 0.06, 22);
      b.cyl('#1c2438', [0, 0.52, 0], 0.085, 0.075, 0.12, 20);
      b.cyl(navy, [0, -0.1, 0], 0.12, 0.12, 0.1, 22);
    });
    for (const [a, l] of [[0, 0.3], [0.8, 0.2], [-0.8, 0.2]] as const) b.cyl(a ? '#b9c3d0' : '#ffcf4a', [Math.sin(a) * 0.09, 0.94 - l, 0.08 + (a ? -0.03 : 0.02)], 0.05, 0.032, l, 14, [0, 0, a * 0.35]);
    for (const s of [-1, 1]) {
      b.cyl('#1c2438', [s * 0.08, 0.58, -0.34], 0.075, 0.075, 0.07, 18, [0, 0, (-s * Math.PI) / 2]);
      b.cyl(steel, [s * 0.14, 0.58, -0.34], 0.045, 0.045, 0.05, 18, [0, 0, (-s * Math.PI) / 2]);
    }
  }, 0.4);

/** Evenly spread directions over a ball, skipping the face. */
function around(n: number, face: number, fn: (d: V3, i: number) => void) {
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const a = i * 2.39996;
    const d: V3 = [Math.cos(a) * r, y, Math.sin(a) * r];
    if (d[2] < face) fn(d, i);
  }
}

/** A white blood cell, with the face of a friendly guard. */
export const whiteCell = () =>
  assemble((b) => {
    b.ball('#f7f3ff', [0, 0.5, 0], 0.36);
    around(60, 0.72, (d, i) => b.ball(i % 3 ? '#e6dcff' : '#d3c4fb', [d[0] * 0.36, 0.5 + d[1] * 0.36, d[2] * 0.36], 0.065 + (i % 4) * 0.012));
    b.eyes(0.11, 0.56, 0.335, 0.052);
    b.ring('#7a5fc0', [0, 0.46, 0.35], 0.07, 0.014, [0, 0, Math.PI + 0.3], Math.PI - 0.6);
    for (const s of [-1, 1]) b.ball('#ffb3cf', [s * 0.19, 0.47, 0.31], [0.04, 0.025, 0.015]);
  }, 0.1);

/** A germ, spiky and grumpy. */
export const germ = () =>
  assemble((b) => {
    b.ball('#7ed05a', [0, 0.5, 0], 0.28);
    around(26, 0.75, (d) => {
      b.rod('#5aa83c', [d[0] * 0.26, 0.5 + d[1] * 0.26, d[2] * 0.26], [d[0] * 0.4, 0.5 + d[1] * 0.4, d[2] * 0.4], 0.022, 0.016, 6);
      b.ball('#ff6f91', [d[0] * 0.42, 0.5 + d[1] * 0.42, d[2] * 0.42], 0.045);
    });
    b.eyes(0.09, 0.56, 0.255, 0.045);
    b.ball('#3f6f2a', [0, 0.43, 0.262], [0.06, 0.022, 0.02]);
    for (const s of [-1, 1]) b.rod('#3f6f2a', [s * 0.04, 0.63, 0.27], [s * 0.15, 0.68, 0.24], 0.012);
  }, 0.1);

export const bone = () =>
  assemble((b) => {
    const c = '#f6eedb';
    b.at([0, 0.16, 0], [0, 0, 0.5], 1, () => {
      b.body([[0, 0, 0, 0.12], [0, 0.2, 0, 0.085], [0, 0.55, 0, 0.07], [0, 0.9, 0, 0.085], [0, 1.1, 0, 0.12]], c, 14, 20);
      for (const y of [0, 1.1]) for (const s of [-1, 1]) b.ball(c, [s * 0.1, y, 0], [0.14, 0.13, 0.13]);
    });
  }, 0.1);

// ---------------------------------------------------------------- instruments

const grain: Hide = (u, up, out) => out.set('#b8743a').lerp(new Color('#7d4a22'), 0.35 + 0.35 * Math.sin(u * 40 + up * 3));

export const didgeridoo = () =>
  assemble((b) => {
    b.at([0, 0.12, 0.9], [-1.1, 0, 0], 1, () => {
      const paint: Hide = (u, up, out) => {
        const zone = Math.floor(u * 9);
        out.set(['#a8562a', '#3b2416', '#a8562a', '#e3a13a'][zone % 4]);
        if ((u * 9) % 1 < 0.14 || (zone % 2 === 0 && Math.sin(up * 9 + u * 160) > 0.5)) out.set('#fff1d0');
      };
      b.body([[0, 0, 0, 0.12], [0.02, 0.3, 0, 0.1], [0, 0.9, 0.02, 0.075], [-0.02, 1.5, 0, 0.062], [0, 1.9, 0, 0.066]], paint, 16, 90);
      b.ball('#20130b', [0, -0.005, 0], [0.1, 0.01, 0.1]);
    });
    for (const s of [-1, 1]) b.rod('#8a5a34', [s * 0.24, 0, -0.45], [-s * 0.12, 0.88, -0.45], 0.03);
  }, 0.3);

export const sitar = () =>
  assemble((b) => {
    b.at([0, 0.04, 0], [-0.12, 0, 0.16], 1, () => {
      b.ball('#b5622c', [0, 0.3, -0.04], [0.28, 0.3, 0.22]);
      b.ball('#e8b57a', [0, 0.32, 0.07], [0.25, 0.27, 0.12]);
      b.soft('#7d4522', [0, 0.5, 0.06], [0.13, 1.3, 0.07], 0.02);
      b.box('#fff3dc', [0, 0.28, 0.185], [0.15, 0.025, 0.05]);
      for (let i = 0; i < 14; i++) b.ring('#f2c34d', [0, 0.62 + i * 0.075, 0.09], 0.062, 0.007, [0, 0, 0.1], Math.PI - 0.2, false, 8);
      for (let i = 0; i < 5; i++) b.rod('#fffbe8', [-0.04 + i * 0.02, 0.28, 0.212], [-0.04 + i * 0.02, 1.76, 0.13], 0.0035, 0.0035, 4);
      for (let i = 0; i < 6; i++) b.rod('#4a2712', [0.05, 1.0 + i * 0.12, 0.08], [0.18, 1.02 + i * 0.12, 0.08], 0.016, 0.026, 8);
      b.ball('#b5622c', [0, 1.55, -0.1], 0.13);
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        b.ball('#f2c34d', [Math.sin(a) * 0.17, 0.32 + Math.cos(a) * 0.19, 0.165], 0.014);
      }
    });
    b.soft('#6b3d1e', [0, 0, 0], [0.5, 0.06, 0.4], 0.025);
  }, 0.3);

export const koto = () =>
  assemble((b) => {
    for (const z of [-0.8, 0.8]) for (const s of [-1, 1]) b.box('#4a2712', [s * 0.13, 0, z], [0.05, 0.4, 0.06]);
    b.body([[0, 0.4, -1.1, 0.19, 0.03], [0, 0.42, -0.6, 0.2, 0.055], [0, 0.43, 0, 0.2, 0.065], [0, 0.42, 0.6, 0.2, 0.055], [0, 0.4, 1.1, 0.19, 0.03]], grain, 16, 40);
    for (const z of [-1.0, 1.0]) b.box('#f5ead2', [0, 0.43, z], [0.36, 0.03, 0.04]);
    for (let i = 0; i < 13; i++) {
      const x = -0.15 + i * 0.025;
      const z = -0.55 + i * 0.085;
      b.cone('#fffaf0', [x, 0.46, z], 0.02, 0.07, 4);
      b.rod('#fff6d8', [x, 0.465, -1.0], [x, 0.53, z], 0.003, 0.003, 4);
      b.rod('#fff6d8', [x, 0.53, z], [x, 0.465, 1.0], 0.003, 0.003, 4);
    }
  }, 0.3);

// ---------------------------------------------------------------- people, places, sports, maps

export const astronaut = () =>
  assemble((b) => {
    const suit = '#f6f8fb';
    const grey = '#b9c4d2';
    b.soft(suit, [0, 0.52, 0], [0.52, 0.6, 0.36], 0.14);
    b.soft(grey, [0, 0.5, -0.26], [0.48, 0.7, 0.24], 0.07);
    b.soft('#3f6fd8', [0, 0.72, 0.17], [0.26, 0.18, 0.06], 0.03);
    for (const [x, c] of [[-0.07, '#ff5d5d'], [0, '#ffd257'], [0.07, '#69f08a']] as const) b.ball(c, [x, 0.81, 0.205], 0.02, undefined, true);
    b.ball(suit, [0, 1.36, 0], [0.33, 0.32, 0.32]);
    b.ball('#e8a52e', [0, 1.36, 0.1], [0.26, 0.22, 0.25]);
    b.ball('#ffe9b8', [-0.09, 1.45, 0.3], [0.06, 0.03, 0.02], [0, -0.3, 0.5], true);
    b.ring(grey, [0, 1.1, 0], 0.19, 0.04, [Math.PI / 2, 0, 0]);
    // one hand up, waving
    b.body([[0.22, 1.0, 0, 0.1], [0.46, 1.04, 0.04, 0.095], [0.6, 1.26, 0.08, 0.085], [0.62, 1.4, 0.1, 0.08]], suit, 12, 14);
    b.body([[-0.22, 1.0, 0, 0.1], [-0.4, 0.82, 0.04, 0.095], [-0.44, 0.58, 0.12, 0.085]], suit, 12, 14);
    b.ball('#3f6fd8', [0.63, 1.48, 0.11], 0.1);
    b.ball('#3f6fd8', [-0.45, 0.5, 0.15], 0.1);
    for (const s of [-1, 1]) {
      b.body([[s * 0.14, 0.6, 0, 0.13], [s * 0.16, 0.36, 0.01, 0.12], [s * 0.17, 0.14, 0, 0.115]], suit, 12, 10);
      b.ring('#ff5d5d', [s * 0.165, 0.28, 0.01], 0.118, 0.014, [Math.PI / 2, 0, 0]);
      b.soft(grey, [s * 0.17, 0, 0.05], [0.24, 0.16, 0.38], 0.07);
    }
  }, 0.4);

export const telescope = () =>
  assemble((b) => {
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + 0.5;
      b.rod('#8a5a34', [Math.sin(a) * 0.5, 0, Math.cos(a) * 0.5], [Math.sin(a) * 0.05, 0.95, Math.cos(a) * 0.05], 0.03, 0.035);
    }
    b.ball('#e2b04a', [0, 1.0, 0], 0.09);
    b.at([0, 1.06, 0], [0.95, 0, 0], 1, () => {
      b.cyl('#2d4a8a', [0, -0.35, 0], 0.12, 0.1, 0.95, 24);
      b.cyl('#e2b04a', [0, 0.56, 0], 0.15, 0.15, 0.1, 24);
      b.cyl('#bfeaff', [0, 0.655, 0], 0.125, 0.125, 0.01, 24, undefined, true);
      b.cyl('#e2b04a', [0, -0.4, 0], 0.11, 0.11, 0.06, 24);
      b.cyl('#1c2438', [0, -0.62, 0], 0.06, 0.05, 0.22, 16);
    });
  }, 0.4);

export const pyramid = () =>
  assemble((b) => {
    for (let i = 0; i < 12; i++) {
      const w = 1.5 - i * 0.12;
      const n = 12 - i;
      for (let s = 0; s < 4; s++)
        b.at([0, i * 0.085, 0], (s * Math.PI) / 2, 1, () => {
          for (let k = 0; k < n; k++) b.box(tone('#e3bb70', ((k * 5 + i * 3 + s) % 5) * 0.018 - 0.035), [-w / 2 + (k + 0.5) * (w / n), 0, w / 2 - 0.06], [w / n - 0.008, 0.083, 0.12]);
        });
    }
    b.cone('#ffd76a', [0, 1.02, 0], 0.09, 0.12, 4, [0, Math.PI / 4, 0]);
  }, 0.5);

export const trophy = () =>
  assemble((b) => {
    const gold = '#f7bd2e';
    b.soft('#5a3a24', [0, 0, 0], [0.5, 0.16, 0.5], 0.03);
    b.box('#fbe7a8', [0, 0.04, 0.251], [0.24, 0.08, 0.006]);
    b.turn(gold, [0, 0.16, 0], [[0.17, 0], [0.17, 0.03], [0.06, 0.08], [0.045, 0.2], [0.09, 0.26], [0.22, 0.4], [0.28, 0.6], [0.3, 0.74], [0.27, 0.74], [0.24, 0.6], [0, 0.4]], 30);
    for (const s of [-1, 1]) b.body([[s * 0.27, 0.8, 0, 0.022], [s * 0.45, 0.8, 0, 0.024], [s * 0.44, 0.58, 0, 0.022], [s * 0.2, 0.5, 0, 0.02]], gold, 8, 18);
    b.cut('#fff3c0', star5(0.1), 0.02, [0, 0.68, 0.27], [0.12, 0, 0]);
  }, 0.2);

export const bottle = () =>
  assemble((b) => {
    b.turn('#4fbf86', [0, 0, 0], [[0, 0], [0.2, 0], [0.22, 0.04], [0.22, 0.52], [0.17, 0.66], [0.08, 0.8], [0.075, 1.0], [0.095, 1.01], [0.095, 1.06], [0, 1.06]], 24);
    b.cyl('#fffaf0', [0, 0.18, 0], 0.223, 0.223, 0.24, 24);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + Math.PI / 2;
      const at = (d: number): V3 => [Math.cos(a + d) * 0.08, 0.3 + Math.sin(a + d) * 0.08, 0.228];
      b.rod('#2f9e62', at(0.35), at(1.75), 0.014);
      b.cone('#2f9e62', at(1.7), 0.03, 0.05, 6, [0, 0, a + 2.2]);
    }
  }, 0.1);

export const can = () =>
  assemble((b) => {
    b.turn('#e8444c', [0, 0, 0], [[0, 0], [0.17, 0], [0.22, 0.05], [0.22, 0.6], [0.18, 0.66]], 26);
    b.turn('#d9e1ea', [0, 0.64, 0], [[0.19, 0], [0.195, 0.03], [0.17, 0.025], [0, 0.015]], 26);
    b.ring('#b9c4d2', [0, 0.675, 0.05], 0.05, 0.012, [Math.PI / 2, 0, 0]);
    for (const y of [0.2, 0.44]) b.cyl('#fffaf0', [0, y, 0], 0.222, 0.222, 0.035, 26);
    b.cut('#fffaf0', star5(0.09), 0.02, [0, 0.34, 0.215]);
  }, 0.1);

/** A barrel lid: the top half of a drum lying on its side. */
function lid(r: number, w: number) {
  const g = new Build().cyl('#ffffff', [-w / 2, 0, 0], r, r, w, 20, [0, 0, -Math.PI / 2]).done().solid!;
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) if (p.getY(i) < 0) p.setY(i, 0);
  g.computeVertexNormals();
  return g;
}

/** Iron-bound chest with the lid up. */
export const chest = () =>
  assemble((b) => {
    const oak = '#9a5d2c';
    b.soft(oak, [0, 0, 0], [1.1, 0.5, 0.7], 0.03);
    b.box('#3c2413', [0, 0.44, 0], [0.98, 0.065, 0.58]);
    for (let i = 0; i < 34; i++) b.cyl(i % 6 === 5 ? '#ff6f91' : '#ffcb3a', [-0.4 + ((i * 37) % 80) / 100, 0.48 + ((i * 13) % 7) * 0.012, -0.22 + ((i * 53) % 44) / 100], 0.07, 0.07, 0.022, 12, [((i % 5) - 2) * 0.3, 0, ((i % 3) - 1) * 0.35]);
    b.at([0, 0.5, -0.35], [-0.95, 0, 0], 1, () => {
      b.add(lid(0.35, 1.1), oak, [0, 0, 0.35]);
      for (const x of [-0.42, 0, 0.42]) b.add(lid(0.37, 0.09), '#e2b04a', [x, 0, 0.35]);
    });
    for (const x of [-0.42, 0.42]) b.box('#e2b04a', [x, 0, 0.005], [0.09, 0.5, 0.72]);
    b.soft('#e2b04a', [0, 0.26, 0.35], [0.2, 0.2, 0.06], 0.02);
    b.ball('#3c2413', [0, 0.36, 0.385], [0.025, 0.04, 0.01]);
  }, 0.3);
