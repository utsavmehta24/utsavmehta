import * as THREE from 'three';
import { pipelineAt, pipelineTangentAt } from '../world';

export const PATH_SAMPLES = 2048;

/**
 * Bakes the pipeline into a PATH_SAMPLES x 3 float texture (rows: position, normal, binormal),
 * sampled at uniform arc length, with a parallel-transport frame so the cross-section never twists.
 * WebGL2 only (RGBA32F + texelFetch); three r187 no longer supports WebGL1.
 */
export function createPathTexture(): THREE.DataTexture {
  const n = PATH_SAMPLES;
  const data = new Float32Array(n * 3 * 4);
  const p = new THREE.Vector3();
  const t = new THREE.Vector3();
  const nrm = new THREE.Vector3();
  const bin = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0);

  for (let i = 0; i < n; i++) {
    const u = i / (n - 1);
    pipelineAt(u, p);
    pipelineTangentAt(u, t);
    if (i === 0) {
      nrm.crossVectors(t, up).normalize();
    } else {
      nrm.addScaledVector(t, -nrm.dot(t)).normalize();
    }
    bin.crossVectors(t, nrm).normalize();

    data.set([p.x, p.y, p.z, u], i * 4);
    data.set([nrm.x, nrm.y, nrm.z, 0], (n + i) * 4);
    data.set([bin.x, bin.y, bin.z, 0], (2 * n + i) * 4);
  }

  const tex = new THREE.DataTexture(data, n, 3, THREE.RGBAFormat, THREE.FloatType);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
}
