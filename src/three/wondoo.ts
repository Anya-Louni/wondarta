import { MeshBasicMaterial, MeshPhysicalMaterial, SphereGeometry, type BufferGeometry } from 'three';
import { Build, rand, type Station, type V3 } from '../models/build';

/**
 * Wondoo's parts: a blue octopus, and the rabbit onesie he wears. The suit is
 * padded cloth with a rolled hood rim, stitched seams, a zip and a hem his
 * arms stick out of, so it reads as a costume and not as his own fur.
 * Everything is built around the middle of his head.
 */

const CLOTH = '#f8f4ee';
const FOLD = '#e9e1d8';
const THREAD = '#e58aa6';
const PINK = '#ffbfd2';
const ZIP = '#c3cddb';
const GOLD = '#f0b63c';
const BLUE = '#86d3f8';
const PALE = '#c4ecff';

/** Half the angle of the hood's face opening. */
const OPENING = 0.76;
/** The window looks a little down, which leaves the hood a forehead. */
export const TILT = 0.24;
const HOOD = 0.47;

export const clothMat = new MeshPhysicalMaterial({ vertexColors: true, roughness: 1, sheen: 0.7, sheenRoughness: 0.5, sheenColor: '#ffffff' });
export const skinMat = new MeshPhysicalMaterial({ vertexColors: true, roughness: 0.28, clearcoat: 0.6, clearcoatRoughness: 0.18, emissive: '#3aa4e6', emissiveIntensity: 0.16 });
export const inkMat = new MeshBasicMaterial({ color: '#10283c' });
export const shineMat = new MeshBasicMaterial({ color: '#ffffff' });

/** Build standing on the floor (that is what shades the folds), then hang it from the head's middle. */
function part(make: (b: Build) => void, shade = 0.6): BufferGeometry {
  const b = new Build();
  b.at([0, 1, 0], 0, 1, () => make(b));
  return b.done(shade).solid!.translate(0, -1, 0);
}

/** A dashed line of thread through the points `p` gives for 0..1. */
function stitch(b: Build, n: number, p: (k: number) => V3, color = THREAD) {
  for (let i = 0; i < n; i++) b.rod(color, p((i + 0.2) / n), p((i + 0.75) / n), 0.0085, 0.0085, 5);
}

const onHood = (a: number, turn: number, r = HOOD + 0.004): V3 => [Math.sin(a) * Math.cos(turn) * r * 1.06, Math.sin(a) * Math.sin(turn) * r, Math.cos(a) * r];

/** The onesie's outline, bottom to top: [radius, height]. */
const SUIT: [number, number][] = [[0.25, -0.83], [0.31, -0.8], [0.345, -0.7], [0.34, -0.59], [0.3, -0.48], [0.25, -0.4], [0.2, -0.33]];
/** Front of the suit at height y. */
const front = (y: number) => {
  const i = Math.max(1, SUIT.findIndex((p) => p[1] >= y));
  const [a, c] = [SUIT[i - 1], SUIT[i]];
  return a[0] + ((c[0] - a[0]) * (y - a[1])) / (c[1] - a[1]);
};

