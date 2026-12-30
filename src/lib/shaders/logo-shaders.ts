export const heroLogoVertexShader = /* glsl */ `
  uniform float uBend;
  uniform float uIsReflection;

  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec3 pos = position;

    // Normalized centered coordinates
    vec2 centered = uv - 0.5;

    // Subtle cylindrical image bending (scroll velocity only — no wave ripple or hover tilt)
    float archCurve = (centered.x * centered.x) * uBend * 2.0;
    pos.z += archCurve;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

export const heroLogoFragmentShader = /* glsl */ `
  uniform sampler2D uTexDark;
  uniform sampler2D uTexLight;
  uniform float uWorldMix;      // 0 = dark world, 1 = light world
  uniform float uPortal;        // 0..1 circular portal reveal mask
  uniform float uOpacity;
  uniform float uIsReflection;
  uniform float uSheenProgress; // animated metallic sheen sweep

  varying vec2 vUv;

  void main() {
    vec2 uv = clamp(vUv, 0.0, 1.0);

    // Sample Dark & Light world textures razor-sharply (no chromatic aberration, no wave distortion)
    vec4 colDark = texture2D(uTexDark, uv);
    vec4 colLight = texture2D(uTexLight, uv);
    vec4 color = mix(colDark, colLight, uWorldMix);

    // Subtle metallic gold sheen sweeping cleanly across emblem
    float diag = uv.x * 0.78 + uv.y * 0.42;
    float sheenBand = smoothstep(0.11, 0.0, abs(diag - uSheenProgress));
    vec3 sheenColor = mix(vec3(1.0, 0.80, 0.34), vec3(1.0, 0.90, 0.62), uWorldMix);
    float goldLift = mix(0.22, 0.12, uWorldMix);
    color.rgb += sheenColor * sheenBand * goldLift * color.a;

    // Animation: Circular Portal Reveal Mask (expanding golden-rimmed iris)
    float pDist = length((vUv - vec2(0.5, 0.5)) * vec2(1.45, 1.0));
    float pRadius = uPortal * 1.15;
    float portalMask = 1.0 - smoothstep(pRadius - 0.06, pRadius + 0.02, pDist);
    float portalRing = smoothstep(0.055, 0.0, abs(pDist - pRadius)) * step(0.01, uPortal) * step(uPortal, 0.98);
    color.rgb += vec3(1.0, 0.72, 0.16) * portalRing * 1.25;

    float alpha = color.a * portalMask * uOpacity;

    // Reflection plane falloff: mesh has scale.y = -1, so vUv.y = 0 (bottom of logo)
    // sits closest to the mirror floor (brightest) and vUv.y = 1 (top arch) fades out downward.
    if (uIsReflection > 0.5) {
      float reflFade = smoothstep(0.82, 0.02, vUv.y);
      alpha *= pow(reflFade, 2.0) * mix(0.34, 0.20, uWorldMix);
      color.rgb = mix(color.rgb, color.rgb * vec3(0.92, 0.86, 0.76), 0.35);
    }

    if (alpha < 0.01) discard;
    gl_FragColor = vec4(color.rgb, alpha);
  }
