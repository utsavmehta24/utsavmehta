// M4 pipeline streams. All motion is computed here from attributes + uniforms.
// position.x = path offset (0..1), position.y = speed factor, position.z = lane (0..1).
// aRandom: x = radius rnd, y = angle rnd, z = lane/orbit rnd, w = quarantine rnd.
precision highp float;

uniform sampler2D uPath;      // 2048 x 3 RGBA32F: row0 position, row1 normal, row2 binormal
uniform float uFlow;          // accumulated flow time
uniform float uClock;         // accumulated visual clock (noise, orbit, pulse)
uniform float uPressure;      // 0..1 backpressure
uniform float uScale;         // drawing-buffer height / (2 tan(fov/2))
uniform float uDpr;
uniform float uSize;          // world-space particle size
uniform float uLuma;          // per-particle colour cap
uniform vec4 uAnchors;        // u of ingest, transform (validation plane), model, serve
uniform float uContact;       // u of contact
uniform vec3 uSodium;
uniform vec3 uMineral;
uniform vec3 uCryo;

attribute vec4 aRandom;

varying vec3 vColor;
varying float vAlpha;

const float PATH_N = 2048.0;
const float TAU = 6.28318530718;
const float LANES = 8.0;
const float EDDY_SPAN = 0.30;

// --- cheap 2-octave trigonometric pseudo-curl (no simplex; ~40 ALU) -------------------------
vec3 pseudoCurl(vec3 q, float t) {
  vec3 a = vec3(
    sin(q.y * 1.7 + q.z * 1.3 + t),
    sin(q.z * 1.9 + q.x * 1.1 + t * 1.2),
    sin(q.x * 1.5 + q.y * 1.7 + t * 0.9)
  );
  vec3 c = vec3(
    sin(q.z * 3.7 - q.y * 2.9 - t * 1.7),
    sin(q.x * 3.3 - q.z * 3.1 - t * 1.4),
    sin(q.y * 3.9 - q.x * 2.7 - t * 1.9)
  );
  return a + 0.5 * c;
}

// --- path sampling ------------------------------------------------------------------------
void samplePath(float u, out vec3 p, out vec3 n, out vec3 b) {
  float f = clamp(u, 0.0, 1.0) * (PATH_N - 1.0);
  int i0 = int(floor(f));
  int i1 = min(i0 + 1, int(PATH_N) - 1);
  float t = f - float(i0);
  p = mix(texelFetch(uPath, ivec2(i0, 0), 0).xyz, texelFetch(uPath, ivec2(i1, 0), 0).xyz, t);
  n = normalize(mix(texelFetch(uPath, ivec2(i0, 1), 0).xyz, texelFetch(uPath, ivec2(i1, 1), 0).xyz, t));
  b = normalize(mix(texelFetch(uPath, ivec2(i0, 2), 0).xyz, texelFetch(uPath, ivec2(i1, 2), 0).xyz, t));
}

// Entropy: wide disc of particles pushed around by a coherent noise field.
vec3 turbOffset(float u, vec3 p, vec3 n, vec3 b) {
  float ang = aRandom.y * TAU;
  float r = sqrt(aRandom.x);
  float R = mix(3.2, 2.1, smoothstep(0.0, uAnchors.y, u)) * (1.0 - 0.2 * uPressure);
  vec3 base = (n * cos(ang) + b * sin(ang)) * r * R;
  vec3 q = p * 0.13 + vec3(0.0, 0.0, uClock * 0.16) + aRandom.zwx * 0.6;
  vec3 nz = pseudoCurl(q, uClock * 0.5) * 0.75;
  return base + nz * 1.5 * (1.0 - 0.3 * uPressure);
}

// Order: eight parallel lanes on a ring, radius shaped by region.
vec3 laneOffset(float u, vec3 n, vec3 b, out float mergeAmt) {
  float up = uAnchors.y;
  float um = uAnchors.z;
  float us = uAnchors.w;
  float lane = floor(position.z * LANES);
  float ang = (lane / LANES) * TAU;
  float R = mix(1.15, 0.6, smoothstep(up + 0.04, um - 0.05, u)); // converge toward the graph
  R = mix(R, 1.0, smoothstep(um + 0.02, um + 0.08, u));          // open back out after the model
  mergeAmt = smoothstep(um + 0.1, us + 0.02, u);                 // single output line
  R = mix(R, 0.07, mergeAmt);
  R *= 1.0 - 0.25 * uPressure;
  float scatter = mix(0.1, 0.03, mergeAmt);
  vec2 jitter = (aRandom.xy - 0.5) * scatter * 2.0 * R;
  vec3 dir = n * cos(ang) + b * sin(ang);
  return dir * R + n * jitter.x + b * jitter.y;
}

