import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { clone as cloneSkinned } from 'three/examples/jsm/utils/SkeletonUtils.js';

const damp = (current, target, lambda, dt) =>
  current + (target - current) * (1 - Math.exp(-lambda * dt));

/**
 * Loads a VRM 1.0 (.vrm / GLTF 2.0) character model using SkeletonUtils.clone
 * so SkinnedMesh bones remain properly bound, and drives upright, balanced
 * Idle, Walking, and Bench Sitting animations relative to each bone's rest pose.
 */
export default function VrmPlayerAvatar({
  modelPath,
  isMovingRef,
  walkCycleRef,
  isSitting,
  speedRatioRef,
}) {
  const { scene } = useGLTF(modelPath);
  const rootRef = useRef();

  const { clonedScene, bones, restPose, baseScale, yOffset, hipsRestY } = useMemo(() => {
    const clone = cloneSkinned(scene);
    clone.updateMatrixWorld(true);

    clone.traverse((obj) => {
      if (obj.isMesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
        obj.frustumCulled = false;
      }
    });

    const box = new THREE.Box3().setFromObject(clone);
    const size = new THREE.Vector3();
    box.getSize(size);
    const validHeight = Number.isFinite(size.y) && size.y > 0.3 && size.y < 10;
    const scale = validHeight ? 1.92 / size.y : 1.15;
    const offset = Number.isFinite(box.min.y) ? -box.min.y * scale : 0;

    const getBone = (name) => clone.getObjectByName(name) || null;
    const boneMap = {
      hips: getBone('J_Bip_C_Hips'),
      spine: getBone('J_Bip_C_Spine'),
      chest: getBone('J_Bip_C_Chest'),
      upperChest: getBone('J_Bip_C_UpperChest'),
      neck: getBone('J_Bip_C_Neck'),
      head: getBone('J_Bip_C_Head'),
      leftShoulder: getBone('J_Bip_L_Shoulder'),
      rightShoulder: getBone('J_Bip_R_Shoulder'),
      leftUpperArm: getBone('J_Bip_L_UpperArm'),
      leftLowerArm: getBone('J_Bip_L_LowerArm'),
      rightUpperArm: getBone('J_Bip_R_UpperArm'),
      rightLowerArm: getBone('J_Bip_R_LowerArm'),
      leftUpperLeg: getBone('J_Bip_L_UpperLeg'),
      leftLowerLeg: getBone('J_Bip_L_LowerLeg'),
      rightUpperLeg: getBone('J_Bip_R_UpperLeg'),
      rightLowerLeg: getBone('J_Bip_R_LowerLeg'),
      leftFoot: getBone('J_Bip_L_Foot'),
      rightFoot: getBone('J_Bip_R_Foot'),
    };

    const rest = {};
    for (const [key, bone] of Object.entries(boneMap)) {
      if (bone) {
        rest[key] = {
          x: bone.rotation.x,
          y: bone.rotation.y,
          z: bone.rotation.z,
        };
      }
    }

    return {
      clonedScene: clone,
      bones: boneMap,
      restPose: rest,
      baseScale: scale,
      yOffset: offset,
      hipsRestY: boneMap.hips ? boneMap.hips.position.y : 0,
    };
  }, [scene]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const moving = Boolean(isMovingRef?.current);
    const speedRatio = speedRatioRef ? speedRatioRef.current : moving ? 1 : 0;

    // Lower arms naturally to sides from T-pose (VRM: left -Z, right +Z)
    const armDownZ = -1.28;

    if (isSitting) {
      if (bones.hips) {
        bones.hips.position.y = damp(bones.hips.position.y, hipsRestY - 0.14, 10, dt);
        bones.hips.rotation.x = damp(bones.hips.rotation.x, restPose.hips.x, 10, dt);
      }
      if (bones.spine) {
        bones.spine.rotation.x = damp(bones.spine.rotation.x, restPose.spine.x, 10, dt);
      }
      if (bones.chest) {
        bones.chest.rotation.x = damp(
          bones.chest.rotation.x,
          restPose.chest.x + Math.sin(t * 2.0) * 0.012,
          8,
          dt
        );
      }
      if (bones.leftUpperLeg) {
        bones.leftUpperLeg.rotation.x = damp(bones.leftUpperLeg.rotation.x, -1.35, 10, dt);
      }
      if (bones.rightUpperLeg) {
        bones.rightUpperLeg.rotation.x = damp(bones.rightUpperLeg.rotation.x, -1.35, 10, dt);
      }
      if (bones.leftLowerLeg) {
        bones.leftLowerLeg.rotation.x = damp(bones.leftLowerLeg.rotation.x, 1.35, 10, dt);
      }
      if (bones.rightLowerLeg) {
        bones.rightLowerLeg.rotation.x = damp(bones.rightLowerLeg.rotation.x, 1.35, 10, dt);
      }
      if (bones.leftUpperArm) {
        bones.leftUpperArm.rotation.z = damp(bones.leftUpperArm.rotation.z, armDownZ, 10, dt);
        bones.leftUpperArm.rotation.x = damp(bones.leftUpperArm.rotation.x, -0.22, 10, dt);
      }
      if (bones.rightUpperArm) {
        bones.rightUpperArm.rotation.z = damp(bones.rightUpperArm.rotation.z, -armDownZ, 10, dt);
        bones.rightUpperArm.rotation.x = damp(bones.rightUpperArm.rotation.x, -0.22, 10, dt);
      }
      if (bones.leftLowerArm) {
        bones.leftLowerArm.rotation.y = damp(bones.leftLowerArm.rotation.y, -0.22, 10, dt);
      }
      if (bones.rightLowerArm) {
        bones.rightLowerArm.rotation.y = damp(bones.rightLowerArm.rotation.y, 0.22, 10, dt);
      }
      if (bones.head) {
        bones.head.rotation.y = damp(bones.head.rotation.y, restPose.head.y + Math.sin(t * 0.9) * 0.04, 6, dt);
      }
      return;
    }

    if (moving) {
      const cycle = walkCycleRef.current;
      const amp = Math.min(1.15, Math.max(0.35, speedRatio));
      const legSwing = Math.sin(cycle) * 0.44 * amp;
      const armSwing = Math.sin(cycle) * 0.36 * amp;
      const verticalBob = Math.abs(Math.sin(cycle)) * 0.028 * amp;

      if (bones.hips) {
        bones.hips.position.y = damp(bones.hips.position.y, hipsRestY + verticalBob, 14, dt);
        bones.hips.rotation.x = damp(bones.hips.rotation.x, restPose.hips.x, 12, dt);
        bones.hips.rotation.y = damp(bones.hips.rotation.y, restPose.hips.y + Math.sin(cycle) * 0.04 * amp, 12, dt);
      }
      if (bones.spine) {
        bones.spine.rotation.x = damp(bones.spine.rotation.x, restPose.spine.x, 12, dt);
      }
      if (bones.chest) {
        // Keep torso upright and balanced, with only a tiny counter-twist
        bones.chest.rotation.x = damp(bones.chest.rotation.x, restPose.chest.x + 0.015 * amp, 10, dt);
        bones.chest.rotation.y = damp(bones.chest.rotation.y, restPose.chest.y - Math.sin(cycle) * 0.035 * amp, 12, dt);
      }
      if (bones.leftUpperLeg) {
        bones.leftUpperLeg.rotation.x = damp(bones.leftUpperLeg.rotation.x, restPose.leftUpperLeg.x + legSwing, 16, dt);
      }
      if (bones.rightUpperLeg) {
        bones.rightUpperLeg.rotation.x = damp(bones.rightUpperLeg.rotation.x, restPose.rightUpperLeg.x - legSwing, 16, dt);
      }
      if (bones.leftLowerLeg) {
        bones.leftLowerLeg.rotation.x = damp(
          bones.leftLowerLeg.rotation.x,
          restPose.leftLowerLeg.x + Math.max(0, -legSwing * 0.55),
          16,
          dt
        );
      }
      if (bones.rightLowerLeg) {
        bones.rightLowerLeg.rotation.x = damp(
          bones.rightLowerLeg.rotation.x,
          restPose.rightLowerLeg.x + Math.max(0, legSwing * 0.55),
          16,
          dt
        );
      }
      if (bones.leftUpperArm) {
        bones.leftUpperArm.rotation.z = damp(bones.leftUpperArm.rotation.z, armDownZ, 12, dt);
        bones.leftUpperArm.rotation.x = damp(bones.leftUpperArm.rotation.x, -armSwing, 14, dt);
      }
      if (bones.rightUpperArm) {
        bones.rightUpperArm.rotation.z = damp(bones.rightUpperArm.rotation.z, -armDownZ, 12, dt);
        bones.rightUpperArm.rotation.x = damp(bones.rightUpperArm.rotation.x, armSwing, 14, dt);
      }
      if (bones.leftLowerArm) {
        bones.leftLowerArm.rotation.y = damp(bones.leftLowerArm.rotation.y, -0.14, 12, dt);
      }
      if (bones.rightLowerArm) {
        bones.rightLowerArm.rotation.y = damp(bones.rightLowerArm.rotation.y, 0.14, 12, dt);
      }
      if (bones.head) {
        bones.head.rotation.y = damp(bones.head.rotation.y, restPose.head.y, 10, dt);
      }
    } else {
      // Natural upright idle posture with gentle breathing
      const breath = Math.sin(t * 2.1) * 0.014;
      const armSway = Math.sin(t * 1.6) * 0.018;

      if (bones.hips) {
        bones.hips.position.y = damp(bones.hips.position.y, hipsRestY, 10, dt);
        bones.hips.rotation.x = damp(bones.hips.rotation.x, restPose.hips.x, 10, dt);
        bones.hips.rotation.y = damp(bones.hips.rotation.y, restPose.hips.y, 10, dt);
      }
      if (bones.spine) {
        bones.spine.rotation.x = damp(bones.spine.rotation.x, restPose.spine.x, 10, dt);
      }
      if (bones.chest) {
        bones.chest.rotation.x = damp(bones.chest.rotation.x, restPose.chest.x + breath, 8, dt);
        bones.chest.rotation.y = damp(bones.chest.rotation.y, restPose.chest.y, 10, dt);
      }
      if (bones.leftUpperLeg) {
        bones.leftUpperLeg.rotation.x = damp(bones.leftUpperLeg.rotation.x, restPose.leftUpperLeg.x, 10, dt);
      }
      if (bones.rightUpperLeg) {
        bones.rightUpperLeg.rotation.x = damp(bones.rightUpperLeg.rotation.x, restPose.rightUpperLeg.x, 10, dt);
      }
      if (bones.leftLowerLeg) {
        bones.leftLowerLeg.rotation.x = damp(bones.leftLowerLeg.rotation.x, restPose.leftLowerLeg.x, 10, dt);
      }
      if (bones.rightLowerLeg) {
        bones.rightLowerLeg.rotation.x = damp(bones.rightLowerLeg.rotation.x, restPose.rightLowerLeg.x, 10, dt);
      }
      if (bones.leftUpperArm) {
        bones.leftUpperArm.rotation.z = damp(bones.leftUpperArm.rotation.z, armDownZ + armSway, 10, dt);
        bones.leftUpperArm.rotation.x = damp(bones.leftUpperArm.rotation.x, 0, 10, dt);
      }
      if (bones.rightUpperArm) {
        bones.rightUpperArm.rotation.z = damp(bones.rightUpperArm.rotation.z, -armDownZ - armSway, 10, dt);
        bones.rightUpperArm.rotation.x = damp(bones.rightUpperArm.rotation.x, 0, 10, dt);
      }
      if (bones.leftLowerArm) {
        bones.leftLowerArm.rotation.y = damp(bones.leftLowerArm.rotation.y, -0.1, 10, dt);
      }
      if (bones.rightLowerArm) {
        bones.rightLowerArm.rotation.y = damp(bones.rightLowerArm.rotation.y, 0.1, 10, dt);
      }
      if (bones.head) {
        bones.head.rotation.y = damp(bones.head.rotation.y, restPose.head.y + Math.sin(t * 0.9) * 0.035, 6, dt);
      }
    }
  });

  return (
    <group ref={rootRef} position={[0, yOffset, 0]} scale={baseScale}>
      <primitive object={clonedScene} />
      {/* Warm golden key/rim light + cool moonlight fill for rich character integration */}
      <pointLight position={[0.4, 1.45, 0.65]} color="#FFD696" intensity={5.2} distance={8} decay={2} />
      <pointLight position={[-0.6, 1.75, -0.75]} color="#A8C8FF" intensity={2.2} distance={6.5} decay={2} />
    </group>
  );
}
