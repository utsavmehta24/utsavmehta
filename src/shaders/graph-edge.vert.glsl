// Edge particles: each travels start -> end, position computed entirely here.
precision highp float;
uniform float uTime;
uniform float uScale;
uniform float uDpr;
uniform float uSize;
uniform float uMotion;
uniform float uGlow[EDGE_COUNT];
attribute vec3 aStart;
attribute vec3 aEnd;
attribute vec3 aColA;
attribute vec3 aColB;
// x offset, y speed, z edge index, w size randomness
attribute vec4 aMeta;
varying vec3 vColor;
varying float vAlpha;

void main() {
  float t = fract(aMeta.x + uTime * aMeta.y * uMotion);
  vec3 p = mix(aStart, aEnd, t);
  float glow = uGlow[int(aMeta.z + 0.5)];
  float env = sin(3.14159265 * t);
  vColor = mix(aColA, aColB, t);
  vAlpha = env * glow * 0.9;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  float dist = max(-mv.z, 0.1);
  float size = uSize * (0.7 + 0.6 * aMeta.w) * (0.8 + 0.4 * glow);
  gl_PointSize = clamp(size * uScale / dist, 1.5 * uDpr, 7.0 * uDpr);
  gl_Position = projectionMatrix * mv;
}
