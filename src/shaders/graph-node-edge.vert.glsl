// Instanced crease lines of a node's geometry (shares the node mesh's instance matrix and state).
precision highp float;
attribute mat4 instanceMatrix;
attribute vec2 aState;
varying vec2 vState;

void main() {
  vState = aState;
  gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0);
}
