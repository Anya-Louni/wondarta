import { Suspense, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Color, DoubleSide, Group, InstancedMesh, Mesh, Object3D, PlaneGeometry, Shape, ShapeGeometry } from 'three';
import { Model } from '../models';
import { Nature, preloadNature, type NatureId } from '../models/kenney';
import { Grass } from '../three/props';
import { Water } from '../three/World';
import { potGeometry } from '../three/stone';
import { groundTexture, sheenTexture } from '../three/textures';
import { useQuality } from '../three/quality';

/**
 * Decorations that make the Great Hall feel lived-in: a planted ring around
 * the colonnade, butterflies over the flower beds, planters and fish in the
 * fountain. Everything here is ornament, nothing a kid can
 * visit or read lives in this file, so the low tier trims it freely.
 */

/** Deterministic 0..1 from an index; the same hall every visit. */
const rnd = (i: number, salt = 1) => Math.abs(Math.sin(i * 12.9898 * salt + salt * 78.233) * 43758.5453) % 1;

/** An even, gap-free spread around a band: golden angle, deterministic. */
function ringScatter(inner: number, outer: number) {
  return (i: number): [number, number] => {
    const a = i * 2.39996;
    const r = inner + rnd(i, 11) * (outer - inner);
    return [Math.sin(a) * r, Math.cos(a) * r];
  };
}

/** Flowers and shrubs set into the bed (Kenney Nature Kit, CC0). */
const BED: { id: NatureId; fit: number }[] = [
  { id: 'flower_redA', fit: 0.85 },
  { id: 'plant_bush', fit: 1.1 },
  { id: 'flower_yellowA', fit: 0.85 },
  { id: 'mushroom_red', fit: 0.5 },
  { id: 'flower_purpleA', fit: 0.85 },
  { id: 'grass_large', fit: 0.9 },
];
preloadNature(BED.map((b) => b.id));

/**
 * A planted band between the portals and the colonnade: soil, a pale kerb,
 * real grass tufts and a ring of flowers. The bed is two meshes, the grass is
 * one instanced mesh, and each flower species is one small GLB.
 */
export function GardenRing({ inner = 17.4, outer = 20.3 }: { inner?: number; outer?: number }) {
  const low = useQuality((s) => s.tier === 'low');
  const area = useMemo(() => ringScatter(inner + 0.4, outer - 0.4), [inner, outer]);
  const flowers = useMemo(() => {
    const n = low ? 12 : 22;
    return Array.from({ length: n }, (_, i) => {
      const a = ((i + 0.35) / n) * Math.PI * 2;
      const r = inner + 0.6 + rnd(i, 13) * (outer - inner - 1.2);
      const b = BED[i % BED.length];
      return { ...b, x: Math.sin(a) * r, z: Math.cos(a) * r, rot: rnd(i, 17) * 6.3, key: i };
    });
  }, [low, inner, outer]);

  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.02, 0]}>
        <ringGeometry args={[inner, outer, 80]} />
        <meshStandardMaterial color="#6fae52" roughness={0.95} />
      </mesh>
      {/* a pale kerb so the bed reads as built, not spilled */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.05, 0]}>
        <ringGeometry args={[inner - 0.24, inner, 80]} />
        <meshStandardMaterial color="#f4fbff" roughness={0.3} envMapIntensity={1.4} />
      </mesh>
      <Grass count={low ? 320 : 700} area={area} color="#5fbd46" />
      <Suspense fallback={null}>
        {flowers.map((f) => (
          <Nature key={f.key} id={f.id} position={[f.x, 0.03, f.z]} fit={f.fit} rotation-y={f.rot} />
        ))}
      </Suspense>
    </group>
  );
}

/** One wing: a big upper lobe and a small lower one, hinged along x = 0. */
const WING = (() => {
  const w = new Shape();
  w.moveTo(0, -0.02);
  w.bezierCurveTo(0.08, 0.2, 0.3, 0.26, 0.3, 0.14);
  w.bezierCurveTo(0.3, 0.04, 0.18, 0, 0.12, -0.02);
  w.bezierCurveTo(0.24, -0.06, 0.2, -0.22, 0.1, -0.18);
  w.bezierCurveTo(0.04, -0.15, 0.01, -0.08, 0, -0.02);
  return new ShapeGeometry(w, 8).rotateX(-Math.PI / 2);
})();
const WING_COLORS = ['#ff9f3f', '#58b7ff', '#ff7fb0', '#ffd23f'];

