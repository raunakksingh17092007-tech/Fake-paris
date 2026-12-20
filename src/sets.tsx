import React, { useMemo } from 'react';
import * as THREE from 'three';
import { brickTex, canvasTex } from './draw';
import { SHOTS, tri } from './cues';

// Reusable Eiffel Tower (dark silhouette or wooden decoy scaffolding)
const EiffelTower: React.FC<{ pos: [number, number, number]; scale?: number; color: string; emissive?: string; wood?: boolean }> = ({
  pos,
  scale = 1,
  color,
  emissive = '#000000',
  wood = false,
}) => (
  <group position={pos} scale={[scale, scale, scale]}>
    {/* 4 angled base legs */}
    {[
      [-1.4, 0, -1.4],
      [1.4, 0, -1.4],
      [-1.4, 0, 1.4],
      [1.4, 0, 1.4],
    ].map(([lx, , lz], idx) => (
      <mesh key={idx} position={[lx * 0.55, 2.5, lz * 0.55]} rotation={[lz * -0.18, 0, lx * 0.18]} castShadow>
        <boxGeometry args={[0.45, 5.4, 0.45]} />
        <meshStandardMaterial color={color} emissive={emissive} roughness={wood ? 0.85 : 0.4} metalness={wood ? 0.05 : 0.5} />
      </mesh>
    ))}
    {/* First & Second decks */}
    <mesh position={[0, 4.6, 0]} castShadow>
      <boxGeometry args={[2.5, 0.35, 2.5]} />
      <meshStandardMaterial color={color} emissive={emissive} roughness={0.6} />
    </mesh>
    <mesh position={[0, 8.2, 0]} castShadow>
      <boxGeometry args={[1.4, 0.3, 1.4]} />
      <meshStandardMaterial color={color} emissive={emissive} roughness={0.6} />
    </mesh>
    {/* Mid & upper spire */}
    <mesh position={[0, 7.2, 0]} castShadow>
      <cylinderGeometry args={[0.45, 0.95, 5.2, 4]} />
      <meshStandardMaterial color={color} emissive={emissive} roughness={0.6} />
    </mesh>
    <mesh position={[0, 12.2, 0]} castShadow>
      <cylinderGeometry args={[0.08, 0.45, 5.0, 4]} />
      <meshStandardMaterial color={color} emissive={emissive} roughness={0.5} />
    </mesh>
  </group>
);

export const RealParisSet: React.FC<{ t: number }> = ({ t }) => {
  const stoneTex = useMemo(() => brickTex(), []);
  const sweep1 = Math.sin(t * 1.1) * 0.45;
  const sweep2 = Math.cos(t * 0.85) * 0.45;
  return (
    <group position={[0, 0, 0]}>
      {/* Rooftop terrace */}
      <mesh position={[0, -0.25, 0]} receiveShadow>
        <boxGeometry args={[8, 0.5, 6]} />
        <meshStandardMaterial map={stoneTex} color="#3A414E" roughness={0.85} />
      </mesh>
      {/* Stone parapet */}
      <mesh position={[0, 0.35, -2.8]} receiveShadow castShadow>
        <boxGeometry args={[8, 0.7, 0.35]} />
        <meshStandardMaterial color="#4B5362" roughness={0.8} />
      </mesh>
      {/* Darkened City Skyline */}
      {[-12, -8, -4, 4, 8, 12].map((bx, i) => (
        <mesh key={i} position={[bx, -2 + (i % 3) * 0.8, -14 - (i % 2) * 3]}>
          <boxGeometry args={[3.2, 6 + (i % 3) * 1.5, 3]} />
          <meshStandardMaterial color="#141B29" roughness={0.9} />
        </mesh>
      ))}
      {/* Moonlit Seine River */}
      <mesh position={[0, -4.5, -18]} rotation={[-Math.PI / 2, 0, 0.15]}>
        <planeGeometry args={[5.5, 36]} />
        <meshStandardMaterial color="#1D3A5F" emissive="#254C7D" emissiveIntensity={0.65} roughness={0.15} metalness={0.8} />
      </mesh>
      {/* Dark Real Eiffel Tower */}
      <EiffelTower pos={[0, -4.5, -30]} scale={1.15} color="#171E2C" />
      {/* Sweeping Searchlights */}
      <mesh position={[-5, 5, -20]} rotation={[0.1, 0, sweep1]}>
        <coneGeometry args={[2.2, 24, 16, 1, true]} />
        <meshBasicMaterial color="#CFE4FF" transparent opacity={0.12} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      <mesh position={[6, 5, -22]} rotation={[0.1, 0, sweep2]}>
        <coneGeometry args={[2.0, 24, 16, 1, true]} />
        <meshBasicMaterial color="#CFE4FF" transparent opacity={0.1} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      {/* Bomber flying over Seine in Shot 1 */}
      {t >= SHOTS[1].s && t <= SHOTS[1].e && (
        <group position={[Math.sin(t * 2) * 0.3, 2.2, -11 - (t - SHOTS[1].s) * 2.2]}>
          <mesh castShadow>
            <boxGeometry args={[0.35, 0.25, 1.4]} />
            <meshStandardMaterial color="#2A2F36" metalness={0.4} roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.05, 0.1]}>
            <boxGeometry args={[2.4, 0.06, 0.4]} />
            <meshStandardMaterial color="#343A42" />
          </mesh>
        </group>
      )}
    </group>
  );
};

