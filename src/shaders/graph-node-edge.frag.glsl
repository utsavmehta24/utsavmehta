precision highp float;
uniform vec3 uColor;
uniform vec3 uRim;
uniform float uTime;
varying vec2 vState;

void main() {
  float pulse = 0.7 + 0.3 * sin(uTime * 5.0);
  vec3 col = uColor * 0.85 * vState.x + uRim * vState.y * 0.9 * pulse;
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}
