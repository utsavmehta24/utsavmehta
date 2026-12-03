// Luminous glass: nearly transparent dark body, bright fresnel rim, faint inner glow. Additive.
precision highp float;
uniform vec3 uColor;
uniform vec3 uRim;
uniform float uTime;
varying vec3 vView;
varying vec2 vState;

void main() {
  vec3 n = normalize(cross(dFdx(vView), dFdy(vView)));
  vec3 v = normalize(-vView);
  float ndv = abs(dot(n, v));
  float fres = pow(1.0 - ndv, 2.2);

  float b = vState.x;
  float rim = vState.y;

  // Dim tinted body, rim-lit, with a soft glow where the surface faces the viewer.
  vec3 col = uColor * (0.05 + 0.5 * fres + 0.08 * ndv * ndv);
  col *= b;
  // Focus state: a sodium rim on the silhouette only, never a filled blob.
  col += uRim * rim * (0.03 + 0.55 * fres * fres) * (0.85 + 0.15 * sin(uTime * 4.0));
  col = min(col, vec3(0.8));

  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}