void main() {
  float up = uAnchors.y;
  float um = uAnchors.z;
  float us = uAnchors.w;

  float u = fract(position.x + uFlow * 0.03 * position.y);
  // Validation-plane snap: s is the signed distance (in u) from the plane.
  float s = u - up;
  float order = smoothstep(-0.04, 0.025, s);
  float pinch = 1.0 - 0.35 * exp(-pow((s + 0.01) * 45.0, 2.0));

  // Irregular speeds while still raw.
  float uw = clamp(u + (1.0 - order) * 0.006 * sin(uClock * 1.7 + aRandom.x * 40.0), 0.0, 1.0);

  vec3 p, n, b;
  vec3 pos;
  float mergeAmt = 0.0;
  float eddy = 0.0;
  bool quarantined = aRandom.w < 0.04 + 0.03 * clamp(uPressure, 0.0, 1.0); // pressure leaks extra sparks

  if (quarantined && u > up) {
    // Peel off at the validation plane into a slow vortex beside it.
    float e = (u - up) / EDDY_SPAN;
    vec3 pu, nu, bu;
    samplePath(up, pu, nu, bu);
    vec3 tu = normalize(cross(nu, bu));
    vec3 side = vec3(1.0, 0.2, 0.0);
    side = normalize(side - tu * dot(side, tu));
    vec3 up2 = cross(tu, side);
    vec3 center = pu + side * 6.2;
    float r = (0.6 + 1.5 * sqrt(aRandom.y)) * exp(-e * 0.6);
    float theta = aRandom.z * TAU + uClock * 0.55 * (0.6 + 0.8 * aRandom.x) + e * 2.0;
    vec3 orbit = center + side * cos(theta) * r + up2 * sin(theta) * r + tu * ((aRandom.x - 0.5) * 1.6 - e * 1.2);
    vec3 rawPos = pu + turbOffset(up, pu, nu, bu);
    pos = mix(rawPos, orbit, smoothstep(0.0, 0.16, e));
    eddy = exp(-e * 2.2);
    if (e > 1.0) eddy = 0.0;
    order = 1.0;
  } else {
    samplePath(uw, p, n, b);
    vec3 off = vec3(0.0);
    if (order < 0.999) off = turbOffset(uw, p, n, b);
    float m;
    vec3 lane = laneOffset(uw, n, b, m);
    mergeAmt = m;
    pos = p + mix(off, lane, order) * pinch;
  }

  // Colour: sodium -> mineral -> cryo -> sodium.
  vec3 col = uSodium;
  col = mix(col, uMineral, order);
  col = mix(col, uCryo, smoothstep(um - 0.14, um - 0.05, u));
  col = mix(col, uSodium * 1.05, smoothstep(um + 0.05, um + 0.14, u));
  float quarantineMode = (quarantined && u > up) ? 1.0 : 0.0;
  col = mix(col, uSodium * 0.7, quarantineMode);
  col = mix(col, vec3(1.0, 0.72, 0.38), 0.18 * uPressure); // backpressure warms
  // Thin cryo flash at the plane; scroll velocity widens it.
  float fw = 1.0 + abs(uPressure) * 2.0;
  col += uCryo * exp(-s * s * 3500.0 / (fw * fw)) * 1.6 * (1.0 - quarantineMode);

  // Alpha.
  float alpha = 0.55;
  alpha *= smoothstep(0.0, 0.04, u) * (1.0 - smoothstep(0.965, 0.995, u));
  alpha *= 1.0 - 0.78 * exp(-pow((u - um) / 0.07, 2.0));       // thin out around the graph
  alpha *= 1.0 + 0.5 * mergeAmt;                                 // bright output line
  float contact = smoothstep(us, uContact, u);
  alpha *= mix(1.0, 0.7 + 0.3 * sin(uClock * 1.3 - u * 70.0), contact); // calm slow pulse
  alpha *= 1.0 + 0.25 * uPressure;
  if (quarantined && u > up) alpha = min(0.4, 0.55 * eddy);
  alpha *= mix(1.0, 0.75 + 0.25 * fract(aRandom.x * 7.0), 1.0 - order);

  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  float dist = -mv.z;
  alpha *= smoothstep(3.0, 11.0, dist) * (1.0 - smoothstep(38.0, 92.0, dist));

  float size = uSize * mix(1.15, 0.85, order) * (0.8 + 0.5 * aRandom.x);
  size *= 1.0 + 0.5 * mergeAmt;
  float px = size * uScale / max(dist, 0.1);
  gl_PointSize = clamp(px, 1.2 * uDpr, 5.5 * uDpr);
  gl_Position = projectionMatrix * mv;

  vColor = min(col, vec3(1.0)) * uLuma;
  vAlpha = min(alpha, 0.85);
}