/** A butterfly looping over the flower bed, wings beating. */
function Butterfly({ seed, radius }: { seed: number; radius: number }) {
  const g = useRef<Group>(null);
  const left = useRef<Mesh>(null);
  const right = useRef<Mesh>(null);
  const phase = rnd(seed) * 6.3;
  const speed = 0.16 + rnd(seed, 2) * 0.12;
  useFrame((st) => {
    if (!g.current) return;
    const t = st.clock.elapsedTime * speed + phase;
    const r = radius + Math.sin(t * 2.1) * 1.4;
    // wings open wide and nearly meet overhead, a few beats a second
    const beat = 0.55 + Math.sin(st.clock.elapsedTime * 13 + phase) * 0.75;
    g.current.position.set(Math.sin(t) * r, 1.5 + Math.sin(t * 3.3 + phase) * 0.7 + beat * 0.03, Math.cos(t) * r);
    g.current.rotation.y = t - Math.PI / 2;
    if (right.current) right.current.rotation.z = beat;
    if (left.current) left.current.rotation.z = -beat;
  });
  const color = WING_COLORS[seed % WING_COLORS.length];
  return (
    <group ref={g} rotation-x={0.25} userData={{ noShadow: true }}>
      <mesh ref={right} geometry={WING} userData={{ noShadow: true }}>
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.25} roughness={0.7} side={DoubleSide} />
      </mesh>
      <mesh ref={left} geometry={WING} scale={[-1, 1, 1]} userData={{ noShadow: true }}>
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.25} roughness={0.7} side={DoubleSide} />
      </mesh>
      <mesh rotation-x={Math.PI / 2} userData={{ noShadow: true }}>
        <capsuleGeometry args={[0.018, 0.2, 3, 8]} />
        <meshStandardMaterial color="#4a3426" roughness={0.8} />
      </mesh>
    </group>
  );
}

export function Butterflies({ count = 4, radius = 16 }: { count?: number; radius?: number }) {
  const low = useQuality((s) => s.tier === 'low');
  if (low) return null;
  return (
    <>
      {Array.from({ length: count }, (_, i) => (
        <Butterfly key={i} seed={i + 1} radius={radius - (i % 3)} />
      ))}
    </>
  );
}

/** Two fish circling the fountain basin, because still water looks empty. */
export function FountainFish({ radius = 1.5 }: { radius?: number }) {
  const low = useQuality((s) => s.tier === 'low');
  const a = useRef<Group>(null);
  const b = useRef<Group>(null);
  useFrame((st) => {
    const t = st.clock.elapsedTime * 0.5;
    [a.current, b.current].forEach((g, i) => {
      if (!g) return;
      const k = t + i * Math.PI;
      const r = radius - i * 0.35;
      g.position.set(Math.sin(k) * r, 0.32 + Math.sin(k * 2) * 0.03, Math.cos(k) * r);
      g.rotation.y = -k;
      g.rotation.z = Math.sin(k * 3) * 0.12;
    });
  });
  if (low) return null;
  return (
    <>
      <group ref={a}>
        <Model id="fish" fit={0.34} anchor="center" />
      </group>
      <group ref={b}>
        <Model id="fish" fit={0.26} anchor="center" />
      </group>
    </>
  );
}

/** A thin sheet of water falling from the upper bowl: one open cylinder. */
function Falls() {
  const uniforms = useMemo(() => ({ t: { value: 0 } }), []);
  useFrame((_, dt) => {
    uniforms.t.value += dt;
  });
  return (
    <mesh position={[0, 1.34, 0]} userData={{ noShadow: true }}>
      <cylinderGeometry args={[1.15, 1.3, 1.6, 48, 1, true]} />
      <shaderMaterial
        transparent
        depthWrite={false}
        side={DoubleSide}
        uniforms={uniforms}
        vertexShader="varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }"
        fragmentShader={`uniform float t; varying vec2 vUv;
          void main(){
            float a = vUv.x * 6.2831853;
            float strand = sin(a * 23.0 + sin(a * 7.0) * 2.0) * 0.5 + sin(a * 41.0 + 1.7) * 0.5;
            float run = sin(vUv.y * 17.0 + t * 8.0 + sin(a * 13.0) * 3.0);
            float k = smoothstep(0.05, 0.9, strand) * (0.6 + 0.4 * run);
            float foam = smoothstep(0.16, 0.0, vUv.y) * 0.35;
            gl_FragColor = vec4(mix(vec3(0.72, 0.9, 0.98), vec3(1.0), k), k * 0.5 + foam + 0.04);
          }`}
      />
    </mesh>
  );
}

