precision highp float;

uniform vec3 uColor;
uniform float uTime;
uniform float uOpacity;
uniform float uReduced;

varying vec2 vUv;

const float TAU = 6.28318530718;

void main() {
  vec2 p = vUv * 2.0 - 1.0;
  float r = length(p);
  if (r > 1.0) discard;

  // Slow 2.5 s pulse; static on reduced motion.
  float wave = 0.5 + 0.5 * sin(uTime * (TAU / 2.5));
  float phase = mix(wave, 0.5, uReduced);

  float core = exp(-r * r * 5.2) * (0.38 + 0.16 * phase);
  float ringRadius = mix(0.42, 0.56, phase);
  float ring = exp(-pow((r - ringRadius) * 14.0, 2.0)) * (0.24 + 0.14 * phase);
  float edgeFade = 1.0 - smoothstep(0.75, 1.0, r);

  float alpha = (core + ring) * edgeFade * uOpacity;
  vec3 col = clamp(uColor * (0.95 + 0.25 * phase), vec3(0.0), vec3(1.4));

  gl_FragColor = vec4(col, alpha);
  // Light theme: turn additive glow into coloured ink (hue at full value, coverage from intensity).
  {
    float m_ = max(max(gl_FragColor.r, gl_FragColor.g), gl_FragColor.b);
    gl_FragColor = vec4(gl_FragColor.rgb / max(m_, 1e-4) * 0.86, clamp(m_ * gl_FragColor.a * 1.5, 0.0, 1.0));
  }
  #include <colorspace_fragment>
}
