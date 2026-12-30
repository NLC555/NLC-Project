"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import gsap from "gsap";
import {
  GALLERY_CARDS,
  NLC_ASSETS,
  NLC_PALETTE,
  type ParticlePhase,
  type WorldMode,
} from "@/lib/nlc-constants";
import {
  galleryCardFragmentShader,
  galleryCardVertexShader,
  heroLogoFragmentShader,
  heroLogoVertexShader,
  particleFragmentShader,
  particleVertexShader,
  reflectiveFloorFragmentShader,
  reflectiveFloorVertexShader,
} from "@/lib/shaders/logo-shaders";

export interface StageCommands {
  replayCamera: () => void;
  pulseBend: () => void;
  setParticlePhase: (phase: ParticlePhase) => void;
  rotateGalleryTo: (index: number) => void;
  pulsePortalMask: () => void;
}

interface NlcWebGLStageProps {
  world: WorldMode;
  paused: boolean;
  scrollProgressRef: React.MutableRefObject<number>;
  scrollVelocityRef: React.MutableRefObject<number>;
  galleryActiveIndex: number;
  onGalleryIndexChange: (index: number) => void;
  onGalleryCardSelect: (index: number) => void;
  onReady?: () => void;
  commandsRef: React.MutableRefObject<StageCommands | null>;
}

const MAX_PARTICLES = 14000;

function sampleLogoParticles(
  img: HTMLImageElement,
  planeWidth: number,
  planeHeight: number
) {
  const sampleW = 240;
  const sampleH = 160;
  const canvas = document.createElement("canvas");
  canvas.width = sampleW;
  canvas.height = sampleH;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;

  ctx.clearRect(0, 0, sampleW, sampleH);
  ctx.drawImage(img, 0, 0, sampleW, sampleH);
  const { data } = ctx.getImageData(0, 0, sampleW, sampleH);

  const candidates: Array<{
    x: number;
    y: number;
    r: number;
    g: number;
    b: number;
  }> = [];

  for (let py = 0; py < sampleH; py++) {
    for (let px = 0; px < sampleW; px++) {
      const idx = (py * sampleW + px) * 4;
      const a = data[idx + 3];
      if (a < 95) continue;
      const r = data[idx] / 255;
      const g = data[idx + 1] / 255;
      const b = data[idx + 2] / 255;
      candidates.push({
        x: (px / sampleW - 0.5) * planeWidth,
        y: (0.5 - py / sampleH) * planeHeight,
        r,
        g,
        b,
      });
    }
  }

  // Deterministic stride sampling so emblem silhouette stays balanced & uniform
  const count = Math.min(MAX_PARTICLES, candidates.length);
  const emblem = new Float32Array(count * 3);
  const vortex = new Float32Array(count * 3);
  const corridor = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const seeds = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const srcIdx = Math.floor((i / count) * candidates.length);
    const c = candidates[srcIdx];
    const seed = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
    const rand = seed - Math.floor(seed);
    const seed2 = Math.sin(i * 93.9898 + 19.133) * 14563.234;
    const rand2 = seed2 - Math.floor(seed2);

    const o = i * 3;
    emblem[o] = c.x;
    emblem[o + 1] = c.y;
    emblem[o + 2] = (rand - 0.5) * 0.22;

    // Swirling golden orbital vortex
    const theta = rand * Math.PI * 2 + (i / count) * Math.PI * 6;
    const radius = 1.6 + Math.pow(rand2, 0.72) * 7.8;
    vortex[o] = Math.cos(theta) * radius;
    vortex[o + 1] = (rand - 0.5) * 5.2 + Math.sin(theta * 2.0) * 1.1;
    vortex[o + 2] = Math.sin(theta) * radius * 0.78 - 1.2;

    // Exploded dual industrial corridor (Logistics left, Construction right)
    const side = c.x < 0 ? -1 : 1;
    corridor[o] = side * (2.6 + rand * 5.6);
    corridor[o + 1] = (rand2 - 0.45) * 5.4;
    corridor[o + 2] = (rand - 0.5) * 14.0;

    colors[o] = c.r;
    colors[o + 1] = c.g;
    colors[o + 2] = c.b;
    sizes[i] = 0.8 + rand * 1.65;
    seeds[i] = rand;
  }

  return { count, emblem, vortex, corridor, colors, sizes, seeds };
}

