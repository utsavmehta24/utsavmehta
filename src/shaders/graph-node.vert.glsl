// Glass gem body: instanced, view-space position for flat-shaded fresnel, per-instance state (brightness, rim).
precision highp float;
attribute vec2 aState;
varying vec3 vView;
varying vec2 vState;

void main() {
  vec4 mv = modelViewMatrix * instanceMatrix * vec4(position, 1.0);
  vView = mv.xyz;
  vState = aState;
  gl_Position = projectionMatrix * mv;
}
