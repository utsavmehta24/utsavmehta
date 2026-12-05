precision highp float;

uniform float uOpacity;
uniform float uQuality;

varying vec3 vColor;
varying float vCore;
varying float vTwinkle;
varying float vBoost;

void main() {
  vec2 p = (gl_PointCoord - 0.5) * 2.0;
  float d = length(p);
  if (d > 1.0) discard;

  // Crisp luminous core plus a soft radial halo.
  float coreDisc = smoothstep(0.28, 0.0, d);
  float halo = exp(-d * d * 5.8) * (uQuality > 0.5 ? 0.45 : 0.25);

  // Delicate 4-point star flare on core and highlighted stars (medium/high tiers).
  float spike = 0.0;
  if (uQuality > 0.5) {
    float flareStrength = 0.42 * max(vCore, min(vBoost, 1.0) * 0.75);
    float sx = exp(-abs(p.x) * 18.0) * exp(-abs(p.y) * 4.5);
    float sy = exp(-abs(p.y) * 18.0) * exp(-abs(p.x) * 4.5);
    spike = (sx + sy) * flareStrength;
  }

  float shape = clamp(coreDisc + halo + spike, 0.0, 1.0);
  // Controlled HDR lift on boost without clipping to flat white under bloom.
  vec3 col = min(vColor * vTwinkle * (1.0 + 0.5 * vBoost), vec3(1.12));

  gl_FragColor = vec4(col, shape * uOpacity);
  // Light theme: turn additive glow into coloured ink (hue at full value, coverage from intensity).
  {
    float m_ = max(max(gl_FragColor.r, gl_FragColor.g), gl_FragColor.b);
    gl_FragColor = vec4(gl_FragColor.rgb / max(m_, 1e-4) * 0.86, clamp(m_ * gl_FragColor.a * 1.5, 0.0, 1.0));
  }
  #include <colorspace_fragment>
}
