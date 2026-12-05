precision highp float;

uniform vec3 uColor;
uniform float uEmissive;
uniform float uOpacity;
uniform float uHighlight;

varying vec3 vViewNormal;
varying vec3 vViewDir;

void main() {
  vec3 n = normalize(vViewNormal);
  vec3 v = normalize(vViewDir);

  // View-space headlamp and fresnel rim so facets read cleanly without scene lights.
  vec3 keyDir = normalize(vec3(0.4, 0.7, 0.6));
  float diff = max(dot(n, keyDir), 0.0);
  float fresnel = pow(1.0 - max(dot(n, v), 0.0), 2.2);

  float shade = mix(
    0.55 + 0.45 * diff + 0.35 * fresnel,
    0.85 + 0.25 * diff + 0.45 * fresnel,
    uHighlight
  );
  vec3 col = clamp(uColor * uEmissive * shade, vec3(0.0), vec3(1.65));

  gl_FragColor = vec4(col, uOpacity);
  // Light theme: turn additive glow into coloured ink (hue at full value, coverage from intensity).
  {
    float m_ = max(max(gl_FragColor.r, gl_FragColor.g), gl_FragColor.b);
    gl_FragColor = vec4(gl_FragColor.rgb / max(m_, 1e-4) * 0.86, clamp(m_ * gl_FragColor.a * 1.5, 0.0, 1.0));
  }
  #include <colorspace_fragment>
}