export const WarRoomSet: React.FC<{ t: number }> = () => {
  const mapTex = useMemo(
    () =>
      canvasTex(512, 512, (g) => {
        g.fillStyle = '#E6D8B8';
        g.fillRect(0, 0, 512, 512);
        g.strokeStyle = '#2B6CB0';
        g.lineWidth = 22;
        g.beginPath();
        g.moveTo(0, 400);
        g.bezierCurveTo(160, 260, 320, 300, 512, 120);
        g.stroke();
        g.strokeStyle = '#C53030';
        g.lineWidth = 4;
        g.strokeRect(40, 40, 432, 432);
      }),
    []
  );
  return (
    <group position={[30, 0, 0]}>
      {/* Wooden Floor & Back Wall */}
      <mesh position={[0, -0.1, 0]} receiveShadow>
        <boxGeometry args={[10, 0.2, 8]} />
        <meshStandardMaterial color="#4A3525" roughness={0.8} />
      </mesh>
      <mesh position={[0, 2.5, -2.6]} receiveShadow>
        <boxGeometry args={[10, 5.2, 0.3]} />
        <meshStandardMaterial color="#2B333E" roughness={0.9} />
      </mesh>
      {/* Tactical Map Table */}
      <mesh position={[0, 0.45, 0.1]} castShadow receiveShadow>
        <boxGeometry args={[2.4, 0.9, 1.5]} />
        <meshStandardMaterial color="#5C3D28" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.91, 0.1]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.1, 1.2]} />
        <meshStandardMaterial map={mapTex} emissive="#443820" emissiveIntensity={0.2} />
      </mesh>
      {/* Overhead Brass Lamp */}
      <mesh position={[0, 2.6, 0.1]}>
        <coneGeometry args={[0.45, 0.35, 16]} />
        <meshStandardMaterial color="#D4A64A" metalness={0.7} roughness={0.3} emissive="#FFE599" emissiveIntensity={0.3} />
      </mesh>
      <pointLight position={[0, 2.3, 0.1]} color="#FFD88A" intensity={5} distance={7} />
    </group>
  );
};

