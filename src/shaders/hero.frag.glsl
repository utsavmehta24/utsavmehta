uniform vec3 uCryo;
uniform vec3 uSodium;
uniform float uFade;
uniform float uIntensity;

varying float vDissolve;
varying float vEdge;
varying float vAlpha;
varying float vSeed;
varying float vHot;
varying float vLuma;

void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  if (d > 1.0) discard;
  // Crisp core plus a faint halo.
  float soft = smoothstep(0.32, 0.0, d) + exp(-d * d * 4.5) * 0.35;

  vec3 rest = mix(uCryo, uSodium, vEdge * 0.55);
  vec3 col = mix(rest, uSodium, clamp(vDissolve * 1.4, 0.0, 1.0));
  // Light theme: solid ink dots, warming to blue at the edges and as the name dissolves.
  float a = clamp(soft * vAlpha * 1.6, 0.0, 1.0) * uFade * clamp(vLuma * 1.4, 0.35, 1.0);
  gl_FragColor = vec4(col * (1.0 - vHot * 0.2), a);
  #include <colorspace_fragment>
}
