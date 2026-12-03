// Hero "name from entropy": every particle is positioned here, no per-frame CPU work.
uniform float uTime;
uniform float uIntroT;   // seconds since the particles were built
uniform float uDissolve; // 0..1, scroll driven
uniform float uViewH;    // drawing buffer height in physical px (includes DPR)
uniform float uSize;     // particle diameter in world units
uniform float uReduced;
uniform float uVelocity; // damped scroll velocity, widens the turbulence while dissolving  // 1 when prefers-reduced-motion
uniform vec2 uExtent;    // half extents of the name plane, local units
uniform vec3 uDrift;     // local-space vector from the name to the INGEST anchor
uniform sampler2D uTouch;

attribute vec3 aTarget;
attribute vec4 aRandom;
attribute vec3 aScatter;
attribute float aEdge;

varying float vDissolve;
varying float vEdge;
varying float vAlpha;
varying float vSeed;
varying float vHot;
varying float vLuma;

// Cheap divergence-free field: x depends on (y,z), y on (z,x), z on (x,y). Reads as curl noise.
vec3 flow(vec3 p, float t) {
  return 0.5 * vec3(
    sin(p.y * 1.3 + t) + sin(p.z * 2.1 - t * 0.7),
    sin(p.z * 1.1 + t * 0.8) + sin(p.x * 1.9 + t),
    sin(p.x * 1.2 - t * 0.9) + sin(p.y * 2.3 + t * 0.6)
  );
}

void main() {
  float full = 1.0 - uReduced;

  // Intro: staggered convergence from the scatter cloud.
  // Staggered quartic settle: particles decelerate asymptotically into the letterforms.
  float conv = clamp(uIntroT / 1.8, 0.0, 1.0);
  float h = aRandom.x;
  float e = 1.0 - pow(1.0 - smoothstep(h * 0.35, 0.65 + h * 0.35, conv), 4.0);
  vec3 pos = mix(aScatter, aTarget, mix(e, 1.0, uReduced));
  pos += flow(aScatter * 0.15 + aRandom.xyz * 3.0, uTime * 0.6) * 2.5 * (1.0 - e) * full;

  // Resting shimmer.
  pos += flow(aTarget * 2.0, uTime * 0.5) * 0.012 * full;

  // Touch texture push, along a random per-particle direction.
  vec2 uv = aTarget.xy / (uExtent * 2.0) + 0.5;
  float t = texture2D(uTouch, uv).r;
  t = clamp((t - 0.06) / 0.94, 0.0, 1.0);
  vec3 dir = vec3(sin(aRandom.z * 91.7), sin(aRandom.w * 53.3), sin(aRandom.y * 77.1) * 1.4);
  pos += dir * t * (0.5 + aRandom.w * 0.9) * full;

  // Scroll dissolve into turbulence, drifting toward INGEST.
  float dl = clamp((uDissolve - aRandom.y * 0.45) / 0.55, 0.0, 1.0);
  dl = dl * dl * (3.0 - 2.0 * dl);
  pos += flow(pos * 0.35 + aRandom.zxy * 5.0, uTime * 0.4) * (4.0 + uVelocity * 3.0) * dl * full;
  pos += uDrift * dl * dl * (0.55 + 0.45 * aRandom.z) * full;

  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * mv;

  float px = uSize * (0.5 * uViewH * projectionMatrix[1][1]) / max(0.1, -mv.z);
  // Power-law size: most points stay hairline, rare grains are large enough to catch bloom.
  float hs = aRandom.w;
  gl_PointSize = clamp(px * mix(0.6, 2.2, pow(hs, 4.0)) * (1.0 + dl * 0.6), 1.0, 10.0);
  vHot = max(t, dl * 0.5);

  vDissolve = dl;
  vLuma = mix(0.65, 1.15, hs);
  vEdge = aEdge * (0.4 + 0.6 * aRandom.w);
  vSeed = aRandom.x;
  // Reduced motion: the name fades out instead of travelling.
  vAlpha = 1.0 - dl * (0.3 + 0.7 * uReduced);
}
