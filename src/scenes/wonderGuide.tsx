import { useEffect, useRef, type RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import { MathUtils, Mesh, PerspectiveCamera, Raycaster, Vector2, Vector3, type Group, type Object3D } from 'three';
import { player, yawToward } from '../three/playerState';
import type { MascotSpot } from '../three/Mascot';

/**
 * The walk through a Wonder world. At every stop the camera glides to where
 * the thing is easy to see, and Wondoo floats to the nearest spot on screen
 * where he covers nothing: not the world, not the numbers, not the panel.
 */

/** The stop the tour panel is at; -1 for the welcome and the last page. */
export const wonderFocus = { index: -1 };

export const START = { x: 0, z: 9, yaw: 0 };
const EYE = 1.55;
/** How far in front of the camera Wondoo floats, and the room he takes up there (arms and ears included). */
const NEAR = 3.4;
const BODY = { side: 0.4, deep: 0.26, up: 0.72, down: 0.5 };
/** Pixels kept free for the top buttons. */
const TOP = 66;

export type Point = [number, number, number];
interface Box {
  l: number;
  r: number;
  t: number;
  b: number;
}
interface Spot extends Box {
  at: Vector3;
  out: number;
  far: number;
}
interface View {
  x: number;
  z: number;
  yaw: number;
  pitch: number;
}

/** An invisible box Wondoo keeps clear of: for rain, smoke and other moving or very detailed things. */
export function Block({ at, size }: { at: Point; size: Point }) {
  return (
    <mesh position={at} visible={false}>
      <boxGeometry args={size} />
    </mesh>
  );
}

/** The tour panel's box on screen. It sits at the bottom, or at the side of a short screen. */
function panelBox(size: { width: number; height: number }): Box {
  const q = document.querySelector('.wonder-tour')?.getBoundingClientRect();
  return q ? { l: q.left, r: q.right, t: q.top, b: q.bottom } : { l: 0, r: size.width, t: size.height - 12, b: size.height };
}

function viewOf(stop: Point | undefined, back: number, live: PerspectiveCamera, panel: Box, size: { width: number; height: number }): View {
  const tan = Math.tan(MathUtils.degToRad(live.fov / 2));
  // with the panel at the side, look at things in the middle of what is left
  const beside = Math.max(panel.l, size.width - panel.r) > size.width * 0.45;
  const free = !beside ? 0.5 : (panel.l > size.width - panel.r ? panel.l : size.width + panel.r) / 2 / size.width;
  const aside = Math.atan((free * 2 - 1) * tan * live.aspect);
  if (!stop) return { ...START, yaw: aside, pitch: -0.05 };
  const [sx, sy, sz] = stop;
  // step back for tall things, so you never have to crane your neck
  const d = Math.max(back, (sy - EYE) * 1.9);
  const x = sx * 0.85;
  const z = sz + d;
  // a little above the middle of the screen: the panel sits below
  const pitch = Math.atan2(sy - EYE, d) - Math.atan((beside ? 0 : 0.2) * tan);
  return { x, z, yaw: yawToward(x, z, sx, sz) + aside, pitch: MathUtils.clamp(pitch, -0.7, 0.45) };
}

const cam = new PerspectiveCamera();
const ray = new Raycaster();
const ndc = new Vector2();
const v = new Vector3();

/** Near the floor he comes closer and shrinks to match: the same picture, without sinking into the ground. */
function above(at: Vector3, scale = 1): MascotSpot {
  const feet = at.y - BODY.down * scale;
  const closer = feet < 0.08 ? (EYE - 0.08) / (EYE - feet) : 1;
  return { current: at.sub(cam.position).multiplyScalar(closer).add(cam.position), size: scale * closer };
}

/** Where Wondoo should float for this view. */
function freeSpot(world: Object3D, live: PerspectiveCamera, view: View, size: { width: number; height: number }, panel: Box, stops: Point[], stop?: Point): MascotSpot {
  cam.fov = live.fov;
  cam.aspect = live.aspect;
  cam.position.set(view.x, EYE, view.z);
  cam.rotation.set(view.pitch, view.yaw, 0, 'YXZ');
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();

  const solids: Mesh[] = [];
  const gather = (o: Object3D) => {
    if (o.userData.skip) return;
    if (o instanceof Mesh) solids.push(o);
    o.children.forEach(gather);
  };
  world.updateMatrixWorld(true);
  gather(world);

  // everything below is in pixels
  const perMetre = (d: number) => size.height / 2 / (d * Math.tan(MathUtils.degToRad(cam.fov / 2)));
  const [sin, cos] = [Math.sin(view.yaw), Math.cos(view.yaw)];
  const toPx = (p: Point) => {
    v.set(...p).project(cam);
    return { x: ((v.x + 1) / 2) * size.width, y: ((1 - v.y) / 2) * size.height, front: v.z < 1 };
  };
  // the ring and number of every stop
  const signs = stops.flatMap((p) => {
    const { x, y, front } = toPx(p);
    const k = perMetre(cam.position.distanceTo(v.set(...p)));
    return front ? [{ l: x - 0.75 * k, r: x + 0.75 * k, t: y - 1.4 * k, b: y + 0.6 * k }] : [];
  });
  const aim = stop ? toPx(stop) : { x: size.width * 0.25, y: size.height * 0.4 };

  // candidate spots, each with the box he would fill on screen there (the lens stretches him near the edges)
  const ahead = cam.getWorldDirection(new Vector3());
  const spotsFor = (k: number) => {
    const spots: Spot[] = [];
    for (let i = 0; i <= 18; i++)
      for (let j = 0; j <= 12; j++) {
        const at = new Vector3(i / 9 - 1, 1 - j / 6, 0.5).unproject(cam).sub(cam.position);
        // NEAR is measured straight ahead, not along the slanted ray
        at.multiplyScalar(NEAR / at.dot(ahead)).add(cam.position);
        const box = { l: Infinity, r: -Infinity, t: Infinity, b: -Infinity };
        for (const dx of [-BODY.side * k, BODY.side * k])
          for (const dy of [-BODY.down * k, BODY.up * k])
            for (const dz of [-BODY.deep * k, BODY.deep * k]) {
              const q = toPx([at.x + dx * cos + dz * sin, at.y + dy, at.z - dx * sin + dz * cos]);
              box.l = Math.min(box.l, q.x);
              box.r = Math.max(box.r, q.x);
              box.t = Math.min(box.t, q.y);
              box.b = Math.max(box.b, q.y);
            }
        // inside the screen, under the top buttons, clear of the panel
        const out = Math.max(0, 8 - box.l) + Math.max(0, box.r - size.width + 8) + Math.max(0, TOP - box.t) + Math.max(0, box.b - size.height + 8) + Math.max(0, Math.min(box.r - panel.l, panel.r - box.l, box.b - panel.t) + 8);
        spots.push({ at, ...box, out, far: Math.hypot((box.l + box.r) / 2 - aim.x, (box.t + box.b) / 2 - aim.y) });
      }
    return spots.sort((a, b) => a.far - b.far);
  };

  /** How many of 30 points across his body have something behind them (stops counting at `limit`). */
  const covered = (s: Spot, limit: number) => {
    let n = signs.some((q) => s.r > q.l && s.l < q.r && s.b > q.t && s.t < q.b) ? 8 : 0;
    for (let i = 0; i < 5 && n < limit; i++)
      for (let j = 0; j < 6 && n < limit; j++) {
        const x = s.l + ((s.r - s.l) * i) / 4;
        const y = s.t + ((s.b - s.t) * j) / 5;
        ray.setFromCamera(ndc.set((x / size.width) * 2 - 1, 1 - (y / size.height) * 2), cam);
        if (ray.intersectObjects(solids, false).length) n++;
      }
    return n;
  };
  // the closest spot that covers nothing, a little smaller if he does not fit; if the screen is full, the one that covers least
  for (const k of [1, 0.8, 0.65]) {
    const clear = spotsFor(k).find((s) => s.out === 0 && covered(s, 1) === 0);
    if (clear) return above(clear.at, k);
  }
  const spots = spotsFor(0.65);
  const inside = spots.filter((s) => s.out === 0);
  if (!inside.length) return above(spots.reduce((a, b) => (b.out < a.out ? b : a)).at, 0.65);
  let best = inside[0];
  let least = Infinity;
  for (const s of inside) {
    const n = covered(s, least);
    if (n < least) [least, best] = [n, s];
  }
  return above(best.at, 0.65);
}

/** Runs the walk. Returns where Wondoo should fly. */
export function useGuide(world: RefObject<Group | null>, stops: Point[], back: number) {
  const chase = useRef<MascotSpot>({ current: null, size: 1 }).current;
  const glide = useRef<View | null>(null);
  const seen = useRef({ index: -2, key: '', placed: '', wait: 0 });

  // the child takes over the moment they drag, tap or press a key
  useEffect(() => {
    const free = (e: Event) => {
      if (!(e.target instanceof Element && e.target.closest('.wonder-tour'))) glide.current = null;
    };
    window.addEventListener('pointerdown', free);
    window.addEventListener('keydown', free);
    return () => {
      window.removeEventListener('pointerdown', free);
      window.removeEventListener('keydown', free);
    };
  }, []);

  useFrame(({ camera, size }, dt) => {
    const s = seen.current;
    if (!world.current || !(camera instanceof PerspectiveCamera)) return;
    const panel = panelBox(size);
    const moved = s.index !== wonderFocus.index;
    if (moved) {
      s.index = wonderFocus.index;
      player.target = null;
      glide.current = viewOf(stops[s.index], back, camera, panel, size);
    }
    const to = glide.current;
    if (to) {
      const k = 1 - Math.exp(-dt * 3.2);
      player.pos.x += (to.x - player.pos.x) * k;
      player.pos.z += (to.z - player.pos.z) * k;
      player.yaw += Math.atan2(Math.sin(to.yaw - player.yaw), Math.cos(to.yaw - player.yaw)) * k;
      player.pitch += (to.pitch - player.pitch) * k;
      if (Math.hypot(to.x - player.pos.x, to.z - player.pos.z) < 0.01 && Math.abs(to.pitch - player.pitch) < 0.002) glide.current = null;
    }
    // find a free spot on arrival at a stop, and again whenever the view or the panel settles somewhere new
    s.wait -= dt;
    if (!moved && s.wait > 0) return;
    s.wait = 0.4;
    const view = to ?? { x: player.pos.x, z: player.pos.z, yaw: player.yaw, pitch: player.pitch };
    const key = [view.x, view.z, view.yaw * 4, view.pitch * 4, size.width / 10, size.height / 10, panel.t / 10].map((n) => n.toFixed(1)).join();
    if (moved || (key === s.key && key !== s.placed)) {
      Object.assign(chase, freeSpot(world.current, camera, view, size, panel, stops, stops[s.index]));
      s.placed = key;
    }
    s.key = key;
  });
  return chase;
}
