"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import * as THREE from "three";
import {
  CELESTIAL_BODIES,
  CELESTIAL_BODY_BY_ID,
  type CelestialBodyConfig,
  type CelestialBodyId,
  type UniverseSceneModeProps,
} from "@/lib/universe-data";
import {
  createAccretionDiskTexture,
  createAsymmetricAsteroidGeometry,
  createAtmosphereMaterial,
  createMoonTextures,
  createNebulaCloudTexture,
  createPlanetaryRingBandTexture,
  createPlanetSurfaceTextures,
  createSacredAstrolabeTexture,
  createSoftGlowTexture,
  disposeObject3D,
} from "@/lib/universe-textures";
import { mountCanvas2DUniverse } from "@/lib/universe-canvas2d-fallback";

/**
 * Attempts to create a Three.js WebGLRenderer with relaxed settings suitable for
 * integrated GPUs and software WebGL (powerPreference: "default", never setting
 * failIfMajorPerformanceCaveat: true), automatically retrying with antialias: false.
 */
function createSafeWebGLRenderer(): THREE.WebGLRenderer | null {
  const attempts: THREE.WebGLRendererParameters[] = [
    {
      antialias: true,
      alpha: false,
      powerPreference: "default",
      failIfMajorPerformanceCaveat: false,
    },
    {
      antialias: false,
      alpha: false,
      powerPreference: "default",
      failIfMajorPerformanceCaveat: false,
    },
    {
      antialias: false,
      alpha: false,
      precision: "mediump",
      powerPreference: "default",
      failIfMajorPerformanceCaveat: false,
    },
  ];

  for (const options of attempts) {
    try {
      const candidate = new THREE.WebGLRenderer(options);
      const gl = candidate.getContext();
      if (gl && !gl.isContextLost()) {
        return candidate;
      }
      candidate.dispose();
    } catch {
      // Retry with the next more permissive WebGL configuration
    }
  }
  return null;
}

const WARP_DURATION_SEC = 0.62;
const INTRO_DURATION_SEC = 2.1;
const INTRO_START_DIST = 58;
const INTRO_START_PITCH = 0.94;
const INTRO_START_YAW = -0.36;
const MIN_ZOOM_DIST = 14;
const MAX_ZOOM_DIST = 42;
const MIN_PITCH = 0.14;
const MAX_PITCH = 1.32;
const DEFAULT_DESKTOP_DIST = 26.5;
const DEFAULT_MOBILE_DIST = 35.5;
const DRAG_THRESHOLD_PX = 6;
const WARP_FOV_DELTA = 20;

const EVENT_HORIZON_VERTEX = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewDir;

  void main() {
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPosition.xyz);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const EVENT_HORIZON_FRAGMENT = /* glsl */ `
  uniform float uTime;

  varying vec3 vNormal;
  varying vec3 vViewDir;

  void main() {
    float ndotv = clamp(dot(normalize(vNormal), normalize(vViewDir)), 0.0, 1.0);
    float rimIndigo = pow(max(0.0, 1.0 - ndotv), 4.4);
    float rimPhoton = pow(max(0.0, 1.0 - ndotv), 11.0);
    float pulse = 0.88 + 0.12 * sin(uTime * 2.1);

    vec3 voidBlack = vec3(0.004, 0.005, 0.014);
    vec3 indigoEdge = vec3(0.24, 0.14, 0.56) * rimIndigo * 0.95;
    vec3 goldPhoton = vec3(1.0, 0.94, 0.76) * rimPhoton * 1.45 * pulse;

    gl_FragColor = vec4(voidBlack + indigoEdge + goldPhoton, 1.0);
  }
`;

const PULSAR_JET_VERTEX = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewDir;

  void main() {
    vUv = uv;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPosition.xyz);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const PULSAR_JET_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform vec3 uInnerColor;
  uniform vec3 uOuterColor;
  uniform float uOpacity;

  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewDir;

  void main() {
    float baseFade = smoothstep(0.0, 0.14, vUv.y);
    float tipFade = pow(clamp(1.0 - vUv.y, 0.0, 1.0), 1.75);
    float edgeSoft = pow(max(0.0, abs(dot(normalize(vNormal), normalize(vViewDir)))), 0.72);
    float waveA = 0.74 + 0.26 * sin(vUv.y * 20.0 - uTime * 5.6 + vUv.x * 12.566);
    float waveB = 0.84 + 0.16 * cos(vUv.y * 11.0 - uTime * 3.4);
    float alpha = baseFade * tipFade * edgeSoft * waveA * waveB * uOpacity;
    vec3 color = mix(uInnerColor, uOuterColor, smoothstep(0.06, 0.74, vUv.y));
    gl_FragColor = vec4(color * alpha, alpha);
  }
`;

const TWINKLE_STAR_VERTEX = /* glsl */ `
  attribute vec3 aColor;
  attribute float aSize;
  attribute float aPhase;
  attribute float aTwinkleSpeed;

  uniform float uTime;
  uniform float uPixelRatio;

  varying vec3 vColor;
  varying float vTwinkle;

  void main() {
    vColor = aColor;
    float waveA = sin(uTime * aTwinkleSpeed + aPhase);
    float waveB = cos(uTime * (aTwinkleSpeed * 0.63) + aPhase * 1.73);
    vTwinkle = clamp(0.56 + 0.29 * waveA + 0.15 * waveB, 0.24, 1.18);

    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    float depth = max(-mvPosition.z, 1.0);
    gl_PointSize = clamp(
      aSize * uPixelRatio * (185.0 / depth) * (0.86 + 0.22 * vTwinkle),
      1.0,
      24.0
    );
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const TWINKLE_STAR_FRAGMENT = /* glsl */ `
  uniform float uGlobalOpacity;

  varying vec3 vColor;
  varying float vTwinkle;

  void main() {
    vec2 p = gl_PointCoord - vec2(0.5);
    float d = length(p);
    if (d > 0.5) discard;

    float core = exp(-d * d * 42.0);
    float halo = pow(clamp(1.0 - d * 2.0, 0.0, 1.0), 2.5) * 0.58;
    float alpha = clamp((core + halo) * vTwinkle * uGlobalOpacity, 0.0, 1.0);
    vec3 starColor = mix(vColor, vec3(1.0, 0.99, 0.96), core * 0.68);
    gl_FragColor = vec4(starColor * alpha, alpha);
  }
`;

function clamp(value: number, min: number, max: number): number {
  return value < min ? min : value > max ? max : value;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const denom = Math.max(Math.abs(edge1 - edge0), 0.0001);
  const sign = edge1 >= edge0 ? 1 : -1;
  const t = clamp(((x - edge0) * sign) / denom, 0, 1);
  return t * t * (3 - 2 * t);
}

function createSeededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function isOverUiOverlay(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  return Boolean(target.closest('[data-ui-overlay="true"]'));
}

function isOverPlanetLabel(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  return Boolean(target.closest('[data-planet-label="true"]'));
}

function getPortalFov(width: number, height: number): number {
  const aspect = width / Math.max(height, 1);
  if (aspect < 0.72) return 58;
  if (aspect < 0.92) return 54;
  return 50;
}

function getDefaultCameraDistance(width: number, height: number): number {
  const aspect = width / Math.max(height, 1);
  if (aspect < 0.72) return 38.5;
  if (aspect < 0.92 || width < 768) return DEFAULT_MOBILE_DIST;
  return DEFAULT_DESKTOP_DIST;
}

/**
 * Remaps THREE.RingGeometry UVs radially into [0.33..0.98] so concentric planetary ring textures
 * display clean ringlets and inner/outer feathering without clipping.
 */
function createRemappedRingGeometry(
  innerRadius: number,
  outerRadius: number,
  thetaSegments = 96,
): THREE.RingGeometry {
  const geometry = new THREE.RingGeometry(
    innerRadius,
    outerRadius,
    thetaSegments,
    4,
  );
  const pos = geometry.attributes.position;
  const uv = geometry.attributes.uv;
  const span = Math.max(outerRadius - innerRadius, 0.0001);

  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const r = Math.hypot(x, y);
    const theta = Math.atan2(y, x);
    const frac = clamp((r - innerRadius) / span, 0, 1);
    const uvRadius = (0.33 + frac * 0.65) * 0.5;
    uv.setXY(
      i,
      0.5 + Math.cos(theta) * uvRadius,
      0.5 + Math.sin(theta) * uvRadius,
    );
  }
  uv.needsUpdate = true;
  return geometry;
}

interface ConstellationSpec {
  azimuth: number;
  elevation: number;
  radius: number;
  scale: number;
  colorHex: string;
  stars: ReadonlyArray<readonly [number, number, number]>;
  edges: ReadonlyArray<readonly [number, number]>;
}

const DEEP_CONSTELLATIONS: readonly ConstellationSpec[] = [
  {
    // Bắc Đẩu (Big Dipper)
    azimuth: -0.52,
    elevation: 0.44,
    radius: 82,
    scale: 13.5,
    colorHex: "#F7E3A8",
    stars: [
      [-1.35, 0.25, 0.0],
      [-0.82, 0.36, 0.12],
      [-0.32, 0.22, -0.08],
      [0.14, 0.02, 0.14],
      [0.24, -0.52, -0.1],
      [0.98, -0.46, 0.08],
      [1.06, 0.14, -0.12],
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 6],
      [6, 3],
    ],
  },
  {
    // Lạp Hộ (Orion)
    azimuth: 0.68,
    elevation: 0.36,
    radius: 86,
    scale: 12.8,
    colorHex: "#93C5FD",
    stars: [
      [-0.64, 0.92, 0.1],
      [0.58, 0.78, -0.12],
      [-0.24, 0.05, 0.08],
      [0.02, -0.02, 0.0],
      [0.28, -0.09, -0.08],
      [-0.56, -0.92, -0.1],
      [0.64, -0.84, 0.14],
    ],
    edges: [
      [0, 1],
      [0, 2],
      [1, 4],
      [2, 3],
      [3, 4],
      [2, 5],
      [4, 6],
      [5, 6],
    ],
  },
  {
    // Thiên Hậu (Cassiopeia W)
    azimuth: 2.18,
    elevation: 0.52,
    radius: 80,
    scale: 12.2,
    colorHex: "#F7E3A8",
    stars: [
      [-1.18, 0.34, 0.1],
      [-0.58, -0.34, -0.12],
      [0.0, 0.16, 0.08],
      [0.56, -0.42, -0.06],
      [1.16, 0.26, 0.12],
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
    ],
  },
  {
    // Thiên Nga (Cygnus / Northern Cross)
    azimuth: -2.05,
    elevation: 0.32,
    radius: 84,
    scale: 13.0,
    colorHex: "#93C5FD",
    stars: [
      [0.0, 1.02, 0.08],
      [0.0, 0.12, 0.0],
      [0.0, -0.94, -0.1],
      [-0.95, 0.24, -0.12],
      [0.98, -0.02, 0.12],
      [-0.48, 0.2, 0.04],
    ],
    edges: [
      [0, 1],
      [1, 2],
      [3, 5],
      [5, 1],
      [1, 4],
    ],
  },
  {
    // Thiên Hạt (Scorpius)
    azimuth: 3.12,
    elevation: -0.18,
    radius: 88,
    scale: 13.2,
    colorHex: "#F7E3A8",
    stars: [
      [-0.98, 0.68, 0.1],
      [-0.86, 0.3, -0.06],
      [-0.52, 0.44, 0.12],
      [-0.18, 0.18, 0.0],
      [0.14, -0.22, -0.1],
      [0.44, -0.66, 0.08],
      [0.92, -0.72, -0.08],
      [1.08, -0.36, 0.1],
    ],
    edges: [
      [0, 2],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 6],
      [6, 7],
    ],
  },
];

interface AsteroidOrbitData {
  angle: number;
  radius: number;
  yOffset: number;
  orbitSpeed: number;
  scaleX: number;
  scaleY: number;
  scaleZ: number;
  rotX: number;
  rotY: number;
  rotZ: number;
  spinX: number;
  spinY: number;
  spinZ: number;
}

interface NebulaCloudItem {
  sprite: THREE.Sprite;
  basePos: THREE.Vector3;
  baseScale: number;
  baseOpacity: number;
  driftSpeed: number;
  driftAmp: number;
  phase: number;
}

interface MeteorItem {
  line: THREE.Line;
  headSprite: THREE.Sprite;
  active: boolean;
  age: number;
  duration: number;
  startPos: THREE.Vector3;
  velocity: THREE.Vector3;
  tailLength: number;
}

interface SupernovaItem {
  group: THREE.Group;
  coreSprite: THREE.Sprite;
  ringMesh: THREE.Mesh;
  ringMaterial: THREE.MeshBasicMaterial;
  coreMaterial: THREE.SpriteMaterial;
  timer: number;
  nextPulseDelay: number;
  pulseDuration: number;
  isPulsing: boolean;
  pulseAge: number;
  baseScale: number;
}

interface CometTailState {
  points: THREE.Points;
  positions: Float32Array;
  colors: Float32Array;
  fracs: Float32Array;
  spreadX: Float32Array;
  spreadY: Float32Array;
  spreadZ: Float32Array;
  sparklePhase: Float32Array;
  count: number;
}

interface CelestialBodyRuntime {
  config: CelestialBodyConfig;
  orbitPivot: THREE.Group;
  orbitLine: THREE.LineLoop;
  orbitLineMaterial: THREE.LineBasicMaterial;
  anchor: THREE.Group;
  visualGroup: THREE.Group;
  mainMesh: THREE.Mesh;
  mainMaterial: THREE.MeshStandardMaterial;
  baseEmissiveIntensity: number;
  atmosphereMaterial: THREE.ShaderMaterial;
  haloSprite: THREE.Sprite;
  haloMaterial: THREE.SpriteMaterial;
  hitMesh: THREE.Mesh;
  angle: number;
  currentScale: number;
  currentHoverBoost: number;
  extraRotators: Array<{
    object: THREE.Object3D;
    speedX: number;
    speedY: number;
    speedZ: number;
  }>;
  satellites: Array<{
    pivot: THREE.Group;
    mesh: THREE.Mesh;
    speed: number;
    spinSpeed: number;
  }>;
  cometTail?: CometTailState;
}

interface CursorTrailParticle {
  age: number;
  maxAge: number;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  baseColor: THREE.Color;
}

interface WarpState {
  active: boolean;
  bodyId: CelestialBodyId | null;
  elapsed: number;
  startCamPos: THREE.Vector3;
  startLookAt: THREE.Vector3;
  targetWorldPos: THREE.Vector3;
  navigated: boolean;
}

