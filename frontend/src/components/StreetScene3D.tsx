import React, { Suspense, useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { clone as cloneSkeleton } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Html, useAnimations, useGLTF, useProgress, useTexture } from '@react-three/drei';
import { Bloom, EffectComposer, Vignette } from '@react-three/postprocessing';

const POLYHAVEN_MODELS = [
  '/models/polyhaven/barrel_03/barrel_03_1k.gltf',
  '/models/polyhaven/brass_diya_lantern/brass_diya_lantern_1k.gltf',
  '/models/polyhaven/brass_pot_01/brass_pot_01_1k.gltf',
  '/models/polyhaven/cardboard_box_01/cardboard_box_01_1k.gltf',
  '/models/polyhaven/ceramic_pot/ceramic_pot_1k.gltf',
  '/models/polyhaven/hanging_industrial_lamp/hanging_industrial_lamp_1k.gltf',
  '/models/Michelle.glb',
  '/models/readyplayer.me.glb',
  '/models/HVGirl.glb'
];

POLYHAVEN_MODELS.forEach((p) => useGLTF.preload(p));

interface StreetScene3DProps {
  scrollProgressRef: React.MutableRefObject<number>;
  onReady?: () => void;
  onSelectInteractive?: (label: string) => void;
}

function clamp01(v: number) {
  return Math.max(0, Math.min(1, v));
}

function configureRepeatingTexture(tex: THREE.Texture, rx: number, ry: number, isColor: boolean) {
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(rx, ry);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.needsUpdate = true;
}

/* ============================================================
   CRITICALLY-DAMPED SPRING-DAMPER + FRENET-SERRET CINEMA RIG
   F = k*(target - pos) - c*vel
   ============================================================ */
const CinemaCameraRig: React.FC<{ scrollProgressRef: React.MutableRefObject<number> }> = ({
  scrollProgressRef
}) => {
  const { camera } = useThree();

  const cameraCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 3.6, 12),
        new THREE.Vector3(0.45, 2.55, -2),
        new THREE.Vector3(-0.35, 2.3, -15),
        new THREE.Vector3(0.55, 2.3, -29),
        new THREE.Vector3(-0.45, 2.3, -44),
        new THREE.Vector3(0.3, 2.2, -59),
        new THREE.Vector3(0, 2.85, -74)
      ]),
    []
  );

  const lookAtCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 1.8, -6),
        new THREE.Vector3(-1.4, 1.6, -12),
        new THREE.Vector3(1.6, 1.6, -26),
        new THREE.Vector3(-1.6, 1.5, -41),
        new THREE.Vector3(1.4, 1.5, -56),
        new THREE.Vector3(0, 2.2, -72),
        new THREE.Vector3(0, 3.4, -90)
      ]),
    []
  );

  const posVel = useRef(new THREE.Vector3());
  const lookPos = useRef(new THREE.Vector3(0, 1.8, -6));
  const lookVel = useRef(new THREE.Vector3());
  const prevTangent = useRef(new THREE.Vector3(0, 0, -1));
  const bankRoll = useRef(0);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = clamp01(scrollProgressRef.current);

    const targetPos = cameraCurve.getPointAt(t);
    const targetLook = lookAtCurve.getPointAt(t);
    const tangent = cameraCurve.getTangentAt(t);

    // Critically damped spring constants (stiffness k, damping c = 2*sqrt(k))
    const k = 38;
    const c = 2 * Math.sqrt(k);

    // Position spring integration
    const accelPos = targetPos.clone().sub(camera.position).multiplyScalar(k).sub(posVel.current.clone().multiplyScalar(c));
    posVel.current.addScaledVector(accelPos, dt);
    camera.position.addScaledVector(posVel.current, dt);

    // Multi-octave handheld cinema breathing
    const time = state.clock.elapsedTime;
    const breathY = Math.sin(time * 0.85) * 0.014 + Math.sin(time * 2.1) * 0.005;
    const breathX = Math.cos(time * 0.65) * 0.012;
    camera.position.x += breathX * dt * 10;
    camera.position.y += breathY * dt * 10;

    // LookAt spring integration
    const accelLook = targetLook.clone().sub(lookPos.current).multiplyScalar(k).sub(lookVel.current.clone().multiplyScalar(c));
    lookVel.current.addScaledVector(accelLook, dt);
    lookPos.current.addScaledVector(lookVel.current, dt);

    camera.lookAt(lookPos.current);

    // Frenet-Serret curvature banking into turns
    const lateralCross = prevTangent.current.x * tangent.z - prevTangent.current.z * tangent.x;
    prevTangent.current.copy(tangent);
    const targetRoll = THREE.MathUtils.clamp(lateralCross * 1.4, -0.045, 0.045);
    bankRoll.current = THREE.MathUtils.lerp(bankRoll.current, targetRoll, 0.08);
    camera.rotation.z += bankRoll.current;
  });

  return null;
};

/* ============================================================
   GOLDEN-HOUR FLOATING DUST MOTES (450 Particles)
   ============================================================ */
const GoldenHourDustMotes: React.FC = () => {
  const count = 450;
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 20;
      arr[i * 3 + 1] = 0.4 + Math.random() * 6.5;
      arr[i * 3 + 2] = 10 - Math.random() * 90;
    }
    return arr;
  }, []);

  const pointsRef = useRef<THREE.Points>(null);

  useFrame((state) => {
    if (!pointsRef.current) return;
    const t = state.clock.elapsedTime;
    pointsRef.current.position.y = Math.sin(t * 0.35) * 0.12;
    pointsRef.current.position.x = Math.cos(t * 0.25) * 0.15;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.055} color="#FEF3C7" transparent opacity={0.45} sizeAttenuation depthWrite={false} />
    </points>
  );
};

/* ============================================================
   FOOTSTEP TRAIL ON PAVEMENT
   ============================================================ */
const FootstepTrail: React.FC<{ scrollProgressRef: React.MutableRefObject<number> }> = ({
  scrollProgressRef
}) => {
  const steps = useMemo(() => {
    const arr: { x: number; z: number; threshold: number; isLeft: boolean }[] = [];
    const total = 44;
    for (let i = 0; i < total; i++) {
      const t = i / total;
      const z = 5 - t * 72;
      const xBase = Math.sin(t * Math.PI * 3.5) * 0.45;
      const isLeft = i % 2 === 0;
      arr.push({
        x: xBase + (isLeft ? -0.18 : 0.18),
        z,
        threshold: t * 0.9,
        isLeft
      });
    }
    return arr;
  }, []);

  const meshRefs = useRef<(THREE.Mesh | null)[]>([]);

  useFrame(() => {
    const p = scrollProgressRef.current;
    steps.forEach((step, idx) => {
      const m = meshRefs.current[idx];
      if (!m) return;
      const visible = p >= step.threshold;
      const targetScale = visible ? 1 : 0.001;
      m.scale.x = THREE.MathUtils.lerp(m.scale.x, targetScale, 0.16);
      m.scale.z = THREE.MathUtils.lerp(m.scale.z, targetScale, 0.16);
    });
  });

  return (
    <group>
      {steps.map((step, idx) => (
        <mesh
          key={idx}
          ref={(el) => {
            meshRefs.current[idx] = el;
          }}
          position={[step.x, 0.015, step.z]}
          rotation={[-Math.PI / 2, 0, step.isLeft ? 0.08 : -0.08]}
          scale={[0.001, 1, 0.001]}
        >
          <capsuleGeometry args={[0.075, 0.15, 4, 8]} />
          <meshStandardMaterial color="#78716C" opacity={0.4} transparent roughness={0.95} />
        </mesh>
      ))}
    </group>
  );
};

/* ============================================================
   LIGHTWEIGHT PROCEDURAL ROADSIDE TREE (0 KB NETWORK DOWNLOAD)
   ============================================================ */
const RealisticStreetTree: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  scale?: number;
}> = ({ position, rotationY = 0, scale = 1 }) => {
  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={[scale, scale, scale]}>
      {/* Textured Wooden Trunk */}
      <mesh position={[0, 1.8, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.22, 0.38, 3.6, 8]} />
        <meshStandardMaterial color="#4A3525" roughness={0.9} />
      </mesh>
      {/* Trunk Base Flare */}
      <mesh position={[0, 0.25, 0]} receiveShadow>
        <cylinderGeometry args={[0.38, 0.55, 0.5, 8]} />
        <meshStandardMaterial color="#3E2B1F" roughness={0.95} />
      </mesh>
      {/* Branches */}
      <group position={[0, 3.2, 0]}>
        <mesh position={[0.4, 0.3, 0.2]} rotation={[0.4, 0.2, -0.5]} castShadow>
          <cylinderGeometry args={[0.08, 0.16, 1.2, 6]} />
          <meshStandardMaterial color="#4A3525" roughness={0.9} />
        </mesh>
        <mesh position={[-0.4, 0.2, -0.3]} rotation={[-0.3, -0.4, 0.6]} castShadow>
          <cylinderGeometry args={[0.08, 0.15, 1.1, 6]} />
          <meshStandardMaterial color="#4A3525" roughness={0.9} />
        </mesh>
      </group>
      {/* Lush Layered Indian Roadside Canopy */}
      <group position={[0, 3.8, 0]}>
        <mesh position={[0, 0.6, 0]} castShadow>
          <dodecahedronGeometry args={[1.5, 1]} />
          <meshStandardMaterial color="#2E5A27" roughness={0.8} />
        </mesh>
        <mesh position={[0.3, 1.3, -0.2]} castShadow>
          <dodecahedronGeometry args={[1.1, 1]} />
          <meshStandardMaterial color="#3E6B32" roughness={0.75} />
        </mesh>
        <mesh position={[-0.7, 0.3, 0.5]} castShadow>
          <dodecahedronGeometry args={[1.0, 1]} />
          <meshStandardMaterial color="#274E20" roughness={0.85} />
        </mesh>
        <mesh position={[0.7, 0.2, -0.4]} castShadow>
          <dodecahedronGeometry args={[0.95, 1]} />
          <meshStandardMaterial color="#345E2A" roughness={0.8} />
        </mesh>
        <mesh position={[-0.3, 0.8, -0.6]} castShadow>
          <dodecahedronGeometry args={[0.85, 1]} />
          <meshStandardMaterial color="#4A7839" roughness={0.7} />
        </mesh>
      </group>
    </group>
  );
};