export const suitGeo = part((b) => {
  // the hood: a ball with a round window for the face, trimmed with fleece (a smooth rim looks like a space helmet)
  b.at([0, 0, 0], [TILT, 0, 0], 1, () => {
    const r = Math.sin(OPENING) * HOOD;
    const z = Math.cos(OPENING) * HOOD;
    b.add(new SphereGeometry(HOOD, 36, 22, 0, Math.PI * 2, OPENING, Math.PI - OPENING).rotateX(Math.PI / 2), CLOTH, [0, 0, 0], [0, 0, 0], [1.06, 1, 1]);
    b.at([0, 0, z + 0.006], 0, [1.06, 1, 1], () => {
      b.ring('#ffffff', [0, 0, 0], r, 0.046, undefined, undefined, undefined, 44);
      for (let i = 0; i < 56; i++) {
        const a = i * 2.39996;
        const t = rand(i, 3) * 2.6 - 0.5;
        const q = r + Math.cos(t) * 0.04;
        b.lump('#ffffff', [Math.cos(a) * q, Math.sin(a) * q, Math.sin(t) * 0.04], 0.026 + rand(i) * 0.013, [a, i, 0], 1);
      }
    });
    stitch(b, 26, (k) => onHood(OPENING + 0.23, k * Math.PI * 2));
    // a sewn-on bunny face above his own: button eyes and a pink nose
    for (const s of [-1, 1]) b.ball('#4a4460', onHood(OPENING + 0.46, Math.PI / 2 - s * 0.2), [0.034, 0.034, 0.02], [-1.1, 0, 0]);
    b.ball('#ff8fb2', onHood(OPENING + 0.36, Math.PI / 2), [0.042, 0.028, 0.024], [-1, 0, 0]);
    // the seam over the back of the head
    stitch(b, 11, (k) => onHood(OPENING + 0.75 + k * 1.5, Math.PI / 2));
  });
  // the padded body, its hem rolled like the hood
  b.turn(CLOTH, [0, 0, 0], SUIT, 30);
  b.ring(FOLD, [0, -0.82, 0], 0.265, 0.045, [Math.PI / 2, 0, 0]);
  b.ring(FOLD, [0, -0.39, 0.01], 0.25, 0.03, [Math.PI / 2, 0, 0]);
  stitch(b, 22, (k) => [Math.sin(k * 6.283) * 0.335, -0.745, Math.cos(k * 6.283) * 0.335]);
  // the zip, with its ring pull
  const ys = [-0.43, -0.5, -0.58, -0.66, -0.72];
  ys.slice(1).forEach((y, i) => b.rod(ZIP, [0, ys[i], front(ys[i]) - 0.003], [0, y, front(y) - 0.003], 0.024, 0.024, 8));
  for (let i = 0; i < 9; i++) {
    const y = -0.45 - i * 0.031;
    b.box(GOLD, [0, y, front(y) + 0.014], [0.034, 0.011, 0.018]);
  }
  b.ring(GOLD, [0, -0.485, front(-0.485) + 0.045], 0.027, 0.0085, [0.25, 0, 0]);
  // a mended spot
  const patch: V3 = [0.2, -0.63, 0.265];
  b.at(patch, [0, 0.64, 0.2], 1, () => {
    b.soft(PINK, [0, -0.06, 0], [0.12, 0.12, 0.03], 0.02);
    for (const s of [-1, 1]) {
      stitch(b, 3, (k) => [s * 0.066, -0.06 + k * 0.12, 0.018]);
      stitch(b, 3, (k) => [-0.06 + k * 0.12, s * 0.066, 0.018]);
    }
  });
  // the cotton tail
  for (const [x, y, z, r] of [[0, -0.66, -0.4, 0.11], [0.07, -0.62, -0.37, 0.075], [-0.07, -0.64, -0.38, 0.08], [0, -0.58, -0.36, 0.075], [0.01, -0.67, -0.46, 0.07]] as const) b.lump('#ffffff', [x, y, z], r, [x * 9, y, z], 1);
});

/** The octopus's own head, filling the hood's window. */
export const headGeo = part((b) => {
  b.add(new SphereGeometry(1, 28, 18), BLUE, [0, 0, 0.012], [0, 0, 0], [0.45, 0.425, 0.43]);
  // pale freckles, the way an octopus has spots
  for (const [x, y] of [[-0.03, 0.235], [0.035, 0.255], [0.0, 0.205]]) b.ball(PALE, [x, y, 0.012 + 0.43 * Math.sqrt(1 - (x / 0.45) ** 2 - (y / 0.425) ** 2)], [0.016, 0.013, 0.006], [-0.6, 0, 0]);
}, 0.3);

