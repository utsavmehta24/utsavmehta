precision highp float;
uniform vec3 uColor;
varying float vAlpha;

void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  if (d > 1.0) discard;
  gl_FragColor = vec4(uColor, vAlpha * (1.0 - d));
  // Light theme: turn additive glow into coloured ink (hue at full value, coverage from intensity).
  {
    float m_ = max(max(gl_FragColor.r, gl_FragColor.g), gl_FragColor.b);
    gl_FragColor = vec4(gl_FragColor.rgb / max(m_, 1e-4) * 0.86, clamp(m_ * gl_FragColor.a * 1.5, 0.0, 1.0));
  }
  #include <colorspace_fragment>
}