export function Universe3DScene({ mode }: UniverseSceneModeProps) {
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasHostRef = useRef<HTMLDivElement | null>(null);
  const warpOverlayRef = useRef<HTMLDivElement | null>(null);
  const labelRefs = useRef<Record<CelestialBodyId, HTMLButtonElement | null>>({
    "boi-toan": null,
    "ban-do-sao": null,
    "tuoi-menh": null,
    "su-nghiep-tinh-duyen": null,
    "ngay-dep": null,
    "ngay-le": null,
  });
  const descRefs = useRef<Record<CelestialBodyId, HTMLSpanElement | null>>({
    "boi-toan": null,
    "ban-do-sao": null,
    "tuoi-menh": null,
    "su-nghiep-tinh-duyen": null,
    "ngay-dep": null,
    "ngay-le": null,
  });

  const modeRef = useRef<"portal" | "ambient">(mode);
  const hoveredIdRef = useRef<CelestialBodyId | null>(null);
  const labelHoveredIdRef = useRef<CelestialBodyId | null>(null);
  const triggerWarpRef = useRef<((id: CelestialBodyId) => void) | null>(null);
  const canvasElementRef = useRef<HTMLCanvasElement | null>(null);

  const [hoveredBody, setHoveredBody] = useState<CelestialBodyConfig | null>(
    null,
  );
  const [isWarping, setIsWarping] = useState(false);

  // Sync mode into persistent WebGL loop without recreating WebGL context
  useEffect(() => {
    modeRef.current = mode;
    const canvasEl = canvasElementRef.current;
    if (canvasEl) {
      canvasEl.style.touchAction = mode === "portal" ? "none" : "auto";
      canvasEl.style.cursor = mode === "portal" ? "grab" : "default";
    }
    if (mode === "ambient") {
      hoveredIdRef.current = null;
      labelHoveredIdRef.current = null;
    }
  }, [mode]);

  // Prefetch all 6 routes on mount so post-warp navigation is instant
  useEffect(() => {
    for (const body of CELESTIAL_BODIES) {
      router.prefetch(body.href);
    }
  }, [router]);

  const handleLabelEnter = useCallback((id: CelestialBodyId) => {
    if (modeRef.current !== "portal") return;
    labelHoveredIdRef.current = id;
    hoveredIdRef.current = id;
    setHoveredBody(CELESTIAL_BODY_BY_ID[id]);
  }, []);

  const handleLabelLeave = useCallback((id: CelestialBodyId) => {
    if (labelHoveredIdRef.current === id) {
      labelHoveredIdRef.current = null;
      hoveredIdRef.current = null;
      setHoveredBody(null);
    }
  }, []);

  const handleLabelClick = useCallback((id: CelestialBodyId) => {
    triggerWarpRef.current?.(id);
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    const canvasHost = canvasHostRef.current;
    if (!container || !canvasHost) return;

    const initialWidth = Math.max(container.clientWidth, window.innerWidth, 1);
    const initialHeight = Math.max(
      container.clientHeight,
      window.innerHeight,
      1,
    );
    const isMobileInit = initialWidth < 768;

    const startCanvas2DFallback = () =>
      mountCanvas2DUniverse({
        container,
        canvasHost,
        warpOverlayRef,
        labelRefs,
        descRefs,
        modeRef,
        hoveredIdRef,
        labelHoveredIdRef,
        triggerWarpRef,
        canvasElementRef,
        onHoverChange: (body) => setHoveredBody(body),
        onWarpingChange: (warping) => setIsWarping(warping),
        onNavigate: (href) => router.push(href),
      });

    const forceCanvas2D =
      new URLSearchParams(window.location.search).get("renderer") === "2d";
    const maybeRenderer = forceCanvas2D ? null : createSafeWebGLRenderer();
    if (!maybeRenderer) {
      return startCanvas2DFallback();
    }
    const renderer = maybeRenderer;

    const initialPixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setClearColor(0x03040a, 1);
    renderer.setPixelRatio(initialPixelRatio);
    renderer.setSize(initialWidth, initialHeight, false);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.16;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const canvas = renderer.domElement;
    canvasElementRef.current = canvas;
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.display = "block";
    canvas.style.touchAction = modeRef.current === "portal" ? "none" : "auto";
    canvas.style.cursor = modeRef.current === "portal" ? "grab" : "default";
    canvasHost.innerHTML = "";
    canvasHost.appendChild(canvas);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x03040a, 0.0044);

    let baseFov = getPortalFov(initialWidth, initialHeight);
    const camera = new THREE.PerspectiveCamera(
      baseFov,
      initialWidth / initialHeight,
      0.1,
      440,
    );

    const baseElevation = 0.445;
    let targetZoomDist = getDefaultCameraDistance(initialWidth, initialHeight);
    let currentZoomDist = targetZoomDist;
    let userYaw = 0;
    let currentYaw = 0;
    let userPitch = baseElevation;
    let currentPitch = baseElevation;

    // Cinematic 2.1s deep-space fly-in intro on initial portal load
    let introActive = modeRef.current === "portal";
    let introElapsed = 0;
    let introCurrentDist = introActive ? INTRO_START_DIST : targetZoomDist;
    let introCurrentPitch = introActive ? INTRO_START_PITCH : userPitch;
    let introCurrentYaw = introActive ? INTRO_START_YAW : userYaw;

    camera.position.set(
      Math.sin(introCurrentYaw) * Math.cos(introCurrentPitch) * introCurrentDist,
      Math.sin(introCurrentPitch) * introCurrentDist,
      Math.cos(introCurrentYaw) * Math.cos(introCurrentPitch) * introCurrentDist,
    );
    camera.lookAt(0, 0, 0);

    // =========================================================================
    // STRONG 3D VOLUMETRIC SPHERICAL LIGHTING
    // =========================================================================
    // Soft cool-indigo ambient preserves genuine 3D shadow hemispheres while showing fissures/auras
    const ambientLight = new THREE.AmbientLight(0x3e4a84, 0.34);
    scene.add(ambientLight);

    const hemiLight = new THREE.HemisphereLight(0x94a3d8, 0x0b0e24, 0.22);
    scene.add(hemiLight);

    // Bright warm-gold PointLight at the central Cosmic Core (0, 0, 0) for vivid day/night curvature
    const coreLight = new THREE.PointLight(0xffe4a8, 44, 88, 1.1);
    coreLight.position.set(0, 0, 0);
    scene.add(coreLight);

    // Subtle cool sapphire rim light carving crisp 3D silhouettes on shadowed sides
    const rimDirLight = new THREE.DirectionalLight(0x7dd3fc, 0.78);
    rimDirLight.position.set(-18, 15, -20);
    scene.add(rimDirLight);

    // Gentle warm top-front fill so planetary reliefs & craters catch specular glint without flattening shadows
    const keyDirLight = new THREE.DirectionalLight(0xffe9bd, 0.42);
    keyDirLight.position.set(12, 18, 22);
    scene.add(keyDirLight);

    // Shared glow textures
    const starGlowTex = createSoftGlowTexture("#FFFFFF", "#E8C574", 64);
    const coreHaloTex = createSoftGlowTexture("#FFF2C6", "#A855F7", 128);
    const cyanGlowTex = createSoftGlowTexture("#FFFFFF", "#7DD3FC", 64);
    const cursorGlowTex = createSoftGlowTexture("#FFF2C6", "#A855F7", 64);

    // =========================================================================
    // 1. COSMIC CORE / MYSTICAL BLACK HOLE AT (0, 0, 0)
    // =========================================================================
    const coreGroup = new THREE.Group();
    scene.add(coreGroup);

    const coreTiltedGroup = new THREE.Group();
    coreTiltedGroup.rotation.set(0.314, 0, -0.14);
    coreGroup.add(coreTiltedGroup);

    // Pitch-black Event Horizon sphere with indigo-violet & gold Fresnel edge
    const eventHorizonMat = new THREE.ShaderMaterial({
      vertexShader: EVENT_HORIZON_VERTEX,
      fragmentShader: EVENT_HORIZON_FRAGMENT,
      uniforms: {
        uTime: { value: 0 },
      },
    });
    const eventHorizonMesh = new THREE.Mesh(
      new THREE.SphereGeometry(1.75, 48, 48),
      eventHorizonMat,
    );
    coreGroup.add(eventHorizonMesh);

    // Bright golden-white inner Photon Ring + secondary lensing arc
    const photonRingMat = new THREE.MeshBasicMaterial({
      color: 0xfff2c6,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const photonRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.88, 0.044, 18, 96),
      photonRingMat,
    );
    photonRing.rotation.x = Math.PI * 0.5;
    coreTiltedGroup.add(photonRing);

    const lensingRingMat = new THREE.MeshBasicMaterial({
      color: 0xf7e3a8,
      transparent: true,
      opacity: 0.52,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const lensingRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.98, 0.03, 14, 96),
      lensingRingMat,
    );
    coreGroup.add(lensingRing);

    // Gravitational lensing halo sprite
    const coreHaloMat = new THREE.SpriteMaterial({
      map: coreHaloTex,
      color: 0xffffff,
      transparent: true,
      opacity: 0.74,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const coreHaloSprite = new THREE.Sprite(coreHaloMat);
    coreHaloSprite.scale.set(8.6, 8.6, 1);
    coreGroup.add(coreHaloSprite);

    // Swirling 3D Accretion Disk (primary + counter-rotating plasma halo)
    const accretionTex = createAccretionDiskTexture();
    const primaryDiskMat = new THREE.MeshBasicMaterial({
      map: accretionTex,
      transparent: true,
      opacity: 0.94,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const primaryDisk = new THREE.Mesh(
      new THREE.PlaneGeometry(11.8, 11.8),
      primaryDiskMat,
    );
    primaryDisk.rotation.x = -Math.PI * 0.5;
    coreTiltedGroup.add(primaryDisk);

    const secondaryDiskMat = new THREE.MeshBasicMaterial({
      map: accretionTex,
      color: 0xd8b4fe,
      transparent: true,
      opacity: 0.42,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const secondaryDisk = new THREE.Mesh(
      new THREE.PlaneGeometry(14.0, 14.0),
      secondaryDiskMat,
    );
    secondaryDisk.rotation.x = -Math.PI * 0.5 + 0.08;
    secondaryDisk.position.y = 0.04;
    coreTiltedGroup.add(secondaryDisk);

    // Inner particle ring spiraling around the event horizon
    const innerParticleCount = isMobileInit ? 160 : 280;
    const innerRand = createSeededRandom(1103);
    const innerPositions = new Float32Array(innerParticleCount * 3);
    const innerColors = new Float32Array(innerParticleCount * 3);
    const innerRadii = new Float32Array(innerParticleCount);
    const innerAngles = new Float32Array(innerParticleCount);
    const innerSpeeds = new Float32Array(innerParticleCount);
    const innerY = new Float32Array(innerParticleCount);
    const cGoldLight = new THREE.Color("#FFF2C6");
    const cGoldMain = new THREE.Color("#E8C574");
    const cViolet = new THREE.Color("#A855F7");
    const tempColor = new THREE.Color();

    for (let i = 0; i < innerParticleCount; i += 1) {
      const t = Math.pow(Math.max(0, innerRand()), 0.72);
      const r = 2.12 + t * 3.45;
      const a = innerRand() * Math.PI * 2;
      const y = (innerRand() - 0.5) * (0.28 + t * 0.42);
      innerRadii[i] = r;
      innerAngles[i] = a;
      innerSpeeds[i] =
        (1.65 / Math.pow(Math.max(r, 0.1), 0.78)) * (0.85 + innerRand() * 0.3);
      innerY[i] = y;

      innerPositions[i * 3] = Math.cos(a) * r;
      innerPositions[i * 3 + 1] = y;
      innerPositions[i * 3 + 2] = Math.sin(a) * r;

      if (t < 0.35) {
        tempColor.copy(cGoldLight).lerp(cGoldMain, t / 0.35);
      } else {
        tempColor.copy(cGoldMain).lerp(cViolet, (t - 0.35) / 0.65);
      }
      innerColors[i * 3] = tempColor.r;
      innerColors[i * 3 + 1] = tempColor.g;
      innerColors[i * 3 + 2] = tempColor.b;
    }

    const innerRingGeo = new THREE.BufferGeometry();
    innerRingGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(innerPositions, 3),
    );
    innerRingGeo.setAttribute(
      "color",
      new THREE.BufferAttribute(innerColors, 3),
    );
    const innerRingPoints = new THREE.Points(
      innerRingGeo,
      new THREE.PointsMaterial({
        map: starGlowTex,
        size: isMobileInit ? 0.32 : 0.25,
        vertexColors: true,
        transparent: true,
        opacity: 0.9,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        sizeAttenuation: true,
      }),
    );
    coreTiltedGroup.add(innerRingPoints);

    // Multi-axis Rotating Sacred Astrology Rings
    const astrolabeTex = createSacredAstrolabeTexture();
    const astrolabeRingA = new THREE.Mesh(
      new THREE.PlaneGeometry(8.6, 8.6),
      new THREE.MeshBasicMaterial({
        map: astrolabeTex,
        color: 0xf7e3a8,
        transparent: true,
        opacity: 0.56,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    );
    astrolabeRingA.rotation.set(0.72, 0.28, 0.35);
    coreGroup.add(astrolabeRingA);

    const astrolabeRingB = new THREE.Mesh(
      new THREE.PlaneGeometry(10.3, 10.3),
      new THREE.MeshBasicMaterial({
        map: astrolabeTex,
        color: 0xe8c574,
        transparent: true,
        opacity: 0.38,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    );
    astrolabeRingB.rotation.set(-0.66, -0.35, -0.52);
    coreGroup.add(astrolabeRingB);

    // Twin Pulsar Energy Jets along ±Y of the tilted core axis
    const pulsarOuterMat = new THREE.ShaderMaterial({
      vertexShader: PULSAR_JET_VERTEX,
      fragmentShader: PULSAR_JET_FRAGMENT,
      uniforms: {
        uTime: { value: 0 },
        uInnerColor: { value: new THREE.Color("#FFF2C6") },
        uOuterColor: { value: new THREE.Color("#A855F7") },
        uOpacity: { value: 0.52 },
      },
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });

    const pulsarCoreMat = new THREE.ShaderMaterial({
      vertexShader: PULSAR_JET_VERTEX,
      fragmentShader: PULSAR_JET_FRAGMENT,
      uniforms: {
        uTime: { value: 0 },
        uInnerColor: { value: new THREE.Color("#FFFFFF") },
        uOuterColor: { value: new THREE.Color("#E8C574") },
        uOpacity: { value: 0.78 },
      },
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });

    const outerJetGeo = new THREE.CylinderGeometry(
      0.72,
      0.08,
      11.4,
      24,
      1,
      true,
    );
    const coreJetGeo = new THREE.CylinderGeometry(
      0.18,
      0.025,
      9.6,
      16,
      1,
      true,
    );

    const createPulsarBeam = (direction: 1 | -1) => {
      const beamGroup = new THREE.Group();
      const outerBeam = new THREE.Mesh(outerJetGeo, pulsarOuterMat);
      outerBeam.position.y = 1.55 + 5.7;
      beamGroup.add(outerBeam);

      const coreBeam = new THREE.Mesh(coreJetGeo, pulsarCoreMat);
      coreBeam.position.y = 1.55 + 4.8;
      beamGroup.add(coreBeam);

      if (direction === -1) {
        beamGroup.rotation.x = Math.PI;
      }
      return beamGroup;
    };

    coreTiltedGroup.add(createPulsarBeam(1));
    coreTiltedGroup.add(createPulsarBeam(-1));

    // =========================================================================
    // 2. DENSE 3D GPU-TWINKLING STARFIELD (7,200 DESKTOP / 4,200 MOBILE)
    //    + TILTED DIAGONAL MILKY WAY + 5 DEEP CONSTELLATIONS + SPIRAL ARMS
    // =========================================================================
    const palGoldLight = new THREE.Color("#F7E3A8");
    const palGold = new THREE.Color("#E8C574");
    const palViolet = new THREE.Color("#A855F7");
    const palDeepViolet = new THREE.Color("#7E22CE");
    const palCyan = new THREE.Color("#38BDF8");
    const palTeal = new THREE.Color("#2DD4BF");
    const palSilver = new THREE.Color("#F8FAFC");

    const starBlueWhite = new THREE.Color("#DBEAFE");
    const starPaleGold = new THREE.Color("#FEF3C7");
    const starSoftViolet = new THREE.Color("#DDD6FE");
    const starSapphire = new THREE.Color("#93C5FD");

    const starfieldMat = new THREE.ShaderMaterial({
      vertexShader: TWINKLE_STAR_VERTEX,
      fragmentShader: TWINKLE_STAR_FRAGMENT,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: initialPixelRatio },
        uGlobalOpacity: { value: 0.96 },
      },
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false,
    });

    const milkyWayStarMat = new THREE.ShaderMaterial({
      vertexShader: TWINKLE_STAR_VERTEX,
      fragmentShader: TWINKLE_STAR_FRAGMENT,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: initialPixelRatio },
        uGlobalOpacity: { value: 0.82 },
      },
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false,
    });

    const constellationStarMat = new THREE.ShaderMaterial({
      vertexShader: TWINKLE_STAR_VERTEX,
      fragmentShader: TWINKLE_STAR_FRAGMENT,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: initialPixelRatio },
        uGlobalOpacity: { value: 1.0 },
      },
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false,
    });

    // 2A. 3-Layer Multi-Depth 3D Starfield (7,200 desktop / 4,200 mobile)
    const starCount = isMobileInit ? 4200 : 7200;
    const starRand = createSeededRandom(88421);
    const starPositions = new Float32Array(starCount * 3);
    const starColors = new Float32Array(starCount * 3);
    const starSizes = new Float32Array(starCount);
    const starPhases = new Float32Array(starCount);
    const starTwinkleSpeeds = new Float32Array(starCount);

    for (let i = 0; i < starCount; i += 1) {
      const u = starRand() * 2 - 1;
      const phi = starRand() * Math.PI * 2;
      const layerRoll = starRand();
      let r: number;
      let sizeBase: number;
      if (layerRoll < 0.2) {
        // Near layer
        r = 28 + starRand() * 28;
        sizeBase = 0.65 + Math.pow(Math.max(0, starRand()), 2.1) * 1.45;
      } else if (layerRoll < 0.6) {
        // Mid layer
        r = 56 + starRand() * 48;
        sizeBase = 0.85 + Math.pow(Math.max(0, starRand()), 1.9) * 2.05;
      } else {
        // Far deep-space dome
        r = 104 + starRand() * 72;
        sizeBase = 1.05 + Math.pow(Math.max(0, starRand()), 2.0) * 2.55;
      }

      // 4% brighter hero stars across all depth shells
      if (starRand() > 0.96) {
        sizeBase *= 1.55;
      }

      const sq = Math.sqrt(Math.max(0, 1 - u * u));
      const idx3 = i * 3;
      starPositions[idx3] = r * sq * Math.cos(phi);
      starPositions[idx3 + 1] = r * u;
      starPositions[idx3 + 2] = r * sq * Math.sin(phi);

      const hueRoll = starRand();
      if (hueRoll < 0.34) {
        tempColor.copy(starBlueWhite);
      } else if (hueRoll < 0.6) {
        tempColor.copy(starPaleGold);
      } else if (hueRoll < 0.8) {
        tempColor.copy(starSoftViolet);
      } else if (hueRoll < 0.94) {
        tempColor.copy(starSapphire);
      } else {
        tempColor.copy(palSilver);
      }

      const lum = 0.52 + starRand() * 0.56;
      starColors[idx3] = tempColor.r * lum;
      starColors[idx3 + 1] = tempColor.g * lum;
      starColors[idx3 + 2] = tempColor.b * lum;

      starSizes[i] = sizeBase;
      starPhases[i] = starRand() * Math.PI * 2;
      starTwinkleSpeeds[i] = 0.85 + starRand() * 2.6;
    }

    const starfieldGeo = new THREE.BufferGeometry();
    starfieldGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(starPositions, 3),
    );
    starfieldGeo.setAttribute(
      "aColor",
      new THREE.BufferAttribute(starColors, 3),
    );
    starfieldGeo.setAttribute("aSize", new THREE.BufferAttribute(starSizes, 1));
    starfieldGeo.setAttribute(
      "aPhase",
      new THREE.BufferAttribute(starPhases, 1),
    );
    starfieldGeo.setAttribute(
      "aTwinkleSpeed",
      new THREE.BufferAttribute(starTwinkleSpeeds, 1),
    );
    const deepStarfieldPoints = new THREE.Points(starfieldGeo, starfieldMat);
    scene.add(deepStarfieldPoints);

    // 2B. Tilted Diagonal Milky Way Stardust Band (~2,200 fine dust stars + faint nebulous band)
    const milkyWayGroup = new THREE.Group();
    milkyWayGroup.rotation.set(0.76, 0.34, -0.58);
    scene.add(milkyWayGroup);

    const milkyWayCount = isMobileInit ? 1350 : 2200;
    const mwRand = createSeededRandom(314159);
    const mwPositions = new Float32Array(milkyWayCount * 3);
    const mwColors = new Float32Array(milkyWayCount * 3);
    const mwSizes = new Float32Array(milkyWayCount);
    const mwPhases = new Float32Array(milkyWayCount);
    const mwTwinkleSpeeds = new Float32Array(milkyWayCount);

    for (let i = 0; i < milkyWayCount; i += 1) {
      const theta = mwRand() * Math.PI * 2;
      // Approximate Gaussian band thickness concentrated along the tilted equator
      const gaussLat = (mwRand() + mwRand() + mwRand() - 1.5) * 0.24;
      const radialWave = Math.sin(theta * 2.0 + 0.6) * 0.04;
      const lat = clamp(gaussLat + radialWave, -0.55, 0.55);
      const r = 82 + mwRand() * 44;

      const cosLat = Math.cos(lat);
      const idx3 = i * 3;
      mwPositions[idx3] = Math.cos(theta) * cosLat * r;
      mwPositions[idx3 + 1] = Math.sin(lat) * r;
      mwPositions[idx3 + 2] = Math.sin(theta) * cosLat * r;

      // Dense golden-violet-blue core along the Milky Way centerline
      const centerFactor = Math.exp(-Math.pow(gaussLat / 0.14, 2));
      const cRoll = mwRand();
      if (cRoll < 0.34) {
        tempColor.copy(starPaleGold).lerp(palGold, 0.35);
      } else if (cRoll < 0.66) {
        tempColor.copy(starSoftViolet).lerp(palViolet, 0.28);
      } else if (cRoll < 0.9) {
        tempColor.copy(starSapphire).lerp(starBlueWhite, 0.4);
      } else {
        tempColor.copy(starBlueWhite);
      }

      const brightness = (0.34 + centerFactor * 0.52) * (0.7 + mwRand() * 0.45);
      mwColors[idx3] = tempColor.r * brightness;
      mwColors[idx3 + 1] = tempColor.g * brightness;
      mwColors[idx3 + 2] = tempColor.b * brightness;

      mwSizes[i] = 0.62 + Math.pow(Math.max(0, mwRand()), 1.85) * 1.65;
      mwPhases[i] = mwRand() * Math.PI * 2;
      mwTwinkleSpeeds[i] = 0.55 + mwRand() * 1.85;
    }

    const mwGeo = new THREE.BufferGeometry();
    mwGeo.setAttribute("position", new THREE.BufferAttribute(mwPositions, 3));
    mwGeo.setAttribute("aColor", new THREE.BufferAttribute(mwColors, 3));
    mwGeo.setAttribute("aSize", new THREE.BufferAttribute(mwSizes, 1));
    mwGeo.setAttribute("aPhase", new THREE.BufferAttribute(mwPhases, 1));
    mwGeo.setAttribute(
      "aTwinkleSpeed",
      new THREE.BufferAttribute(mwTwinkleSpeeds, 1),
    );
    const milkyWayPoints = new THREE.Points(mwGeo, milkyWayStarMat);
    milkyWayGroup.add(milkyWayPoints);

    // Faint nebulous Milky Way cloud band sprites along the tilted diagonal equator
    const mwNebulaTexGold = createNebulaCloudTexture("#3B0764", "#E8C574", 401);
    const mwNebulaTexBlue = createNebulaCloudTexture("#1E1B4B", "#60A5FA", 402);
    const mwNebulaCount = isMobileInit ? 12 : 18;
    for (let i = 0; i < mwNebulaCount; i += 1) {
      const angle = (i / mwNebulaCount) * Math.PI * 2;
      const dist = 96 + (i % 3) * 6;
      const latOffset = Math.sin(angle * 2.0) * 4.5;
      const mat = new THREE.SpriteMaterial({
        map: i % 2 === 0 ? mwNebulaTexGold : mwNebulaTexBlue,
        transparent: true,
        opacity: 0.085 + (i % 3) * 0.018,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        fog: false,
      });
      const sprite = new THREE.Sprite(mat);
      sprite.position.set(
        Math.cos(angle) * dist,
        latOffset,
        Math.sin(angle) * dist,
      );
      const scaleW = 42 + (i % 4) * 6;
      sprite.scale.set(scaleW, scaleW * 0.52, 1);
      milkyWayGroup.add(sprite);
    }

    // 2C. 5 Delicate Constellations Suspended in Deep 3D Space
    const constellationGroup = new THREE.Group();
    scene.add(constellationGroup);

    const constLinePositions: number[] = [];
    const constLineColors: number[] = [];
    const constStarPositions: number[] = [];
    const constStarColors: number[] = [];
    const constStarSizes: number[] = [];
    const constStarPhases: number[] = [];
    const constStarSpeeds: number[] = [];

    const cOrigin = new THREE.Vector3();
    const cNormal = new THREE.Vector3();
    const cRight = new THREE.Vector3();
    const cUp = new THREE.Vector3();
    const worldUp = new THREE.Vector3(0, 1, 0);
    const constRand = createSeededRandom(60606);

    for (const spec of DEEP_CONSTELLATIONS) {
      const cosEl = Math.cos(spec.elevation);
      cNormal
        .set(
          Math.sin(spec.azimuth) * cosEl,
          Math.sin(spec.elevation),
          Math.cos(spec.azimuth) * cosEl,
        )
        .normalize();
      cOrigin.copy(cNormal).multiplyScalar(spec.radius);
      cRight.crossVectors(worldUp, cNormal).normalize();
      cUp.crossVectors(cNormal, cRight).normalize();

      const lineColor = new THREE.Color(spec.colorHex);
      const worldStars: THREE.Vector3[] = [];

      for (const [lx, ly, lz] of spec.stars) {
        const pt = cOrigin
          .clone()
          .addScaledVector(cRight, lx * spec.scale)
          .addScaledVector(cUp, ly * spec.scale)
          .addScaledVector(cNormal, lz * spec.scale * 0.45);
        worldStars.push(pt);

        constStarPositions.push(pt.x, pt.y, pt.z);
        constStarColors.push(
          clamp(lineColor.r * 1.15, 0, 1),
          clamp(lineColor.g * 1.15, 0, 1),
          clamp(lineColor.b * 1.15, 0, 1),
        );
        constStarSizes.push(2.8 + constRand() * 1.35);
        constStarPhases.push(constRand() * Math.PI * 2);
        constStarSpeeds.push(1.4 + constRand() * 1.9);
      }

      for (const [aIdx, bIdx] of spec.edges) {
        const a = worldStars[aIdx];
        const b = worldStars[bIdx];
        if (!a || !b) continue;
        constLinePositions.push(a.x, a.y, a.z, b.x, b.y, b.z);
        constLineColors.push(
          lineColor.r,
          lineColor.g,
          lineColor.b,
          lineColor.r,
          lineColor.g,
          lineColor.b,
        );
      }
    }

    const constLinesGeo = new THREE.BufferGeometry();
    constLinesGeo.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(constLinePositions, 3),
    );
    constLinesGeo.setAttribute(
      "color",
      new THREE.Float32BufferAttribute(constLineColors, 3),
    );
    const constellationLines = new THREE.LineSegments(
      constLinesGeo,
      new THREE.LineBasicMaterial({
        vertexColors: true,
        transparent: true,
        opacity: 0.24,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        fog: false,
      }),
    );
    constellationGroup.add(constellationLines);

    const constStarsGeo = new THREE.BufferGeometry();
    constStarsGeo.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(constStarPositions, 3),
    );
    constStarsGeo.setAttribute(
      "aColor",
      new THREE.Float32BufferAttribute(constStarColors, 3),
    );
    constStarsGeo.setAttribute(
      "aSize",
      new THREE.Float32BufferAttribute(constStarSizes, 1),
    );
    constStarsGeo.setAttribute(
      "aPhase",
      new THREE.Float32BufferAttribute(constStarPhases, 1),
    );
    constStarsGeo.setAttribute(
      "aTwinkleSpeed",
      new THREE.Float32BufferAttribute(constStarSpeeds, 1),
    );
    const constellationStars = new THREE.Points(
      constStarsGeo,
      constellationStarMat,
    );
    constellationGroup.add(constellationStars);

    // 2D. 4-Arm Logarithmic Spiral Galaxy around the Central Black Hole (+ Mouse Ripple)
    const galaxyStarCount = isMobileInit ? 1400 : 2600;
    const galaxyRand = createSeededRandom(2026);
    const galaxyBasePos = new Float32Array(galaxyStarCount * 3);
    const galaxyCurrPos = new Float32Array(galaxyStarCount * 3);
    const galaxyColors = new Float32Array(galaxyStarCount * 3);
    const galaxyPhases = new Float32Array(galaxyStarCount);

    for (let i = 0; i < galaxyStarCount; i += 1) {
      const arm = i % 4;
      const t = Math.pow(Math.max(0, galaxyRand()), 0.86);
      const radius = 3.2 + t * 34.8;
      const armBaseAngle = (arm / 4) * Math.PI * 2;
      const spiralTwist = Math.log(Math.max(radius / 2.55, 0.1)) * 2.48;
      const angularSpread = (galaxyRand() - 0.5) * (0.28 + t * 0.76);
      const theta = armBaseAngle + spiralTwist + angularSpread;

      const coreBulge = Math.exp(-radius * 0.14) * 2.15;
      const ySpread = (galaxyRand() - 0.5) * (0.65 + coreBulge + t * 2.4);

      const x = Math.cos(theta) * radius;
      const y = ySpread;
      const z = Math.sin(theta) * radius;

      const idx3 = i * 3;
      galaxyBasePos[idx3] = x;
      galaxyBasePos[idx3 + 1] = y;
      galaxyBasePos[idx3 + 2] = z;

      galaxyCurrPos[idx3] = x;
      galaxyCurrPos[idx3 + 1] = y;
      galaxyCurrPos[idx3 + 2] = z;
      galaxyPhases[i] = galaxyRand() * Math.PI * 2;

      const colorRoll = galaxyRand();
      if (t < 0.24) {
        tempColor.copy(palGoldLight).lerp(palGold, galaxyRand() * 0.8);
      } else if (colorRoll < 0.28) {
        tempColor.copy(palGold).lerp(palGoldLight, galaxyRand() * 0.5);
      } else if (colorRoll < 0.58) {
        tempColor.copy(palViolet).lerp(palDeepViolet, galaxyRand() * 0.65);
      } else if (colorRoll < 0.84) {
        tempColor.copy(palCyan).lerp(palTeal, galaxyRand() * 0.65);
      } else {
        tempColor.copy(palSilver);
      }

      const brightness = 0.7 + galaxyRand() * 0.36;
      galaxyColors[idx3] = tempColor.r * brightness;
      galaxyColors[idx3 + 1] = tempColor.g * brightness;
      galaxyColors[idx3 + 2] = tempColor.b * brightness;
    }

    const galaxyGeo = new THREE.BufferGeometry();
    const galaxyPosAttr = new THREE.BufferAttribute(galaxyCurrPos, 3);
    galaxyPosAttr.setUsage(THREE.DynamicDrawUsage);
    galaxyGeo.setAttribute("position", galaxyPosAttr);
    galaxyGeo.setAttribute(
      "color",
      new THREE.BufferAttribute(galaxyColors, 3),
    );

    const galaxyGroup = new THREE.Group();
    galaxyGroup.rotation.set(0.22, 0, -0.1);
    scene.add(galaxyGroup);

    const galaxyPoints = new THREE.Points(
      galaxyGeo,
      new THREE.PointsMaterial({
        map: starGlowTex,
        size: isMobileInit ? 0.54 : 0.44,
        vertexColors: true,
        transparent: true,
        opacity: 0.88,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        sizeAttenuation: true,
      }),
    );
    galaxyGroup.add(galaxyPoints);

    // =========================================================================
    // 3. WIDE 3D ASTEROID BELT (InstancedMesh, 1 draw call)
    // =========================================================================
    const asteroidCount = isMobileInit ? 140 : 220;
    const asteroidRand = createSeededRandom(9091);
    const asteroidGeo = createAsymmetricAsteroidGeometry(0.14, 7, 1, 1.1);
    const asteroidMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.84,
      metalness: 0.24,
      flatShading: true,
    });

    const asteroidBeltGroup = new THREE.Group();
    asteroidBeltGroup.rotation.set(0.16, 0, -0.09);
    scene.add(asteroidBeltGroup);

    const asteroidInstanced = new THREE.InstancedMesh(
      asteroidGeo,
      asteroidMat,
      asteroidCount,
    );
    const asteroidData: AsteroidOrbitData[] = [];
    const asteroidDummy = new THREE.Object3D();
    const rockSlate = new THREE.Color("#64748B");
    const rockBronze = new THREE.Color("#B8903D");
    const rockAmethyst = new THREE.Color("#7C3AED");

    for (let i = 0; i < asteroidCount; i += 1) {
      const radius = 15.8 + asteroidRand() * 5.7;
      const angle = asteroidRand() * Math.PI * 2;
      const yOffset = (asteroidRand() - 0.5) * 2.2;
      const baseScale = 0.55 + Math.pow(Math.max(0, asteroidRand()), 1.6) * 1.45;
      const item: AsteroidOrbitData = {
        angle,
        radius,
        yOffset,
        orbitSpeed: 0.018 + (1 - (radius - 15.8) / 5.7) * 0.022,
        scaleX: baseScale * (0.75 + asteroidRand() * 0.55),
        scaleY: baseScale * (0.68 + asteroidRand() * 0.48),
        scaleZ: baseScale * (0.75 + asteroidRand() * 0.55),
        rotX: asteroidRand() * Math.PI * 2,
        rotY: asteroidRand() * Math.PI * 2,
        rotZ: asteroidRand() * Math.PI * 2,
        spinX: (asteroidRand() - 0.5) * 0.7,
        spinY: (asteroidRand() - 0.5) * 0.7,
        spinZ: (asteroidRand() - 0.5) * 0.7,
      };
      asteroidData.push(item);

      asteroidDummy.position.set(
        Math.cos(angle) * radius,
        yOffset,
        Math.sin(angle) * radius,
      );
      asteroidDummy.rotation.set(item.rotX, item.rotY, item.rotZ);
      asteroidDummy.scale.set(item.scaleX, item.scaleY, item.scaleZ);
      asteroidDummy.updateMatrix();
      asteroidInstanced.setMatrixAt(i, asteroidDummy.matrix);

      const tintRoll = asteroidRand();
      if (tintRoll < 0.58) {
        tempColor.copy(rockSlate).lerp(rockBronze, asteroidRand() * 0.35);
      } else if (tintRoll < 0.84) {
        tempColor.copy(rockBronze).lerp(rockSlate, 0.45);
      } else {
        tempColor.copy(rockAmethyst).lerp(rockSlate, 0.55);
      }
      asteroidInstanced.setColorAt(i, tempColor);
    }
    asteroidInstanced.instanceMatrix.needsUpdate = true;
    if (asteroidInstanced.instanceColor) {
      asteroidInstanced.instanceColor.needsUpdate = true;
    }
    asteroidBeltGroup.add(asteroidInstanced);

    // =========================================================================
    // 4. REAL-TIME COSMIC PHENOMENA (Nebula, Meteors, Supernovas, Wormhole)
    // =========================================================================
    const nebulaSpecs: ReadonlyArray<{
      primary: string;
      secondary: string;
      seed: number;
      pos: readonly [number, number, number];
      scale: number;
      opacity: number;
    }> = [
      {
        primary: "#3B0764",
        secondary: "#A855F7",
        seed: 101,
        pos: [-26, 9, -22],
        scale: 30,
        opacity: 0.24,
      },
      {
        primary: "#1E1B4B",
        secondary: "#38BDF8",
        seed: 102,
        pos: [28, -6, -24],
        scale: 32,
        opacity: 0.22,
      },
      {
        primary: "#0D9488",
        secondary: "#2DD4BF",
        seed: 103,
        pos: [-18, -12, 26],
        scale: 28,
        opacity: 0.18,
      },
      {
        primary: "#B8903D",
        secondary: "#E8C574",
        seed: 104,
        pos: [22, 13, 18],
        scale: 26,
        opacity: 0.19,
      },
      {
        primary: "#3B0764",
        secondary: "#4C1D95",
        seed: 105,
        pos: [4, 18, -32],
        scale: 34,
        opacity: 0.22,
      },
      {
        primary: "#1E1B4B",
        secondary: "#7E22CE",
        seed: 106,
        pos: [-34, -4, 4],
        scale: 31,
        opacity: 0.21,
      },
      {
        primary: "#0D9488",
        secondary: "#1E1B4B",
        seed: 107,
        pos: [33, 5, -4],
        scale: 29,
        opacity: 0.18,
      },
      {
        primary: "#B8903D",
        secondary: "#7E22CE",
        seed: 108,
        pos: [-8, -17, -28],
        scale: 32,
        opacity: 0.19,
      },
      {
        primary: "#3B0764",
        secondary: "#0D9488",
        seed: 109,
        pos: [12, -14, 30],
        scale: 28,
        opacity: 0.17,
      },
    ];

    const nebulaItems: NebulaCloudItem[] = nebulaSpecs.map((spec, idx) => {
      const tex = createNebulaCloudTexture(
        spec.primary,
        spec.secondary,
        spec.seed,
      );
      const mat = new THREE.SpriteMaterial({
        map: tex,
        transparent: true,
        opacity: spec.opacity,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const sprite = new THREE.Sprite(mat);
      const basePos = new THREE.Vector3(spec.pos[0], spec.pos[1], spec.pos[2]);
      sprite.position.copy(basePos);
      sprite.scale.set(spec.scale, spec.scale * 0.78, 1);
      scene.add(sprite);
      return {
        sprite,
        basePos,
        baseScale: spec.scale,
        baseOpacity: spec.opacity,
        driftSpeed: 0.08 + (idx % 4) * 0.025,
        driftAmp: 1.4 + (idx % 3) * 0.65,
        phase: idx * 1.15,
      };
    });

    // Shooting Stars & Mini Meteor Showers pool
    const meteorPool: MeteorItem[] = [];
    const meteorPoolSize = 8;
    const meteorGroup = new THREE.Group();
    scene.add(meteorGroup);

    for (let i = 0; i < meteorPoolSize; i += 1) {
      const positions = new Float32Array(6);
      const colors = new Float32Array([
        1.0, 0.96, 0.84, // gold-white head
        0.48, 0.56, 1.0, // violet-cyan tail
      ]);
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

      const line = new THREE.Line(
        geo,
        new THREE.LineBasicMaterial({
          vertexColors: true,
          transparent: true,
          opacity: 0,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          fog: false,
        }),
      );
      line.visible = false;
      meteorGroup.add(line);

      const headSprite = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: cyanGlowTex,
          color: 0xfff8dc,
          transparent: true,
          opacity: 0,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          fog: false,
        }),
      );
      headSprite.scale.set(0.85, 0.85, 1);
      headSprite.visible = false;
      meteorGroup.add(headSprite);

      meteorPool.push({
        line,
        headSprite,
        active: false,
        age: 0,
        duration: 1.1,
        startPos: new THREE.Vector3(),
        velocity: new THREE.Vector3(),
        tailLength: 4.5,
      });
    }

    const meteorRand = createSeededRandom(5517);
    let nextMeteorCooldown = 1.1;
    let showerQueueCount = 0;
    let showerQueueTimer = 0;
    const showerBaseOrigin = new THREE.Vector3();
    const showerBaseVel = new THREE.Vector3();

    const spawnMeteor = (fromShower: boolean) => {
      const slot = meteorPool.find((m) => !m.active);
      if (!slot) return;

      if (fromShower) {
        slot.startPos.set(
          showerBaseOrigin.x + (meteorRand() - 0.5) * 6.5,
          showerBaseOrigin.y + (meteorRand() - 0.5) * 4.2,
          showerBaseOrigin.z + (meteorRand() - 0.5) * 5.0,
        );
        slot.velocity
          .copy(showerBaseVel)
          .multiplyScalar(0.92 + meteorRand() * 0.18);
      } else {
        const side = meteorRand() > 0.5 ? 1 : -1;
        const zDepth = -14 - meteorRand() * 26;
        slot.startPos.set(
          side * (18 + meteorRand() * 18),
          10 + meteorRand() * 14,
          zDepth,
        );
        const speed = 26 + meteorRand() * 14;
        slot.velocity
          .set(
            -side * (0.75 + meteorRand() * 0.35),
            -(0.38 + meteorRand() * 0.34),
            (meteorRand() - 0.5) * 0.45,
          )
          .normalize()
          .multiplyScalar(speed);

        if (meteorRand() < 0.24) {
          showerQueueCount = 2;
          showerQueueTimer = 0.16;
          showerBaseOrigin.copy(slot.startPos);
          showerBaseVel.copy(slot.velocity);
        }
      }

      slot.active = true;
      slot.age = 0;
      slot.duration = 0.85 + meteorRand() * 0.55;
      slot.tailLength = 3.8 + meteorRand() * 3.2;
      slot.line.visible = true;
      slot.headSprite.visible = true;
    };

    // Distant Supernova Pulses (4 deep star blooms with expanding shockwave ring)
    const supernovaCoords: ReadonlyArray<readonly [number, number, number]> = [
      [-29, 14, -26],
      [31, 11, -24],
      [-24, -14, -30],
      [26, -13, -28],
    ];
    const supernovaItems: SupernovaItem[] = supernovaCoords.map(
      (coords, idx) => {
        const group = new THREE.Group();
        group.position.set(coords[0], coords[1], coords[2]);
        scene.add(group);

        const coreMaterial = new THREE.SpriteMaterial({
          map: coreHaloTex,
          color: idx % 2 === 0 ? 0xfff2c6 : 0xd8b4fe,
          transparent: true,
          opacity: 0.45,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
        const coreSprite = new THREE.Sprite(coreMaterial);
        const baseScale = 1.6 + (idx % 2) * 0.45;
        coreSprite.scale.set(baseScale, baseScale, 1);
        group.add(coreSprite);

        const ringMaterial = new THREE.MeshBasicMaterial({
          color: idx % 2 === 0 ? 0xe8c574 : 0xa855f7,
          transparent: true,
          opacity: 0,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          side: THREE.DoubleSide,
        });
        const ringMesh = new THREE.Mesh(
          new THREE.RingGeometry(0.84, 1.0, 48),
          ringMaterial,
        );
        ringMesh.scale.setScalar(0.5);
        group.add(ringMesh);

        return {
          group,
          coreSprite,
          ringMesh,
          ringMaterial,
          coreMaterial,
          timer: 0,
          nextPulseDelay: 3.5 + idx * 3.8,
          pulseDuration: 3.1,
          isPulsing: false,
          pulseAge: 0,
          baseScale,
        };
      },
    );

    // Wormhole Space-Warp Shockwave & Radial Hyperspace Star Streaks
    const warpGroup = new THREE.Group();
    warpGroup.visible = false;
    scene.add(warpGroup);

    const warpRingsAnchor = new THREE.Group();
    warpGroup.add(warpRingsAnchor);

    const warpRingColors = [0xfff2c6, 0xa855f7, 0x38bdf8];
    const warpRings = warpRingColors.map((hex, i) => {
      const mat = new THREE.MeshBasicMaterial({
        color: hex,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
        fog: false,
      });
      const mesh = new THREE.Mesh(
        new THREE.TorusGeometry(1.15 + i * 0.28, 0.048 - i * 0.008, 14, 72),
        mat,
      );
      warpRingsAnchor.add(mesh);
      return { mesh, mat };
    });

    const streakCount = isMobileInit ? 76 : 120;
    const streakPositions = new Float32Array(streakCount * 6);
    const streakColors = new Float32Array(streakCount * 6);
    const streakSeeds: Array<{
      angle: number;
      radius: number;
      zBase: number;
      length: number;
    }> = [];
    const warpRand = createSeededRandom(7731);

    for (let i = 0; i < streakCount; i += 1) {
      const angle = warpRand() * Math.PI * 2;
      const radius = 1.4 + warpRand() * 11.2;
      const zBase = -2 - warpRand() * 24;
      const length = 2.8 + warpRand() * 5.8;
      streakSeeds.push({ angle, radius, zBase, length });

      const pick = warpRand();
      if (pick < 0.44) tempColor.copy(palGoldLight);
      else if (pick < 0.78) tempColor.copy(palCyan);
      else tempColor.copy(palViolet);

      const idx6 = i * 6;
      streakColors[idx6] = 1.0;
      streakColors[idx6 + 1] = 0.98;
      streakColors[idx6 + 2] = 0.92;
      streakColors[idx6 + 3] = tempColor.r;
      streakColors[idx6 + 4] = tempColor.g;
      streakColors[idx6 + 5] = tempColor.b;
    }

    const streakGeo = new THREE.BufferGeometry();
    streakGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(streakPositions, 3),
    );
    streakGeo.setAttribute(
      "color",
      new THREE.BufferAttribute(streakColors, 3),
    );
    const warpStreakMat = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false,
    });
    const warpStreaks = new THREE.LineSegments(streakGeo, warpStreakMat);
    warpGroup.add(warpStreaks);

    // =========================================================================
    // 5. SIX BESPOKE 3D CELESTIAL BODIES
    // =========================================================================
    const celestialGroup = new THREE.Group();
    scene.add(celestialGroup);

    const saturnInnerRingTex = createPlanetaryRingBandTexture("inner-amethyst");
    const saturnOuterRingTex = createPlanetaryRingBandTexture("outer-gold");
    const roseMoonTextures = createMoonTextures("rose");
    const silverMoonTextures = createMoonTextures("silver");

    const hitMeshes: THREE.Mesh[] = [];
    const bodiesRuntime: CelestialBodyRuntime[] = [];
    const bodyByIdRuntime = new Map<CelestialBodyId, CelestialBodyRuntime>();

    for (const config of CELESTIAL_BODIES) {
      const orbitPivot = new THREE.Group();
      orbitPivot.rotation.set(
        config.orbitInclinationX,
        0,
        config.orbitInclinationZ,
      );
      celestialGroup.add(orbitPivot);

      // Subtle translucent 3D elliptical orbital track line
      const trackSegments = 128;
      const trackPoints: THREE.Vector3[] = [];
      for (let s = 0; s < trackSegments; s += 1) {
        const a = (s / trackSegments) * Math.PI * 2;
        trackPoints.push(
          new THREE.Vector3(
            Math.cos(a) * config.orbitRadiusX,
            0,
            Math.sin(a) * config.orbitRadiusZ,
          ),
        );
      }
      const orbitLineGeo = new THREE.BufferGeometry().setFromPoints(
        trackPoints,
      );
      const orbitLineMaterial = new THREE.LineBasicMaterial({
        color: new THREE.Color(config.accentHex),
        transparent: true,
        opacity: 0.2,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const orbitLine = new THREE.LineLoop(orbitLineGeo, orbitLineMaterial);
      orbitPivot.add(orbitLine);

      // Anchor positioned along the ellipse
      const anchor = new THREE.Group();
      anchor.position.set(
        Math.cos(config.initialAngle) * config.orbitRadiusX,
        0,
        Math.sin(config.initialAngle) * config.orbitRadiusZ,
      );
      orbitPivot.add(anchor);

      // Generous invisible raycaster hit sphere
      const hitMesh = new THREE.Mesh(
        new THREE.SphereGeometry(config.hitRadius, 16, 16),
        new THREE.MeshBasicMaterial({ visible: false }),
      );
      hitMesh.userData.bodyId = config.id;
      anchor.add(hitMesh);
      hitMeshes.push(hitMesh);

      const visualGroup = new THREE.Group();
      anchor.add(visualGroup);

      const textures = createPlanetSurfaceTextures(config.kind);
      const extraRotators: CelestialBodyRuntime["extraRotators"] = [];
      const satellites: CelestialBodyRuntime["satellites"] = [];

      let mainGeo: THREE.BufferGeometry;
      let mainMat: THREE.MeshStandardMaterial;
      let baseEmissiveIntensity = 0.45;
      let atmosphereMaterial: THREE.ShaderMaterial;
      let cometTail: CometTailState | undefined;

      if (config.kind === "saturn-violet") {
        // 1. Xem Bói Toán: Mystical violet planet + 2 tilted rotating 3D rings + glowing ring dust particles
        mainGeo = new THREE.SphereGeometry(config.bodyRadius, 56, 40);
        baseEmissiveIntensity = 0.42;
        mainMat = new THREE.MeshStandardMaterial({
          map: textures.map,
          bumpMap: textures.bumpMap,
          bumpScale: 0.068,
          emissiveMap: textures.emissiveMap,
          emissive: new THREE.Color("#D8B4FE"),
          emissiveIntensity: baseEmissiveIntensity,
          roughness: 0.54,
          metalness: 0.14,
        });
        atmosphereMaterial = createAtmosphereMaterial("#A855F7", 0.92, 2.9);

        // Tilted Saturn ring system housing 2 distinct 3D rings + orbiting glowing dust particles
        const ringSystemTilt = new THREE.Group();
        ringSystemTilt.rotation.set(Math.PI * 0.42, 0.22, -0.18);
        visualGroup.add(ringSystemTilt);

        // Inner amethyst-gold tilted 3D ring
        const innerRingMesh = new THREE.Mesh(
          createRemappedRingGeometry(
            config.bodyRadius * 1.28,
            config.bodyRadius * 1.84,
            96,
          ),
          new THREE.MeshBasicMaterial({
            map: saturnInnerRingTex,
            transparent: true,
            opacity: 0.9,
            side: THREE.DoubleSide,
            depthWrite: false,
          }),
        );
        ringSystemTilt.add(innerRingMesh);

        // Outer antique-gold tilted 3D ring (slight differential tilt for rich 3D parallax)
        const outerRingPivot = new THREE.Group();
        outerRingPivot.rotation.set(0.08, -0.05, 0);
        ringSystemTilt.add(outerRingPivot);
        const outerRingMesh = new THREE.Mesh(
          createRemappedRingGeometry(
            config.bodyRadius * 1.98,
            config.bodyRadius * 2.58,
            96,
          ),
          new THREE.MeshBasicMaterial({
            map: saturnOuterRingTex,
            transparent: true,
            opacity: 0.88,
            side: THREE.DoubleSide,
            depthWrite: false,
          }),
        );
        outerRingPivot.add(outerRingMesh);

        // Glowing ring dust particles orbiting inside the tilted ring plane
        const ringDustCount = isMobileInit ? 130 : 220;
        const ringDustRand = createSeededRandom(4409);
        const dustPositions = new Float32Array(ringDustCount * 3);
        const dustColors = new Float32Array(ringDustCount * 3);
        const dustGold = new THREE.Color("#FFF2C6");
        const dustAmethyst = new THREE.Color("#C084FC");
        const dustWarmGold = new THREE.Color("#E8C574");

        for (let d = 0; d < ringDustCount; d += 1) {
          const inOuterBand = ringDustRand() > 0.48;
          const rDust = inOuterBand
            ? config.bodyRadius * (1.96 + ringDustRand() * 0.66)
            : config.bodyRadius * (1.26 + ringDustRand() * 0.6);
          const aDust = ringDustRand() * Math.PI * 2;
          const zThick = (ringDustRand() - 0.5) * 0.085;
          dustPositions[d * 3] = Math.cos(aDust) * rDust;
          dustPositions[d * 3 + 1] = Math.sin(aDust) * rDust;
          dustPositions[d * 3 + 2] = zThick;

          const cPick = ringDustRand();
          if (cPick < 0.42) tempColor.copy(dustGold);
          else if (cPick < 0.74) tempColor.copy(dustAmethyst);
          else tempColor.copy(dustWarmGold);

          const lum = 0.68 + ringDustRand() * 0.35;
          dustColors[d * 3] = tempColor.r * lum;
          dustColors[d * 3 + 1] = tempColor.g * lum;
          dustColors[d * 3 + 2] = tempColor.b * lum;
        }

        const ringDustGeo = new THREE.BufferGeometry();
        ringDustGeo.setAttribute(
          "position",
          new THREE.BufferAttribute(dustPositions, 3),
        );
        ringDustGeo.setAttribute(
          "color",
          new THREE.BufferAttribute(dustColors, 3),
        );
        const ringDustPoints = new THREE.Points(
          ringDustGeo,
          new THREE.PointsMaterial({
            map: starGlowTex,
            size: isMobileInit ? 0.16 : 0.125,
            vertexColors: true,
            transparent: true,
            opacity: 0.92,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            sizeAttenuation: true,
          }),
        );
        ringSystemTilt.add(ringDustPoints);

        extraRotators.push(
          { object: innerRingMesh, speedX: 0, speedY: 0, speedZ: 0.22 },
          { object: outerRingMesh, speedX: 0, speedY: 0, speedZ: -0.14 },
          { object: ringDustPoints, speedX: 0, speedY: 0, speedZ: 0.34 },
        );
      } else if (config.kind === "star-globe") {
        // 2. Bản Đồ Sao: Luminous sapphire-blue sphere with swirling clouds + star-chart + 2 counter-rotating crossed meridian rings
        mainGeo = new THREE.SphereGeometry(config.bodyRadius, 56, 40);
        baseEmissiveIntensity = 0.86;
        mainMat = new THREE.MeshStandardMaterial({
          map: textures.map,
          bumpMap: textures.bumpMap,
          bumpScale: 0.055,
          emissiveMap: textures.emissiveMap,
          emissive: new THREE.Color("#7DD3FC"),
          emissiveIntensity: baseEmissiveIntensity,
          roughness: 0.42,
          metalness: 0.18,
        });
        atmosphereMaterial = createAtmosphereMaterial("#38BDF8", 0.96, 2.75);

        const buildMeridianRing = (
          radius: number,
          tube: number,
          colorHex: string,
          beadHex: string,
          tiltX: number,
          tiltY: number,
          tiltZ: number,
        ) => {
          const ringGroup = new THREE.Group();
          const torus = new THREE.Mesh(
            new THREE.TorusGeometry(radius, tube, 12, 88),
            new THREE.MeshBasicMaterial({
              color: new THREE.Color(colorHex),
              transparent: true,
              opacity: 0.84,
              blending: THREE.AdditiveBlending,
              depthWrite: false,
            }),
          );
          ringGroup.add(torus);

          const beadGeo = new THREE.SphereGeometry(0.054, 10, 10);
          const beadMat = new THREE.MeshBasicMaterial({
            color: new THREE.Color(beadHex),
          });
          for (let b = 0; b < 6; b += 1) {
            const ba = (b / 6) * Math.PI * 2;
            const bead = new THREE.Mesh(beadGeo, beadMat);
            bead.position.set(Math.cos(ba) * radius, Math.sin(ba) * radius, 0);
            ringGroup.add(bead);
          }

          ringGroup.rotation.set(tiltX, tiltY, tiltZ);
          visualGroup.add(ringGroup);
          return ringGroup;
        };

        // Two crossed meridian rings rotating in strictly OPPOSITE directions
        const ringGold = buildMeridianRing(
          config.bodyRadius * 1.46,
          0.022,
          "#E8C574",
          "#FFF2C6",
          1.02,
          0.26,
          0.42,
        );
        const ringCyan = buildMeridianRing(
          config.bodyRadius * 1.66,
          0.019,
          "#38BDF8",
          "#E0F2FE",
          -1.02,
          -0.26,
          -0.42,
        );
        extraRotators.push(
          { object: ringGold, speedX: 0.18, speedY: 0.3, speedZ: 0.16 },
          { object: ringCyan, speedX: -0.18, speedY: -0.3, speedZ: -0.16 },
        );
      } else if (config.kind === "jade-meteorite") {
        // 3. Tuổi Tác & Mệnh Số: Angular craggy ancient meteorite (flatShading: true), 3-axis spin, pulsing emerald-jade fissures
        mainGeo = createAsymmetricAsteroidGeometry(
          config.bodyRadius,
          42,
          3,
          1.38,
        );
        baseEmissiveIntensity = 1.45;
        mainMat = new THREE.MeshStandardMaterial({
          map: textures.map,
          bumpMap: textures.bumpMap,
          bumpScale: 0.14,
          emissiveMap: textures.emissiveMap,
          emissive: new THREE.Color("#34D399"),
          emissiveIntensity: baseEmissiveIntensity,
          roughness: 0.82,
          metalness: 0.2,
          flatShading: true,
        });
        atmosphereMaterial = createAtmosphereMaterial("#10B981", 0.9, 2.75);

        // Orbiting emerald meteorite shards
        const shardPivot = new THREE.Group();
        const shardGeo = createAsymmetricAsteroidGeometry(0.14, 88, 1, 1.3);
        const shardMat = new THREE.MeshStandardMaterial({
          color: 0x0f2e24,
          emissive: new THREE.Color("#10B981"),
          emissiveIntensity: 0.72,
          roughness: 0.72,
          flatShading: true,
        });
        for (let s = 0; s < 3; s += 1) {
          const sa = (s / 3) * Math.PI * 2;
          const shard = new THREE.Mesh(shardGeo, shardMat);
          shard.position.set(
            Math.cos(sa) * config.bodyRadius * 1.62,
            (s - 1) * 0.28,
            Math.sin(sa) * config.bodyRadius * 1.62,
          );
          shardPivot.add(shard);
        }
        shardPivot.rotation.set(0.32, 0, -0.22);
        visualGroup.add(shardPivot);
        extraRotators.push({
          object: shardPivot,
          speedX: 0.08,
          speedY: 0.42,
          speedZ: 0.05,
        });
      } else if (config.kind === "venus-rose") {
        // 4. Sự Nghiệp & Tình Duyên: Warm rose-gold Venusian swirling planet + 1 graceful orbiting moon satellite
        mainGeo = new THREE.SphereGeometry(config.bodyRadius, 56, 40);
        baseEmissiveIntensity = 0.34;
        mainMat = new THREE.MeshStandardMaterial({
          map: textures.map,
          bumpMap: textures.bumpMap,
          bumpScale: 0.055,
          emissiveMap: textures.emissiveMap,
          emissive: new THREE.Color("#F9A8D4"),
          emissiveIntensity: baseEmissiveIntensity,
          roughness: 0.46,
          metalness: 0.15,
        });
        atmosphereMaterial = createAtmosphereMaterial("#F472B6", 0.92, 2.85);

        const satOrbitGroup = new THREE.Group();
        satOrbitGroup.rotation.set(0.28, 0, -0.22);
        visualGroup.add(satOrbitGroup);

        const satTrackRing = new THREE.Mesh(
          new THREE.TorusGeometry(config.bodyRadius * 1.78, 0.01, 8, 64),
          new THREE.MeshBasicMaterial({
            color: 0xf9a8d4,
            transparent: true,
            opacity: 0.34,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          }),
        );
        satTrackRing.rotation.x = Math.PI * 0.5;
        satOrbitGroup.add(satTrackRing);

        const satPivot = new THREE.Group();
        satOrbitGroup.add(satPivot);
        const roseMoon = new THREE.Mesh(
          new THREE.SphereGeometry(config.bodyRadius * 0.27, 28, 22),
          new THREE.MeshStandardMaterial({
            map: roseMoonTextures.map,
            bumpMap: roseMoonTextures.bumpMap,
            bumpScale: 0.045,
            emissive: new THREE.Color("#F472B6"),
            emissiveIntensity: 0.14,
            roughness: 0.62,
            metalness: 0.1,
          }),
        );
        roseMoon.position.set(config.bodyRadius * 1.78, 0, 0);
        satPivot.add(roseMoon);
        satellites.push({
          pivot: satPivot,
          mesh: roseMoon,
          speed: 0.95,
          spinSpeed: 0.65,
        });
      } else if (config.kind === "sun-moon-gold") {
        // 5. Ngày Giờ & Ngày Đẹp: Antique gold Sun-Moon planet + Fresnel halo + 1 cratered silver satellite
        mainGeo = new THREE.SphereGeometry(config.bodyRadius, 56, 40);
        baseEmissiveIntensity = 0.62;
        mainMat = new THREE.MeshStandardMaterial({
          map: textures.map,
          bumpMap: textures.bumpMap,
          bumpScale: 0.065,
          emissiveMap: textures.emissiveMap,
          emissive: new THREE.Color("#FFE7A3"),
          emissiveIntensity: baseEmissiveIntensity,
          roughness: 0.34,
          metalness: 0.42,
        });
        atmosphereMaterial = createAtmosphereMaterial("#E8C574", 0.96, 2.65);

        const moonOrbitGroup = new THREE.Group();
        moonOrbitGroup.rotation.set(-0.24, 0, 0.26);
        visualGroup.add(moonOrbitGroup);

        const moonTrackRing = new THREE.Mesh(
          new THREE.TorusGeometry(config.bodyRadius * 1.88, 0.011, 8, 64),
          new THREE.MeshBasicMaterial({
            color: 0xe2e8f0,
            transparent: true,
            opacity: 0.34,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          }),
        );
        moonTrackRing.rotation.x = Math.PI * 0.5;
        moonOrbitGroup.add(moonTrackRing);

        const moonPivot = new THREE.Group();
        moonOrbitGroup.add(moonPivot);
        const silverMoon = new THREE.Mesh(
          new THREE.SphereGeometry(config.bodyRadius * 0.31, 32, 24),
          new THREE.MeshStandardMaterial({
            map: silverMoonTextures.map,
            bumpMap: silverMoonTextures.bumpMap,
            bumpScale: 0.055,
            emissive: new THREE.Color("#CBD5E1"),
            emissiveIntensity: 0.12,
            roughness: 0.72,
            metalness: 0.14,
          }),
        );
        silverMoon.position.set(config.bodyRadius * 1.88, 0, 0);
        moonPivot.add(silverMoon);
        satellites.push({
          pivot: moonPivot,
          mesh: silverMoon,
          speed: 0.78,
          spinSpeed: 0.52,
        });
      } else {
        // 6. Ngày Lễ & Sự Kiện: Angular crystalline icy-silver comet + bright sparkling particle tail
        mainGeo = createAsymmetricAsteroidGeometry(
          config.bodyRadius * 0.9,
          19,
          2,
          1.25,
        );
        baseEmissiveIntensity = 0.95;
        mainMat = new THREE.MeshStandardMaterial({
          map: textures.map,
          bumpMap: textures.bumpMap,
          bumpScale: 0.09,
          emissiveMap: textures.emissiveMap,
          emissive: new THREE.Color("#BAE6FD"),
          emissiveIntensity: baseEmissiveIntensity,
          roughness: 0.24,
          metalness: 0.36,
          flatShading: true,
        });
        atmosphereMaterial = createAtmosphereMaterial("#7DD3FC", 1.04, 2.5);

        const tailCount = isMobileInit ? 130 : 220;
        const tailRand = createSeededRandom(31415);
        const tailPos = new Float32Array(tailCount * 3);
        const tailColors = new Float32Array(tailCount * 3);
        const fracs = new Float32Array(tailCount);
        const spreadX = new Float32Array(tailCount);
        const spreadY = new Float32Array(tailCount);
        const spreadZ = new Float32Array(tailCount);
        const sparklePhase = new Float32Array(tailCount);

        for (let tIdx = 0; tIdx < tailCount; tIdx += 1) {
          fracs[tIdx] = tIdx / tailCount;
          spreadX[tIdx] = (tailRand() - 0.5) * 2;
          spreadY[tIdx] = (tailRand() - 0.5) * 2;
          spreadZ[tIdx] = (tailRand() - 0.5) * 2;
          sparklePhase[tIdx] = tailRand() * Math.PI * 2;
        }

        const tailGeo = new THREE.BufferGeometry();
        const tailPosAttr = new THREE.BufferAttribute(tailPos, 3);
        tailPosAttr.setUsage(THREE.DynamicDrawUsage);
        const tailColorAttr = new THREE.BufferAttribute(tailColors, 3);
        tailColorAttr.setUsage(THREE.DynamicDrawUsage);
        tailGeo.setAttribute("position", tailPosAttr);
        tailGeo.setAttribute("color", tailColorAttr);

        const tailPoints = new THREE.Points(
          tailGeo,
          new THREE.PointsMaterial({
            map: cyanGlowTex,
            size: isMobileInit ? 0.52 : 0.42,
            vertexColors: true,
            transparent: true,
            opacity: 0.95,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            sizeAttenuation: true,
          }),
        );
        orbitPivot.add(tailPoints);

        cometTail = {
          points: tailPoints,
          positions: tailPos,
          colors: tailColors,
          fracs,
          spreadX,
          spreadY,
          spreadZ,
          sparklePhase,
          count: tailCount,
        };
      }

      const mainMesh = new THREE.Mesh(mainGeo, mainMat);
      visualGroup.add(mainMesh);

      // Atmospheric Fresnel shell
      const atmoMesh = new THREE.Mesh(
        new THREE.SphereGeometry(config.bodyRadius * 1.2, 32, 24),
        atmosphereMaterial,
      );
      visualGroup.add(atmoMesh);

      // Soft celestial aura glow sprite
      const haloTex = createSoftGlowTexture(
        config.glowHex,
        config.accentHex,
        128,
      );
      const haloMaterial = new THREE.SpriteMaterial({
        map: haloTex,
        transparent: true,
        opacity: 0.4,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const haloSprite = new THREE.Sprite(haloMaterial);
      const haloScale = config.bodyRadius * 3.85;
      haloSprite.scale.set(haloScale, haloScale, 1);
      visualGroup.add(haloSprite);

      const runtime: CelestialBodyRuntime = {
        config,
        orbitPivot,
        orbitLine,
        orbitLineMaterial,
        anchor,
        visualGroup,
        mainMesh,
        mainMaterial: mainMat,
        baseEmissiveIntensity,
        atmosphereMaterial,
        haloSprite,
        haloMaterial,
        hitMesh,
        angle: config.initialAngle,
        currentScale: 1,
        currentHoverBoost: 0,
        extraRotators,
        satellites,
        cometTail,
      };
      bodiesRuntime.push(runtime);
      bodyByIdRuntime.set(config.id, runtime);
    }

    // =========================================================================
    // 6. CURSOR GRAVITATIONAL STARDUST TRAIL (56 lightweight particles)
    // =========================================================================
    const trailCount = 56;
    const trailPositions = new Float32Array(trailCount * 3);
    const trailColors = new Float32Array(trailCount * 3);
    const trailParticles: CursorTrailParticle[] = [];
    const trailPalette = [
      new THREE.Color("#FFF2C6"),
      new THREE.Color("#E8C574"),
      new THREE.Color("#A855F7"),
      new THREE.Color("#38BDF8"),
    ];
    for (let i = 0; i < trailCount; i += 1) {
      trailPositions[i * 3 + 1] = -999;
      trailParticles.push({
        age: 10,
        maxAge: 0.75,
        pos: new THREE.Vector3(0, -999, 0),
        vel: new THREE.Vector3(),
        baseColor: trailPalette[i % trailPalette.length].clone(),
      });
    }
    const trailGeo = new THREE.BufferGeometry();
    const trailPosAttr = new THREE.BufferAttribute(trailPositions, 3);
    trailPosAttr.setUsage(THREE.DynamicDrawUsage);
    const trailColorAttr = new THREE.BufferAttribute(trailColors, 3);
    trailColorAttr.setUsage(THREE.DynamicDrawUsage);
    trailGeo.setAttribute("position", trailPosAttr);
    trailGeo.setAttribute("color", trailColorAttr);

    const trailPoints = new THREE.Points(
      trailGeo,
      new THREE.PointsMaterial({
        map: cursorGlowTex,
        size: 0.42,
        vertexColors: true,
        transparent: true,
        opacity: 0.85,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        sizeAttenuation: true,
      }),
    );
    scene.add(trailPoints);
    let trailCursorIdx = 0;

    // =========================================================================
    // INTERACTION, DRAG-TO-ORBIT, RAYCASTING, SCROLL ZOOM & WARP STATE
    // =========================================================================
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2(0, 0);
    let pointerActive = false;
    let pointerOverUi = false;
    let smoothParallaxX = 0;
    let smoothParallaxY = 0;
    let orbitSpeedScale = 1;
    let portalVisibilityFactor = modeRef.current === "portal" ? 1 : 0;

    let activePointerId: number | null = null;
    let pointerDownPos: { x: number; y: number } | null = null;
    let lastPointerPos: { x: number; y: number } | null = null;
    let isDragging = false;
    let totalDragDist = 0;

    let warpNavTimeoutId: number | null = null;
    let warpResetTimeoutId: number | null = null;

    const warpState: WarpState = {
      active: false,
      bodyId: null,
      elapsed: 0,
      startCamPos: new THREE.Vector3(),
      startLookAt: new THREE.Vector3(),
      targetWorldPos: new THREE.Vector3(),
      navigated: false,
    };

    const currentLookAt = new THREE.Vector3(0, 0, 0);
    const projectedPos = new THREE.Vector3();
    const bodyWorldPos = new THREE.Vector3();
    const cursorWorldPoint = new THREE.Vector3();
    const cursorGalaxyLocal = new THREE.Vector3();
    const galacticPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    const galaxyPlaneNormal = new THREE.Vector3();
    const rayPlane = new THREE.Plane();
    const camDirVec = new THREE.Vector3();
    const invGalaxyMatrix = new THREE.Matrix4();
    const cometIceHead = new THREE.Color("#F0F9FF");
    const cometCyanMid = new THREE.Color("#38BDF8");
    const cometVioletTail = new THREE.Color("#8B5CF6");

    let viewWidth = initialWidth;
    let viewHeight = initialHeight;

    const yieldIntroToUser = () => {
      if (!introActive) return;
      introActive = false;
      currentZoomDist = clamp(introCurrentDist, MIN_ZOOM_DIST, MAX_ZOOM_DIST);
      targetZoomDist = currentZoomDist;
      currentYaw = introCurrentYaw;
      userYaw = introCurrentYaw;
      currentPitch = clamp(introCurrentPitch, MIN_PITCH, MAX_PITCH);
      userPitch = currentPitch;
    };

    const syncCanvasCursor = () => {
      if (modeRef.current !== "portal" || warpState.active) {
        canvas.style.cursor = "default";
        return;
      }
      if (isDragging) {
        canvas.style.cursor = "grabbing";
      } else if (hoveredIdRef.current !== null) {
        canvas.style.cursor = "pointer";
      } else {
        canvas.style.cursor = "grab";
      }
    };

    const setHoveredBodyId = (nextId: CelestialBodyId | null) => {
      if (hoveredIdRef.current === nextId) {
        syncCanvasCursor();
        return;
      }
      hoveredIdRef.current = nextId;
      setHoveredBody(nextId ? CELESTIAL_BODY_BY_ID[nextId] : null);
      syncCanvasCursor();
    };

    const emitCursorStardust = (worldPt: THREE.Vector3, count = 2) => {
      for (let k = 0; k < count; k += 1) {
        const p = trailParticles[trailCursorIdx];
        trailCursorIdx = (trailCursorIdx + 1) % trailCount;
        p.age = 0;
        p.maxAge = 0.55 + Math.random() * 0.45;
        p.pos.set(
          worldPt.x + (Math.random() - 0.5) * 0.35,
          worldPt.y + (Math.random() - 0.5) * 0.35,
          worldPt.z + (Math.random() - 0.5) * 0.35,
        );
        p.vel.set(
          (Math.random() - 0.5) * 0.9,
          (Math.random() - 0.5) * 0.9 + 0.15,
          (Math.random() - 0.5) * 0.9,
        );
      }
    };

    const startWarpToBody = (id: CelestialBodyId) => {
      if (warpState.active) return;
      const runtime = bodyByIdRuntime.get(id);
      if (!runtime) return;

      yieldIntroToUser();
      activePointerId = null;
      pointerDownPos = null;
      lastPointerPos = null;
      isDragging = false;

      if (warpNavTimeoutId !== null) {
        window.clearTimeout(warpNavTimeoutId);
        warpNavTimeoutId = null;
      }
      if (warpResetTimeoutId !== null) {
        window.clearTimeout(warpResetTimeoutId);
        warpResetTimeoutId = null;
      }

      runtime.anchor.getWorldPosition(warpState.targetWorldPos);
      warpState.active = true;
      warpState.bodyId = id;
      warpState.elapsed = 0;
      warpState.startCamPos.copy(camera.position);
      warpState.startLookAt.copy(currentLookAt);
      warpState.navigated = false;

      hoveredIdRef.current = null;
      labelHoveredIdRef.current = null;
      setHoveredBody(null);
      setIsWarping(true);
      canvas.style.cursor = "default";

      warpGroup.visible = true;
      warpRingsAnchor.position.copy(warpState.targetWorldPos);
      warpRingsAnchor.lookAt(camera.position);

      const targetHref = runtime.config.href;
      warpNavTimeoutId = window.setTimeout(() => {
        warpState.navigated = true;
        router.push(targetHref);
        warpResetTimeoutId = window.setTimeout(() => {
          warpState.active = false;
          warpState.bodyId = null;
          warpState.elapsed = 0;
          warpGroup.visible = false;
          camera.fov = baseFov;
          camera.updateProjectionMatrix();
          if (warpOverlayRef.current) {
            warpOverlayRef.current.style.opacity = "0";
          }
          setIsWarping(false);
          syncCanvasCursor();
        }, 320);
      }, WARP_DURATION_SEC * 1000);
    };

    triggerWarpRef.current = startWarpToBody;

    const updateNdcFromClient = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    };

    const raycastBodies = (): CelestialBodyId | null => {
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(hitMeshes, false);
      if (hits.length === 0) return null;
      const bodyId = hits[0].object.userData.bodyId as
        | CelestialBodyId
        | undefined;
      return bodyId ?? null;
    };

    const handleCanvasPointerDown = (event: PointerEvent) => {
      if (modeRef.current !== "portal" || warpState.active) return;
      if (event.pointerType === "mouse" && event.button !== 0) return;
      if (isOverUiOverlay(event.target) || isOverPlanetLabel(event.target)) {
        return;
      }

      activePointerId = event.pointerId;
      pointerDownPos = { x: event.clientX, y: event.clientY };
      lastPointerPos = { x: event.clientX, y: event.clientY };
      isDragging = false;
      totalDragDist = 0;
      updateNdcFromClient(event.clientX, event.clientY);
    };

    const handlePointerMove = (event: PointerEvent) => {
      pointerActive = true;
      updateNdcFromClient(event.clientX, event.clientY);
      pointerOverUi = isOverUiOverlay(event.target);

      // Handle Free Drag-to-Orbit on open 3D space
      if (
        activePointerId !== null &&
        event.pointerId === activePointerId &&
        pointerDownPos &&
        lastPointerPos &&
        modeRef.current === "portal" &&
        !warpState.active
      ) {
        const stepDx = event.clientX - lastPointerPos.x;
        const stepDy = event.clientY - lastPointerPos.y;
        lastPointerPos = { x: event.clientX, y: event.clientY };
        totalDragDist = Math.hypot(
          event.clientX - pointerDownPos.x,
          event.clientY - pointerDownPos.y,
        );

        if (!isDragging && totalDragDist > DRAG_THRESHOLD_PX) {
          isDragging = true;
          yieldIntroToUser();
          if (hoveredIdRef.current !== null) {
            setHoveredBodyId(null);
          }
          syncCanvasCursor();
        }

        if (isDragging) {
          userYaw -= stepDx * 0.0056;
          userPitch = clamp(userPitch + stepDy * 0.0048, MIN_PITCH, MAX_PITCH);
          return;
        }
      }

      // Project cursor onto plane facing camera through scene origin for stardust trail
      camera.getWorldDirection(camDirVec);
      rayPlane.setFromNormalAndCoplanarPoint(camDirVec, currentLookAt);
      raycaster.setFromCamera(pointerNdc, camera);
      if (raycaster.ray.intersectPlane(rayPlane, cursorWorldPoint)) {
        emitCursorStardust(
          cursorWorldPoint,
          modeRef.current === "portal" ? 2 : 1,
        );
      }

      if (modeRef.current !== "portal" || warpState.active) {
        if (hoveredIdRef.current !== null) {
          setHoveredBodyId(null);
        }
        return;
      }

      if (isOverPlanetLabel(event.target)) {
        return;
      }

      if (pointerOverUi) {
        if (labelHoveredIdRef.current === null) {
          setHoveredBodyId(null);
        }
        return;
      }

      const hitId = raycastBodies();
      setHoveredBodyId(hitId);
    };

    const handlePointerUpOrCancel = (event: PointerEvent) => {
      if (activePointerId === null || event.pointerId !== activePointerId) {
        return;
      }

      const downPos = pointerDownPos;
      const wasDragging = isDragging;
      const dragDist = downPos
        ? Math.hypot(event.clientX - downPos.x, event.clientY - downPos.y)
        : totalDragDist;

      activePointerId = null;
      pointerDownPos = null;
      lastPointerPos = null;
      isDragging = false;
      totalDragDist = 0;

      if (
        event.type === "pointerup" &&
        !wasDragging &&
        dragDist < DRAG_THRESHOLD_PX &&
        modeRef.current === "portal" &&
        !warpState.active &&
        !isOverUiOverlay(event.target) &&
        !isOverPlanetLabel(event.target)
      ) {
        updateNdcFromClient(event.clientX, event.clientY);
        const hitId = raycastBodies();
        if (hitId) {
          startWarpToBody(hitId);
          return;
        }
      }

      syncCanvasCursor();
    };

    const handlePointerLeave = () => {
      pointerActive = false;
      if (labelHoveredIdRef.current === null && !isDragging) {
        setHoveredBodyId(null);
      }
    };

    const handleWheel = (event: WheelEvent) => {
      if (modeRef.current !== "portal" || warpState.active) return;
      if (isOverUiOverlay(event.target)) return;
      yieldIntroToUser();
      targetZoomDist = clamp(
        targetZoomDist + event.deltaY * 0.015,
        MIN_ZOOM_DIST,
        MAX_ZOOM_DIST,
      );
    };

    const handleCustomWarp = (event: Event) => {
      const customEvent = event as CustomEvent<{ id?: CelestialBodyId }>;
      const id = customEvent.detail?.id;
      if (id && CELESTIAL_BODY_BY_ID[id]) {
        startWarpToBody(id);
      }
    };

    const handleResize = () => {
      const w = Math.max(container.clientWidth, 1);
      const h = Math.max(container.clientHeight, 1);
      viewWidth = w;
      viewHeight = h;
      baseFov = getPortalFov(w, h);
      camera.aspect = w / h;
      if (!warpState.active) {
        camera.fov = baseFov;
      }
      camera.updateProjectionMatrix();

      const nextPixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      renderer.setPixelRatio(nextPixelRatio);
      renderer.setSize(w, h, false);
      starfieldMat.uniforms.uPixelRatio.value = nextPixelRatio;
      milkyWayStarMat.uniforms.uPixelRatio.value = nextPixelRatio;
      constellationStarMat.uniforms.uPixelRatio.value = nextPixelRatio;

      // Keep narrow portrait viewports comfortably framed
      const recommended = getDefaultCameraDistance(w, h);
      if (w < 768 && targetZoomDist < recommended - 3) {
        targetZoomDist = recommended;
      }
    };

    const resizeObserver = new ResizeObserver(() => {
      handleResize();
    });
    resizeObserver.observe(container);

    window.addEventListener("pointermove", handlePointerMove, {
      passive: true,
    });
    window.addEventListener("pointerup", handlePointerUpOrCancel, {
      passive: true,
    });
    window.addEventListener("pointercancel", handlePointerUpOrCancel, {
      passive: true,
    });
    window.addEventListener("pointerleave", handlePointerLeave, {
      passive: true,
    });
    window.addEventListener("wheel", handleWheel, { passive: true });
    window.addEventListener("universe:warp", handleCustomWarp);
    canvas.addEventListener("pointerdown", handleCanvasPointerDown);

    // Pause heavy animation loop when tab is hidden
    let isDocumentHidden = document.hidden;
    let rafId = 0;
    let lastTimestamp = performance.now();
    let elapsedTime = 0;

    const handleVisibilityChange = () => {
      isDocumentHidden = document.hidden;
      if (!isDocumentHidden) {
        lastTimestamp = performance.now();
        if (rafId === 0) {
          rafId = window.requestAnimationFrame(animate);
        }
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);

    // =========================================================================
    // MAIN 60FPS ANIMATION LOOP
    // =========================================================================
    const animate = (now: number) => {
      if (isDocumentHidden) {
        rafId = 0;
        return;
      }
      rafId = window.requestAnimationFrame(animate);

      const dt = Math.max(0, Math.min((now - lastTimestamp) * 0.001, 0.05));
      lastTimestamp = now;
      elapsedTime += dt;

      const isPortalMode = modeRef.current === "portal";
      const dampFast = 1 - Math.exp(-7.5 * dt);
      const dampSmooth = 1 - Math.exp(-4.2 * dt);
      const dampCamera = 1 - Math.exp(-5.4 * dt);

      // Smooth transition between portal (1) and ambient (0)
      const targetPortal = isPortalMode ? 1 : 0;
      portalVisibilityFactor +=
        (targetPortal - portalVisibilityFactor) * dampSmooth;

      // Smooth pointer parallax (paused while actively dragging)
      const targetPx = pointerActive && !isDragging ? pointerNdc.x : 0;
      const targetPy = pointerActive && !isDragging ? pointerNdc.y : 0;
      smoothParallaxX += (targetPx - smoothParallaxX) * dampSmooth;
      smoothParallaxY += (targetPy - smoothParallaxY) * dampSmooth;

      // Global orbital slowdown when hovering a planet so clicking is effortless
      const targetOrbitScale =
        isPortalMode &&
        hoveredIdRef.current !== null &&
        !warpState.active &&
        !isDragging
          ? 0.16
          : 1.0;
      orbitSpeedScale += (targetOrbitScale - orbitSpeedScale) * dampFast;

      // -----------------------------------------------------------------------
      // 1. Animate Cosmic Core / Black Hole
      // -----------------------------------------------------------------------
      eventHorizonMat.uniforms.uTime.value = elapsedTime;
      pulsarOuterMat.uniforms.uTime.value = elapsedTime;
      pulsarCoreMat.uniforms.uTime.value = elapsedTime;
      starfieldMat.uniforms.uTime.value = elapsedTime;
      milkyWayStarMat.uniforms.uTime.value = elapsedTime;
      constellationStarMat.uniforms.uTime.value = elapsedTime;

      primaryDisk.rotation.z -= dt * 0.42;
      secondaryDisk.rotation.z += dt * 0.22;
      lensingRing.lookAt(camera.position);

      const corePulse = 1 + Math.sin(elapsedTime * 1.45) * 0.075;
      coreHaloSprite.scale.set(8.6 * corePulse, 8.6 * corePulse, 1);
      coreHaloMat.opacity = 0.66 + Math.sin(elapsedTime * 1.45) * 0.12;

      astrolabeRingA.rotation.z += dt * 0.16;
      astrolabeRingA.rotation.x += dt * 0.04;
      astrolabeRingB.rotation.z -= dt * 0.12;
      astrolabeRingB.rotation.y += dt * 0.05;

      // Spiraling inner accretion particle ring
      const innerPosAttr = innerRingGeo.attributes
        .position as THREE.BufferAttribute;
      for (let i = 0; i < innerParticleCount; i += 1) {
        innerAngles[i] += innerSpeeds[i] * dt;
        const r = innerRadii[i];
        const a = innerAngles[i];
        innerPositions[i * 3] = Math.cos(a) * r;
        innerPositions[i * 3 + 1] =
          innerY[i] + Math.sin(elapsedTime * 2.2 + a * 2) * 0.045;
        innerPositions[i * 3 + 2] = Math.sin(a) * r;
      }
      innerPosAttr.needsUpdate = true;

      // -----------------------------------------------------------------------
      // 2. Animate Deep Starfield, Milky Way, Constellations & Spiral Galaxy
      // -----------------------------------------------------------------------
      deepStarfieldPoints.rotation.y += dt * 0.0024;
      milkyWayGroup.rotation.y += dt * 0.0018;
      constellationGroup.rotation.y += dt * 0.0024;
      galaxyPoints.rotation.y += dt * 0.02;

      let hasCursorInGalaxy = false;
      if (pointerActive && !warpState.active && !isDragging) {
        galaxyPlaneNormal
          .set(0, 1, 0)
          .applyQuaternion(galaxyGroup.quaternion)
          .normalize();
        galacticPlane.setFromNormalAndCoplanarPoint(
          galaxyPlaneNormal,
          galaxyGroup.position,
        );
        raycaster.setFromCamera(pointerNdc, camera);
        if (raycaster.ray.intersectPlane(galacticPlane, cursorWorldPoint)) {
          galaxyPoints.updateMatrixWorld();
          invGalaxyMatrix.copy(galaxyPoints.matrixWorld).invert();
          cursorGalaxyLocal.copy(cursorWorldPoint).applyMatrix4(invGalaxyMatrix);
          hasCursorInGalaxy = true;
        }
      }

      const rippleRadiusSq = 36.0;
      const relaxRate = 1 - Math.exp(-5.0 * dt);
      for (let i = 0; i < galaxyStarCount; i += 1) {
        const idx3 = i * 3;
        const bx = galaxyBasePos[idx3];
        const by = galaxyBasePos[idx3 + 1];
        const bz = galaxyBasePos[idx3 + 2];

        let tx = bx;
        let ty = by;
        let tz = bz;

        if (hasCursorInGalaxy) {
          const dx = bx - cursorGalaxyLocal.x;
          const dy = by - cursorGalaxyLocal.y;
          const dz = bz - cursorGalaxyLocal.z;
          const distSq = dx * dx + dy * dy + dz * dz;

          if (distSq < rippleRadiusSq && distSq > 0.0001) {
            const dist = Math.sqrt(distSq);
            const falloff = 1 - dist / 6.0;
            const wave =
              Math.sin(elapsedTime * 3.8 - dist * 1.35 + galaxyPhases[i]) *
              falloff *
              falloff;
            const push = falloff * falloff * 0.72;
            const invDist = 1 / Math.max(dist, 0.0001);
            tx = bx + dx * invDist * push;
            ty = by + wave * 0.85;
            tz = bz + dz * invDist * push;
          }
        }

        galaxyCurrPos[idx3] += (tx - galaxyCurrPos[idx3]) * relaxRate;
        galaxyCurrPos[idx3 + 1] += (ty - galaxyCurrPos[idx3 + 1]) * relaxRate;
        galaxyCurrPos[idx3 + 2] += (tz - galaxyCurrPos[idx3 + 2]) * relaxRate;
      }
      galaxyPosAttr.needsUpdate = true;

      // -----------------------------------------------------------------------
      // 3. Animate Wide 3D Asteroid Belt (InstancedMesh)
      // -----------------------------------------------------------------------
      for (let i = 0; i < asteroidCount; i += 1) {
        const a = asteroidData[i];
        a.angle += a.orbitSpeed * dt;
        a.rotX += a.spinX * dt;
        a.rotY += a.spinY * dt;
        a.rotZ += a.spinZ * dt;

        asteroidDummy.position.set(
          Math.cos(a.angle) * a.radius,
          a.yOffset + Math.sin(elapsedTime * 0.6 + i) * 0.08,
          Math.sin(a.angle) * a.radius,
        );
        asteroidDummy.rotation.set(a.rotX, a.rotY, a.rotZ);
        asteroidDummy.scale.set(a.scaleX, a.scaleY, a.scaleZ);
        asteroidDummy.updateMatrix();
        asteroidInstanced.setMatrixAt(i, asteroidDummy.matrix);
      }
      asteroidInstanced.instanceMatrix.needsUpdate = true;

      // -----------------------------------------------------------------------
      // 4. Animate Nebula Clouds, Shooting Stars & Supernovas
      // -----------------------------------------------------------------------
      for (const cloud of nebulaItems) {
        const phase = elapsedTime * cloud.driftSpeed + cloud.phase;
        cloud.sprite.position.set(
          cloud.basePos.x + Math.sin(phase) * cloud.driftAmp,
          cloud.basePos.y + Math.cos(phase * 0.85) * (cloud.driftAmp * 0.65),
          cloud.basePos.z + Math.sin(phase * 0.6) * (cloud.driftAmp * 0.5),
        );
        const breath = 1 + Math.sin(phase * 1.3) * 0.06;
        cloud.sprite.scale.set(
          cloud.baseScale * breath,
          cloud.baseScale * 0.78 * breath,
          1,
        );
        cloud.sprite.material.opacity =
          cloud.baseOpacity * (0.86 + 0.14 * Math.sin(phase * 1.1));
      }

      // Shooting stars & mini meteor showers
      nextMeteorCooldown -= dt;
      if (nextMeteorCooldown <= 0) {
        spawnMeteor(false);
        nextMeteorCooldown = 1.5 + meteorRand() * 2.4;
      }
      if (showerQueueCount > 0) {
        showerQueueTimer -= dt;
        if (showerQueueTimer <= 0) {
          spawnMeteor(true);
          showerQueueCount -= 1;
          showerQueueTimer = 0.14 + meteorRand() * 0.1;
        }
      }

      for (const m of meteorPool) {
        if (!m.active) continue;
        m.age += dt;
        const life = m.age / Math.max(m.duration, 0.0001);
        if (life >= 1) {
          m.active = false;
          m.line.visible = false;
          m.headSprite.visible = false;
          continue;
        }

        const hx = m.startPos.x + m.velocity.x * m.age;
        const hy = m.startPos.y + m.velocity.y * m.age;
        const hz = m.startPos.z + m.velocity.z * m.age;

        const velLen = Math.max(m.velocity.length(), 0.0001);
        const tailScale = m.tailLength * Math.sin(life * Math.PI);
        const tx = hx - (m.velocity.x / velLen) * tailScale;
        const ty = hy - (m.velocity.y / velLen) * tailScale;
        const tz = hz - (m.velocity.z / velLen) * tailScale;

        const posAttr = m.line.geometry.attributes
          .position as THREE.BufferAttribute;
        posAttr.setXYZ(0, hx, hy, hz);
        posAttr.setXYZ(1, tx, ty, tz);
        posAttr.needsUpdate = true;

        const alpha = Math.sin(life * Math.PI);
        (m.line.material as THREE.LineBasicMaterial).opacity = alpha * 0.92;
        m.headSprite.position.set(hx, hy, hz);
        m.headSprite.material.opacity = alpha * 0.95;
        m.headSprite.scale.setScalar(0.65 + alpha * 0.5);
      }

      // Distant Supernova Pulses
      for (const sn of supernovaItems) {
        sn.ringMesh.lookAt(camera.position);
        if (!sn.isPulsing) {
          sn.timer += dt;
          const idleTwinkle =
            0.35 + 0.12 * Math.sin(elapsedTime * 2.1 + sn.baseScale * 3);
          sn.coreMaterial.opacity = idleTwinkle;
          sn.coreSprite.scale.setScalar(sn.baseScale);
          if (sn.timer >= sn.nextPulseDelay) {
            sn.isPulsing = true;
            sn.pulseAge = 0;
            sn.timer = 0;
            sn.nextPulseDelay = 8.5 + meteorRand() * 9.0;
          }
        } else {
          sn.pulseAge += dt;
          const p = clamp(sn.pulseAge / Math.max(sn.pulseDuration, 0.0001), 0, 1);
          if (p >= 1) {
            sn.isPulsing = false;
            sn.ringMaterial.opacity = 0;
            sn.ringMesh.scale.setScalar(0.5);
          } else {
            const flash = Math.sin(Math.pow(Math.max(0, p), 0.55) * Math.PI);
            sn.coreSprite.scale.setScalar(sn.baseScale * (1 + flash * 2.6));
            sn.coreMaterial.opacity = 0.4 + flash * 0.6;
            sn.ringMesh.scale.setScalar(
              0.6 + Math.pow(Math.max(0, p), 0.72) * 5.6,
            );
            sn.ringMaterial.opacity = (1 - p) * flash * 0.72;
          }
        }
      }

      // -----------------------------------------------------------------------
      // 5. Animate 6 Celestial Bodies & Visibility Transition
      // -----------------------------------------------------------------------
      const showCelestials = portalVisibilityFactor > 0.015;
      celestialGroup.visible = showCelestials;
      if (showCelestials) {
        const safeVis = clamp(portalVisibilityFactor, 0, 1);
        const groupScale = 0.02 + 0.98 * Math.pow(safeVis, 1.25);
        celestialGroup.scale.setScalar(groupScale);

        for (const body of bodiesRuntime) {
          const isHovered =
            isPortalMode &&
            !warpState.active &&
            !isDragging &&
            hoveredIdRef.current === body.config.id;

          body.angle += body.config.orbitSpeed * orbitSpeedScale * dt;
          body.anchor.position.set(
            Math.cos(body.angle) * body.config.orbitRadiusX,
            0,
            Math.sin(body.angle) * body.config.orbitRadiusZ,
          );

          // Self-rotation (3-axis tumble for jade-meteorite & ice-comet; axial spin for planets)
          body.mainMesh.rotation.y += body.config.selfSpinSpeed * dt;
          if (body.config.kind === "jade-meteorite") {
            body.mainMesh.rotation.x += body.config.selfSpinSpeed * 0.64 * dt;
            body.mainMesh.rotation.z += body.config.selfSpinSpeed * 0.42 * dt;
            // Living emerald-jade fissure emissive pulse
            const jadePulse =
              body.baseEmissiveIntensity +
              Math.sin(elapsedTime * 2.4) * 0.42 +
              body.currentHoverBoost * 0.65;
            body.mainMaterial.emissiveIntensity = clamp(jadePulse, 0.95, 2.6);
          } else if (body.config.kind === "ice-comet") {
            body.mainMesh.rotation.x += body.config.selfSpinSpeed * 0.48 * dt;
            body.mainMesh.rotation.z += body.config.selfSpinSpeed * 0.34 * dt;
            body.mainMaterial.emissiveIntensity =
              body.baseEmissiveIntensity + body.currentHoverBoost * 0.4;
          } else {
            body.mainMaterial.emissiveIntensity =
              body.baseEmissiveIntensity + body.currentHoverBoost * 0.28;
          }

          for (const extra of body.extraRotators) {
            extra.object.rotation.x += extra.speedX * dt;
            extra.object.rotation.y += extra.speedY * dt;
            extra.object.rotation.z += extra.speedZ * dt;
          }

          for (const sat of body.satellites) {
            sat.pivot.rotation.y += sat.speed * dt;
            sat.mesh.rotation.y += sat.spinSpeed * dt;
          }

          // Smooth hover scale, Fresnel boost & orbit line brightness
          const targetScale = isHovered ? 1.22 : 1.0;
          body.currentScale += (targetScale - body.currentScale) * dampFast;
          body.visualGroup.scale.setScalar(body.currentScale);

          const targetBoost = isHovered ? 1.0 : 0.0;
          body.currentHoverBoost +=
            (targetBoost - body.currentHoverBoost) * dampFast;
          body.atmosphereMaterial.uniforms.uHoverBoost.value =
            body.currentHoverBoost;
          body.atmosphereMaterial.uniforms.uIntensity.value =
            (body.config.kind === "ice-comet" ? 1.04 : 0.92) * safeVis;

          const targetOrbitOpacity = (isHovered ? 0.66 : 0.2) * safeVis;
          body.orbitLineMaterial.opacity +=
            (targetOrbitOpacity - body.orbitLineMaterial.opacity) * dampFast;

          body.haloMaterial.opacity =
            (0.38 + body.currentHoverBoost * 0.28) * safeVis;

          // Dynamic curved sparkling stardust comet tail streaming along orbital trajectory
          if (body.cometTail) {
            const tail = body.cometTail;
            const posArr = tail.positions;
            const colArr = tail.colors;
            const rx = body.config.orbitRadiusX;
            const rz = body.config.orbitRadiusZ;

            for (let tIdx = 0; tIdx < tail.count; tIdx += 1) {
              const flow =
                (((tail.fracs[tIdx] + elapsedTime * 0.34) % 1.0) + 1.0) % 1.0;
              const trailAngle = body.angle - flow * 0.62;
              const ox = Math.cos(trailAngle) * rx;
              const oz = Math.sin(trailAngle) * rz;

              const outwardFactor = 1 + flow * flow * 0.14;
              const spread =
                0.06 + Math.pow(Math.max(0, flow), 1.15) * 0.88;
              const flutter = Math.sin(elapsedTime * 6.5 + tIdx * 0.7) * 0.075;

              const idx3 = tIdx * 3;
              posArr[idx3] =
                ox * outwardFactor + (tail.spreadX[tIdx] + flutter) * spread;
              posArr[idx3 + 1] = tail.spreadY[tIdx] * spread * 0.78;
              posArr[idx3 + 2] =
                oz * outwardFactor + (tail.spreadZ[tIdx] - flutter) * spread;

              const twinkle =
                0.76 +
                0.34 *
                  Math.sin(elapsedTime * 9.2 + tail.sparklePhase[tIdx]);
              const intensity =
                Math.pow(Math.max(0, 1 - flow), 1.28) * safeVis * twinkle;
              if (flow < 0.35) {
                tempColor.copy(cometIceHead).lerp(cometCyanMid, flow / 0.35);
              } else {
                tempColor
                  .copy(cometCyanMid)
                  .lerp(cometVioletTail, (flow - 0.35) / 0.65);
              }
              colArr[idx3] = tempColor.r * intensity;
              colArr[idx3 + 1] = tempColor.g * intensity;
              colArr[idx3 + 2] = tempColor.b * intensity;
            }
            (
              tail.points.geometry.attributes.position as THREE.BufferAttribute
            ).needsUpdate = true;
            (
              tail.points.geometry.attributes.color as THREE.BufferAttribute
            ).needsUpdate = true;
          }
        }
      }

      // -----------------------------------------------------------------------
      // 6. Update Cursor Stardust Trail
      // -----------------------------------------------------------------------
      for (let i = 0; i < trailCount; i += 1) {
        const p = trailParticles[i];
        const idx3 = i * 3;
        if (p.age >= p.maxAge) {
          trailPositions[idx3 + 1] = -999;
          trailColors[idx3] = 0;
          trailColors[idx3 + 1] = 0;
          trailColors[idx3 + 2] = 0;
          continue;
        }
        p.age += dt;
        const life = clamp(1 - p.age / Math.max(p.maxAge, 0.0001), 0, 1);
        p.pos.addScaledVector(p.vel, dt);
        trailPositions[idx3] = p.pos.x;
        trailPositions[idx3 + 1] = p.pos.y;
        trailPositions[idx3 + 2] = p.pos.z;

        const fade = life * life * (isPortalMode ? 0.95 : 0.48);
        trailColors[idx3] = p.baseColor.r * fade;
        trailColors[idx3 + 1] = p.baseColor.g * fade;
        trailColors[idx3 + 2] = p.baseColor.b * fade;
      }
      trailPosAttr.needsUpdate = true;
      trailColorAttr.needsUpdate = true;

      // -----------------------------------------------------------------------
      // 7. Camera Motion (Warp-Speed OR Fly-In Intro OR Drag-Orbit + Parallax)
      // -----------------------------------------------------------------------
      if (warpState.active && warpState.bodyId) {
        warpState.elapsed += dt;
        const warpT = clamp(warpState.elapsed / WARP_DURATION_SEC, 0, 1);
        const eased = Math.pow(Math.max(0, warpT), 2.15);

        const targetRuntime = bodyByIdRuntime.get(warpState.bodyId);
        if (targetRuntime) {
          targetRuntime.anchor.getWorldPosition(warpState.targetWorldPos);
        }

        camera.position.lerpVectors(
          warpState.startCamPos,
          warpState.targetWorldPos,
          eased * 0.88,
        );
        currentLookAt.lerpVectors(
          warpState.startLookAt,
          warpState.targetWorldPos,
          smoothstep(0, 0.45, warpT),
        );
        camera.lookAt(currentLookAt);

        camera.fov = baseFov + WARP_FOV_DELTA * eased;
        camera.updateProjectionMatrix();

        // Expand Wormhole concentric shockwave rings around clicked planet
        warpRingsAnchor.position.copy(warpState.targetWorldPos);
        warpRingsAnchor.lookAt(camera.position);
        for (let rIdx = 0; rIdx < warpRings.length; rIdx += 1) {
          const ringObj = warpRings[rIdx];
          const ringProgress = clamp(warpT * 1.25 - rIdx * 0.12, 0, 1);
          ringObj.mesh.scale.setScalar(
            0.55 + Math.pow(Math.max(0, ringProgress), 0.72) * 5.8,
          );
          ringObj.mesh.rotation.z += dt * (rIdx % 2 === 0 ? 3.5 : -2.8);
          ringObj.mat.opacity =
            Math.sin(ringProgress * Math.PI) * (0.9 - rIdx * 0.16);
        }

        // Hyperspace radial star-streak burst around camera view
        warpStreaks.position.copy(camera.position);
        warpStreaks.quaternion.copy(camera.quaternion);
        const streakPosAttr = warpStreaks.geometry.attributes
          .position as THREE.BufferAttribute;
        const stretch = 1 + warpT * 4.8;
        const speedTravel = warpT * 26;
        for (let i = 0; i < streakCount; i += 1) {
          const s = streakSeeds[i];
          const zHead = (((s.zBase + speedTravel) % 24) + 24) % 24 - 24;
          const zTail = zHead - s.length * stretch;
          const sx = Math.cos(s.angle) * s.radius;
          const sy = Math.sin(s.angle) * s.radius;
          streakPosAttr.setXYZ(i * 2, sx, sy, zHead);
          streakPosAttr.setXYZ(i * 2 + 1, sx, sy, zTail);
        }
        streakPosAttr.needsUpdate = true;
        warpStreakMat.opacity = Math.sin(warpT * Math.PI) * 0.92;

        if (warpOverlayRef.current) {
          const vignetteAlpha = smoothstep(0.42, 1.0, warpT) * 0.88;
          warpOverlayRef.current.style.opacity = vignetteAlpha.toFixed(3);
        }
      } else if (introActive && isPortalMode) {
        introElapsed += dt;
        const t = clamp(introElapsed / INTRO_DURATION_SEC, 0, 1);
        const easeOut = 1 - Math.pow(Math.max(0, 1 - t), 3);

        introCurrentDist =
          INTRO_START_DIST + (targetZoomDist - INTRO_START_DIST) * easeOut;
        introCurrentPitch =
          INTRO_START_PITCH + (userPitch - INTRO_START_PITCH) * easeOut;
        introCurrentYaw =
          INTRO_START_YAW + (userYaw - INTRO_START_YAW) * easeOut;

        const parallaxFade = smoothstep(0.35, 1.0, t);
        const effYaw = introCurrentYaw + smoothParallaxX * 0.14 * parallaxFade;
        const effPitch = clamp(
          introCurrentPitch + smoothParallaxY * 0.08 * parallaxFade,
          MIN_PITCH,
          MAX_PITCH,
        );

        camera.position.set(
          Math.sin(effYaw) * Math.cos(effPitch) * introCurrentDist,
          Math.sin(effPitch) * introCurrentDist,
          Math.cos(effYaw) * Math.cos(effPitch) * introCurrentDist,
        );
        currentLookAt.set(
          smoothParallaxX * 0.45 * parallaxFade,
          -smoothParallaxY * 0.3 * parallaxFade,
          0,
        );
        camera.lookAt(currentLookAt);

        if (t >= 1) {
          introActive = false;
          currentZoomDist = targetZoomDist;
          currentYaw = userYaw;
          currentPitch = userPitch;
        }
      } else {
        if (introActive && !isPortalMode) {
          yieldIntroToUser();
        }

        // Restore FOV smoothly if returning from a warp
        if (Math.abs(camera.fov - baseFov) > 0.05) {
          camera.fov += (baseFov - camera.fov) * dampFast;
          camera.updateProjectionMatrix();
        }

        const ambientOffset = (1 - portalVisibilityFactor) * 4.8;
        const desiredDist = targetZoomDist + ambientOffset;
        currentZoomDist += (desiredDist - currentZoomDist) * dampCamera;
        currentYaw += (userYaw - currentYaw) * dampCamera;
        currentPitch += (userPitch - currentPitch) * dampCamera;

        const parallaxStrength = isPortalMode ? 1.0 : 0.65;
        const azimuth =
          currentYaw +
          smoothParallaxX * 0.18 * parallaxStrength +
          Math.sin(elapsedTime * 0.14) * 0.028;
        const elevation = clamp(
          currentPitch +
            smoothParallaxY * 0.11 * parallaxStrength +
            (1 - portalVisibilityFactor) * 0.08,
          MIN_PITCH,
          MAX_PITCH,
        );

        const desiredCamX =
          Math.sin(azimuth) * Math.cos(elevation) * currentZoomDist;
        const desiredCamY = Math.sin(elevation) * currentZoomDist;
        const desiredCamZ =
          Math.cos(azimuth) * Math.cos(elevation) * currentZoomDist;

        camera.position.x += (desiredCamX - camera.position.x) * dampCamera;
        camera.position.y += (desiredCamY - camera.position.y) * dampCamera;
        camera.position.z += (desiredCamZ - camera.position.z) * dampCamera;

        currentLookAt.x +=
          (smoothParallaxX * 0.62 - currentLookAt.x) * dampCamera;
        currentLookAt.y +=
          (-smoothParallaxY * 0.38 - currentLookAt.y) * dampCamera;
        currentLookAt.z += (0 - currentLookAt.z) * dampCamera;
        camera.lookAt(currentLookAt);
      }

      // -----------------------------------------------------------------------
      // 8. Render Scene
      // -----------------------------------------------------------------------
      renderer.render(scene, camera);

      // -----------------------------------------------------------------------
      // 9. Project 6 Borderless Glowing Celestial Labels Directly via DOM Refs
      // -----------------------------------------------------------------------
      if (isPortalMode && !warpState.active) {
        const hoveredId = hoveredIdRef.current;
        const edgePadX = viewWidth < 640 ? 64 : 88;

        for (const body of bodiesRuntime) {
          const labelEl = labelRefs.current[body.config.id];
          if (!labelEl) continue;

          body.anchor.getWorldPosition(bodyWorldPos);
          projectedPos.copy(bodyWorldPos).project(camera);

          const isInFront =
            Number.isFinite(projectedPos.x) &&
            Number.isFinite(projectedPos.y) &&
            projectedPos.z > -1 &&
            projectedPos.z < 1;

          if (!isInFront) {
            labelEl.style.opacity = "0";
            labelEl.style.pointerEvents = "none";
            continue;
          }

          const sx = (projectedPos.x * 0.5 + 0.5) * viewWidth;
          const sy = (-projectedPos.y * 0.5 + 0.5) * viewHeight;

          // Depth-aware subtle scale & vertical offset directly below planet sphere
          const camDist = camera.position.distanceTo(bodyWorldPos);
          const depthScale = clamp(27.5 / Math.max(camDist, 10), 0.86, 1.08);
          const verticalOffset =
            (body.config.bodyRadius * 23 + 15) * depthScale;

          const clampedX = clamp(sx, edgePadX, Math.max(edgePadX, viewWidth - edgePadX));
          const clampedY = clamp(sy + verticalOffset, 68, Math.max(68, viewHeight - 54));
          const isThisHovered = hoveredId === body.config.id;
          const labelScale = isThisHovered ? depthScale * 1.07 : depthScale;

          labelEl.style.transform = `translate3d(${clampedX.toFixed(1)}px, ${clampedY.toFixed(1)}px, 0) translate(-50%, 0) scale(${labelScale.toFixed(3)})`;
          const labelAlpha = isThisHovered
            ? 1
            : hoveredId !== null
              ? 0.42
              : 0.94;
          labelEl.style.opacity = (portalVisibilityFactor * labelAlpha).toFixed(
            3,
          );
          labelEl.style.pointerEvents =
            portalVisibilityFactor > 0.5 ? "auto" : "none";

          const descEl = descRefs.current[body.config.id];
          if (descEl && isThisHovered) {
            const halfDescMax = Math.min(viewWidth * 0.39, 175);
            const minCenter = halfDescMax + 14;
            const maxCenter = Math.max(minCenter, viewWidth - halfDescMax - 14);
            const shiftX = clamp(clampedX, minCenter, maxCenter) - clampedX;
            descEl.style.transform = `translateX(calc(-50% + ${shiftX.toFixed(1)}px))`;
          }
        }
      }
    };

    let fallbackCleanup: (() => void) | null = null;
    let webglTornDown = false;

    const teardownWebGL = () => {
      if (webglTornDown) return;
      webglTornDown = true;

      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      if (warpNavTimeoutId !== null) {
        window.clearTimeout(warpNavTimeoutId);
        warpNavTimeoutId = null;
      }
      if (warpResetTimeoutId !== null) {
        window.clearTimeout(warpResetTimeoutId);
        warpResetTimeoutId = null;
      }
      triggerWarpRef.current = null;
      canvasElementRef.current = null;

      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUpOrCancel);
      window.removeEventListener("pointercancel", handlePointerUpOrCancel);
      window.removeEventListener("pointerleave", handlePointerLeave);
      window.removeEventListener("wheel", handleWheel);
      window.removeEventListener("universe:warp", handleCustomWarp);
      canvas.removeEventListener("pointerdown", handleCanvasPointerDown);
      canvas.removeEventListener("webglcontextlost", handleContextLost);
      resizeObserver.disconnect();

      disposeObject3D(scene);
      renderer.dispose();
      if (canvas.parentNode === canvasHost) {
        canvasHost.removeChild(canvas);
      }
    };

    const handleContextLost = (event: Event) => {
      event.preventDefault();
      if (webglTornDown || fallbackCleanup) return;
      teardownWebGL();
      fallbackCleanup = startCanvas2DFallback();
    };
    canvas.addEventListener("webglcontextlost", handleContextLost);

    rafId = window.requestAnimationFrame(animate);

    return () => {
      teardownWebGL();
      if (fallbackCleanup) {
        fallbackCleanup();
        fallbackCleanup = null;
      }
    };
  }, [router]);

  const showPortalOverlays = mode === "portal" && !isWarping;
  const activeHoveredId = showPortalOverlays ? (hoveredBody?.id ?? null) : null;

  return (
    <div
      ref={containerRef}
      className={`relative h-full w-full overflow-hidden select-none transition-opacity duration-700 ${
        mode === "portal" ? "opacity-100" : "opacity-85"
      }`}
    >
      {/* Persistent Three.js WebGL (or Canvas 2D Pseudo-3D Fallback) Canvas Host */}
      <div ref={canvasHostRef} className="absolute inset-0 h-full w-full" />

      {/* Borderless Glowing Floating 3D-Projected Celestial Labels + Single-Line Hover Micro-Description */}
      <div
        aria-label="Các thiên thể trong vũ trụ"
        className={`pointer-events-none absolute inset-0 z-20 transition-opacity duration-500 ${
          showPortalOverlays ? "opacity-100" : "opacity-0"
        }`}
      >
        {CELESTIAL_BODIES.map((body) => {
          const isHovered = activeHoveredId === body.id;
          return (
            <button
              key={body.id}
              ref={(node) => {
                labelRefs.current[body.id] = node;
              }}
              type="button"
              data-planet-label="true"
              tabIndex={showPortalOverlays ? 0 : -1}
              onMouseEnter={() => handleLabelEnter(body.id)}
              onMouseLeave={() => handleLabelLeave(body.id)}
              onFocus={() => handleLabelEnter(body.id)}
              onBlur={() => handleLabelLeave(body.id)}
              onClick={() => handleLabelClick(body.id)}
              style={{
                opacity: 0,
                transform: "translate3d(-9999px, -9999px, 0)",
              }}
              className="group pointer-events-auto absolute top-0 left-0 inline-flex cursor-pointer flex-col items-center border-0 bg-transparent p-1 focus-visible:outline-none"
            >
              {/* Single sleek glowing line: 5px star dot + crisp luminous celestial title */}
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <span
                  aria-hidden="true"
                  className="h-[5px] w-[5px] shrink-0 rounded-full transition-transform duration-200 group-hover:scale-125"
                  style={{
                    backgroundColor: body.accentHex,
                    boxShadow: isHovered
                      ? `0 0 10px 2px ${body.glowHex}, 0 0 18px ${body.accentHex}`
                      : `0 0 7px 1px ${body.glowHex}, 0 0 12px ${body.accentHex}`,
                  }}
                />
                <span
                  className={`text-[11.5px] leading-none font-medium tracking-[0.03em] transition-colors duration-200 sm:text-[12.5px] ${
                    isHovered ? "text-[#FFF6D6]" : "text-slate-100/95"
                  }`}
                  style={{
                    textShadow: isHovered
                      ? `0 0 14px ${body.accentHex}CC, 0 0 24px ${body.glowHex}77, 0 1px 6px rgba(3,4,10,0.98)`
                      : `0 0 10px ${body.accentHex}70, 0 1px 6px rgba(3,4,10,0.98), 0 0 3px rgba(3,4,10,0.98)`,
                  }}
                >
                  {body.title}
                </span>
              </span>

              {/* Hover micro-description: 1 single ultra-compact glowing line directly below name (NO box/border) */}
              <span
                ref={(node) => {
                  descRefs.current[body.id] = node;
                }}
                aria-hidden={!isHovered}
                style={{
                  transform: "translateX(-50%)",
                  textShadow:
                    "0 1px 8px rgba(3,4,10,0.98), 0 0 14px rgba(3,4,10,0.96)",
                }}
                className={`pointer-events-none absolute top-full left-1/2 mt-1 max-w-[78vw] truncate text-[11px] leading-tight tracking-[0.01em] whitespace-nowrap text-slate-200/90 transition-opacity duration-200 sm:max-w-[340px] ${
                  isHovered ? "opacity-100" : "opacity-0"
                }`}
              >
                {body.description}
              </span>
            </button>
          );
        })}
      </div>

      {/* Luminous Hyperspace Warp Transition Vignette */}
      <div
        ref={warpOverlayRef}
        aria-hidden="true"
        style={{ opacity: 0 }}
        className="pointer-events-none absolute inset-0 z-40 bg-[radial-gradient(circle_at_center,rgba(255,242,198,0.85)_0%,rgba(168,85,247,0.52)_42%,rgba(3,4,10,0.96)_86%)] transition-opacity duration-150"
      />
    </div>
  );
}

export default Universe3DScene;