/* ============================================================
   PBR STREET ENVIRONMENT
   ============================================================ */
const RealisticStreetEnvironment: React.FC = () => {
  const [asphaltDiff, asphaltNor, asphaltRough, pavingDiff, pavingNor, pavingRough] = useTexture([
    '/textures/asphalt_diff.jpg',
    '/textures/asphalt_nor.jpg',
    '/textures/asphalt_rough.jpg',
    '/textures/paving_diff.jpg',
    '/textures/paving_nor.jpg',
    '/textures/paving_rough.jpg'
  ]);

  useEffect(() => {
    configureRepeatingTexture(asphaltDiff, 3, 32, true);
    configureRepeatingTexture(asphaltNor, 3, 32, false);
    configureRepeatingTexture(asphaltRough, 3, 32, false);
    configureRepeatingTexture(pavingDiff, 4, 34, true);
    configureRepeatingTexture(pavingNor, 4, 34, false);
    configureRepeatingTexture(pavingRough, 4, 34, false);
  }, [asphaltDiff, asphaltNor, asphaltRough, pavingDiff, pavingNor, pavingRough]);

  const laneDashes = useMemo(() => {
    const arr: number[] = [];
    for (let z = 14; z >= -72; z -= 4.2) arr.push(z);
    return arr;
  }, []);

  const streetLamps = useMemo(() => [-4, -20, -36, -52, -68], []);
  const trees = useMemo(() => [4, -18, -34, -50, -70], []);

  return (
    <group>
      {/* Main Asphalt Road */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -34]} receiveShadow>
        <planeGeometry args={[8.4, 110]} />
        <meshStandardMaterial
          map={asphaltDiff}
          normalMap={asphaltNor}
          roughnessMap={asphaltRough}
          roughness={0.82}
          metalness={0.08}
        />
      </mesh>

      {/* Weathered Center Lane Markings */}
      {laneDashes.map((z) => (
        <mesh key={z} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008, z]} receiveShadow>
          <planeGeometry args={[0.16, 2.0]} />
          <meshStandardMaterial color="#D97706" opacity={0.75} transparent roughness={0.9} />
        </mesh>
      ))}

      {/* Concrete Curbstones */}
      <mesh position={[-4.35, 0.09, -34]} receiveShadow castShadow>
        <boxGeometry args={[0.3, 0.18, 110]} />
        <meshStandardMaterial color="#A8A29E" roughness={0.9} />
      </mesh>
      <mesh position={[4.35, 0.09, -34]} receiveShadow castShadow>
        <boxGeometry args={[0.3, 0.18, 110]} />
        <meshStandardMaterial color="#A8A29E" roughness={0.9} />
      </mesh>

      {/* Cobblestone Sidewalks */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-11.5, 0.12, -34]} receiveShadow>
        <planeGeometry args={[14, 110]} />
        <meshStandardMaterial map={pavingDiff} normalMap={pavingNor} roughnessMap={pavingRough} roughness={0.85} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[11.5, 0.12, -34]} receiveShadow>
        <planeGeometry args={[14, 110]} />
        <meshStandardMaterial map={pavingDiff} normalMap={pavingNor} roughnessMap={pavingRough} roughness={0.85} />
      </mesh>

      {/* End-of-Road Market Plaza */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -82]} receiveShadow>
        <planeGeometry args={[38, 24]} />
        <meshStandardMaterial map={pavingDiff} normalMap={pavingNor} roughnessMap={pavingRough} roughness={0.85} />
      </mesh>

      {/* Cast-Iron Street Lamps */}
      {streetLamps.map((z, i) => {
        const side = i % 2 === 0 ? -4.7 : 4.7;
        const armDir = i % 2 === 0 ? 0.5 : -0.5;
        return (
          <group key={z} position={[side, 0.12, z]}>
            <mesh position={[0, 2.2, 0]} castShadow>
              <cylinderGeometry args={[0.07, 0.12, 4.4, 12]} />
              <meshStandardMaterial color="#27272A" metalness={0.7} roughness={0.4} />
            </mesh>
            <mesh position={[armDir, 4.35, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.04, 0.04, 1.0, 8]} />
              <meshStandardMaterial color="#27272A" metalness={0.7} roughness={0.4} />
            </mesh>
            <mesh position={[armDir * 1.9, 4.22, 0]}>
              <cylinderGeometry args={[0.16, 0.12, 0.18, 12]} />
              <meshStandardMaterial color="#FEF3C7" emissive="#F59E0B" emissiveIntensity={1.8} />
            </mesh>
          </group>
        );
      })}

      {/* Lush Roadside Trees */}
      {trees.map((z, i) => {
        const x = i % 2 === 0 ? 6.4 : -6.4;
        return (
          <RealisticStreetTree
            key={z}
            position={[x, 0.12, z]}
            rotationY={i * 1.3}
            scale={0.85}
          />
        );
      })}
    </group>
  );
};

/* ============================================================
   REAL 3D SHOPKEEPER (ReadyPlayerMe CC0 / Three.js Official)
   ============================================================ */
const RealisticShopkeeper: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  scale?: number;
}> = ({ position, rotationY = 0, scale = 0.94 }) => {
  const { scene } = useGLTF('/models/readyplayer.me.glb');
  const clonedScene = useMemo(() => {
    const c = cloneSkeleton(scene);
    c.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
    });
    return c;
  }, [scene]);

  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={[scale, scale, scale]}>
      <primitive object={clonedScene} />
    </group>
  );
};

/* ============================================================
   REAL 3D CUSTOMER (HVGirl CC0 / Three.js Rigged Character)
   ============================================================ */
const RealisticCustomer: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  animation?: 'Idle' | 'Walking';
}> = ({ position, rotationY = 0, animation = 'Idle' }) => {
  const { scene, animations } = useGLTF('/models/HVGirl.glb');
  const groupRef = useRef<THREE.Group>(null);
  const clonedScene = useMemo(() => {
    const c = cloneSkeleton(scene);
    c.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
    });
    return c;
  }, [scene]);

  const { actions } = useAnimations(animations, groupRef);

  useEffect(() => {
    const clip = actions[animation] || actions['Idle'];
    if (clip) {
      clip.reset().fadeIn(0.4).play();
      clip.timeScale = 0.7;
      return () => {
        clip.fadeOut(0.3);
      };
    }
  }, [actions, animation]);

  return (
    <group ref={groupRef} position={position} rotation={[0, rotationY, 0]} scale={[0.074, 0.074, 0.074]}>
      <primitive object={clonedScene} />
    </group>
  );
};

/* ============================================================
   REALISTIC SHOPFRONT WITH PENDULUM SIGN & PRODUCE IMPULSE PHYSICS
   ============================================================ */
interface RealisticShopProps {
  position: [number, number, number];
  rotationY: number;
  variant: 'cloth' | 'grocery' | 'vegetable';
  awningColor: string;
  hidePeople?: boolean;
  onInteract?: (label: string) => void;
}

