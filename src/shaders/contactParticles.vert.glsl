precision highp float;

uniform float uTime;
uniform float uReduced;
uniform float uBreath;
uniform float uViewH;
uniform float uDpr;
uniform float uSize;
uniform vec3 uSodium;
uniform vec3 uCryo;

attribute vec4 aParams; // x: angle0, y: bandRadius, z: zOffset, w: seed
attribute vec4 aDrift;  // x: driftPhase, y: drifterGate, z: colorMix, w: sizeRand

varying vec3 vColor;
varying float vAlpha;

void main() {
  float motionOn = 1.0 - uReduced;

  // Slow orbital motion along the ring band.
  float omega = mix(0.08, 0.16, aParams.w);
  float angle = aParams.x + uTime * omega * motionOn;

  // Subset of particles periodically drift inward toward the centre and fade out.
  float isDrifter = step(aDrift.y, 0.35) * motionOn;
  float period = 12.0 + aDrift.x * 8.0;
  float phase = fract(uTime / period + aDrift.x);

  float fadeOut = 1.0 - smoothstep(0.68, 0.84, phase);
  float fadeIn = smoothstep(0.87, 1.0, phase);
  float driftAlpha = mix(1.0, fadeOut + fadeIn, isDrifter);

  // Reset inward progress to 0 while alpha is 0 (around phase = 0.86) to avoid snapping visibly.
  float inward = smoothstep(0.50, 0.85, phase) * (1.0 - step(0.86, phase)) * isDrifter;

  float bandR = aParams.y * uBreath;
  float r = mix(bandR, 0.06, inward * inward);
  angle += inward * 0.65;

  float z = aParams.z * (1.0 - inward * 0.85);
  vec3 pos = vec3(cos(angle) * r, sin(angle) * r, z);

  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * mv;

  float dist = max(-mv.z, 0.1);
  float px = uSize * mix(0.65, 1.55, pow(aDrift.w, 3.0)) * (0.5 * uViewH * projectionMatrix[1][1]) / dist;
  gl_PointSize = clamp(px, 1.2 * uDpr, 5.5 * uDpr);

  vec3 baseCol = mix(uSodium, uCryo, smoothstep(0.55, 0.92, aDrift.z));
  float luma = mix(0.72, 1.05, aDrift.w);
  vColor = min(baseCol * luma, vec3(1.05));
  vAlpha = driftAlpha * mix(0.45, 0.85, aParams.w);
}