`;

export const particleVertexShader = /* glsl */ `
  attribute vec3 aVortex;
  attribute vec3 aEmblem;
  attribute vec3 aCorridor;
  attribute vec3 aColor;
  attribute float aSize;
  attribute float aSeed;

  uniform float uTime;
  uniform float uMorph;       // 0 = vortex, 1 = emblem, 2 = industrial corridor
  uniform float uPixelRatio;
  uniform vec2 uPointer;
  uniform float uWorldMix;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    // Smooth 3-state interpolation: vortex -> emblem -> corridor
    float t1 = smoothstep(0.0, 1.0, clamp(uMorph, 0.0, 1.0));
    float t2 = smoothstep(0.0, 1.0, clamp(uMorph - 1.0, 0.0, 1.0));

    // Organic swirl on vortex state
    float spinAngle = uTime * (0.32 + aSeed * 0.25) + length(aVortex.xy) * 0.22;
    float cs = cos(spinAngle);
    float sn = sin(spinAngle);
    vec3 vortexPos = vec3(
      aVortex.x * cs - aVortex.z * sn,
      aVortex.y + sin(uTime * 1.1 + aSeed * 12.0) * 0.28,
      aVortex.x * sn + aVortex.z * cs
    );

    // Subtle breathing on emblem state
    vec3 emblemPos = aEmblem + vec3(
      sin(uTime * 0.9 + aSeed * 20.0) * 0.018,
      cos(uTime * 1.1 + aSeed * 17.0) * 0.018,
      sin(uTime * 0.7 + aEmblem.x * 2.0) * 0.045
    );

    // Streaming motion on exploded dual-corridor state (Logistics left / Construction right)
    vec3 corridorPos = aCorridor;
    float drift = sin(uTime * 0.8 + aSeed * 18.0) * 0.22;
    corridorPos.y += drift;
    corridorPos.z += mod(uTime * (0.9 + aSeed * 1.2) + aSeed * 16.0, 14.0) - 7.0;

    vec3 pos = mix(vortexPos, emblemPos, t1);
    pos = mix(pos, corridorPos, t2);

    // Gentle arc lift during morph transitions for cinematic volume
    float arcPulse = sin(t1 * 3.14159) * 0.8 + sin(t2 * 3.14159) * 1.3;
    pos.z += arcPulse * (aSeed - 0.35) * 2.0;

    // Animation #9: Mouse parallax & subtle magnetic field repulsion
    vec2 pointerWorld = uPointer * vec2(4.2, 2.6);
    vec2 dp = pos.xy - pointerWorld;
    float d = length(dp);
    float repel = smoothstep(2.2, 0.0, d) * mix(0.45, 0.22, t1 * (1.0 - t2));
    pos.xy += (d > 0.001 ? normalize(dp) : vec2(0.0)) * repel;

    // Color shifts smoothly toward Logistics Steel Blue (left) & Construction Gold (right) in corridor state
    vec3 divisionTint = aCorridor.x < 0.0
      ? vec3(0.18, 0.50, 0.85)  // Steel Blue
      : vec3(0.95, 0.65, 0.12); // Amber Gold

    vec3 baseCol = mix(aColor, divisionTint, t2 * 0.72);
    // In light world, darken highlights slightly so gold/steel particles remain crisp on alabaster
    vColor = mix(baseCol, baseCol * vec3(0.72, 0.64, 0.52), uWorldMix * 0.55);

    float twinkle = 0.72 + 0.28 * sin(uTime * 3.2 + aSeed * 40.0);
    // Fade emblem particles softly once solid logo settles (keeps luxurious ambient sparkle!)
    float settleAlpha = mix(0.92, 0.24, t1) + t2 * 0.65;
    vAlpha = clamp(settleAlpha * twinkle, 0.0, 1.0);

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPos;
    float sizeScale = mix(1.25, 0.72, t1) + t2 * 0.65;
    gl_PointSize = clamp(aSize * sizeScale * uPixelRatio * (18.0 / max(1.5, -mvPos.z)), 1.2, 11.0);
  }
`;

export const particleFragmentShader = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float d = length(gl_PointCoord - vec2(0.5));
    if (d > 0.5) discard;
    float glow = pow(1.0 - d * 2.0, 1.75);
    gl_FragColor = vec4(vColor, glow * vAlpha);
  }
`;

