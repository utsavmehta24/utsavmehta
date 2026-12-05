precision highp float;

uniform vec3 uMineral;
uniform vec3 uSodium;
uniform float uTime;
uniform float uReveal;
uniform float uLineFade;
uniform float uHighlightU;
uniform float uReduced;

varying vec2 vUv;
varying vec3 vViewNormal;
varying vec3 vViewPos;

void main() {
  float u = vUv.x;
  float full = 1.0 - uReduced;

  // Gradient from mineral to full sodium brightening toward the highlighted milestone.
  float grad = smoothstep(0.22, uHighlightU, u);
  vec3 baseCol = mix(uMineral, uSodium, grad);

  // Cylindrical core-to-edge brightness so the tube reads as a crisp glowing filament.
  vec3 n = normalize(vViewNormal);
  vec3 v = normalize(vViewPos);
  float core = 0.55 + 0.45 * pow(abs(dot(n, v)), 0.75);

  // Subtle peak at the highlighted milestone, controlled so bloom never clips to white.
  float flare = exp(-pow((u - uHighlightU) * 14.0, 2.0)) * 0.35;
  float pulse = 0.06 * sin(u * 14.0 - uTime * 1.6) * full;
  float luma = mix(0.82, 1.28, grad) + flare + pulse;

  // Taper at both ends of the output line.
  float ends = smoothstep(0.0, 0.05, u) * (1.0 - smoothstep(0.95, 1.0, u));

  // Scrubbed reveal along the line: bright where revealed, dim trace ahead.
  float front = uReveal * 1.12 - 0.05;
  float revealed = 1.0 - smoothstep(front - 0.06, front + 0.04, u);
  float revealFactor = mix(0.18, 1.0, mix(revealed, 1.0, uReduced));

  float alpha = ends * revealFactor * uLineFade * (0.65 + 0.35 * core);
  vec3 col = clamp(baseCol * luma * core, vec3(0.0), vec3(1.55));

  gl_FragColor = vec4(col, alpha);
  // Light theme: turn additive glow into coloured ink (hue at full value, coverage from intensity).
  {
    float m_ = max(max(gl_FragColor.r, gl_FragColor.g), gl_FragColor.b);
    gl_FragColor = vec4(gl_FragColor.rgb / max(m_, 1e-4) * 0.86, clamp(m_ * gl_FragColor.a * 1.5, 0.0, 1.0));
  }
  #include <colorspace_fragment>
}
