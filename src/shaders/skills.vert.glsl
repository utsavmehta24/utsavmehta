// M6 skills constellation stars. Per-star position & boost update on CPU (42 stars);
// twinkle, perspective sizing and colour shaping run here.
precision highp float;

uniform float uTime;
uniform float uScale;
uniform float uDpr;
uniform float uBaseSize;
uniform float uReduced;

attribute vec3 aColor;
attribute float aSize;
attribute float aPhase;
attribute float aCore;
attribute float aBoost;

varying vec3 vColor;
varying float vCore;
varying float vTwinkle;
varying float vBoost;

void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  float dist = max(-mv.z, 0.1);
  gl_Position = projectionMatrix * mv;

  // Subtle per-star twinkle; disabled under prefers-reduced-motion.
  float tw = 0.5 + 0.5 * sin(uTime * (1.35 + aCore * 0.35) + aPhase);
  float twinkle = mix(0.86 + 0.14 * tw, 1.0, uReduced);

  // Core skills are 1.8x larger via aSize; cursor/hover boost adds a gentle swell.
  float worldSize = uBaseSize * aSize * (1.0 + 0.25 * min(aBoost, 1.0));
  float px = worldSize * uScale / dist;
  gl_PointSize = clamp(px, 4.0 * uDpr, 56.0 * uDpr);

  vColor = aColor;
  vCore = aCore;
  vTwinkle = twinkle;
  vBoost = aBoost;
}