export const reflectiveFloorVertexShader = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldPos;

  void main() {
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

export const reflectiveFloorFragmentShader = /* glsl */ `
  uniform float uWorldMix;
  uniform float uTime;
  uniform vec2 uPointer;

  varying vec2 vUv;
  varying vec3 vWorldPos;

  void main() {
    float r = length(vWorldPos.xz);

    // Subtle brushed stone / obsidian radial variation
    float brush = sin(vWorldPos.x * 16.0 + vWorldPos.z * 0.5) * 0.015
                + sin(vWorldPos.z * 22.0) * 0.01;

    vec3 darkBase = vec3(0.028, 0.030, 0.038) + brush * 0.6;
    vec3 lightBase = vec3(0.910, 0.896, 0.865) + brush * 0.4;
    vec3 baseCol = mix(darkBase, lightBase, uWorldMix);

    // Concentric architectural gold studio rings beneath the NLC emblem
    float ring1 = smoothstep(0.045, 0.0, abs(r - 3.6));
    float ring2 = smoothstep(0.035, 0.0, abs(r - 6.2));
    float ring3 = smoothstep(0.03, 0.0, abs(r - 9.0));
    float ringWave = 0.72 + 0.28 * sin(uTime * 1.4 - r * 0.8);

    // Architectural radial grid lines (very subtle luxury drafting floor)
    float gridX = smoothstep(0.025, 0.0, abs(fract(vWorldPos.x * 0.5 + 0.5) - 0.5));
    float gridZ = smoothstep(0.025, 0.0, abs(fract(vWorldPos.z * 0.5 + 0.5) - 0.5));
    float grid = max(gridX, gridZ) * smoothstep(16.0, 2.0, r) * mix(0.06, 0.05, uWorldMix);

    vec3 goldTint = mix(vec3(0.92, 0.65, 0.14), vec3(0.60, 0.37, 0.0), uWorldMix);
    baseCol += goldTint * (ring1 * 0.22 + ring2 * 0.12 + ring3 * 0.07) * ringWave;
    baseCol += goldTint * grid;

    // Warm golden ambient light pool right beneath the emblem reflecting outward
    float centerGlow = exp(-r * r * 0.065) * mix(0.16, 0.09, uWorldMix);
    baseCol += vec3(0.95, 0.68, 0.18) * centerGlow;

    // Subtle pointer reflection sheen across glossy obsidian surface
    vec2 pFloor = uPointer * vec2(4.0, -3.0);
    float spec = exp(-length(vWorldPos.xz - pFloor) * 0.65) * mix(0.08, 0.04, uWorldMix);
    baseCol += vec3(0.92, 0.78, 0.45) * spec;

    // Radial fade to horizon fog
    float alpha = smoothstep(21.0, 3.0, r) * mix(0.88, 0.80, uWorldMix);

    gl_FragColor = vec4(baseCol, alpha);
  }
`;

export const galleryCardVertexShader = /* glsl */ `
  uniform float uBend;

  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec3 pos = position;

    // Cylindrical curved gallery geometry + scroll/drag bend (no wave hover transform)
    float x = pos.x;
    float curve = -(x * x) * (0.065 + uBend * 0.07);
    pos.z += curve;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

export const galleryCardFragmentShader = /* glsl */ `
  uniform sampler2D uMapDark;
  uniform sampler2D uMapLight;
  uniform float uWorldMix;
  uniform vec2 uUvOffset;
  uniform vec2 uUvScale;
  uniform float uOpacity;
  uniform float uIsCutout;
  uniform float uIsConstruction;
  uniform vec3 uAccent;

  varying vec2 vUv;

  void main() {
    // Edge frame mask
    float edgeX = min(vUv.x, 1.0 - vUv.x);
    float edgeY = min(vUv.y, 1.0 - vUv.y);
    float border = 1.0 - smoothstep(0.008, 0.015, min(edgeX, edgeY));

    vec2 sampleUv = uUvOffset + vUv * uUvScale;
    vec4 texD = texture2D(uMapDark, clamp(sampleUv, 0.0, 1.0));
    vec4 texL = texture2D(uMapLight, clamp(sampleUv, 0.0, 1.0));
    vec4 tex = mix(texD, texL, uWorldMix);

    vec3 bgPlate = mix(vec3(0.045, 0.047, 0.056), vec3(0.955, 0.945, 0.922), uWorldMix);

    vec3 finalRgb;
    if (uIsCutout > 0.5) {
      // Composite transparent emblem cleanly over architectural plate
      float radial = length(vUv - vec2(0.5)) * 1.4;
      vec3 plateGrad = mix(bgPlate + vec3(0.035, 0.028, 0.015) * (1.0 - radial), bgPlate, uWorldMix);
      finalRgb = mix(plateGrad, tex.rgb, tex.a);
    } else {
      finalRgb = tex.rgb;
      if (uIsConstruction > 0.5) {
        // Warm bronze/amber cohesion color-grade for aerial concrete site
        float lum = dot(finalRgb, vec3(0.299, 0.587, 0.114));
        vec3 graded = mix(vec3(lum) * vec3(1.06, 0.98, 0.86), finalRgb * vec3(1.06, 0.99, 0.90), 0.72);
        finalRgb = mix(graded * 0.86, graded, uWorldMix * 0.55 + 0.45);
      }
      // Subtle cinematic vignette on photography frames
      float vig = 1.0 - smoothstep(0.45, 0.95, length(vUv - vec2(0.5)) * 1.35) * 0.28;
      finalRgb *= vig;
    }

    // Subtle hairline gold / division border
    vec3 borderCol = mix(vec3(0.84, 0.58, 0.08), uAccent, 0.42);
    finalRgb = mix(finalRgb, borderCol, border * 0.52);

    gl_FragColor = vec4(finalRgb, uOpacity);
  }
`;
