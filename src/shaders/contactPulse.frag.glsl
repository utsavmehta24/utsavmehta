precision highp float;

uniform float uTime;
uniform float uReduced;
uniform float uFade;
uniform vec3 uSodium;
uniform vec3 uCryo;

varying vec2 vUv;

void main() {
  vec2 p = (vUv - 0.5) * 2.0;
  float r = length(p);

  // One soft expanding pulse every 4 seconds; rests quietly for the final second.
  float cycle = fract(uTime / 4.0);
  float t = clamp(cycle / 0.75, 0.0, 1.0);
  float ease = 1.0 - pow(1.0 - t, 2.2);
  float rTarget = mix(0.03, 0.86, ease);

  float dist = abs(r - rTarget);
  float width = mix(0.025, 0.055, t);
  float ring = exp(-(dist * dist) / (width * width));
  float trail = smoothstep(max(0.0, rTarget - 0.16), rTarget, r) * step(r, rTarget) * 0.18;

  float fadeIn = smoothstep(0.0, 0.08, t);
  float fadeOut = pow(1.0 - smoothstep(0.15, 0.96, t), 1.6);
  float edgeMask = 1.0 - smoothstep(0.84, 0.98, r);

  float alpha = (ring + trail) * fadeIn * fadeOut * edgeMask * 0.42 * uFade * (1.0 - uReduced);
  vec3 col = mix(uCryo, uSodium, smoothstep(0.0, 0.35, t));

  gl_FragColor = vec4(col, alpha);
  // Light theme: turn additive glow into coloured ink (hue at full value, coverage from intensity).
  {
    float m_ = max(max(gl_FragColor.r, gl_FragColor.g), gl_FragColor.b);
    gl_FragColor = vec4(gl_FragColor.rgb / max(m_, 1e-4) * 0.86, clamp(m_ * gl_FragColor.a * 1.5, 0.0, 1.0));
  }
  #include <colorspace_fragment>
}