/** Arms that curl out from under the hem, with suckers underneath. */
export const armsGeo = part((b) => {
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
    b.at([Math.sin(a) * 0.13, -0.8, Math.cos(a) * 0.13], a - Math.PI / 2, 1, () => {
      const at: Station[] = [[0, 0.08, 0, 0.075], [0.03, -0.06, 0, 0.07], [0.11, -0.145, 0, 0.06], [0.21, -0.14, 0, 0.048], [0.265, -0.075, 0, 0.036], [0.235, -0.025, 0, 0.026], [0.205, -0.045, 0, 0.012]];
      b.body(at, BLUE, 8, 12);
      b.ball(BLUE, [0.205, -0.045, 0], 0.016);
      for (const [x, y, r] of [[0.16, -0.198, 0.02], [0.235, -0.168, 0.017], [0.29, -0.095, 0.014]]) b.ball(PALE, [x, y, 0], [r, r * 0.6, r]);
    });
  }
}, 0.25);

/** One sleeve, drawn for his left side; it turns at the shoulder. */
export const sleeveGeo = part((b) => {
  b.body([[-0.06, 0.02, 0, 0.05], [0.0, 0, 0, 0.085], [0.09, -0.045, 0.015, 0.092], [0.17, -0.08, 0.03, 0.09]], CLOTH, 14, 10);
  b.at([0.175, -0.083, 0.032], [0, 0, -0.42], 1, () => b.ring(FOLD, [0, 0, 0], 0.072, 0.028, [0, Math.PI / 2, 0]));
});
export const handGeo = part((b) => {
  b.body([[0.13, -0.065, 0.025, 0.055], [0.23, -0.11, 0.045, 0.052], [0.31, -0.1, 0.07, 0.042], [0.345, -0.03, 0.085, 0.032], [0.315, 0.02, 0.09, 0.023], [0.285, 0.0, 0.09, 0.011]], BLUE, 10, 16);
  b.ball(BLUE, [0.285, 0, 0.09], 0.014);
  for (const [x, y, r] of [[0.29, -0.145, 0.016], [0.355, -0.085, 0.015]]) b.ball(PALE, [x, y, 0.09], [r, r, r * 0.7]);
});

/** Stuffed ears sewn onto the hood: one stands up, one has lost some stuffing. */
const ear = (stations: Station[], inner: [V3, V3, number][]) =>
  part((b) => {
    b.body(stations, CLOTH, 12, 14);
    for (const [at, size, tilt] of inner) b.ball(PINK, at, size, [0, 0, tilt]);
    stitch(b, 9, (k) => [Math.sin(k * 6.283) * 0.085, 0.045, Math.cos(k * 6.283) * 0.062]);
  }, 0.4);
export const earGeo = ear([[0, -0.05, 0, 0.07, 0.05], [0, 0.12, 0, 0.1, 0.055], [0, 0.32, 0, 0.1, 0.05], [0, 0.45, 0, 0.076, 0.04], [0, 0.515, 0, 0.044, 0.028], [0, 0.54, 0, 0.012, 0.01]], [[[0, 0.26, 0.036], [0.058, 0.19, 0.022], 0]]);
export const foldedEarGeo = ear([[0, -0.05, 0, 0.07, 0.05], [0, 0.12, 0, 0.1, 0.055], [0.015, 0.27, 0.01, 0.1, 0.05], [0.09, 0.38, 0.045, 0.085, 0.045], [0.2, 0.34, 0.09, 0.08, 0.04], [0.262, 0.225, 0.11, 0.05, 0.03], [0.278, 0.18, 0.112, 0.012, 0.01]], [[[0, 0.18, 0.04], [0.056, 0.12, 0.022], 0]]);

/** Eyes, lids and cheeks: round parts every face shares. */
export const ballGeo = new SphereGeometry(1, 16, 10);
/** The upper half of a ball: an eyelid. */
export const lidGeo = new SphereGeometry(1, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2);
export const lidMat = new MeshPhysicalMaterial({ color: '#74c8f2', roughness: 0.3 });