const RealisticShopfront: React.FC<RealisticShopProps> = ({
  position,
  rotationY,
  variant,
  awningColor,
  hidePeople = false,
  onInteract
}) => {
  const [brickDiff, brickNor, brickRough, plasterDiff, plasterNor, woodDiff, woodNor] = useTexture([
    '/textures/brick_diff.jpg',
    '/textures/brick_nor.jpg',
    '/textures/brick_rough.jpg',
    '/textures/plaster_diff.jpg',
    '/textures/plaster_nor.jpg',
    '/textures/wood_diff.jpg',
    '/textures/wood_nor.jpg'
  ]);

  const { scene: diyaScene } = useGLTF('/models/polyhaven/brass_diya_lantern/brass_diya_lantern_1k.gltf');
  const { scene: brassPotScene } = useGLTF('/models/polyhaven/brass_pot_01/brass_pot_01_1k.gltf');
  const { scene: boxScene } = useGLTF('/models/polyhaven/cardboard_box_01/cardboard_box_01_1k.gltf');
  const { scene: barrelScene } = useGLTF('/models/polyhaven/barrel_03/barrel_03_1k.gltf');
  const { scene: potScene } = useGLTF('/models/polyhaven/ceramic_pot/ceramic_pot_1k.gltf');
  const { scene: lampScene } = useGLTF('/models/polyhaven/hanging_industrial_lamp/hanging_industrial_lamp_1k.gltf');

  useEffect(() => {
    configureRepeatingTexture(brickDiff, 2, 1.5, true);
    configureRepeatingTexture(brickNor, 2, 1.5, false);
    configureRepeatingTexture(brickRough, 2, 1.5, false);
    configureRepeatingTexture(plasterDiff, 2, 2, true);
    configureRepeatingTexture(plasterNor, 2, 2, false);
    configureRepeatingTexture(woodDiff, 1, 1, true);
    configureRepeatingTexture(woodNor, 1, 1, false);
  }, [brickDiff, brickNor, brickRough, plasterDiff, plasterNor, woodDiff, woodNor]);

  // Real Pendulum Physics State for Hanging Signboard: theta'' = -(g/L)*sin(theta) - d*theta'
  const signRef = useRef<THREE.Group>(null);
  const signTheta = useRef(0);
  const signOmega = useRef(0);

  // Rigid-Body Impulse + Gravity + Restitution Bounce State for Vegetable Produce
  const produceRefs = useRef<(THREE.Mesh | null)[]>([]);
  const producePhys = useRef(
    [0, 1, 2].map(() => ({ y: 0.15, vy: 0, rot: 0, vrot: 0 }))
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.04);

    // 1. Pendulum differential equation integration
    const windTorque = Math.sin(state.clock.elapsedTime * 1.4) * 0.15 + Math.cos(state.clock.elapsedTime * 2.9) * 0.06;
    const gOverL = 16.0;
    const damping = 1.6;
    const alpha = -gOverL * Math.sin(signTheta.current) - damping * signOmega.current + windTorque;
    signOmega.current += alpha * dt;
    signTheta.current += signOmega.current * dt;

    if (signRef.current) {
      signRef.current.rotation.z = signTheta.current;
    }

    // 2. Produce rigid-body gravity + bounce integration
    if (variant === 'vegetable') {
      const gravity = -12.5;
      const floorY = 0.15;
      const restitution = 0.45;
      producePhys.current.forEach((p, idx) => {
        if (p.y > floorY || Math.abs(p.vy) > 0.01) {
          p.vy += gravity * dt;
          p.y += p.vy * dt;
          p.rot += p.vrot * dt;
          if (p.y <= floorY) {
            p.y = floorY;
            p.vy = -p.vy * restitution;
            p.vrot *= 0.6;
            if (Math.abs(p.vy) < 0.08) {
              p.vy = 0;
              p.vrot = 0;
            }
          }
          const mesh = produceRefs.current[idx];
          if (mesh) {
            mesh.position.y = p.y;
            mesh.rotation.x = p.rot;
            mesh.rotation.z = p.rot * 0.7;
          }
        }
      });
    }
  });

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Ground Floor Brick Facade with True 1.7m Recessed Shop Opening */}
      {/* Back Room Wall (z = -2.3 to +0.6) */}
      <mesh position={[0, 1.75, -0.85]} castShadow receiveShadow>
        <boxGeometry args={[6.4, 3.5, 2.9]} />
        <meshStandardMaterial map={brickDiff} normalMap={brickNor} roughnessMap={brickRough} roughness={0.85} />
      </mesh>
      {/* Left Brick Pillar */}
      <mesh position={[-2.7, 1.75, 1.45]} castShadow receiveShadow>
        <boxGeometry args={[1.0, 3.5, 1.7]} />
        <meshStandardMaterial map={brickDiff} normalMap={brickNor} roughnessMap={brickRough} roughness={0.85} />
      </mesh>
      {/* Right Brick Pillar */}
      <mesh position={[2.7, 1.75, 1.45]} castShadow receiveShadow>
        <boxGeometry args={[1.0, 3.5, 1.7]} />
        <meshStandardMaterial map={brickDiff} normalMap={brickNor} roughnessMap={brickRough} roughness={0.85} />
      </mesh>
      {/* Top Brick Lintel */}
      <mesh position={[0, 3.15, 1.45]} castShadow receiveShadow>
        <boxGeometry args={[4.4, 0.7, 1.7]} />
        <meshStandardMaterial map={brickDiff} normalMap={brickNor} roughnessMap={brickRough} roughness={0.85} />
      </mesh>

      {/* Interior Room Floor, Back Wall & Side Walls */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 1.45]} receiveShadow>
        <planeGeometry args={[4.4, 1.7]} />
        <meshStandardMaterial map={woodDiff} color="#8D6E63" roughness={0.8} />
      </mesh>
      <mesh position={[0, 1.4, 0.62]} receiveShadow>
        <planeGeometry args={[4.4, 2.8]} />
        <meshStandardMaterial map={plasterDiff} color="#F5EFE6" roughness={0.9} />
      </mesh>
      <mesh position={[-2.18, 1.4, 1.45]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[1.7, 2.8]} />
        <meshStandardMaterial map={plasterDiff} color="#EFE8DC" roughness={0.9} />
      </mesh>
      <mesh position={[2.18, 1.4, 1.45]} rotation={[0, -Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[1.7, 2.8]} />
        <meshStandardMaterial map={plasterDiff} color="#EFE8DC" roughness={0.9} />
      </mesh>

      {/* Upper Story Weathered Plaster */}
      <mesh position={[0, 5.0, 0]} castShadow receiveShadow>
        <boxGeometry args={[6.5, 3.0, 4.7]} />
        <meshStandardMaterial
          map={plasterDiff}
          normalMap={plasterNor}
          color={variant === 'cloth' ? '#F5EFE6' : variant === 'grocery' ? '#EFE8DC' : '#F3EDE2'}
          roughness={0.9}
        />
      </mesh>

      {/* Concrete Cornice & Roof Parapet */}
      <mesh position={[0, 6.6, 0]} castShadow>
        <boxGeometry args={[6.8, 0.35, 5.0]} />
        <meshStandardMaterial color="#D6D3CD" roughness={0.88} />
      </mesh>

      {/* Upper Story Window Frames */}
      {[-1.6, 1.6].map((wx) => (
        <group key={wx} position={[wx, 5.0, 2.38]}>
          <mesh>
            <boxGeometry args={[1.2, 1.4, 0.12]} />
            <meshStandardMaterial map={woodDiff} color="#4A3525" roughness={0.8} />
          </mesh>
          <mesh position={[0, 0, 0.05]}>
            <planeGeometry args={[0.95, 1.15]} />
            <meshStandardMaterial color="#18181B" metalness={0.8} roughness={0.12} />
          </mesh>
        </group>
      ))}

      {/* Rolled-up Metal Shutter Housing */}
      <mesh position={[0, 3.15, 2.4]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.22, 0.22, 4.6, 16]} />
        <meshStandardMaterial color="#71717A" metalness={0.55} roughness={0.45} />
      </mesh>

      {/* Warm Interior Shop Light + Hanging Industrial Lamp */}
      <pointLight position={[0, 2.45, 1.5]} intensity={4.2} distance={8} color="#FDE68A" />
      <primitive object={lampScene.clone(true)} position={[0, 2.8, 2.75]} scale={[1.1, 1.1, 1.1]} />

      {/* Subtle Clear Storefront Glass Frame */}
      <mesh position={[0, 1.4, 2.28]}>
        <planeGeometry args={[4.4, 2.8]} />
        <meshStandardMaterial color="#FFFBEB" transparent opacity={0.1} roughness={0.08} metalness={0.2} depthWrite={false} />
      </mesh>

      {/* ========================================================
          REALISTIC 3D INTERIOR MERCHANDISE (Visible From Street!)
          ======================================================== */}
      {variant === 'cloth' && (
        <group>
          {/* Back-wall Teak Shelving Unit */}
          <mesh position={[-0.5, 1.35, 0.85]} castShadow>
            <boxGeometry args={[2.8, 2.3, 0.42]} />
            <meshStandardMaterial map={woodDiff} color="#5C4033" roughness={0.8} />
          </mesh>
          {/* 3 Shelf Planks + Folded Saree/Fabric Stacks */}
          {[0.65, 1.25, 1.85].map((sy, si) => (
            <group key={sy} position={[-0.5, sy, 0.92]}>
              <mesh>
                <boxGeometry args={[2.7, 0.06, 0.45]} />
                <meshStandardMaterial map={woodDiff} color="#3E2723" roughness={0.75} />
              </mesh>
              {[-1.0, -0.5, 0, 0.5, 1.0].map((fx, fi) => {
                const fabricPalette = ['#14532D', '#D97706', '#991B1B', '#F59E0B', '#065F46', '#B45309'];
                const color = fabricPalette[(si * 2 + fi) % fabricPalette.length];
                return (
                  <mesh key={fx} position={[fx, 0.14, 0.04]} castShadow>
                    <boxGeometry args={[0.38, 0.22, 0.34]} />
                    <meshStandardMaterial color={color} roughness={0.88} />
                  </mesh>
                );
              })}
            </group>
          ))}

          {/* Hanging Saree / Kurta Display Rail inside Shop */}
          <mesh position={[-0.4, 2.15, 1.65]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.025, 0.025, 2.6, 8]} />
            <meshStandardMaterial color="#71717A" metalness={0.85} roughness={0.25} />
          </mesh>
          {[-1.3, -0.9, -0.5, -0.1, 0.3, 0.7].map((hx, hi) => {
            const hangPalette = ['#991B1B', '#F59E0B', '#14532D', '#B45309', '#FEF3C7', '#166534'];
            return (
              <mesh key={hx} position={[hx, 1.55, 1.65]} castShadow>
                <boxGeometry args={[0.24, 1.15, 0.07]} />
                <meshStandardMaterial color={hangPalette[hi]} roughness={0.85} />
              </mesh>
            );
          })}

          {/* Boutique Mannequin Stand on Right Side */}
          <group position={[1.45, 0, 1.55]}>
            <mesh position={[0, 0.45, 0]}>
              <cylinderGeometry args={[0.03, 0.16, 0.9, 10]} />
              <meshStandardMaterial color="#27272A" metalness={0.7} />
            </mesh>
            <mesh position={[0, 1.15, 0]} castShadow>
              <capsuleGeometry args={[0.17, 0.42, 8, 12]} />
              <meshStandardMaterial color="#B45309" roughness={0.8} />
            </mesh>
            <mesh position={[0, 1.35, 0.08]} rotation={[0.2, 0, 0.25]}>
              <boxGeometry args={[0.14, 0.75, 0.14]} />
              <meshStandardMaterial color="#14532D" roughness={0.85} />
            </mesh>
          </group>
        </group>
      )}

      {variant === 'grocery' && (
        <group>
          {/* 4-Tier Kirana Wall Shelving */}
          <mesh position={[0, 1.35, 0.82]} castShadow>
            <boxGeometry args={[3.8, 2.4, 0.38]} />
            <meshStandardMaterial map={woodDiff} color="#6E4720" roughness={0.85} />
          </mesh>
          {[0.55, 1.1, 1.65, 2.15].map((sy, si) => (
            <group key={sy} position={[0, sy, 0.92]}>
              <mesh>
                <boxGeometry args={[3.7, 0.05, 0.42]} />
                <meshStandardMaterial map={woodDiff} color="#4A3525" roughness={0.8} />
              </mesh>
              {[-1.5, -1.0, -0.5, 0, 0.5, 1.0, 1.5].map((gx, gi) => {
                const kiranaColors = ['#F59E0B', '#14532D', '#DC2626', '#FEF3C7', '#B45309', '#15803D', '#D97706'];
                const isCylinder = (si + gi) % 2 === 0;
                return isCylinder ? (
                  <mesh key={gx} position={[gx, 0.16, 0.02]} castShadow>
                    <cylinderGeometry args={[0.1, 0.1, 0.26, 10]} />
                    <meshStandardMaterial color={kiranaColors[(si + gi) % kiranaColors.length]} roughness={0.4} />
                  </mesh>
                ) : (
                  <mesh key={gx} position={[gx, 0.15, 0.02]} castShadow>
                    <boxGeometry args={[0.24, 0.24, 0.2]} />
                    <meshStandardMaterial color={kiranaColors[(si + gi) % kiranaColors.length]} roughness={0.7} />
                  </mesh>
                );
              })}
            </group>
          ))}

          {/* Classic Indian Kirana Hanging Snack/Masala Sachet Strips at Entrance */}
          {[-1.7, -1.2, 1.2, 1.7].map((sx, idx) => (
            <group key={sx} position={[sx, 2.1, 2.05]}>
              {[0, -0.24, -0.48, -0.72].map((sy, yi) => (
                <mesh key={sy} position={[0, sy, 0]}>
                  <boxGeometry args={[0.16, 0.2, 0.04]} />
                  <meshStandardMaterial color={(idx + yi) % 2 === 0 ? '#F59E0B' : '#DC2626'} roughness={0.45} />
                </mesh>
              ))}
            </group>
          ))}
        </group>
      )}

      {variant === 'vegetable' && (
        <group>
          {/* Slanted Wooden Produce Display Racks Inside */}
          <mesh position={[0, 1.0, 1.05]} rotation={[0.25, 0, 0]} castShadow>
            <boxGeometry args={[3.6, 0.12, 1.1]} />
            <meshStandardMaterial map={woodDiff} color="#8B5A2B" roughness={0.85} />
          </mesh>
          <mesh position={[0, 1.75, 0.85]} rotation={[0.2, 0, 0]} castShadow>
            <boxGeometry args={[3.6, 0.1, 0.8]} />
            <meshStandardMaterial map={woodDiff} color="#6E4720" roughness={0.85} />
          </mesh>
          {/* Interior Produce Crates */}
          {[-1.2, -0.4, 0.4, 1.2].map((vx, vi) => {
            const vegColors = ['#15803D', '#DC2626', '#F59E0B', '#166534'];
            return (
              <group key={vx}>
                <mesh position={[vx, 1.18, 1.1]} castShadow>
                  <boxGeometry args={[0.62, 0.22, 0.48]} />
                  <meshStandardMaterial color="#A16207" roughness={0.9} />
                </mesh>
                <mesh position={[vx, 1.32, 1.1]} castShadow>
                  <sphereGeometry args={[0.2, 10, 8]} />
                  <meshStandardMaterial color={vegColors[vi]} roughness={0.6} />
                </mesh>
                <mesh position={[vx, 1.9, 0.88]} castShadow>
                  <sphereGeometry args={[0.18, 10, 8]} />
                  <meshStandardMaterial color={vegColors[(vi + 1) % 4]} roughness={0.6} />
                </mesh>
              </group>
            );
          })}
        </group>
      )}

      {/* Canvas Awning + Full-Height Grounded Steel Support Poles */}
      <group position={[0, 2.85, 3.05]} rotation={[0.28, 0, 0]}>
        <mesh castShadow>
          <boxGeometry args={[5.2, 0.08, 1.5]} />
          <meshStandardMaterial color={awningColor} roughness={0.85} />
        </mesh>
      </group>
      {[-2.25, 2.25].map((px) => (
        <group key={px} position={[px, 0, 3.66]}>
          {/* Vertical Galvanized Steel Pole (from awning underside y=2.64 down to ground y=-0.12) */}
          <mesh position={[0, 1.26, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.038, 0.042, 2.76, 12]} />
            <meshStandardMaterial color="#3F3F46" metalness={0.8} roughness={0.32} />
          </mesh>
          {/* Top Awning Mounting Bracket */}
          <mesh position={[0, 2.63, 0]}>
            <cylinderGeometry args={[0.06, 0.055, 0.07, 12]} />
            <meshStandardMaterial color="#18181B" metalness={0.75} roughness={0.35} />
          </mesh>
          {/* Ground Bolted Iron Base Flange */}
          <mesh position={[0, -0.1, 0]} receiveShadow>
            <cylinderGeometry args={[0.085, 0.095, 0.04, 14]} />
            <meshStandardMaterial color="#27272A" metalness={0.75} roughness={0.4} />
          </mesh>
        </group>
      ))}

      {/* Physics-Driven Hanging Wooden Signboard + Brass Diya Lantern */}
      <group
        ref={signRef}
        position={[2.5, 3.3, 2.85]}
        onPointerOver={(e) => {
          e.stopPropagation();
          signOmega.current += 3.2;
        }}
      >
        <mesh>
          <cylinderGeometry args={[0.02, 0.02, 0.6, 8]} />
          <meshStandardMaterial color="#27272A" metalness={0.7} />
        </mesh>
        <mesh position={[0, -0.45, 0]} castShadow>
          <boxGeometry args={[1.15, 0.58, 0.08]} />
          <meshStandardMaterial map={woodDiff} normalMap={woodNor} color="#14532D" roughness={0.75} />
        </mesh>
        <primitive object={diyaScene.clone(true)} position={[0, -1.05, 0.15]} scale={[1.6, 1.6, 1.6]} />
      </group>

      {/* Variant-Specific Real Poly Haven Scanned Props */}
      {variant === 'cloth' && (
        <group position={[0, 0.12, 2.9]}>
          <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
            <boxGeometry args={[3.4, 0.9, 0.85]} />
            <meshStandardMaterial map={woodDiff} normalMap={woodNor} roughness={0.75} />
          </mesh>
          {[-1.1, -0.55, 0, 0.55, 1.1].map((fx, idx) => {
            const colors = ['#14532D', '#B45309', '#991B1B', '#D97706', '#065F46'];
            return (
              <mesh key={fx} position={[fx, 1.05, 0]} rotation={[0, 0, 0.15]} castShadow>
                <cylinderGeometry args={[0.14, 0.14, 0.72, 14]} />
                <meshStandardMaterial color={colors[idx]} roughness={0.85} />
              </mesh>
            );
          })}
          <primitive object={brassPotScene.clone(true)} position={[-2.2, 0, 0.2]} scale={[1.8, 1.8, 1.8]} />
        </group>
      )}

      {variant === 'grocery' && (
        <group position={[0, 0.12, 3.0]}>
          <primitive object={barrelScene.clone(true)} position={[-1.6, 0, 0.1]} scale={[1.1, 1.1, 1.1]} />
          <primitive object={boxScene.clone(true)} position={[-0.6, 0, 0.25]} scale={[1.25, 1.25, 1.25]} />
          <primitive object={boxScene.clone(true)} position={[-0.55, 0.45, 0.2]} rotation={[0, 0.25, 0]} scale={[1.05, 1.05, 1.05]} />
          <primitive object={potScene.clone(true)} position={[1.4, 0, 0.15]} scale={[1.6, 1.6, 1.6]} />
          <primitive object={brassPotScene.clone(true)} position={[0.7, 0, 0.2]} scale={[1.6, 1.6, 1.6]} />
        </group>
      )}

      {variant === 'vegetable' && (
        <group
          position={[0, 0.12, 3.15]}
          onClick={(e) => {
            e.stopPropagation();
            producePhys.current.forEach((p, idx) => {
              p.vy = 2.8 + idx * 0.45;
              p.vrot = (idx % 2 === 0 ? 1 : -1) * 5.0;
            });
            onInteract?.('Fresh Produce Impulse');
          }}
        >
          {/* 4-Wheeled Wooden Thela Cart Bed & Enclosing Rim */}
          <mesh position={[0, 0.72, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.8, 0.22, 1.35]} />
            <meshStandardMaterial map={woodDiff} normalMap={woodNor} color="#8B5A2B" roughness={0.85} />
          </mesh>
          <mesh position={[0, 0.92, 0.64]} castShadow>
            <boxGeometry args={[2.8, 0.18, 0.08]} />
            <meshStandardMaterial map={woodDiff} color="#6E4720" roughness={0.85} />
          </mesh>
          <mesh position={[0, 0.92, -0.64]} castShadow>
            <boxGeometry args={[2.8, 0.18, 0.08]} />
            <meshStandardMaterial map={woodDiff} color="#6E4720" roughness={0.85} />
          </mesh>
          <mesh position={[-1.38, 0.92, 0]} castShadow>
            <boxGeometry args={[0.08, 0.18, 1.2]} />
            <meshStandardMaterial map={woodDiff} color="#6E4720" roughness={0.85} />
          </mesh>
          <mesh position={[1.38, 0.92, 0]} castShadow>
            <boxGeometry args={[0.08, 0.18, 1.2]} />
            <meshStandardMaterial map={woodDiff} color="#6E4720" roughness={0.85} />
          </mesh>

          {/* Sturdy Grounded Vertical Timber Support Stands (Reaching Pavement at y = -0.12) */}
          {[
            [-1.15, 0.58],
            [1.15, 0.58],
            [-1.15, -0.58],
            [1.15, -0.58]
          ].map(([sx, sz], sIdx) => (
            <group key={sIdx} position={[sx, 0, sz]}>
              {/* Main Vertical Wooden Leg Post */}
              <mesh position={[0, 0.245, 0]} castShadow receiveShadow>
                <boxGeometry args={[0.09, 0.73, 0.09]} />
                <meshStandardMaterial map={woodDiff} color="#5C4033" roughness={0.88} />
              </mesh>
              {/* Ground Rest Base Flange / Iron Shoe */}
              <mesh position={[0, -0.1, 0]} receiveShadow>
                <boxGeometry args={[0.13, 0.04, 0.13]} />
                <meshStandardMaterial color="#27272A" metalness={0.7} roughness={0.4} />
              </mesh>
            </group>
          ))}

          {/* Horizontal Undercarriage Chassis Reinforcing Tie Beams */}
          <mesh position={[0, 0.18, 0.58]} castShadow>
            <boxGeometry args={[2.34, 0.06, 0.06]} />
            <meshStandardMaterial map={woodDiff} color="#4A3525" roughness={0.88} />
          </mesh>
          <mesh position={[0, 0.18, -0.58]} castShadow>
            <boxGeometry args={[2.34, 0.06, 0.06]} />
            <meshStandardMaterial map={woodDiff} color="#4A3525" roughness={0.88} />
          </mesh>
          <mesh position={[-1.15, 0.18, 0]} castShadow>
            <boxGeometry args={[0.06, 0.06, 1.12]} />
            <meshStandardMaterial map={woodDiff} color="#4A3525" roughness={0.88} />
          </mesh>
          <mesh position={[1.15, 0.18, 0]} castShadow>
            <boxGeometry args={[0.06, 0.06, 1.12]} />
            <meshStandardMaterial map={woodDiff} color="#4A3525" roughness={0.88} />
          </mesh>

          {/* Solid Steel Axle Rods connecting left-to-right wheels */}
          {[-0.58, 0.58].map((az, ai) => (
            <mesh key={ai} position={[0, 0.18, az]} rotation={[0, 0, Math.PI / 2]} castShadow>
              <cylinderGeometry args={[0.022, 0.022, 2.58, 10]} />
              <meshStandardMaterial color="#3F3F46" metalness={0.85} roughness={0.3} />
            </mesh>
          ))}

          {/* Upright Standing Vertical Spoked Thela Wheels */}
          {[
            [-1.24, 0.58],
            [1.24, 0.58],
            [-1.24, -0.58],
            [1.24, -0.58]
          ].map(([wx, wz], idx) => (
            <group key={idx} position={[wx, 0.18, wz]}>
              {/* Outer Wheel Tire Rim (Vertical YZ Plane) */}
              <mesh rotation={[0, Math.PI / 2, 0]} castShadow>
                <torusGeometry args={[0.28, 0.038, 12, 24]} />
                <meshStandardMaterial color="#18181B" metalness={0.5} roughness={0.7} />
              </mesh>
              {/* Center Wheel Hub */}
              <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
                <cylinderGeometry args={[0.055, 0.055, 0.08, 12]} />
                <meshStandardMaterial color="#27272A" metalness={0.8} roughness={0.35} />
              </mesh>
              {/* Crossed Wood/Steel Spokes */}
              <mesh rotation={[0, Math.PI / 2, 0]}>
                <cylinderGeometry args={[0.01, 0.01, 0.52, 6]} />
                <meshStandardMaterial color="#71717A" metalness={0.7} />
              </mesh>
              <mesh rotation={[0, Math.PI / 2, Math.PI / 2]}>
                <cylinderGeometry args={[0.01, 0.01, 0.52, 6]} />
                <meshStandardMaterial color="#71717A" metalness={0.7} />
              </mesh>
            </group>
          ))}

          {/* Baskets + Physics-Simulated Produce */}
          {[-0.85, 0, 0.85].map((bx, idx) => {
            const produceColors = ['#15803D', '#DC2626', '#F59E0B'];
            return (
              <group key={bx} position={[bx, 0.9, 0]}>
                <mesh castShadow>
                  <cylinderGeometry args={[0.36, 0.28, 0.24, 14]} />
                  <meshStandardMaterial color="#A16207" roughness={0.92} />
                </mesh>
                <mesh
                  ref={(el) => {
                    produceRefs.current[idx] = el;
                  }}
                  position={[0, 0.15, 0]}
                  castShadow
                >
                  <sphereGeometry args={[0.24, 14, 12]} />
                  <meshStandardMaterial color={produceColors[idx]} roughness={0.55} />
                </mesh>
              </group>
            );
          })}
        </group>
      )}

      {/* Real 3D People: Authentic Shopkeeper & Customer at Store */}
      {!hidePeople && variant === 'cloth' && (
        <>
          {/* Laxmi Textiles Shopkeeper behind counter */}
          <RealisticShopkeeper position={[0.2, 0, 2.05]} rotationY={0} />
          {/* Customer browsing sarees on the sidewalk */}
          <RealisticCustomer position={[-1.2, 0, 4.0]} rotationY={-2.6} />
        </>
      )}

      {!hidePeople && variant === 'grocery' && (
        <>
          {/* Deshmukh Kirana Shopkeeper behind counter */}
          <RealisticShopkeeper position={[0.3, 0, 2.1]} rotationY={0.1} />
          {/* Customer purchasing groceries */}
          <RealisticCustomer position={[-1.1, 0, 4.1]} rotationY={-2.5} />
        </>
      )}

      {!hidePeople && variant === 'vegetable' && (
        <>
          {/* Patil Fresh Produce Vendor beside the thela cart */}
          <RealisticShopkeeper position={[1.8, 0, 3.2]} rotationY={-0.6} />
          {/* Shopper picking vegetables from the crates */}
          <RealisticCustomer position={[-1.5, 0, 3.6]} rotationY={-2.2} />
        </>
      )}
    </group>
  );
};

