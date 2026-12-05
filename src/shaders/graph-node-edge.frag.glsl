precision highp float;
uniform vec3 uColor;
uniform vec3 uRim;
uniform float uTime;
varying vec2 vState;

void main() {
  float pulse = 0.7 + 0.3 * sin(uTime * 5.0);
  vec3 col = uColor * 0.85 * vState.x + uRim * vState.y * 0.9 * pulse;
  gl_FragColor = vec4(col, 1.0);
  // Light theme: turn additive glow into coloured ink (hue at full value, coverage from intensity).
  {
    float m_ = max(max(gl_FragColor.r, gl_FragColor.g), gl_FragColor.b);
    gl_FragColor = vec4(gl_FragColor.rgb / max(m_, 1e-4) * 0.86, clamp(m_ * gl_FragColor.a * 1.5, 0.0, 1.0));
  }
  #include <colorspace_fragment>
}
