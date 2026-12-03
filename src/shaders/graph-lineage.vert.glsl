// Lineage pulse: skill satellites orbit the hovered node; pulses run from each satellite into it.
precision highp float;
uniform float uTime;
uniform float uScale;
uniform float uDpr;
uniform float uN;
uniform float uR;
uniform float uFade;
uniform float uMotion;
uniform vec3 uCenter;
attribute vec3 aColor;
// x slot index, y kind (0 satellite, 1..K pulse trail)
attribute vec2 aSlot;
varying vec3 vColor;
varying float vAlpha;

vec3 orbit(float slot) {
  float a = uTime * 0.2 * uMotion + slot / uN * 6.28318530;
  float rr = uR * (mod(slot, 2.0) < 0.5 ? 1.0 : 0.7);
  return uCenter + vec3(cos(a) * rr * 1.7, sin(a) * rr * 0.85, sin(a) * 0.3);
}

void main() {
  vec3 sat = orbit(aSlot.x);
  vec3 p = sat;
  float size = 0.16;
  float alpha = 0.95;
  if (aSlot.y > 0.5) {
    float k = aSlot.y - 1.0;
    float t = fract(uTime * 0.8 * (0.35 + 0.65 * uMotion) + aSlot.x * 0.173 - k * 0.07);
    p = mix(sat, uCenter, t);
    size = 0.1 - k * 0.025;
    alpha = smoothstep(0.0, 0.12, t) * (1.0 - smoothstep(0.88, 1.0, t)) * (1.0 - k * 0.3);
  }
  vColor = aColor;
  vAlpha = alpha * uFade;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  float dist = max(-mv.z, 0.1);
  gl_PointSize = clamp(size * uScale / dist, 2.0 * uDpr, 14.0 * uDpr);
  gl_Position = projectionMatrix * mv;
}