/* ============================================================
   AUTHENTIC INDIAN RESIDENTIAL HOME (Creator Priya D.'s House)
   Replaces commercial store with authentic Indian residential facade
   ============================================================ */
const RealisticResidentialHome: React.FC<{
  position: [number, number, number];
  rotationY?: number;
}> = ({ position, rotationY = 0 }) => {
  const [brickDiff, brickNor, brickRough, plasterDiff, plasterNor, woodDiff, woodNor] = useTexture([
    '/textures/brick_diff.jpg',
    '/textures/brick_nor.jpg',
    '/textures/brick_rough.jpg',
    '/textures/plaster_diff.jpg',
    '/textures/plaster_nor.jpg',
    '/textures/wood_diff.jpg',
    '/textures/wood_nor.jpg'
  ]);

  const { scene: potScene } = useGLTF('/models/polyhaven/ceramic_pot/ceramic_pot_1k.gltf');
  const { scene: lampScene } = useGLTF('/models/polyhaven/hanging_industrial_lamp/hanging_industrial_lamp_1k.gltf');

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* 2-Story Residential Building Envelope */}
      <mesh position={[0, 3.25, 0]} castShadow receiveShadow>
        <boxGeometry args={[6.5, 6.5, 4.7]} />
        <meshStandardMaterial map={plasterDiff} normalMap={plasterNor} color="#F6F1EA" roughness={0.9} />
      </mesh>

      {/* Concrete Roof Parapet & Coping */}
      <mesh position={[0, 6.6, 0]} castShadow>
        <boxGeometry args={[6.8, 0.35, 5.0]} />
        <meshStandardMaterial color="#D6D3CD" roughness={0.88} />
      </mesh>

      {/* Ground Floor Brick Wainscoting Plinth */}
      <mesh position={[0, 0.55, 2.37]} castShadow receiveShadow>
        <boxGeometry args={[6.4, 1.1, 0.08]} />
        <meshStandardMaterial map={brickDiff} normalMap={brickNor} roughnessMap={brickRough} roughness={0.85} />
      </mesh>

      {/* Upper Story Residential Windows with Shutters & Iron Grills */}
      {[-1.6, 1.6].map((wx) => (
        <group key={wx} position={[wx, 5.0, 2.38]}>
          <mesh castShadow>
            <boxGeometry args={[1.2, 1.4, 0.12]} />
            <meshStandardMaterial map={woodDiff} color="#4A3525" roughness={0.8} />
          </mesh>
          <mesh position={[0, 0, 0.05]}>
            <planeGeometry args={[0.95, 1.15]} />
            <meshStandardMaterial color="#18181B" metalness={0.7} roughness={0.2} />
          </mesh>
          {[-0.3, 0, 0.3].map((bx) => (
            <mesh key={bx} position={[bx, 0, 0.07]}>
              <cylinderGeometry args={[0.012, 0.012, 1.15, 6]} />
              <meshStandardMaterial color="#27272A" metalness={0.8} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Upper Story Small Decorative Iron Balcony Railing */}
      <group position={[0, 4.15, 2.45]}>
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[1.8, 0.04, 0.04]} />
          <meshStandardMaterial color="#18181B" metalness={0.8} />
        </mesh>
        <mesh position={[0, -0.45, 0]}>
          <boxGeometry args={[1.8, 0.04, 0.04]} />
          <meshStandardMaterial color="#18181B" metalness={0.8} />
        </mesh>
        {[-0.8, -0.4, 0, 0.4, 0.8].map((rx) => (
          <mesh key={rx} position={[rx, -0.22, 0]}>
            <cylinderGeometry args={[0.012, 0.012, 0.45, 6]} />
            <meshStandardMaterial color="#18181B" metalness={0.8} />
          </mesh>
        ))}
      </group>

      {/* ========================================================
          RESIDENTIAL FRONT ENTRANCE & VERANDAH (OTLA)
          ======================================================== */}
      {/* Raised Terracotta/Kota Stone Verandah Steps (Otla) */}
      <mesh position={[0, 0.08, 2.9]} castShadow receiveShadow>
        <boxGeometry args={[4.8, 0.16, 1.05]} />
        <meshStandardMaterial color="#A16207" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.22, 2.55]} castShadow receiveShadow>
        <boxGeometry args={[4.4, 0.16, 0.75]} />
        <meshStandardMaterial color="#854D0E" roughness={0.85} />
      </mesh>

      {/* Traditional White Chalk Rangoli on Threshold Step */}
      <mesh position={[0, 0.31, 2.48]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.12, 0.35, 32]} />
        <meshStandardMaterial color="#FFFFFF" transparent opacity={0.82} roughness={0.9} />
      </mesh>

      {/* Carved Teak Wood Main Residential Entrance Door */}
      <group position={[0, 1.45, 2.38]}>
        {/* Door Frame Architrave */}
        <mesh castShadow>
          <boxGeometry args={[1.35, 2.35, 0.14]} />
          <meshStandardMaterial map={woodDiff} color="#3E2723" roughness={0.8} />
        </mesh>
        {/* Double-Panel Teak Entrance Door */}
        <mesh position={[0, 0, 0.04]} castShadow>
          <boxGeometry args={[1.18, 2.18, 0.06]} />
          <meshStandardMaterial map={woodDiff} normalMap={woodNor} color="#4A2E18" roughness={0.75} />
        </mesh>
        {/* Center Vertical Door Seam Molding */}
        <mesh position={[0, 0, 0.08]}>
          <boxGeometry args={[0.04, 2.16, 0.03]} />
          <meshStandardMaterial color="#2B1810" roughness={0.7} />
        </mesh>
        {/* Polished Brass Door Handles & Traditional Knockers */}
        <mesh position={[-0.14, -0.05, 0.09]}>
          <torusGeometry args={[0.035, 0.008, 8, 16]} />
          <meshStandardMaterial color="#D97706" metalness={0.9} roughness={0.25} />
        </mesh>
        <mesh position={[0.14, -0.05, 0.09]}>
          <torusGeometry args={[0.035, 0.008, 8, 16]} />
          <meshStandardMaterial color="#D97706" metalness={0.9} roughness={0.25} />
        </mesh>
        {/* Auspicious Festive Marigold & Mango Leaf Toran across Lintel */}
        {[-0.45, -0.22, 0, 0.22, 0.45].map((tx, ti) => (
          <group key={tx} position={[tx, 1.08, 0.08]}>
            <mesh>
              <sphereGeometry args={[0.032, 8, 8]} />
              <meshStandardMaterial color={ti % 2 === 0 ? '#F59E0B' : '#15803D'} roughness={0.6} />
            </mesh>
            <mesh position={[0, -0.045, 0]}>
              <coneGeometry args={[0.024, 0.05, 6]} />
              <meshStandardMaterial color={ti % 2 === 0 ? '#D97706' : '#166534'} roughness={0.6} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Brass Home Nameplate & Doorbell on Wall */}
      <group position={[0.85, 1.55, 2.42]}>
        <mesh castShadow>
          <boxGeometry args={[0.28, 0.15, 0.02]} />
          <meshStandardMaterial color="#D97706" metalness={0.85} roughness={0.25} />
        </mesh>
        {/* Acrylic Name Inscription Plaque */}
        <mesh position={[0, 0, 0.012]}>
          <boxGeometry args={[0.25, 0.12, 0.008]} />
          <meshStandardMaterial color="#1C1917" roughness={0.3} />
        </mesh>
        {/* Doorbell Switch Button */}
        <mesh position={[0, -0.16, 0]}>
          <boxGeometry args={[0.07, 0.09, 0.02]} />
          <meshStandardMaterial color="#FAFAF9" roughness={0.4} />
        </mesh>
        <mesh position={[0, -0.16, 0.012]}>
          <cylinderGeometry args={[0.016, 0.016, 0.01, 10]} />
          <meshStandardMaterial color="#D97706" emissive="#F59E0B" emissiveIntensity={0.4} />
        </mesh>
      </group>

      {/* Left Ground Floor Residential Window with Iron Grills */}
      <group position={[-1.75, 1.6, 2.38]}>
        <mesh castShadow>
          <boxGeometry args={[1.1, 1.35, 0.1]} />
          <meshStandardMaterial map={woodDiff} color="#4A3525" roughness={0.8} />
        </mesh>
        {/* Glass with warm cream linen curtains visible inside */}
        <mesh position={[0, 0, 0.02]}>
          <planeGeometry args={[0.9, 1.15]} />
          <meshStandardMaterial color="#FEF3C7" roughness={0.5} />
        </mesh>
        {/* Vertical Wrought Iron Security Grills */}
        {[-0.32, -0.16, 0, 0.16, 0.32].map((gx) => (
          <mesh key={gx} position={[gx, 0, 0.06]}>
            <cylinderGeometry args={[0.012, 0.012, 1.15, 8]} />
            <meshStandardMaterial color="#27272A" metalness={0.8} roughness={0.35} />
          </mesh>
        ))}
      </group>

      {/* Right Ground Floor Residential Window with Iron Grills */}
      <group position={[1.75, 1.6, 2.38]}>
        <mesh castShadow>
          <boxGeometry args={[1.1, 1.35, 0.1]} />
          <meshStandardMaterial map={woodDiff} color="#4A3525" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0, 0.02]}>
          <planeGeometry args={[0.9, 1.15]} />
          <meshStandardMaterial color="#FEF3C7" roughness={0.5} />
        </mesh>
        {[-0.32, -0.16, 0, 0.16, 0.32].map((gx) => (
          <mesh key={gx} position={[gx, 0, 0.06]}>
            <cylinderGeometry args={[0.012, 0.012, 1.15, 8]} />
            <meshStandardMaterial color="#27272A" metalness={0.8} roughness={0.35} />
          </mesh>
        ))}
      </group>

      {/* Traditional Mangalore Terracotta Clay-Tile Weather Shade (Chhajja) */}
      <group position={[0, 2.88, 2.92]} rotation={[0.26, 0, 0]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[4.8, 0.08, 1.15]} />
          <meshStandardMaterial color="#A8422B" roughness={0.85} />
        </mesh>
        {/* Decorative Scalloped Front Ridge Trim */}
        <mesh position={[0, -0.04, 0.58]}>
          <boxGeometry args={[4.8, 0.06, 0.04]} />
          <meshStandardMaterial color="#8C331B" roughness={0.8} />
        </mesh>
      </group>

      {/* Carved Wooden Wall Corbel Brackets supporting the Chhajja (No poles on ground!) */}
      {[-2.05, 2.05].map((cx) => (
        <mesh key={cx} position={[cx, 2.58, 2.65]} rotation={[-0.45, 0, 0]} castShadow>
          <boxGeometry args={[0.09, 0.52, 0.09]} />
          <meshStandardMaterial map={woodDiff} color="#3E2723" roughness={0.8} />
        </mesh>
      ))}

      {/* Cozy Brass Residential Porch Lamp above Door */}
      <group position={[0, 2.76, 2.58]}>
        <primitive object={lampScene.clone(true)} scale={[0.85, 0.85, 0.85]} />
        <pointLight color="#FDE68A" intensity={1.8} distance={5} />
      </group>

      {/* ========================================================
          RESIDENTIAL PORCH HOME ACCENTS (No commercial shop stuff!)
          ======================================================== */}
      {/* Traditional Indian Tulsi Vrindavan Planter on Porch */}
      <group position={[-1.75, 0.32, 2.85]}>
        {/* Tiered Terracotta Stone Base */}
        <mesh position={[0, 0.12, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.34, 0.24, 0.34]} />
          <meshStandardMaterial color="#B45309" roughness={0.88} />
        </mesh>
        <mesh position={[0, 0.26, 0]} castShadow>
          <boxGeometry args={[0.38, 0.05, 0.38]} />
          <meshStandardMaterial color="#92400E" roughness={0.85} />
        </mesh>
        {/* Sacred Tulsi Holy Basil Leaves */}
        <mesh position={[0, 0.38, 0]} castShadow>
          <sphereGeometry args={[0.15, 10, 8]} />
          <meshStandardMaterial color="#15803D" roughness={0.7} />
        </mesh>
      </group>

      {/* Glazed Ceramic Flower Pot with Green Foliage */}
      <group position={[-1.3, 0.16, 3.1]}>
        <primitive object={potScene.clone(true)} scale={[1.3, 1.3, 1.3]} />
        <mesh position={[0, 0.38, 0]} castShadow>
          <sphereGeometry args={[0.2, 10, 8]} />
          <meshStandardMaterial color="#166534" roughness={0.65} />
        </mesh>
      </group>

      {/* Wooden Residential Shoe Rack on the Side of Porch */}
      <group position={[1.75, 0.28, 2.75]}>
        <mesh position={[0, 0.14, 0]} castShadow>
          <boxGeometry args={[0.7, 0.28, 0.32]} />
          <meshStandardMaterial map={woodDiff} color="#5C4033" roughness={0.85} />
        </mesh>
        <mesh position={[0, 0.14, 0]}>
          <boxGeometry args={[0.66, 0.03, 0.3]} />
          <meshStandardMaterial map={woodDiff} color="#3E2723" roughness={0.8} />
        </mesh>
        {/* House Slippers / Sandals */}
        {[-0.18, 0.18].map((fx) => (
          <mesh key={fx} position={[fx, 0.3, 0]}>
            <capsuleGeometry args={[0.04, 0.12, 4, 8]} />
            <meshStandardMaterial color="#78350F" roughness={0.6} />
          </mesh>
        ))}
      </group>

      {/* Decorative Polished Brass Urli Bowl with Floating Petals */}
      <group position={[0.82, 0.23, 2.7]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.14, 0.1, 0.06, 16]} />
          <meshStandardMaterial color="#D97706" metalness={0.85} roughness={0.25} />
        </mesh>
        {/* Floating Flower Petals in Water */}
        <mesh position={[0, 0.03, 0]}>
          <cylinderGeometry args={[0.13, 0.13, 0.01, 16]} />
          <meshStandardMaterial color="#EC4899" roughness={0.4} />
        </mesh>
      </group>
    </group>
  );
};

