import { useMemo } from 'react';
import { useTexture } from '@react-three/drei';
import { BackSide, LinearFilter, RepeatWrapping } from 'three';
import { useQuality } from './quality';
import large from '../assets/sky.webp';
import small from '../assets/sky-small.webp';

/** Where the sun stands in the picture. The key light uses it too, so shadows and sky agree. */
export const SUN: [number, number, number] = [14, 16, 9];

// The panorama runs from just under the horizon (radians) to straight up.
const LOW = -0.12;
const SPAN = Math.PI / 2 - LOW;

const url = () => (useQuality.getState().tier === 'low' ? small : large);
useTexture.preload(url());

/**
 * Sky, lit clouds and distant hills in one small panorama: a picture needs no
 * shader to compile, so it is on screen at once. `linear` is for drawing it
 * into the reflection map.
 */
export function BakedSky({ linear = false }: { linear?: boolean }) {
  // the size is picked once: a tier change mid-visit should not download another
  const src = useMemo(url, []);
  const map = useTexture(src, (t) => {
    t.wrapS = RepeatWrapping;
    t.minFilter = LinearFilter;
    t.generateMipmaps = false; // mipmaps would show a seam where the picture wraps
    t.needsUpdate = true;
  });
  const uniforms = useMemo(() => ({ map: { value: map } }), [map]);
  return (
    <mesh scale={200} renderOrder={-1} userData={{ noShadow: true }}>
      <sphereGeometry args={[1, 48, 32]} />
      <shaderMaterial
        side={BackSide}
        depthWrite={false}
        uniforms={uniforms}
        vertexShader="varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }"
        fragmentShader={`uniform sampler2D map; varying vec3 vP;
          void main(){
            vec3 d = normalize(vP);
            vec2 uv = vec2(atan(d.x, -d.z) / 6.2831853, (asin(d.y) - (${LOW.toFixed(4)})) / ${SPAN.toFixed(4)});
            vec3 c = texture2D(map, uv).rgb;
            gl_FragColor = vec4(${linear ? 'pow(c, vec3(2.2)) * 1.6' : 'c'}, 1.0);
          }`}
      />
    </mesh>
  );
}