/** The fountain's water, and the glass orb turning on top. */
export function FountainLife({ orbY = 2.55 }: { orbY?: number }) {
  const orb = useRef<Mesh>(null);
  useFrame((st) => {
    if (orb.current) orb.current.rotation.y = st.clock.elapsedTime * 0.2;
  });
  return (
    <>
      <group position={[0, 0.5, 0]}>
        {/* clear enough to see the fish circling under it */}
        <Water radius={2.35} deep="#2ea0d8" shallow="#bff0ff" opacity={0.62} />
      </group>
      <group position={[0, 2.05, 0]}>
        <Water radius={1.06} deep="#5cbce6" shallow="#d6f5ff" opacity={0.8} />
      </group>
      <Falls />
      <FountainFish />
      <mesh ref={orb} position={[0, orbY, 0]}>
        <sphereGeometry args={[0.5, 32, 24]} />
        <meshStandardMaterial color="#a9e2fb" roughness={0.04} metalness={0.35} transparent opacity={0.85} envMapIntensity={2} />
      </mesh>
    </>
  );
}

/** Warm lanterns on the two posts by Wondoo's Den, with flowers at their feet. */
export function DenGate({ z = 13.4, spread = 2.6 }: { z?: number; spread?: number }) {
  return (
    <Suspense fallback={null}>
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[s * spread, 2.3, z]}>
            <sphereGeometry args={[0.28, 20, 14]} />
            <meshStandardMaterial color="#ffd9a0" emissive="#ffb45c" emissiveIntensity={0.9} roughness={0.3} />
          </mesh>
          <Nature id="flower_yellowA" position={[s * (spread + 0.9), 0, z + 0.7]} fit={0.8} rotation-y={s} />
        </group>
      ))}
    </Suspense>
  );
}

/**
 * Planters: terracotta pots with a Kenney shrub in each, so the greenery reads
 * as placed rather than sprouting through the marble. All pots are one draw.
 */
export function Planters({ count = 8, radius = 9.6 }: { count?: number; radius?: number }) {
  const low = useQuality((s) => s.tier === 'low');
  const n = low ? 4 : count;
  const pots = useRef<InstancedMesh>(null);
  const spots = useMemo(
    () =>
      Array.from({ length: n }, (_, i) => {
        const a = ((i + 0.5) / n) * Math.PI * 2;
        return { a, x: Math.sin(a) * radius, z: Math.cos(a) * radius };
      }),
    [n, radius],
  );
  useLayoutEffect(() => {
    const d = new Object3D();
    spots.forEach((s, i) => {
      d.position.set(s.x, 0, s.z);
      d.updateMatrix();
      pots.current?.setMatrixAt(i, d.matrix);
    });
    if (pots.current) pots.current.instanceMatrix.needsUpdate = true;
  }, [spots]);
  return (
    <>
      <instancedMesh key={n} ref={pots} args={[potGeometry(), undefined, n]} frustumCulled={false}>
        <meshStandardMaterial vertexColors roughness={0.8} />
      </instancedMesh>
      <Suspense fallback={null}>
        {spots.map((s, i) => (
          <Nature
            key={i}
            id={i % 3 === 1 ? 'flower_redA' : i % 3 === 2 ? 'flower_purpleA' : 'plant_bushDetailed'}
            position={[s.x, 0.6, s.z]}
            fit={i % 3 ? 1 : 1.3}
            rotation-y={s.a + i}
          />
        ))}
      </Suspense>
    </>
  );
}

/** The colour of each doorway, smeared across the polished floor in front of it. */
export function DoorSheen({ doors }: { doors: { x: number; z: number; rotY: number; color: string }[] }) {
  const ref = useRef<InstancedMesh>(null);
  const geo = useMemo(() => new PlaneGeometry(2.9, 4.8).rotateX(-Math.PI / 2), []);
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    const d = new Object3D();
    const c = new Color();
    doors.forEach((p, i) => {
      const k = 3.05; // half the smear's length, plus the threshold
      d.position.set(p.x + Math.sin(p.rotY) * k, 0.02, p.z + Math.cos(p.rotY) * k);
      d.rotation.set(0, p.rotY, 0);
      d.updateMatrix();
      m.setMatrixAt(i, d.matrix);
      m.setColorAt(i, c.set(p.color));
    });
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }, [doors]);
  return (
    <instancedMesh ref={ref} args={[geo, undefined, doors.length]} frustumCulled={false} userData={{ noShadow: true }}>
      <meshBasicMaterial map={sheenTexture()} transparent opacity={0.6} depthWrite={false} />
    </instancedMesh>
  );
}

/** Lawn beyond the garden wall, fading into the painted hills. */
export function Lawn() {
  const map = useMemo(() => {
    const t = groundTexture().clone();
    t.needsUpdate = true;
    t.repeat.set(40, 40);
    return t;
  }, []);
  return (
    <mesh rotation-x={-Math.PI / 2} position={[0, -0.25, 0]} userData={{ noShadow: true }}>
      <ringGeometry args={[20.6, 130, 64, 1]} />
      <meshStandardMaterial map={map} color="#7cba5c" roughness={1} envMapIntensity={0.5} />
    </mesh>
  );
}
