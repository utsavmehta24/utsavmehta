import { useEffect, useLayoutEffect, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { damp3 } from 'maath/easing';
import { useStore } from '@/state/store';
import { cameraPath, lookPath, progressToCurveT } from './world';

/** Scratch state, module scope so nothing allocates per frame (there is one rig). */
const v = {
  pos: new THREE.Vector3(),
  look: new THREE.Vector3(),
  current: new THREE.Vector3(),
  px: 0,
  py: 0,
};

const SMOOTH_TIME = 0.35;
const SMOOTH_TIME_REDUCED = 0.02;
const PARALLAX = 0.4;

/**
 * Scroll sets a target on the camera spline; the camera follows with critically damped lag.
 * A focusTarget in the store overrides the path (graph fly-ins, the AI agent).
 */
export default function CameraRig() {
  const camera = useThree((s) => s.camera);
  const pointer = useRef({ x: 0, y: 0 });
  const parallaxOn = useRef(false);

  // Snap to the current scroll position on mount so there is no fly-in from the origin.
  useLayoutEffect(() => {
    const t = progressToCurveT(useStore.getState().progress);
    cameraPath.getPoint(t, v.pos);
    lookPath.getPoint(t, v.look);
    camera.position.copy(v.pos);
    v.current.copy(v.look);
    camera.lookAt(v.current);
  }, [camera]);

  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine)');
    const update = () => {
      parallaxOn.current = fine.matches;
    };
    update();
    fine.addEventListener('change', update);
    const onMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      fine.removeEventListener('change', update);
      window.removeEventListener('pointermove', onMove);
    };
  }, []);

  useFrame((_, delta) => {
    const { progress, focusTarget, reducedMotion } = useStore.getState();
    const smooth = reducedMotion ? SMOOTH_TIME_REDUCED : SMOOTH_TIME;

    if (focusTarget) {
      v.pos.fromArray(focusTarget.position);
      v.look.fromArray(focusTarget.lookAt);
    } else {
      const t = progressToCurveT(progress);
      cameraPath.getPoint(t, v.pos);
      lookPath.getPoint(t, v.look);
      if (parallaxOn.current && !reducedMotion) {
        damp3Axis(v, pointer.current.x * PARALLAX, pointer.current.y * PARALLAX, delta);
        v.pos.x += v.px;
        v.pos.y += v.py;
      }
    }

    damp3(camera.position, v.pos, smooth, delta);
    damp3(v.current, v.look, smooth, delta);
    camera.lookAt(v.current);
  });

  return null;
}

/** Damps the parallax offset itself so pointer jumps do not snap the camera. */
function damp3Axis(v: { px: number; py: number }, tx: number, ty: number, delta: number): void {
  const k = 1 - Math.exp(-delta * 4);
  v.px += (tx - v.px) * k;
  v.py += (ty - v.py) * k;
}
