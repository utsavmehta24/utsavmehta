// Ambient dust: baked world positions, slow drift in the vertex shader.
precision highp float;
uniform float uClock;
uniform float uScale;
uniform float uDpr;
uniform float uSize;
attribute vec2 aPhase;
varying float vAlpha;

void main() {
  vec3 drift = vec3(
    sin(uClock * 0.07 + aPhase.x * 6.2831),
    cos(uClock * 0.05 + aPhase.y * 6.2831),
    sin(uClock * 0.06 + (aPhase.x + aPhase.y) * 6.2831)
  ) * 0.8;
  vec4 mv = modelViewMatrix * vec4(position + drift, 1.0);
  float dist = -mv.z;
  float tw = 0.7 + 0.3 * sin(uClock * 0.5 + aPhase.x * 40.0);
  vAlpha = 0.2 * tw * smoothstep(2.0, 8.0, dist) * (1.0 - smoothstep(30.0, 80.0, dist));
  gl_PointSize = clamp(uSize * uScale / max(dist, 0.1), 1.0 * uDpr, 3.0 * uDpr);
  gl_Position = projectionMatrix * mv;
}