/* ============================================================
   REAL RIGGED NANO CREATOR (Three.js MIT Michelle.glb) + TRIPOD
   ============================================================ */
const RealisticCreatorScene: React.FC<{ position: [number, number, number] }> = ({ position }) => {
  const { scene: michelleScene, animations: michelleAnims } = useGLTF('/models/Michelle.glb');
  const creatorGroupRef = useRef<THREE.Group>(null);
  const { actions, names } = useAnimations(michelleAnims, creatorGroupRef);
  const recDotRef = useRef<THREE.Mesh>(null);
  const socialRef = useRef<THREE.Group>(null);

  useEffect(() => {
    michelleScene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
    });
  }, [michelleScene]);

  useEffect(() => {
    if (names.length > 0 && actions[names[0]]) {
      const action = actions[names[0]]!;
      action.reset().fadeIn(0.4).play();
      action.timeScale = 0.55;
      return () => {
        action.fadeOut(0.3);
      };
    }
  }, [actions, names]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (recDotRef.current) {
      const mat = recDotRef.current.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = 0.8 + Math.sin(t * 5) * 0.6;
    }
    if (socialRef.current) {
      socialRef.current.position.y = Math.sin(t * 1.6) * 0.06;
    }
  });

  return (
    <group position={position}>
      {/* Authentic Indian Residential Home Facade behind Priya D. (Not a commercial store!) */}
      <RealisticResidentialHome position={[3.2, 0, -2]} rotationY={-Math.PI / 2} />

      <group ref={creatorGroupRef} position={[0, 0.12, 0.6]} rotation={[0, -0.55, 0]} scale={[1.0, 1.0, 1.0]}>
        <primitive object={michelleScene} />
      </group>

      {/* Precision Telescopic Aluminum Tripod + Smartphone + Ring Light */}
      <group position={[-1.15, 0.12, 1.4]} rotation={[0, 0.45, 0]}>
        {/* 3 Telescopic Legs with Flip-Lock Collars, Spreader Struts & Rubber Feet */}
        {[0, (2 * Math.PI) / 3, (4 * Math.PI) / 3].map((angle, idx) => {
          const top = new THREE.Vector3(Math.cos(angle) * 0.055, 1.08, Math.sin(angle) * 0.055);
          const mid = new THREE.Vector3(Math.cos(angle) * 0.24, 0.56, Math.sin(angle) * 0.24);
          const foot = new THREE.Vector3(Math.cos(angle) * 0.42, 0.02, Math.sin(angle) * 0.42);
          const strutTarget = new THREE.Vector3(0, 0.52, 0);

          const makeSegment = (a: THREE.Vector3, b: THREE.Vector3) => {
            const center = a.clone().add(b).multiplyScalar(0.5);
            const dir = b.clone().sub(a);
            const len = dir.length();
            const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
            return { center, len, quat };
          };

          const upper = makeSegment(top, mid);
          const lower = makeSegment(mid, foot);
          const strut = makeSegment(mid, strutTarget);

          return (
            <group key={idx}>
              {/* Upper Anodized Aluminum Tube */}
              <mesh position={upper.center} quaternion={upper.quat} castShadow>
                <cylinderGeometry args={[0.02, 0.018, upper.len, 10]} />
                <meshStandardMaterial color="#3F3F46" metalness={0.85} roughness={0.28} />
              </mesh>
              {/* Flip-Lock Collar */}
              <mesh position={mid} quaternion={upper.quat} castShadow>
                <cylinderGeometry args={[0.026, 0.026, 0.05, 10]} />
                <meshStandardMaterial color="#18181B" roughness={0.6} />
              </mesh>
              {/* Lower Brushed Aluminum Telescopic Tube */}
              <mesh position={lower.center} quaternion={lower.quat} castShadow>
                <cylinderGeometry args={[0.014, 0.012, lower.len, 10]} />
                <meshStandardMaterial color="#71717A" metalness={0.9} roughness={0.22} />
              </mesh>
              {/* Mid-Level Spreader Strut */}
              <mesh position={strut.center} quaternion={strut.quat}>
                <cylinderGeometry args={[0.008, 0.008, strut.len, 8]} />
                <meshStandardMaterial color="#27272A" metalness={0.75} roughness={0.35} />
              </mesh>
              {/* Non-Slip Rubber Foot */}
              <mesh position={foot} castShadow>
                <sphereGeometry args={[0.024, 10, 10]} />
                <meshStandardMaterial color="#09090B" roughness={0.92} />
              </mesh>
            </group>
          );
        })}

        {/* Central Spider Hub & Spreader Ring */}
        <mesh position={[0, 1.09, 0]} castShadow>
          <cylinderGeometry args={[0.075, 0.075, 0.06, 16]} />
          <meshStandardMaterial color="#18181B" metalness={0.75} roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.52, 0]}>
          <cylinderGeometry args={[0.032, 0.032, 0.04, 12]} />
          <meshStandardMaterial color="#18181B" roughness={0.5} />
        </mesh>

        {/* Center Elevation Column + Locking Knob */}
        <mesh position={[0, 1.18, 0]} castShadow>
          <cylinderGeometry args={[0.018, 0.018, 0.36, 12]} />
          <meshStandardMaterial color="#52525B" metalness={0.9} roughness={0.22} />
        </mesh>
        <mesh position={[0.045, 1.13, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.016, 0.016, 0.04, 10]} />
          <meshStandardMaterial color="#B45309" metalness={0.6} roughness={0.3} />
        </mesh>

        {/* Ball-Head Mount + Quick-Release Plate */}
        <mesh position={[0, 1.37, 0]} castShadow>
          <cylinderGeometry args={[0.032, 0.028, 0.04, 14]} />
          <meshStandardMaterial color="#18181B" metalness={0.8} roughness={0.3} />
        </mesh>
        <mesh position={[0, 1.41, 0]} castShadow>
          <sphereGeometry args={[0.026, 14, 14]} />
          <meshStandardMaterial color="#71717A" metalness={0.9} roughness={0.18} />
        </mesh>
        <mesh position={[0, 1.44, 0]}>
          <boxGeometry args={[0.07, 0.018, 0.05]} />
          <meshStandardMaterial color="#18181B" metalness={0.7} roughness={0.35} />
        </mesh>

        {/* Spring-Loaded Phone Clamp Bracket */}
        <mesh position={[0, 1.46, -0.015]}>
          <boxGeometry args={[0.175, 0.035, 0.025]} />
          <meshStandardMaterial color="#27272A" roughness={0.55} />
        </mesh>
        <mesh position={[-0.085, 1.52, 0]}>
          <boxGeometry args={[0.016, 0.11, 0.036]} />
          <meshStandardMaterial color="#18181B" roughness={0.6} />
        </mesh>
        <mesh position={[0.085, 1.52, 0]}>
          <boxGeometry args={[0.016, 0.11, 0.036]} />
          <meshStandardMaterial color="#18181B" roughness={0.6} />
        </mesh>

        {/* Detailed Smartphone (Aluminum Frame + Glass Display + Rear Triple Camera) */}
        <group position={[0, 1.58, 0]}>
          {/* Main Chassis */}
          <mesh castShadow>
            <boxGeometry args={[0.155, 0.31, 0.018]} />
            <meshStandardMaterial color="#18181B" metalness={0.85} roughness={0.18} />
          </mesh>
          {/* Front Camera Viewfinder Screen */}
          <mesh position={[0, 0, 0.01]}>
            <planeGeometry args={[0.138, 0.285]} />
            <meshStandardMaterial color="#27272A" emissive="#F59E0B" emissiveIntensity={0.22} roughness={0.1} />
          </mesh>
          {/* Shutter Button on Screen */}
          <mesh position={[0, -0.105, 0.012]}>
            <circleGeometry args={[0.018, 16]} />
            <meshStandardMaterial color="#FFFFFF" emissive="#FFFFFF" emissiveIntensity={0.5} />
          </mesh>
          {/* Recording Indicator */}
          <mesh ref={recDotRef} position={[0.048, 0.115, 0.012]}>
            <sphereGeometry args={[0.01, 10, 10]} />
            <meshStandardMaterial color="#DC2626" emissive="#DC2626" emissiveIntensity={1.6} />
          </mesh>

          {/* Rear Camera Island (Facing Creator) */}
          <mesh position={[-0.038, 0.1, -0.011]}>
            <boxGeometry args={[0.055, 0.075, 0.008]} />
            <meshStandardMaterial color="#09090B" metalness={0.7} roughness={0.25} />
          </mesh>
          {[
            [-0.048, 0.118, -0.016],
            [-0.048, 0.085, -0.016],
            [-0.024, 0.102, -0.016]
          ].map((lp, li) => (
            <mesh key={li} position={lp as [number, number, number]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.01, 0.01, 0.005, 12]} />
              <meshStandardMaterial color="#1E293B" metalness={0.95} roughness={0.05} />
            </mesh>
          ))}

          {/* Clip-On Mini Creator Ring Light */}
          <mesh position={[0, 0.21, 0.01]} castShadow>
            <torusGeometry args={[0.075, 0.014, 12, 28]} />
            <meshStandardMaterial color="#FFFBEB" emissive="#FDE68A" emissiveIntensity={1.1} roughness={0.2} />
          </mesh>
        </group>

        {/* Floating Social Icons (YouTube, Instagram, Facebook) around Smartphone */}
        <group ref={socialRef}>
          {/* Instagram (Left of phone) */}
          <Html position={[-0.48, 1.65, 0.08]} center distanceFactor={6.5} style={{ pointerEvents: 'none' }}>
            <div
              style={{
                width: '34px',
                height: '34px',
                borderRadius: '10px',
                backgroundColor: '#FFFFFF',
                border: '1px solid #E5E2DC',
                boxShadow: '0 6px 16px rgba(24, 24, 27, 0.16)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#B45309" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
              </svg>
            </div>
          </Html>

          {/* YouTube (Upper-left of phone) */}
          <Html position={[-0.32, 2.04, 0.12]} center distanceFactor={6.5} style={{ pointerEvents: 'none' }}>
            <div
              style={{
                width: '34px',
                height: '34px',
                borderRadius: '10px',
                backgroundColor: '#FFFFFF',
                border: '1px solid #E5E2DC',
                boxShadow: '0 6px 16px rgba(24, 24, 27, 0.16)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <svg width="19" height="19" viewBox="0 0 24 24" fill="#DC2626">
                <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1A31.4 31.4 0 0 0 24 12a31.4 31.4 0 0 0-.5-5.8zM9.6 15.6V8.4l6.3 3.6-6.3 3.6z" />
              </svg>
            </div>
          </Html>

          {/* Facebook (Right of phone) */}
          <Html position={[0.48, 1.82, 0.08]} center distanceFactor={6.5} style={{ pointerEvents: 'none' }}>
            <div
              style={{
                width: '34px',
                height: '34px',
                borderRadius: '10px',
                backgroundColor: '#FFFFFF',
                border: '1px solid #E5E2DC',
                boxShadow: '0 6px 16px rgba(24, 24, 27, 0.16)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="#14532D">
                <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
              </svg>
            </div>
          </Html>
        </group>
      </group>
    </group>
  );
};

/* ============================================================
   DYNAMIC STORY MOOD LIGHTING (Cooler Problem -> Warm Payoff)
   ============================================================ */
const StoryLightingRig: React.FC<{ scrollProgressRef: React.MutableRefObject<number> }> = ({
  scrollProgressRef
}) => {
  const dirLightRef = useRef<THREE.DirectionalLight>(null);
  const coolColor = useMemo(() => new THREE.Color('#E2E8F0'), []);
  const warmColor = useMemo(() => new THREE.Color('#FFF7ED'), []);

  useFrame(() => {
    if (!dirLightRef.current) return;
    const t = clamp01((scrollProgressRef.current - 0.55) / 0.3);
    dirLightRef.current.intensity = THREE.MathUtils.lerp(1.35, 2.05, t);
    dirLightRef.current.color.lerpColors(coolColor, warmColor, t);
  });

  return (
    <directionalLight
      ref={dirLightRef}
      position={[18, 28, 16]}
      intensity={1.35}
      color="#E2E8F0"
      castShadow
      shadow-mapSize={[2048, 2048]}
      shadow-camera-near={1}
      shadow-camera-far={95}
      shadow-camera-left={-22}
      shadow-camera-right={22}
      shadow-camera-top={22}
      shadow-camera-bottom={-22}
    />
  );
};

/* ============================================================
   END-OF-ROAD REALISTIC MASONRY WALL WITH LOGO & SOCIAL LINKS
   ============================================================ */
const EndOfRoadWall: React.FC = () => {
  const [brickDiff, brickNor, brickRough, plasterDiff, plasterNor] = useTexture([
    '/textures/brick_diff.jpg',
    '/textures/brick_nor.jpg',
    '/textures/brick_rough.jpg',
    '/textures/plaster_diff.jpg',
    '/textures/plaster_nor.jpg'
  ]);

  useEffect(() => {
    configureRepeatingTexture(brickDiff, 8, 1, true);
    configureRepeatingTexture(brickNor, 8, 1, false);
    configureRepeatingTexture(brickRough, 8, 1, false);
    configureRepeatingTexture(plasterDiff, 6, 2, true);
    configureRepeatingTexture(plasterNor, 6, 2, false);
  }, [brickDiff, brickNor, brickRough, plasterDiff, plasterNor]);

  return (
    <group position={[0, 0, -90]}>
      {/* Lower Red Brick Plinth */}
      <mesh position={[0, 0.75, 0]} castShadow receiveShadow>
        <boxGeometry args={[28, 1.5, 0.9]} />
        <meshStandardMaterial map={brickDiff} normalMap={brickNor} roughnessMap={brickRough} roughness={0.86} />
      </mesh>

      {/* Main Weathered Plaster Wall */}
      <mesh position={[0, 4.2, 0]} castShadow receiveShadow>
        <boxGeometry args={[27.6, 5.4, 0.7]} />
        <meshStandardMaterial map={plasterDiff} normalMap={plasterNor} color="#EFE8DC" roughness={0.9} />
      </mesh>

      {/* Top Concrete Coping Beam */}
      <mesh position={[0, 7.05, 0]} castShadow receiveShadow>
        <boxGeometry args={[28.4, 0.36, 0.96]} />
        <meshStandardMaterial color="#D6D3CD" roughness={0.88} />
      </mesh>

      {/* 4 Brick Pilasters & Concrete Capstones */}
      {[-13, -7, 7, 13].map((px) => (
        <group key={px} position={[px, 0, 0]}>
          <mesh position={[0, 3.55, 0.08]} castShadow receiveShadow>
            <boxGeometry args={[1.15, 7.1, 0.95]} />
            <meshStandardMaterial map={brickDiff} normalMap={brickNor} roughnessMap={brickRough} roughness={0.85} />
          </mesh>
          <mesh position={[0, 7.25, 0.08]} castShadow>
            <boxGeometry args={[1.35, 0.28, 1.12]} />
            <meshStandardMaterial color="#C7C2B8" roughness={0.88} />
          </mesh>
        </group>
      ))}

      {/* Warm Wall-Wash Light */}
      <pointLight position={[0, 5.5, 2.5]} intensity={5} distance={14} color="#FDE68A" />

      {/* Center Architectural Mural Plaque */}
      <Html position={[0, 4.35, 0.42]} center distanceFactor={13} style={{ pointerEvents: 'auto' }}>
        <div
          style={{
            backgroundColor: 'rgba(255, 255, 255, 0.96)',
            border: '2px solid #14532D',
            borderRadius: '18px',
            padding: '20px 28px',
            boxShadow: '0 16px 36px rgba(24, 24, 27, 0.22)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '12px',
            minWidth: '300px',
            textAlign: 'center'
          }}
        >
          {/* Logo + LocalReach + Made by starlixhub */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <img
              src="/logo.png"
              alt="LocalReach"
              style={{ width: '42px', height: '42px', borderRadius: '50%', objectFit: 'contain' }}
            />
            <div style={{ textAlign: 'left' }}>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.35rem', fontWeight: 700, color: '#18181B', lineHeight: 1.1 }}>
                Local<span style={{ color: '#D97706', fontWeight: 500 }}>Reach</span>
              </div>
              <div style={{ fontSize: '0.82rem', fontWeight: 600, color: '#52525B', marginTop: '2px' }}>
                Made by <span style={{ color: '#14532D', fontWeight: 700 }}>starlixhub</span>
              </div>
            </div>
          </div>

          {/* Clickable GitHub, LinkedIn, Email Icons */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', paddingTop: '6px', borderTop: '1px solid #E5E2DC', width: '100%', justifyContent: 'center' }}>
            <a
              href="https://github.com/starlixhub/Local-reach"
              target="_blank"
              rel="noopener noreferrer"
              title="GitHub: starlixhub/Local-reach"
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '10px',
                backgroundColor: '#FAFAF7',
                border: '1px solid #D0CBC1',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#18181B',
                textDecoration: 'none'
              }}
            >
              <svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
              </svg>
            </a>

            <a
              href="https://www.linkedin.com/in/atharv-ugale-6b455435b?utm_source=share_via&utm_content=profile&utm_medium=member_android"
              target="_blank"
              rel="noopener noreferrer"
              title="LinkedIn: Atharv Ugale"
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '10px',
                backgroundColor: '#FAFAF7',
                border: '1px solid #D0CBC1',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#14532D',
                textDecoration: 'none'
              }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
              </svg>
            </a>

            <a
              href="mailto:ugaleatharv9@gmail.com"
              title="Email: ugaleatharv9@gmail.com"
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '10px',
                backgroundColor: '#FAFAF7',
                border: '1px solid #D0CBC1',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#B45309',
                textDecoration: 'none'
              }}
            >
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                <rect width="20" height="16" x="2" y="4" rx="2" />
                <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
              </svg>
            </a>
          </div>
        </div>
      </Html>
    </group>
  );
};

/* ============================================================
   LOADING TRACKER BRIDGE
   ============================================================ */
const SceneProgressTracker: React.FC<{ onReady?: () => void }> = ({ onReady }) => {
  const { active, progress } = useProgress();
  useEffect(() => {
    if (!active && progress >= 100) {
      onReady?.();
    }
  }, [active, progress, onReady]);

  // Fail-safe timer: Reveal the scene after 2.5s maximum so user is never stuck
  useEffect(() => {
    const timer = setTimeout(() => {
      onReady?.();
    }, 2500);
    return () => clearTimeout(timer);
  }, [onReady]);

  return null;
};

/* ============================================================
   MAIN CINEMATIC 3D CANVAS EXPORT
   ============================================================ */
export const StreetScene3D: React.FC<StreetScene3DProps> = ({
  scrollProgressRef,
  onReady,
  onSelectInteractive
}) => {
  return (
    <Canvas
      shadows={{ type: THREE.PCFShadowMap }}
      dpr={[1, 1.5]}
      camera={{ position: [0, 3.6, 12], fov: 46, near: 0.1, far: 140 }}
      gl={{
        antialias: true,
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.05
      }}
      style={{ width: '100%', height: '100%', background: '#EAE4D7' }}
    >
      <fog attach="fog" args={['#EAE4D7', 30, 96]} />
      <ambientLight intensity={0.4} color="#FFFBEB" />
      <StoryLightingRig scrollProgressRef={scrollProgressRef} />

      <Suspense fallback={null}>
        <Environment preset="sunset" background={false} />
        <SceneProgressTracker onReady={onReady} />
        <CinemaCameraRig scrollProgressRef={scrollProgressRef} />
        <RealisticStreetEnvironment />
        <EndOfRoadWall />
        <GoldenHourDustMotes />
        <FootstepTrail scrollProgressRef={scrollProgressRef} />

        <RealisticShopfront
          position={[-7.5, 0.12, -12]}
          rotationY={Math.PI / 2}
          variant="cloth"
          awningColor="#14532D"
          onInteract={onSelectInteractive}
        />

        <RealisticShopfront
          position={[7.5, 0.12, -26]}
          rotationY={-Math.PI / 2}
          variant="grocery"
          awningColor="#B45309"
          onInteract={onSelectInteractive}
        />

        <RealisticShopfront
          position={[-7.5, 0.12, -41]}
          rotationY={Math.PI / 2}
          variant="vegetable"
          awningColor="#14532D"
          onInteract={onSelectInteractive}
        />

        <RealisticCreatorScene position={[2.8, 0, -56]} />

        {/* Movie-Grade Post-Processing */}
        <EffectComposer multisampling={2}>
          <Bloom intensity={0.35} luminanceThreshold={0.92} mipmapBlur />
          <Vignette eskil={false} offset={0.22} darkness={0.42} />
        </EffectComposer>
      </Suspense>
    </Canvas>
  );
};