export const FakeParisSet: React.FC<{ t: number }> = ({ t }) => {
  const trainX = ((t * 2.4) % 10) - 5;
  const bombT = t >= SHOTS[9].s && t <= SHOTS[9].e ? t - SHOTS[9].s : -1;
  const boom = bombT > 0.4 ? tri(bombT, 0.4, 0.7, 2.4) : 0;

  return (
    <group position={[65, 0, 0]}>
      {/* Dirt / Forest Clearing Ground */}
      <mesh position={[0, -0.1, -2]} receiveShadow>
        <boxGeometry args={[22, 0.2, 18]} />
        <meshStandardMaterial color="#3A3124" roughness={0.95} />
      </mesh>
      {/* Painted Canvas Boulevard */}
      <mesh position={[0, 0.01, -1.8]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[14, 2.2]} />
        <meshStandardMaterial color="#7C766D" roughness={0.9} />
      </mesh>
      {/* Wooden Eiffel Tower Replica */}
      <EiffelTower
        pos={[0, 0, -6.5]}
        scale={0.72}
        color="#A67444"
        emissive={boom > 0.1 ? '#FF6A1A' : '#33200B'}
        wood
      />
      {/* Translucent Glowing Canvas Factories */}
      {[-4.2, -1.8, 2.2, 4.8].map((fx, idx) => (
        <group key={idx} position={[fx, 0.75, -3.5]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[1.6, 1.5, 1.4]} />
            <meshStandardMaterial color="#C89B54" emissive="#FFB84D" emissiveIntensity={0.65} roughness={0.7} />
          </mesh>
          <pointLight position={[0, 0.4, 0.9]} color="#FFC45E" intensity={2.2} distance={5} />
        </group>
      ))}
      {/* Moving Wooden Train with Glowing Yellow Bulbs */}
      <group position={[trainX, 0.35, -1.2]}>
        {[-1.1, 0, 1.1].map((cx, idx) => (
          <mesh key={idx} position={[cx, 0, 0]} castShadow>
            <boxGeometry args={[0.9, 0.55, 0.45]} />
            <meshStandardMaterial color="#9E6B3B" emissive="#FFCC55" emissiveIntensity={0.55} />
          </mesh>
        ))}
      </group>
      {/* Steam puffs */}
      {[0, 1, 2].map((i) => {
        const py = 1.6 + ((t * 0.9 + i * 0.7) % 2.2);
        return (
          <mesh key={i} position={[-2 + i * 2.2, py, -3.5]}>
            <sphereGeometry args={[0.35, 10, 10]} />
            <meshStandardMaterial color="#E6EEF8" transparent opacity={0.45} />
          </mesh>
        );
      })}
      {/* Explosion Fireball & Flying Wooden Splinters in Shot 9 */}
      {boom > 0.01 && (
        <group position={[0, 1.8, -3.5]}>
          <mesh scale={[1 + boom * 3.2, 1 + boom * 3.2, 1 + boom * 3.2]}>
            <sphereGeometry args={[1.0, 14, 14]} />
            <meshBasicMaterial color="#FF7B1A" transparent opacity={0.85 * boom} />
          </mesh>
          <pointLight color="#FF6600" intensity={18 * boom} distance={16} />
          {Array.from({ length: 14 }, (_, k) => {
            const ang = (k / 14) * Math.PI * 2;
            const r = (1 - boom) * 4.5 + 0.5;
            return (
              <mesh
                key={k}
                position={[Math.cos(ang) * r, boom * 2.5 + (k % 3) * 0.4, Math.sin(ang) * r]}
                rotation={[t * 6 + k, t * 4, k]}
              >
                <boxGeometry args={[0.5, 0.12, 0.12]} />
                <meshStandardMaterial color="#9E6B3B" />
              </mesh>
            );
          })}
        </group>
      )}
    </group>
  );
};

export const CockpitSet: React.FC<{ t: number }> = ({ t }) => (
  <group position={[105, 18, 0]}>
    {/* Cockpit Interior Frame */}
    <mesh position={[0, -0.6, 0]}>
      <boxGeometry args={[2.6, 0.4, 2.8]} />
      <meshStandardMaterial color="#272C33" roughness={0.7} />
    </mesh>
    <mesh position={[0, -0.1, -0.8]}>
      <boxGeometry args={[2.2, 0.7, 0.4]} />
      <meshStandardMaterial color="#1E232A" emissive="#223344" emissiveIntensity={0.4} />
    </mesh>
    {/* Glowing Cockpit Dials */}
    {[-0.4, 0, 0.4].map((dx, i) => (
      <mesh key={i} position={[dx, 0.05, -0.58]}>
        <circleGeometry args={[0.1, 16]} />
        <meshBasicMaterial color={i === 1 ? '#55FF99' : '#FFCC55'} />
      </mesh>
    ))}
    {/* Spinning Propeller Blur */}
    <mesh position={[-1.4, 0.1, -1.1]} rotation={[0, 0, t * 28]}>
      <boxGeometry args={[0.08, 1.4, 0.05]} />
      <meshStandardMaterial color="#555B66" />
    </mesh>
    {/* Distant Glowing Fake Paris Below */}
    <group position={[0, -6.5, -14]}>
      {[-3, -1.5, 0, 1.5, 3].map((lx, i) => (
        <mesh key={i} position={[lx, 0, (i % 2) * 1.5]}>
          <boxGeometry args={[0.8, 0.4, 0.8]} />
          <meshBasicMaterial color="#FFD166" />
        </mesh>
      ))}
    </group>
  </group>
);
