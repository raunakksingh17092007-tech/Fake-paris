import React, { useMemo } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { camAt, shotNo } from './cues';
import { buildCast } from './cast';
import { charTexture, CW, CH, PX, FEET, OY, setFrame } from './draw';
import { RimCard, setRimLights } from './rimcard';
import { RealParisSet, WarRoomSet, FakeParisSet, CockpitSet } from './sets';

export const Scene: React.FC<{ t: number; frame: number }> = ({ t, frame }) => {
  setFrame(frame);
  const { camera } = useThree();
  const cam = camAt(t);

  camera.position.set(cam.p[0], cam.p[1], cam.p[2]);
  if (camera instanceof THREE.PerspectiveCamera && cam.fov) {
    camera.fov = cam.fov;
    camera.updateProjectionMatrix();
  }
  camera.lookAt(cam.l[0], cam.l[1], cam.l[2]);

  const n = shotNo(t);
  const actors = buildCast(t);

  // Set RimLights per scene for the exact reference glow/shining
  useMemo(() => {
    if (n >= 2 && n <= 4) {
      setRimLights([{ pos: [30, 2.5, 0.1], col: '#FFD88A', s: 1.2, shadow: true }]);
    } else if (n === 5 || n === 6 || n === 9) {
      setRimLights([{ pos: [65, 3.0, -3.0], col: '#FFB84D', s: 1.3, shadow: true }]);
    } else if (n === 8) {
      setRimLights([{ pos: [105, 17.5, -1.5], col: '#88CCFF', s: 1.1, shadow: false }]);
    } else {
      setRimLights([{ pos: [0, 4, -12], col: '#9CC4FF', s: 1.1, shadow: true }]);
    }
  }, [n]);

  return (
    <>
      <color attach="background" args={[n >= 2 && n <= 4 ? '#151922' : '#090F1D']} />
      <fog attach="fog" args={['#090F1D', 14, 52]} />
      <ambientLight intensity={0.65} color="#B8CBE8" />
      <directionalLight
        position={[12, 18, 10]}
        intensity={1.35}
        color="#DDE9FF"
        castShadow
        shadow-mapSize={[1024, 1024]}
      />

      {/* Active 3D Sets */}
      <RealParisSet t={t} />
      <WarRoomSet t={t} />
      <FakeParisSet t={t} />
      <CockpitSet t={t} />

      {/* Procedural 2D Stick/Capsule Characters with Rim Lighting */}
      {actors.map((a) => {
        const tex = charTexture(a.spec);
        return (
          <RimCard
            key={a.id}
            id={a.id}
            tex={tex}
            base={a.base}
            w={CW / PX}
            h={CH / PX}
            yOff={(CH / 2 - OY - FEET) / PX}
            cam={cam.p}
            dim={a.dim}
            roll={a.roll}
            pivot={a.pivot}
            texPx={[CW, CH]}
          />
        );
      })}
    </>
  );
};
