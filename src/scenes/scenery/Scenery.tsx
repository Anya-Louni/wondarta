import { useMemo, useRef, type ReactNode } from 'react';
import { useFrame } from '@react-three/fiber';
import { CanvasTexture, Euler, Group, Matrix4, Mesh, MeshStandardMaterial, PlaneGeometry, Quaternion, SRGBColorSpace, Vector3, type BufferGeometry } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Build, meshes, type V3 } from '../../models/build';
import { useQuality } from '../../three/quality';

const built = new Map<(b: Build) => void, Group>();

/**
 * A room's standing scenery: built once per visit to the app, then drawn as
 * one mesh (plus one for whatever glows). Pass a function declared at module
 * level, because it is also the cache key.
 */
export function Scenery({ make }: { make: (b: Build) => void }) {
  const g = useMemo(() => {
    let proto = built.get(make);
    if (!proto) {
      const b = new Build(useQuality.getState().tier === 'low' ? 0.6 : 0.85);
      make(b);
      proto = meshes(b.done());
      built.set(make, proto);
    }
    return proto.clone();
  }, [make]);
  return <primitive object={g} />;
}

/** Turns slowly round the middle of the room, or round its own axis. */
export function Turning({ children, speed = 0.15, position, bob = 0 }: { children: ReactNode; speed?: number; position?: V3; bob?: number }) {
  const g = useRef<Group>(null);
  useFrame((st, dt) => {
    if (!g.current) return;
    g.current.rotation.y += dt * speed;
    if (bob) g.current.position.y = (position?.[1] ?? 0) + Math.sin(st.clock.elapsedTime * 0.7 + (position?.[0] ?? 0)) * bob;
  });
  return (
    <group ref={g} position={position}>
      {children}
    </group>
  );
}

export interface Poster {
  /** Paint a w x h picture. */
  draw: (c: CanvasRenderingContext2D, w: number, h: number) => void;
  at: V3;
  turn?: number | V3;
  /** Metres. */
  size: [number, number];
}

const walls = new Map<Poster[], { geo: BufferGeometry; mat: MeshStandardMaterial }>();

/** Flat pictures (paintings, signs, maps) sharing one canvas and one draw call. */
export function Posters({ list, glow = 0 }: { list: Poster[]; glow?: number }) {
  const { geo, mat } = useMemo(() => {
    const hit = walls.get(list);
    if (hit) return hit;
    const CELL = 320;
    const cols = Math.ceil(Math.sqrt(list.length));
    const rows = Math.ceil(list.length / cols);
    const cv = document.createElement('canvas');
    cv.width = cols * CELL;
    cv.height = rows * CELL;
    const ctx = cv.getContext('2d')!;
    const geos = list.map((p, i) => {
      const [w, h] = p.size;
      const k = CELL / Math.max(w, h);
      const [pw, ph] = [w * k, h * k];
      const ox = (i % cols) * CELL;
      const oy = Math.floor(i / cols) * CELL;
      ctx.save();
      ctx.translate(ox, oy);
      ctx.beginPath();
      ctx.rect(0, 0, pw, ph);
      ctx.clip();
      p.draw(ctx, pw, ph);
      ctx.restore();
      const g = new PlaneGeometry(w, h);
      const uv = g.attributes.uv;
      for (let v = 0; v < uv.count; v++) uv.setXY(v, (ox + 1 + uv.getX(v) * (pw - 2)) / cv.width, 1 - (oy + 1 + (1 - uv.getY(v)) * (ph - 2)) / cv.height);
      const r = p.turn ?? 0;
      return g.applyMatrix4(new Matrix4().compose(new Vector3(...p.at), new Quaternion().setFromEuler(typeof r === 'number' ? new Euler(0, r, 0) : new Euler(...r)), new Vector3(1, 1, 1)));
    });
    const map = new CanvasTexture(cv);
    map.colorSpace = SRGBColorSpace;
    map.anisotropy = 8;
    const made = { geo: mergeGeometries(geos)!, mat: new MeshStandardMaterial({ map, roughness: 0.7, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: glow }) };
    walls.set(list, made);
    return made;
  }, [list, glow]);
  const mesh = useMemo(() => new Mesh(geo, mat), [geo, mat]);
  return <primitive object={mesh} />;
}

// ---------------------------------------------------------------- tiny canvas helpers

export const fill = (c: CanvasRenderingContext2D, color: string, x: number, y: number, w: number, h: number) => {
  c.fillStyle = color;
  c.fillRect(x, y, w, h);
};
export const dot = (c: CanvasRenderingContext2D, color: string, x: number, y: number, r: number) => {
  c.fillStyle = color;
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
};
export const write = (c: CanvasRenderingContext2D, text: string, color: string, x: number, y: number, px: number) => {
  c.fillStyle = color;
  c.font = `700 ${px}px "IBM Plex Sans", "IBM Plex Sans Arabic", "Noto Sans SC", "Microsoft YaHei", sans-serif`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(text, x, y);
};
