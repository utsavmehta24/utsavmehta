// Validation plane: thin rim, faint disc and grid, an inner "lane gate" ring, a slow outward ripple.
precision highp float;
uniform float uClock;
uniform float uPressure;
uniform float uGate; // lane ring radius / plane radius
uniform vec3 uColor;
uniform float uFade; // 0 during the hero, 1 from the ingest stage on
varying vec2 vUv;

void main() {
  vec2 p = vUv * 2.0 - 1.0;
  float r = length(p);
  if (r > 1.0) discard;
  float rim = smoothstep(0.94, 0.985, r) * (1.0 - smoothstep(0.985, 1.0, r));
  float gate = exp(-pow((r - uGate) * 40.0, 2.0)) * 0.7;
  vec2 g = fract(p * 7.0);
  float line = min(min(g.x, 1.0 - g.x), min(g.y, 1.0 - g.y));
  float grid = (1.0 - smoothstep(0.0, 0.035, line)) * 0.045 * (1.0 - r);
  float ripple = exp(-pow((r - fract(uClock * 0.2)) * 12.0, 2.0)) * 0.07;
  float a = (rim * 0.4 + gate * 0.16 + grid + 0.03 * (1.0 - r) + ripple) * (1.0 + 0.6 * uPressure);
  gl_FragColor = vec4(uColor, a * uFade);
  // Light theme: turn additive glow into coloured ink (hue at full value, coverage from intensity).
  {
    float m_ = max(max(gl_FragColor.r, gl_FragColor.g), gl_FragColor.b);
    gl_FragColor = vec4(gl_FragColor.rgb / max(m_, 1e-4) * 0.86, clamp(m_ * gl_FragColor.a * 1.5, 0.0, 1.0));
  }
  #include <colorspace_fragment>
}
