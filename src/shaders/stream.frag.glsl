precision highp float;
varying vec3 vColor;
varying float vAlpha;

void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  if (d > 1.0) discard;
  float soft = 1.0 - d * d;
  gl_FragColor = vec4(vColor, vAlpha * soft);
  #include <colorspace_fragment>
}