export default function NlcWebGLStage({
  world,
  paused,
  scrollProgressRef,
  scrollVelocityRef,
  galleryActiveIndex,
  onGalleryIndexChange,
  onGalleryCardSelect,
  onReady,
  commandsRef,
}: NlcWebGLStageProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const worldTargetRef = useRef<number>(world === "light" ? 1 : 0);
  const pausedRef = useRef<boolean>(paused);
  const onGalleryIndexChangeRef = useRef(onGalleryIndexChange);
  const onGalleryCardSelectRef = useRef(onGalleryCardSelect);
  const onReadyRef = useRef(onReady);

  useEffect(() => {
    worldTargetRef.current = world === "light" ? 1 : 0;
  }, [world]);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    onGalleryIndexChangeRef.current = onGalleryIndexChange;
    onGalleryCardSelectRef.current = onGalleryCardSelect;
    onReadyRef.current = onReady;
  });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let disposed = false;
    let rafId = 0;

    // Renderer (guarded against environments without WebGL support)
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: "high-performance",
      });
    } catch {
      onReadyRef.current?.();
      return;
    }

    const handleContextLost = (ev: Event) => {
      ev.preventDefault();
      cancelAnimationFrame(rafId);
    };
    const handleContextRestored = () => {
      if (!disposed) {
        rafId = requestAnimationFrame(animate);
      }
    };
    renderer.domElement.addEventListener("webglcontextlost", handleContextLost, false);
    renderer.domElement.addEventListener("webglcontextrestored", handleContextRestored, false);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    // Scene & Fog
    const scene = new THREE.Scene();
    const darkBgColor = new THREE.Color(NLC_PALETTE.dark.bg);
    const lightBgColor = new THREE.Color(NLC_PALETTE.light.bg);
    const curBgColor = darkBgColor.clone();
    scene.background = curBgColor;
    const fog = new THREE.FogExp2(curBgColor.getHex(), 0.032);
    scene.fog = fog;

    // Camera
    const camera = new THREE.PerspectiveCamera(
      40,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.1,
      80
    );
    camera.position.set(0, 0.9, 13.5);

    // Procedural PMREM studio environment lighting (Animation #12: Reflective 3D Environment)
    const pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;

    // Lighting rig
    const ambient = new THREE.AmbientLight(0xffffff, 0.65);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffd27a, 1.85);
    keyLight.position.set(5, 8, 9);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x4b8fd1, 0.95);
    fillLight.position.set(-7, 4, 5);
    scene.add(fillLight);

    const rimLight = new THREE.PointLight(0xf0a818, 2.2, 24);
    rimLight.position.set(0, 3.6, -4.2);
    scene.add(rimLight);

    // Textures
    const loader = new THREE.TextureLoader();
    const loadedTextures: THREE.Texture[] = [];

    const loadTex = (url: string) => {
      const tex = loader.load(url);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
      tex.minFilter = THREE.LinearMipmapLinearFilter;
      tex.magFilter = THREE.LinearFilter;
      loadedTextures.push(tex);
      return tex;
    };

    const logoDarkTex = loadTex(NLC_ASSETS.logoDark);
    const logoLightTex = loadTex(NLC_ASSETS.logoLight);

    // Compute monumental hero emblem dimensions filling the full viewport!
    const getFitDimensions = (aspect: number) => {
      // Plane at z=0, camera base distance computed to make the emblem fill ~86% of frame
      const baseHeight = 5.4;
      const baseWidth = baseHeight * 1.5; // 8.1 x 5.4 exact 3:2 aspect!
      const vFovRad = (camera.fov * Math.PI) / 180;
      const distForHeight = baseHeight / (2 * Math.tan(vFovRad / 2) * 0.72);
      const distForWidth =
        baseWidth / (2 * Math.tan(vFovRad / 2) * aspect * 0.88);
      return {
        baseWidth,
        baseHeight,
        fitZ: Math.max(distForHeight, distForWidth, 8.8),
      };
    };

    const initialFit = getFitDimensions(camera.aspect);
    let fitZ = initialFit.fitZ;
    const planeWidth = initialFit.baseWidth;
    const planeHeight = initialFit.baseHeight;
    const floorY = -2.85;

    // ------------------------------------------------------------------
    // HERO GROUP (Full-Page Logo + Mirror Reflection + Gold Arch Rings)
    // ------------------------------------------------------------------
    const heroGroup = new THREE.Group();
    scene.add(heroGroup);

    const heroUniforms = {
      uTexDark: { value: logoDarkTex },
      uTexLight: { value: logoLightTex },
      uWorldMix: { value: worldTargetRef.current },
      uBend: { value: 0 },
      uIsReflection: { value: 0 },
      uPortal: { value: 0.02 },
      uOpacity: { value: 0.0 },
      uSheenProgress: { value: -0.35 },
    };

    const heroGeo = new THREE.PlaneGeometry(planeWidth, planeHeight, 72, 48);
    const heroMat = new THREE.ShaderMaterial({
      uniforms: heroUniforms,
      vertexShader: heroLogoVertexShader,
      fragmentShader: heroLogoFragmentShader,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const heroMesh = new THREE.Mesh(heroGeo, heroMat);
    heroMesh.position.set(0, 0.1, 0);
    heroMesh.renderOrder = 3;
    heroGroup.add(heroMesh);

    // Real-time mirrored floor reflection mesh of the exact NLC emblem!
    const reflUniforms = {
      ...heroUniforms,
      uIsReflection: { value: 1 },
    };
    const reflMat = new THREE.ShaderMaterial({
      uniforms: reflUniforms,
      vertexShader: heroLogoVertexShader,
      fragmentShader: heroLogoFragmentShader,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const reflMesh = new THREE.Mesh(heroGeo, reflMat);
    reflMesh.scale.y = -1;
    reflMesh.position.set(0, floorY - (0.1 - floorY) + 0.08, 0);
    reflMesh.renderOrder = 2;
    heroGroup.add(reflMesh);

    // Brushed metallic gold architectural halo rings (responding to parallax & reflective PMREM)
    const ringGeoLarge = new THREE.TorusGeometry(4.55, 0.028, 24, 128);
    const ringGeoOuter = new THREE.TorusGeometry(5.35, 0.014, 16, 128);
    const goldMetalMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(NLC_PALETTE.goldBright),
      metalness: 0.94,
      roughness: 0.18,
      emissive: new THREE.Color("#6B4200"),
      emissiveIntensity: 0.35,
      transparent: true,
      opacity: 0.62,
    });
    const steelMetalMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#3D7EB8"),
      metalness: 0.88,
      roughness: 0.25,
      transparent: true,
      opacity: 0.42,
    });
    const goldRing = new THREE.Mesh(ringGeoLarge, goldMetalMat);
    goldRing.position.set(0, 0.15, -0.85);
    heroGroup.add(goldRing);

    const outerRing = new THREE.Mesh(ringGeoOuter, steelMetalMat);
    outerRing.position.set(0, 0.15, -1.65);
    outerRing.rotation.x = 0.22;
    heroGroup.add(outerRing);

    // ------------------------------------------------------------------
    // REFLECTIVE 3D STUDIO FLOOR
    // ------------------------------------------------------------------
    const floorGeo = new THREE.PlaneGeometry(46, 46, 1, 1);
    const floorUniforms = {
      uWorldMix: { value: worldTargetRef.current },
      uTime: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
    };
    const floorMat = new THREE.ShaderMaterial({
      uniforms: floorUniforms,
      vertexShader: reflectiveFloorVertexShader,
      fragmentShader: reflectiveFloorFragmentShader,
      transparent: true,
      depthWrite: false,
    });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.set(0, floorY, 0);
    floorMesh.renderOrder = 1;
    scene.add(floorMesh);

    // ------------------------------------------------------------------
    // PARTICLE MORPHING SYSTEM (14K real pixels sampled from nlc-logo!)
    // ------------------------------------------------------------------
    let particleMesh: THREE.Points | null = null;
    let particleGeo: THREE.BufferGeometry | null = null;
    let particleMat: THREE.ShaderMaterial | null = null;
    const particleUniforms = {
      uTime: { value: 0 },
      uMorph: { value: 0 }, // 0 = vortex, 1 = emblem, 2 = industrial corridor
      uPixelRatio: { value: dpr },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uWorldMix: { value: worldTargetRef.current },
    };
    let manualMorphOverride: number | null = null;
    let introComplete = false;

    const buildParticlesFromImage = (img: HTMLImageElement) => {
      if (disposed) return;
      const sampled = sampleLogoParticles(img, planeWidth, planeHeight);
      if (!sampled) return;

      particleGeo = new THREE.BufferGeometry();
      particleGeo.setAttribute(
        "position",
        new THREE.BufferAttribute(sampled.emblem, 3)
      );
      particleGeo.setAttribute(
        "aEmblem",
        new THREE.BufferAttribute(sampled.emblem, 3)
      );
      particleGeo.setAttribute(
        "aVortex",
        new THREE.BufferAttribute(sampled.vortex, 3)
      );
      particleGeo.setAttribute(
        "aCorridor",
        new THREE.BufferAttribute(sampled.corridor, 3)
      );
      particleGeo.setAttribute(
        "aColor",
        new THREE.BufferAttribute(sampled.colors, 3)
      );
      particleGeo.setAttribute(
        "aSize",
        new THREE.BufferAttribute(sampled.sizes, 1)
      );
      particleGeo.setAttribute(
        "aSeed",
        new THREE.BufferAttribute(sampled.seeds, 1)
      );

      particleMat = new THREE.ShaderMaterial({
        uniforms: particleUniforms,
        vertexShader: particleVertexShader,
        fragmentShader: particleFragmentShader,
        transparent: true,
        depthWrite: false,
        blending: THREE.NormalBlending,
      });

      particleMesh = new THREE.Points(particleGeo, particleMat);
      particleMesh.position.set(0, 0.1, 0.18);
      particleMesh.renderOrder = 4;
      scene.add(particleMesh);

      // Start cinematic intro once real logo pixels are sampled!
      runIntroSequence();
      onReadyRef.current?.();
    };

    const particleImg = new Image();
    particleImg.crossOrigin = "anonymous";
    particleImg.onload = () => buildParticlesFromImage(particleImg);
    particleImg.onerror = () => {
      runIntroSequence();
      onReadyRef.current?.();
    };
    particleImg.src = NLC_ASSETS.logoDark;

    // ------------------------------------------------------------------
    // INTERACTIVE 3D CURVED GALLERY (positioned cleanly along z = -12)
    // ------------------------------------------------------------------
    const galleryGroup = new THREE.Group();
    const galleryCenterZ = -13.5;
    galleryGroup.position.set(0, -0.15, galleryCenterZ);
    scene.add(galleryGroup);

    const galleryRadius = 7.4;
    const galleryMaterials: THREE.ShaderMaterial[] = [];
    const galleryMeshes: THREE.Mesh[] = [];
    const cardGeoCache: THREE.BufferGeometry[] = [];
    const galleryCardHover: number[] = GALLERY_CARDS.map(() => 0);

    const angleStep = (Math.PI * 2) / GALLERY_CARDS.length;
    let galleryTargetAngle = 0;
    let galleryCurrentAngle = 0;
    let galleryVelocity = 0;

    GALLERY_CARDS.forEach((card, i) => {
      const texDark =
        card.srcDark === NLC_ASSETS.logoDark
          ? logoDarkTex
          : loadTex(card.srcDark);
      const texLight =
        card.srcLight === NLC_ASSETS.logoLight
          ? logoLightTex
          : card.srcLight === card.srcDark
            ? texDark
            : loadTex(card.srcLight);

      const h = 2.75;
      const w = h * Math.min(1.82, Math.max(1.25, card.aspect));
      const geo = new THREE.PlaneGeometry(w, h, 36, 12);
      cardGeoCache.push(geo);

      const accentColor =
        card.division === "logistics"
          ? new THREE.Color("#2B6CA3")
          : card.division === "construction"
            ? new THREE.Color("#F0A818")
            : new THREE.Color("#D8920A");

      const mat = new THREE.ShaderMaterial({
        uniforms: {
          uMapDark: { value: texDark },
          uMapLight: { value: texLight },
          uWorldMix: { value: worldTargetRef.current },
          uUvOffset: { value: new THREE.Vector2(...card.uvOffset) },
          uUvScale: { value: new THREE.Vector2(...card.uvScale) },
          uBend: { value: 0 },
          uOpacity: { value: 1 },
          uIsCutout: { value: card.isEmblemCutout ? 1 : 0 },
          uIsConstruction: { value: 0 },
          uAccent: { value: accentColor },
        },
        vertexShader: galleryCardVertexShader,
        fragmentShader: galleryCardFragmentShader,
        transparent: true,
        side: THREE.DoubleSide,
      });
      galleryMaterials.push(mat);

      const mesh = new THREE.Mesh(geo, mat);
      const angle = i * angleStep;
      mesh.position.set(
        Math.sin(angle) * galleryRadius,
        0,
        Math.cos(angle) * galleryRadius
      );
      mesh.rotation.y = angle;
      mesh.userData = { galleryIndex: i };
      galleryGroup.add(mesh);
      galleryMeshes.push(mesh);
    });

    // Subtle glowing gold platform ring beneath the 3D Curved Gallery
    const galleryRingGeo = new THREE.TorusGeometry(galleryRadius, 0.025, 12, 128);
    const galleryRing = new THREE.Mesh(galleryRingGeo, goldMetalMat);
    galleryRing.rotation.x = Math.PI / 2;
    galleryRing.position.set(0, floorY + 0.14, 0);
    galleryGroup.add(galleryRing);

    // ------------------------------------------------------------------
    // CINEMATIC INTRO & IMPERATIVE COMMANDS
    // ------------------------------------------------------------------
    const camRig = {
      dollyZ: 17.5,
      arcY: 2.35,
      arcX: -1.8,
    };
    const introTl = gsap.timeline({ paused: true });

    const runIntroSequence = () => {
      introComplete = false;
      manualMorphOverride = null;
      introTl.clear();
      particleUniforms.uMorph.value = 0;
      heroUniforms.uPortal.value = 0.02;
      heroUniforms.uOpacity.value = 0;
      heroUniforms.uBend.value = 0.35;
      heroUniforms.uSheenProgress.value = -0.35;
      camRig.dollyZ = fitZ + 7.2;
      camRig.arcY = 2.45;
      camRig.arcX = -1.65;

      introTl
        .to(
          particleUniforms.uMorph,
          { value: 1.0, duration: 2.1, ease: "power3.inOut" },
          0
        )
        .to(
          camRig,
          { dollyZ: fitZ, arcY: 0.25, arcX: 0, duration: 2.4, ease: "power3.out" },
          0
        )
        .to(
          heroUniforms.uPortal,
          { value: 1.05, duration: 1.55, ease: "power3.inOut" },
          0.45
        )
        .to(
          heroUniforms.uOpacity,
          { value: 1.0, duration: 1.05, ease: "power2.out" },
          0.45
        )
        .to(
          heroUniforms.uBend,
          { value: 0.0, duration: 1.6, ease: "power3.out" },
          0.6
        )
        .to(
          heroUniforms.uSheenProgress,
          { value: 1.38, duration: 1.4, ease: "power2.inOut" },
          1.35
        )
        .call(() => {
          introComplete = true;
        });

      introTl.play(0);
    };

    const pulseBend = () => {
      gsap.fromTo(
        heroUniforms.uBend,
        { value: 0.45 },
        { value: 0, duration: 1.15, ease: "power3.out" }
      );
    };

    const pulsePortalMask = () => {
      gsap.fromTo(
        heroUniforms.uPortal,
        { value: 0.05 },
        { value: 1.08, duration: 1.25, ease: "power3.inOut" }
      );
    };

    const setParticlePhase = (phase: ParticlePhase) => {
      const target = phase === "vortex" ? 0 : phase === "emblem" ? 1 : 2;
      manualMorphOverride = target;
      gsap.to(particleUniforms.uMorph, {
        value: target,
        duration: 1.45,
        ease: "power3.inOut",
      });
      if (phase === "emblem") {
        gsap.to(heroUniforms.uOpacity, { value: 1, duration: 0.8 });
        // Release manual override after settling so scroll stays natural
        gsap.delayedCall(2.6, () => {
          manualMorphOverride = null;
        });
      } else {
        gsap.to(heroUniforms.uOpacity, { value: 0.22, duration: 0.8 });
      }
    };

    const rotateGalleryTo = (idx: number) => {
      galleryTargetAngle = -idx * angleStep;
    };

    commandsRef.current = {
      replayCamera: runIntroSequence,
      pulseBend,
      setParticlePhase,
      rotateGalleryTo,
      pulsePortalMask,
    };

    // ------------------------------------------------------------------
    // POINTER, RAYCASTER & GALLERY DRAG INTERACTION
    // ------------------------------------------------------------------
    const pointerNdc = new THREE.Vector2(0, 0);
    const pointerLerped = new THREE.Vector2(0, 0);
    const pointerUv = new THREE.Vector2(0.5, 0.5);
    const raycaster = new THREE.Raycaster();
    let pointerSpeed = 0;
    let lastPX = 0;
    let lastPY = 0;
    let isDraggingGallery = false;
    let dragStartX = 0;
    let dragMoved = false;

    const handlePointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = -(e.clientY / window.innerHeight) * 2 + 1;
      const dx = nx - lastPX;
      const dy = ny - lastPY;
      pointerSpeed = Math.min(1.5, pointerSpeed + Math.hypot(dx, dy) * 3.8);
      lastPX = nx;
      lastPY = ny;
      pointerNdc.set(nx, ny);

      if (isDraggingGallery) {
        const deltaX = e.clientX - dragStartX;
        if (Math.abs(deltaX) > 6) dragMoved = true;
        galleryTargetAngle += deltaX * 0.0052;
        galleryVelocity = deltaX * 0.015;
        dragStartX = e.clientX;
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (scrollProgressRef.current >= 0.56 && scrollProgressRef.current <= 0.90) {
        isDraggingGallery = true;
        dragMoved = false;
        dragStartX = e.clientX;
      }
    };

    const handlePointerUp = () => {
      if (isDraggingGallery) {
        isDraggingGallery = false;
        if (!dragMoved) {
          // Check gallery card click
          raycaster.setFromCamera(pointerNdc, camera);
          const hits = raycaster.intersectObjects(galleryMeshes, false);
          if (hits.length > 0) {
            const idx = hits[0].object.userData.galleryIndex as number;
            rotateGalleryTo(idx);
            onGalleryIndexChangeRef.current(idx);
            onGalleryCardSelectRef.current(idx);
          }
        } else {
          // Snap smoothly to nearest gallery panel index
          const rawIdx = Math.round(-galleryTargetAngle / angleStep);
          const normIdx =
            ((rawIdx % GALLERY_CARDS.length) + GALLERY_CARDS.length) %
            GALLERY_CARDS.length;
          onGalleryIndexChangeRef.current(normIdx);
        }
      }
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerdown", handlePointerDown, { passive: true });
    window.addEventListener("pointerup", handlePointerUp, { passive: true });

    // Resize observer
    const handleResize = () => {
      if (disposed || !container) return;
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      const fit = getFitDimensions(camera.aspect);
      fitZ = fit.fitZ;
      if (introComplete) {
        camRig.dollyZ = fitZ;
      }
    };
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    // ------------------------------------------------------------------
    // RENDER LOOP (60fps smooth choreography)
    // ------------------------------------------------------------------
    let elapsed = 0;
    let lastTime = performance.now();
    let curWorldMix = worldTargetRef.current;

    const animate = (now: number) => {
      if (disposed) return;
      rafId = requestAnimationFrame(animate);

      const rawDt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      if (!pausedRef.current) {
        elapsed += rawDt;
      }

      // Smooth world theme transition (Animation #11)
      curWorldMix += (worldTargetRef.current - curWorldMix) * Math.min(1, rawDt * 4.5);
      curBgColor.copy(darkBgColor).lerp(lightBgColor, curWorldMix);
      scene.background = curBgColor;
      fog.color.copy(curBgColor);
      fog.density = 0.032 - curWorldMix * 0.006;

      // Pointer easing & decay
      pointerLerped.lerp(pointerNdc, Math.min(1, rawDt * 5.2));
      pointerSpeed *= Math.pow(0.08, rawDt);

      // Scroll progress & velocity
      const scrollP = Math.max(0, Math.min(1, scrollProgressRef.current));
      const scrollV = scrollVelocityRef.current;
      scrollVelocityRef.current *= Math.pow(0.04, rawDt);

      // Automatic sheen cycle every ~7 seconds
      if (introComplete && !pausedRef.current) {
        const cycle = (elapsed * 0.16) % 2.4;
        if (cycle < 1.35) {
          heroUniforms.uSheenProgress.value = -0.35 + cycle * 1.28;
        }
      }

      // Smooth cylindrical bend on scroll velocity only (no wave distortion / chromatic aberration)
      const autoBend = Math.max(-0.32, Math.min(0.32, scrollV * 0.00045));
      if (introComplete) {
        heroUniforms.uBend.value +=
          (autoBend - heroUniforms.uBend.value) * Math.min(1, rawDt * 6);
      }

      heroUniforms.uWorldMix.value = curWorldMix;

      // Particle morph sync with scroll progress (unless manual override active)
      particleUniforms.uTime.value = elapsed;
      particleUniforms.uWorldMix.value = curWorldMix;
      particleUniforms.uPointer.value.copy(pointerLerped);
      if (introComplete && manualMorphOverride === null) {
        // 0..0.18 -> emblem (1.0), 0.18..0.52 -> explode into dual corridor (2.0)
        const scrollMorph =
          scrollP < 0.18
            ? 1.0
            : Math.min(2.0, 1.0 + (scrollP - 0.18) / 0.28);
        particleUniforms.uMorph.value +=
          (scrollMorph - particleUniforms.uMorph.value) * Math.min(1, rawDt * 4.2);
      }

      // Fade hero emblem smoothly as user scrolls into division particle corridor
      if (introComplete && manualMorphOverride === null) {
        const heroFade = 1 - Math.max(0, Math.min(1, (scrollP - 0.16) / 0.16));
        heroUniforms.uOpacity.value +=
          (heroFade - heroUniforms.uOpacity.value) * Math.min(1, rawDt * 5);
      }

      // Keep floor & gold ring subtle contrast in both worlds
      floorUniforms.uTime.value = elapsed;
      floorUniforms.uWorldMix.value = curWorldMix;
      floorUniforms.uPointer.value.copy(pointerLerped);
      goldMetalMat.color.set(curWorldMix > 0.5 ? "#B57300" : "#F0A818");
      goldMetalMat.opacity = 0.42 + (1 - curWorldMix) * 0.25;
      outerRing.rotation.z = elapsed * 0.08;
      goldRing.rotation.z = -elapsed * 0.05;

      // Gentle 2D parallax depth on orbital rings only (3D hover tilt transformation removed)
      goldRing.position.x = -pointerLerped.x * 0.24;
      outerRing.position.x = pointerLerped.x * 0.36;

      // Curved Gallery rotation (hover wave/tilt removed)
      galleryCurrentAngle +=
        (galleryTargetAngle - galleryCurrentAngle) * Math.min(1, rawDt * 6.5);
      galleryGroup.rotation.y = galleryCurrentAngle;
      galleryVelocity *= Math.pow(0.06, rawDt);

      const galleryBend = Math.max(
        -0.7,
        Math.min(0.7, Math.abs(galleryVelocity) * 2.0 + Math.abs(scrollV) * 0.0004)
      );
      galleryMaterials.forEach((mat, i) => {
        mat.uniforms.uBend.value = galleryBend;
        mat.uniforms.uWorldMix.value = curWorldMix;
        const visFade = Math.max(
          0,
          Math.min(1, (scrollP - 0.44) / 0.16)
        ) * (1 - Math.max(0, Math.min(1, (scrollP - 0.88) / 0.12)));
        mat.uniforms.uOpacity.value = Math.max(0.0, visFade);
        void i;
      });
      galleryRing.visible = scrollP > 0.42;

      // Animation #1: Cinematic Camera Movement across scroll timeline
      let targetCamX = camRig.arcX + pointerLerped.x * 0.62;
      let targetCamY = camRig.arcY + pointerLerped.y * 0.36;
      let targetCamZ = camRig.dollyZ;
      let lookX = 0;
      let lookY = 0.05;
      let lookZ = 0;

      if (scrollP > 0.12 && scrollP <= 0.56) {
        const t = (scrollP - 0.12) / 0.44;
        const ease = t * t * (3 - 2 * t);
        targetCamZ = THREE.MathUtils.lerp(camRig.dollyZ, 2.2, ease);
        targetCamY = THREE.MathUtils.lerp(camRig.arcY, 1.35, ease);
        targetCamX = Math.sin(ease * Math.PI) * 1.45 + pointerLerped.x * 0.45;
        lookZ = THREE.MathUtils.lerp(0, galleryCenterZ, ease * 0.85);
        lookY = THREE.MathUtils.lerp(0.05, 0.25, ease);
      } else if (scrollP > 0.56 && scrollP <= 0.88) {
        // Inside/facing the sweeping 3D Curved Gallery arc (framed cleanly between header & controls)
        targetCamZ = galleryCenterZ + 13.0;
        targetCamY = 0.65 + pointerLerped.y * 0.32;
        targetCamX = pointerLerped.x * 0.55;
        lookZ = galleryCenterZ;
        lookY = 0.38;
      } else if (scrollP > 0.88) {
        const t = (scrollP - 0.88) / 0.12;
        targetCamZ = THREE.MathUtils.lerp(galleryCenterZ + 13.0, galleryCenterZ + 15.2, t);
        targetCamY = THREE.MathUtils.lerp(0.65, 2.4, t);
        targetCamX = pointerLerped.x * 0.35;
        lookZ = galleryCenterZ;
        lookY = -0.35;
      }

      camera.position.x += (targetCamX - camera.position.x) * Math.min(1, rawDt * 4.5);
      camera.position.y += (targetCamY - camera.position.y) * Math.min(1, rawDt * 4.5);
      camera.position.z += (targetCamZ - camera.position.z) * Math.min(1, rawDt * 4.5);
      camera.lookAt(lookX, lookY, lookZ);

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      introTl.kill();
      resizeObserver.disconnect();
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointerup", handlePointerUp);
      renderer.domElement.removeEventListener("webglcontextlost", handleContextLost);
      renderer.domElement.removeEventListener("webglcontextrestored", handleContextRestored);
      commandsRef.current = null;

      // Full GPU resource disposal
      heroGeo.dispose();
      heroMat.dispose();
      reflMat.dispose();
      ringGeoLarge.dispose();
      ringGeoOuter.dispose();
      goldMetalMat.dispose();
      steelMetalMat.dispose();
      floorGeo.dispose();
      floorMat.dispose();
      galleryRingGeo.dispose();
      cardGeoCache.forEach((g) => g.dispose());
      galleryMaterials.forEach((m) => m.dispose());
      loadedTextures.forEach((t) => t.dispose());
      particleGeo?.dispose();
      particleMat?.dispose();
      envTarget.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [commandsRef, scrollProgressRef, scrollVelocityRef]);

  // Sync external gallery active index prop smoothly
  useEffect(() => {
    commandsRef.current?.rotateGalleryTo(galleryActiveIndex);
  }, [galleryActiveIndex, commandsRef]);

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-0 h-[100svh] w-full"
      aria-hidden="true"
    />
  );
}
