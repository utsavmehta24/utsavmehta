precision highp float;

uniform float uFade;

varying vec3 vColor;
varying float vAlpha;

void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  if (d > 1.0) discard;
  float soft = smoothstep(0.35, 0.0, d) + exp(-d * d * 4.2) * 0.35;
  gl_FragColor = vec4(vColor, soft * vAlpha * uFade);
  #include <colorspace_fragment>
}
