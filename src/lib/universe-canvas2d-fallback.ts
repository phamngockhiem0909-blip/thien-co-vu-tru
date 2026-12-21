import {
  CELESTIAL_BODIES,
  CELESTIAL_BODY_BY_ID,
  type CelestialBodyConfig,
  type CelestialBodyId,
} from "@/lib/universe-data";

export interface Canvas2DUniverseOptions {
  container: HTMLDivElement;
  canvasHost: HTMLDivElement;
  warpOverlayRef: React.RefObject<HTMLDivElement | null>;
  labelRefs: React.RefObject<Record<CelestialBodyId, HTMLButtonElement | null>>;
  descRefs: React.RefObject<Record<CelestialBodyId, HTMLSpanElement | null>>;
  modeRef: React.RefObject<"portal" | "ambient">;
  hoveredIdRef: React.MutableRefObject<CelestialBodyId | null>;
  labelHoveredIdRef: React.MutableRefObject<CelestialBodyId | null>;
  triggerWarpRef: React.MutableRefObject<((id: CelestialBodyId) => void) | null>;
  canvasElementRef: React.MutableRefObject<HTMLCanvasElement | null>;
  onHoverChange: (body: CelestialBodyConfig | null) => void;
  onWarpingChange: (warping: boolean) => void;
  onNavigate: (href: string) => void;
}

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

interface ProjectedPoint {
  sx: number;
  sy: number;
  depth: number;
  scale: number;
  visible: boolean;
}

interface Star3D {
  x: number;
  y: number;
  z: number;
  size: number;
  color: string;
  phase: number;
  speed: number;
  baseAlpha: number;
}

interface BeltRock {
  angle: number;
  radius: number;
  yOffset: number;
  speed: number;
  size: number;
  shade: string;
}

interface ShootingStar2D {
  active: boolean;
  age: number;
  duration: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  len: number;
}

interface Body2DRuntime {
  config: CelestialBodyConfig;
  angle: number;
  spin: number;
  satAngle: number;
  hoverScale: number;
  hoverGlow: number;
  // Last frame projected screen metrics for accurate click/hover hit testing
  screenX: number;
  screenY: number;
  screenRadius: number;
  depth: number;
  visible: boolean;
  worldPos: Vec3;
}

const WARP_DURATION_SEC = 0.62;
const INTRO_DURATION_SEC = 1.85;
const MIN_ZOOM_DIST = 15;
const MAX_ZOOM_DIST = 42;
const MIN_PITCH = 0.16;
const MAX_PITCH = 1.28;
const DRAG_THRESHOLD_PX = 6;

const CONSTELLATION_DEFS: ReadonlyArray<{
  center: readonly [number, number, number];
  scale: number;
  stars: ReadonlyArray<readonly [number, number, number]>;
  edges: ReadonlyArray<readonly [number, number]>;
}> = [
  {
    center: [-30, 18, -36],
    scale: 9.5,
    stars: [
      [-1.0, 0.42, 0.1],
      [-0.58, 0.48, 0.05],
      [-0.22, 0.34, 0.0],
      [0.08, 0.14, -0.04],
      [0.2, -0.22, 0.08],
      [0.64, -0.2, 0.12],
      [0.72, 0.16, 0.06],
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
    center: [32, 16, -34],
    scale: 9.0,
    stars: [
      [-0.45, 0.78, 0.1],
      [0.44, 0.66, -0.05],
      [-0.22, 0.04, 0.08],
      [0.0, 0.0, 0.04],
      [0.24, -0.04, 0.02],
      [-0.36, -0.74, -0.06],
      [0.46, -0.68, 0.08],
    ],
    edges: [
      [0, 2],
      [1, 4],
      [2, 3],
      [3, 4],
      [2, 5],
      [4, 6],
      [0, 1],
    ],
  },
  {
    center: [0, 26, -42],
    scale: 9.2,
    stars: [
      [-0.95, 0.2, 0.0],
      [-0.45, -0.26, 0.08],
      [0.0, 0.16, -0.06],
      [0.48, -0.24, 0.05],
      [0.95, 0.24, 0.0],
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
    ],
  },
  {
    center: [-34, -14, -32],
    scale: 8.5,
    stars: [
      [0.0, 0.72, 0.0],
      [0.0, 0.04, 0.06],
      [0.0, -0.78, -0.04],
      [-0.78, 0.12, 0.08],
      [0.78, -0.06, -0.08],
    ],
    edges: [
      [0, 1],
      [1, 2],
      [3, 1],
      [1, 4],
    ],
  },
];

function createSeededRandom(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function clamp(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v));
}

function smoothstep(e0: number, e1: number, x: number): number {
  const t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
}

function isOverUiOverlay(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  return Boolean(target.closest('[data-ui-overlay="true"]'));
}

function isOverPlanetLabel(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  return Boolean(target.closest('[data-planet-label="true"]'));
}

function getDefaultCameraDistance(width: number, height: number): number {
  const aspect = width / Math.max(height, 1);
  if (width < 520) return 38.5;
  if (width < 768) return 34.5;
  if (aspect < 1.05) return 31.5;
  return 26.5;
}

/**
 * Computes the 3D world position on a body's tilted elliptical orbit,
 * matching the exact Three.js rotation order (Euler XYZ: rx = orbitInclinationX, rz = orbitInclinationZ).
 */
function evalOrbitPoint3D(
  rx: number,
  rz: number,
  incX: number,
  incZ: number,
  theta: number,
): Vec3 {
  const lx = Math.cos(theta) * rx;
  const lz = Math.sin(theta) * rz;
  // Rotate around X by incX: y1 = -lz * sin(incX), z1 = lz * cos(incX)
  const cosX = Math.cos(incX);
  const sinX = Math.sin(incX);
  const y1 = -lz * sinX;
  const z1 = lz * cosX;
  // Rotate around Z by incZ: x2 = lx * cos(incZ) - y1 * sin(incZ), y2 = lx * sin(incZ) + y1 * cos(incZ)
  const cosZ = Math.cos(incZ);
  const sinZ = Math.sin(incZ);
  return {
    x: lx * cosZ - y1 * sinZ,
    y: lx * sinZ + y1 * cosZ,
    z: z1,
  };
}

/**
 * Full interactive HTML5 Canvas 2D + 3D Perspective Projection Miniature Universe.
 * Automatically mounts when WebGL cannot be initialized so lab / software-only browsers
 * still receive a complete, richly shaded, interactive 3D orbiting cosmos instead of text links.
 */
export function mountCanvas2DUniverse(opts: Canvas2DUniverseOptions): () => void {
  const {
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
    onHoverChange,
    onWarpingChange,
    onNavigate,
  } = opts;

  let viewWidth = Math.max(container.clientWidth, window.innerWidth, 1);
  let viewHeight = Math.max(container.clientHeight, window.innerHeight, 1);
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  const isMobileInit = viewWidth < 768;

  const canvas = document.createElement("canvas");
  canvas.style.width = "100%";
  canvas.style.height = "100%";
  canvas.style.display = "block";
  canvas.style.touchAction = modeRef.current === "portal" ? "none" : "auto";
  canvas.style.cursor = modeRef.current === "portal" ? "grab" : "default";
  canvas.width = Math.round(viewWidth * dpr);
  canvas.height = Math.round(viewHeight * dpr);

  canvasHost.innerHTML = "";
  canvasHost.appendChild(canvas);
  canvasElementRef.current = canvas;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return () => {
      canvasElementRef.current = null;
      if (canvas.parentNode === canvasHost) canvasHost.removeChild(canvas);
    };
  }

  // =========================================================================
  // 1. PROCEDURAL 3D STARFIELD (1,800+ STARS) + MILKY WAY + ASTEROID BELT
  // =========================================================================
  const rand = createSeededRandom(20261221);
  const starPalette = [
    "#DBEAFE",
    "#FEF3C7",
    "#DDD6FE",
    "#93C5FD",
    "#F8FAFC",
    "#F7E3A8",
    "#C4B5FD",
  ];

  const stars: Star3D[] = [];
  const mainStarCount = isMobileInit ? 1300 : 1850;
  for (let i = 0; i < mainStarCount; i += 1) {
    // Distribute across 3 depth shells (near / mid / deep)
    const shellRoll = rand();
    const r =
      shellRoll < 0.25
        ? 18 + rand() * 24
        : shellRoll < 0.65
          ? 40 + rand() * 34
          : 72 + rand() * 44;
    const u = rand() * 2 - 1;
    const phi = rand() * Math.PI * 2;
    const sq = Math.sqrt(Math.max(0, 1 - u * u));
    stars.push({
      x: r * sq * Math.cos(phi),
      y: r * u,
      z: r * sq * Math.sin(phi),
      size: 0.55 + Math.pow(rand(), 2.2) * 1.95,
      color: starPalette[Math.floor(rand() * starPalette.length)],
      phase: rand() * Math.PI * 2,
      speed: 1.1 + rand() * 2.5,
      baseAlpha: 0.42 + rand() * 0.56,
    });
  }

  // Diagonal Milky Way dust band (~380 fine stars)
  const mwCount = isMobileInit ? 260 : 420;
  for (let i = 0; i < mwCount; i += 1) {
    const theta = rand() * Math.PI * 2;
    const radius = 30 + rand() * 38;
    const bandWidth = (rand() - 0.5) * 9.5;
    const lx = Math.cos(theta) * radius;
    const ly = bandWidth;
    const lz = Math.sin(theta) * radius;
    // Tilt diagonally ~36 deg around X and ~26 deg around Z
    const cosX = Math.cos(0.62);
    const sinX = Math.sin(0.62);
    const y1 = ly * cosX - lz * sinX;
    const z1 = ly * sinX + lz * cosX;
    const cosZ = Math.cos(-0.46);
    const sinZ = Math.sin(-0.46);
    stars.push({
      x: lx * cosZ - y1 * sinZ,
      y: lx * sinZ + y1 * cosZ,
      z: z1,
      size: 0.45 + rand() * 1.25,
      color:
        rand() < 0.45 ? "#E9D5FF" : rand() < 0.78 ? "#BAE6FD" : "#FDE68A",
      phase: rand() * Math.PI * 2,
      speed: 0.7 + rand() * 1.6,
      baseAlpha: 0.28 + rand() * 0.42,
    });
  }

  // Spiral Galaxy inner arms (~260 luminous stars orbiting the Black Hole)
  const spiralStars: Array<{
    radius: number;
    angle: number;
    yOffset: number;
    color: string;
    size: number;
    phase: number;
  }> = [];
  const spiralCount = isMobileInit ? 180 : 280;
  for (let i = 0; i < spiralCount; i += 1) {
    const arm = i % 4;
    const t = Math.pow(rand(), 0.85);
    const radius = 3.2 + t * 18.5;
    const angle =
      (arm / 4) * Math.PI * 2 +
      Math.log(radius / 2.6) * 2.35 +
      (rand() - 0.5) * (0.28 + t * 0.6);
    spiralStars.push({
      radius,
      angle,
      yOffset: (rand() - 0.5) * (0.5 + t * 1.4),
      color:
        t < 0.3
          ? "#F7E3A8"
          : rand() < 0.45
            ? "#C084FC"
            : rand() < 0.78
              ? "#38BDF8"
              : "#E8C574",
      size: 0.85 + rand() * 1.4,
      phase: rand() * Math.PI * 2,
    });
  }

  // Tumbling Asteroid Belt (~110 rocks)
  const beltRocks: BeltRock[] = [];
  const beltCount = isMobileInit ? 72 : 120;
  const rockShades = ["#8B8E9E", "#A69B8D", "#6F7488", "#9D8B7E"];
  for (let i = 0; i < beltCount; i += 1) {
    beltRocks.push({
      angle: rand() * Math.PI * 2,
      radius: 16.0 + rand() * 5.2,
      yOffset: (rand() - 0.5) * 1.8,
      speed: 0.02 + rand() * 0.025,
      size: 1.1 + rand() * 2.1,
      shade: rockShades[i % rockShades.length],
    });
  }

  // Shooting Star pool
  const shootingStars: ShootingStar2D[] = Array.from({ length: 5 }, () => ({
    active: false,
    age: 0,
    duration: 1.0,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    len: 90,
  }));
  let nextMeteorCooldown = 1.2;

  // 6 Celestial Bodies Runtime
  const bodies: Body2DRuntime[] = CELESTIAL_BODIES.map((config, i) => ({
    config,
    angle: config.initialAngle,
    spin: i * 1.1,
    satAngle: i * 1.7,
    hoverScale: 1,
    hoverGlow: 0,
    screenX: -9999,
    screenY: -9999,
    screenRadius: 24,
    depth: 999,
    visible: false,
    worldPos: evalOrbitPoint3D(
      config.orbitRadiusX,
      config.orbitRadiusZ,
      config.orbitInclinationX,
      config.orbitInclinationZ,
      config.initialAngle,
    ),
  }));
  const bodyById = new Map<CelestialBodyId, Body2DRuntime>();
  for (const b of bodies) bodyById.set(b.config.id, b);

  // Hyperspace star-streak seeds for Warp Zoom
  const warpSeeds = Array.from({ length: 64 }, () => ({
    angle: rand() * Math.PI * 2,
    r0: 0.04 + rand() * 0.25,
    speed: 0.65 + rand() * 0.9,
    color:
      rand() < 0.45 ? "#FFF2C6" : rand() < 0.78 ? "#7DD3FC" : "#C084FC",
  }));

  // =========================================================================
  // 2. CAMERA, INTERACTION, DRAG-TO-ORBIT, ZOOM & WARP STATE
  // =========================================================================
  const basePitch = 0.45;
  let targetZoomDist = getDefaultCameraDistance(viewWidth, viewHeight);
  let currentZoomDist = targetZoomDist;
  let userYaw = 0;
  let currentYaw = 0;
  let userPitch = basePitch;
  let currentPitch = basePitch;

  let introActive = modeRef.current === "portal";
  let introElapsed = 0;
  let introDist = introActive ? 54 : targetZoomDist;
  let introPitch = introActive ? 0.74 : userPitch;
  let introYaw = introActive ? -0.34 : userYaw;

  let pointerNdcX = 0;
  let pointerNdcY = 0;
  let pointerPxX = -9999;
  let pointerPxY = -9999;
  let pointerActive = false;
  let smoothPx = 0;
  let smoothPy = 0;

  let isPointerDown = false;
  let isDragging = false;
  let activePointerId: number | null = null;
  let downX = 0;
  let downY = 0;
  let lastDragX = 0;
  let lastDragY = 0;

  let portalVisibility = modeRef.current === "portal" ? 1 : 0;
  let orbitSpeedScale = 1;

  // Warp state
  let warpActive = false;
  let warpElapsed = 0;
  let warpBodyId: CelestialBodyId | null = null;
  let warpStartCam: Vec3 = { x: 0, y: 12, z: 24 };
  let warpTargetPos: Vec3 = { x: 0, y: 0, z: 0 };
  let warpNavTimer: number | null = null;
  let warpResetTimer: number | null = null;

  // Camera state each frame
  const camPos: Vec3 = { x: 0, y: 12, z: 24 };
  const camLookAt: Vec3 = { x: 0, y: 0, z: 0 };
  const camRight: Vec3 = { x: 1, y: 0, z: 0 };
  const camUp: Vec3 = { x: 0, y: 1, z: 0 };
  const camFwd: Vec3 = { x: 0, y: 0, z: -1 };
  let focalLength = 600;

  function updateCameraBasis(fovDeg: number) {
    let fx = camLookAt.x - camPos.x;
    let fy = camLookAt.y - camPos.y;
    let fz = camLookAt.z - camPos.z;
    const fl = Math.hypot(fx, fy, fz) || 1;
    fx /= fl;
    fy /= fl;
    fz /= fl;
    camFwd.x = fx;
    camFwd.y = fy;
    camFwd.z = fz;

    // right = normalize(forward x worldUp(0,1,0)) = (-fz, 0, fx)
    let rx = -fz;
    const ry = 0;
    let rz = fx;
    const rl = Math.hypot(rx, ry, rz) || 1;
    rx /= rl;
    rz /= rl;
    camRight.x = rx;
    camRight.y = 0;
    camRight.z = rz;

    // up = right x forward
    camUp.x = ry * fz - rz * fy;
    camUp.y = rz * fx - rx * fz;
    camUp.z = rx * fy - ry * fx;

    const halfFovRad = ((fovDeg * 0.5) * Math.PI) / 180;
    focalLength = (viewHeight * 0.5) / Math.max(Math.tan(halfFovRad), 0.15);
  }

  function project3D(wx: number, wy: number, wz: number): ProjectedPoint {
    const dx = wx - camPos.x;
    const dy = wy - camPos.y;
    const dz = wz - camPos.z;
    const depth = dx * camFwd.x + dy * camFwd.y + dz * camFwd.z;
    if (depth <= 0.35) {
      return { sx: -9999, sy: -9999, depth, scale: 0, visible: false };
    }
    const cx = dx * camRight.x + dy * camRight.y + dz * camRight.z;
    const cy = dx * camUp.x + dy * camUp.y + dz * camUp.z;
    const scale = focalLength / depth;
    return {
      sx: viewWidth * 0.5 + cx * scale,
      sy: viewHeight * 0.5 - cy * scale,
      depth,
      scale,
      visible: true,
    };
  }

  const updateHoveredState = (nextId: CelestialBodyId | null) => {
    if (hoveredIdRef.current === nextId) return;
    hoveredIdRef.current = nextId;
    onHoverChange(nextId ? CELESTIAL_BODY_BY_ID[nextId] : null);
    if (!isDragging && modeRef.current === "portal") {
      canvas.style.cursor = nextId ? "pointer" : "grab";
    }
  };

  const hitTestBodies = (px: number, py: number): CelestialBodyId | null => {
    if (modeRef.current !== "portal" || warpActive) return null;
    let bestId: CelestialBodyId | null = null;
    let bestDepth = Infinity;
    for (const b of bodies) {
      if (!b.visible) continue;
      const hitR = Math.max(b.screenRadius * 1.45, 28);
      const dist = Math.hypot(px - b.screenX, py - b.screenY);
      if (dist <= hitR && b.depth < bestDepth) {
        bestDepth = b.depth;
        bestId = b.config.id;
      }
    }
    return bestId;
  };

  const triggerWarpToBody = (id: CelestialBodyId) => {
    if (warpActive || modeRef.current !== "portal") return;
    const body = bodyById.get(id);
    if (!body) return;

    introActive = false;
    isDragging = false;
    isPointerDown = false;
    activePointerId = null;
    warpActive = true;
    warpElapsed = 0;
    warpBodyId = id;
    warpStartCam = { ...camPos };
    warpTargetPos = { ...body.worldPos };

    updateHoveredState(null);
    labelHoveredIdRef.current = null;
    onWarpingChange(true);

    if (warpNavTimer !== null) window.clearTimeout(warpNavTimer);
    if (warpResetTimer !== null) window.clearTimeout(warpResetTimer);

    warpNavTimer = window.setTimeout(() => {
      onNavigate(body.config.href);
      warpResetTimer = window.setTimeout(() => {
        warpActive = false;
        warpBodyId = null;
        warpElapsed = 0;
        userYaw = 0;
        currentYaw = 0;
        userPitch = basePitch;
        currentPitch = basePitch;
        targetZoomDist = getDefaultCameraDistance(viewWidth, viewHeight);
        currentZoomDist = targetZoomDist;
        if (warpOverlayRef.current) warpOverlayRef.current.style.opacity = "0";
        onWarpingChange(false);
      }, 360);
    }, Math.round(WARP_DURATION_SEC * 1000));
  };

  triggerWarpRef.current = triggerWarpToBody;

  // =========================================================================
  // 3. EVENT LISTENERS
  // =========================================================================
  const handlePointerMove = (e: PointerEvent) => {
    const rect = container.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    pointerPxX = e.clientX - rect.left;
    pointerPxY = e.clientY - rect.top;
    pointerNdcX = clamp((pointerPxX / rect.width) * 2 - 1, -1, 1);
    pointerNdcY = clamp(-((pointerPxY / rect.height) * 2 - 1), -1, 1);
    pointerActive = true;

    if (
      isPointerDown &&
      activePointerId === e.pointerId &&
      modeRef.current === "portal" &&
      !warpActive
    ) {
      const moved = Math.hypot(e.clientX - downX, e.clientY - downY);
      if (!isDragging && moved > DRAG_THRESHOLD_PX) {
        isDragging = true;
        introActive = false;
        updateHoveredState(null);
        canvas.style.cursor = "grabbing";
      }
      if (isDragging) {
        const dx = e.clientX - lastDragX;
        const dy = e.clientY - lastDragY;
        lastDragX = e.clientX;
        lastDragY = e.clientY;
        userYaw -= dx * 0.0056;
        userPitch = clamp(userPitch + dy * 0.0044, MIN_PITCH, MAX_PITCH);
        return;
      }
    }

    if (modeRef.current !== "portal" || warpActive) return;
    if (isOverUiOverlay(e.target)) {
      if (labelHoveredIdRef.current === null) updateHoveredState(null);
      return;
    }
    if (isOverPlanetLabel(e.target) && labelHoveredIdRef.current !== null) {
      updateHoveredState(labelHoveredIdRef.current);
      return;
    }
    updateHoveredState(hitTestBodies(pointerPxX, pointerPxY));
  };

  const handlePointerLeave = () => {
    pointerActive = false;
    isPointerDown = false;
    isDragging = false;
    activePointerId = null;
    if (labelHoveredIdRef.current === null) updateHoveredState(null);
  };

  const handleCanvasPointerDown = (e: PointerEvent) => {
    if (modeRef.current !== "portal" || warpActive) return;
    if (e.button !== 0 && e.pointerType === "mouse") return;
    if (isOverUiOverlay(e.target)) return;
    isPointerDown = true;
    isDragging = false;
    activePointerId = e.pointerId;
    downX = e.clientX;
    downY = e.clientY;
    lastDragX = e.clientX;
    lastDragY = e.clientY;
  };

  const handlePointerUpOrCancel = (e: PointerEvent) => {
    if (!isPointerDown || activePointerId !== e.pointerId) return;
    const wasDragging = isDragging;
    isPointerDown = false;
    isDragging = false;
    activePointerId = null;

    if (modeRef.current !== "portal" || warpActive) return;
    canvas.style.cursor = hoveredIdRef.current ? "pointer" : "grab";
    if (wasDragging || e.type === "pointercancel" || isOverUiOverlay(e.target)) {
      return;
    }

    const rect = container.getBoundingClientRect();
    const hitId = hitTestBodies(e.clientX - rect.left, e.clientY - rect.top);
    if (hitId) {
      triggerWarpToBody(hitId);
    }
  };

  const handleWheel = (e: WheelEvent) => {
    if (modeRef.current !== "portal" || warpActive) return;
    if (isOverUiOverlay(e.target)) return;
    introActive = false;
    targetZoomDist = clamp(
      targetZoomDist + e.deltaY * 0.014,
      MIN_ZOOM_DIST,
      MAX_ZOOM_DIST,
    );
  };

  const handleCustomWarp = (e: Event) => {
    const custom = e as CustomEvent<{ id?: CelestialBodyId }>;
    if (custom.detail?.id) triggerWarpToBody(custom.detail.id);
  };

  const handleResize = () => {
    viewWidth = Math.max(container.clientWidth, 1);
    viewHeight = Math.max(container.clientHeight, 1);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(viewWidth * dpr);
    canvas.height = Math.round(viewHeight * dpr);
    const recommended = getDefaultCameraDistance(viewWidth, viewHeight);
    if (viewWidth < 768 && targetZoomDist < recommended - 3) {
      targetZoomDist = recommended;
    }
  };

  const resizeObserver = new ResizeObserver(handleResize);
  resizeObserver.observe(container);
  window.addEventListener("pointermove", handlePointerMove, { passive: true });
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

  // =========================================================================
  // 4. 3D CELESTIAL RENDERING HELPERS (LIT VOLUMETRIC SPHERES & ASTEROIDS)
  // =========================================================================
  function drawCosmicCore(coreProj: ProjectedPoint, t: number, alpha: number) {
    if (!ctx || !coreProj.visible || alpha <= 0.01) return;
    const { sx, sy, scale } = coreProj;
    const coreR = clamp(1.75 * scale, 18, 92);

    ctx.save();
    ctx.globalAlpha = alpha;

    // 1. Twin Polar Pulsar Beams
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(-0.22);
    const beamH = coreR * 4.4;
    const beamGrad = ctx.createLinearGradient(0, -beamH, 0, beamH);
    beamGrad.addColorStop(0, "rgba(168, 85, 247, 0)");
    beamGrad.addColorStop(0.32, "rgba(168, 85, 247, 0.22)");
    beamGrad.addColorStop(0.5, "rgba(255, 242, 198, 0.52)");
    beamGrad.addColorStop(0.68, "rgba(168, 85, 247, 0.22)");
    beamGrad.addColorStop(1, "rgba(168, 85, 247, 0)");
    ctx.fillStyle = beamGrad;
    ctx.beginPath();
    ctx.moveTo(0, -beamH);
    ctx.lineTo(coreR * 0.22, 0);
    ctx.lineTo(0, beamH);
    ctx.lineTo(-coreR * 0.22, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // 2. Soft Gravitational Lensing Halo
    const pulse = 1 + Math.sin(t * 1.45) * 0.07;
    const haloGrad = ctx.createRadialGradient(
      sx,
      sy,
      coreR * 0.7,
      sx,
      sy,
      coreR * 4.2 * pulse,
    );
    haloGrad.addColorStop(0, "rgba(255, 242, 198, 0.45)");
    haloGrad.addColorStop(0.28, "rgba(232, 197, 116, 0.28)");
    haloGrad.addColorStop(0.58, "rgba(168, 85, 247, 0.14)");
    haloGrad.addColorStop(1, "rgba(3, 4, 10, 0)");
    ctx.fillStyle = haloGrad;
    ctx.beginPath();
    ctx.arc(sx, sy, coreR * 4.2 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // 3. Swirling Tilted Accretion Disk & Rotating Astrolabe Rings
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(-0.18);
    ctx.scale(1, 0.42);

    // Outer plasma swirl rings
    for (let ring = 0; ring < 3; ring += 1) {
      const rDisk = coreR * (1.85 + ring * 0.62);
      ctx.save();
      ctx.rotate(t * (ring % 2 === 0 ? 0.45 : -0.28) + ring * 1.1);
      ctx.strokeStyle =
        ring === 0
          ? "rgba(255, 242, 198, 0.75)"
          : ring === 1
            ? "rgba(232, 197, 116, 0.48)"
            : "rgba(168, 85, 247, 0.36)";
      ctx.lineWidth = coreR * (0.28 - ring * 0.06);
      ctx.beginPath();
      ctx.arc(0, 0, rDisk, 0, Math.PI * 1.72);
      ctx.stroke();
      ctx.restore();
    }

    // Sacred Astrolabe concentric gold ticks
    ctx.save();
    ctx.rotate(t * 0.16);
    ctx.strokeStyle = "rgba(232, 197, 116, 0.34)";
    ctx.lineWidth = 1.2;
    ctx.setLineDash([4, 6]);
    ctx.beginPath();
    ctx.arc(0, 0, coreR * 3.15, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
    ctx.restore();

    // 4. Pitch-Black Event Horizon + Bright Golden-White Photon Ring
    ctx.fillStyle = "#03040A";
    ctx.beginPath();
    ctx.arc(sx, sy, coreR * 0.96, 0, Math.PI * 2);
    ctx.fill();

    const photonGrad = ctx.createRadialGradient(
      sx,
      sy,
      coreR * 0.84,
      sx,
      sy,
      coreR * 1.28,
    );
    photonGrad.addColorStop(0, "rgba(255, 248, 224, 0)");
    photonGrad.addColorStop(0.45, "rgba(255, 244, 206, 0.95)");
    photonGrad.addColorStop(0.75, "rgba(232, 197, 116, 0.55)");
    photonGrad.addColorStop(1, "rgba(168, 85, 247, 0)");
    ctx.fillStyle = photonGrad;
    ctx.beginPath();
    ctx.arc(sx, sy, coreR * 1.28, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawBodyOrbit(body: Body2DRuntime, isHovered: boolean, vis: number) {
    if (!ctx || vis <= 0.02) return;
    const segs = 72;
    ctx.save();
    ctx.beginPath();
    let started = false;
    for (let i = 0; i <= segs; i += 1) {
      const a = (i / segs) * Math.PI * 2;
      const p3 = evalOrbitPoint3D(
        body.config.orbitRadiusX,
        body.config.orbitRadiusZ,
        body.config.orbitInclinationX,
        body.config.orbitInclinationZ,
        a,
      );
      const pr = project3D(p3.x, p3.y, p3.z);
      if (!pr.visible) {
        started = false;
        continue;
      }
      if (!started) {
        ctx.moveTo(pr.sx, pr.sy);
        started = true;
      } else {
        ctx.lineTo(pr.sx, pr.sy);
      }
    }
    ctx.strokeStyle = isHovered
      ? `${body.config.accentHex}B8`
      : "rgba(232, 197, 116, 0.20)";
    ctx.lineWidth = isHovered ? 1.5 : 0.9;
    ctx.globalAlpha = vis;
    ctx.stroke();
    ctx.restore();
  }

  function drawCelestialBody(
    body: Body2DRuntime,
    coreProj: ProjectedPoint,
    t: number,
    vis: number,
  ) {
    if (!ctx || !body.visible || vis <= 0.02) return;
    const { config } = body;
    const x = body.screenX;
    const y = body.screenY;
    const r = body.screenRadius * body.hoverScale;

    // Direction toward the central sun/core for realistic 3D lit hemisphere shading
    const toCoreX = coreProj.sx - x;
    const toCoreY = coreProj.sy - y;
    const toCoreLen = Math.hypot(toCoreX, toCoreY) || 1;
    const lx = x + (toCoreX / toCoreLen) * r * 0.42;
    const ly = y + (toCoreY / toCoreLen) * r * 0.42;

    ctx.save();
    ctx.globalAlpha = vis;

    // 1. Ice Comet sparkling curved particle tail (behind nucleus)
    if (config.kind === "ice-comet") {
      for (let i = 1; i <= 26; i += 1) {
        const frac = i / 26;
        const p3 = evalOrbitPoint3D(
          config.orbitRadiusX,
          config.orbitRadiusZ,
          config.orbitInclinationX,
          config.orbitInclinationZ,
          body.angle - frac * 0.45,
        );
        const pr = project3D(
          p3.x * (1 + frac * 0.08),
          p3.y + Math.sin(t * 5 + i) * 0.14 * frac,
          p3.z * (1 + frac * 0.08),
        );
        if (!pr.visible) continue;
        const dotR = Math.max(0.8, r * 0.24 * (1 - frac * 0.72));
        ctx.fillStyle =
          frac < 0.35
            ? `rgba(224, 242, 254, ${(0.85 * (1 - frac)).toFixed(2)})`
            : `rgba(125, 211, 252, ${(0.62 * (1 - frac)).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(pr.sx, pr.sy, dotR, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 2. Atmospheric Fresnel Halo
    const haloScale = 1.85 + body.hoverGlow * 0.55;
    const haloGrad = ctx.createRadialGradient(x, y, r * 0.78, x, y, r * haloScale);
    haloGrad.addColorStop(0, `${config.glowHex}${body.hoverGlow > 0.2 ? "88" : "55"}`);
    haloGrad.addColorStop(0.55, `${config.accentHex}2A`);
    haloGrad.addColorStop(1, "rgba(3, 4, 10, 0)");
    ctx.fillStyle = haloGrad;
    ctx.beginPath();
    ctx.arc(x, y, r * haloScale, 0, Math.PI * 2);
    ctx.fill();

    // Helper for Saturn double rings (back half before sphere, front half after)
    const drawSaturnRingsHalf = (frontHalf: boolean) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(-0.34);
      ctx.scale(1, 0.34);
      const startA = frontHalf ? 0 : Math.PI;
      const endA = frontHalf ? Math.PI : Math.PI * 2;
      // Inner amethyst-gold band
      ctx.strokeStyle = "rgba(192, 132, 252, 0.68)";
      ctx.lineWidth = r * 0.26;
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.56, startA, endA);
      ctx.stroke();
      // Outer antique gold band
      ctx.strokeStyle = "rgba(247, 227, 168, 0.78)";
      ctx.lineWidth = r * 0.22;
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.98, startA, endA);
      ctx.stroke();
      // Orbiting ring dust sparkles
      for (let d = 0; d < 12; d += 1) {
        const da = (d / 12) * Math.PI * 2 + t * 0.75;
        const normDa = ((da % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
        const isFront = normDa >= 0 && normDa <= Math.PI;
        if (isFront !== frontHalf) continue;
        const dr = r * (1.45 + (d % 3) * 0.28);
        ctx.fillStyle = d % 2 === 0 ? "#FFF2C6" : "#DDD6FE";
        ctx.beginPath();
        ctx.arc(Math.cos(da) * dr, Math.sin(da) * dr, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };

    // Helper for satellites (Venus rose moon & Sun-Moon silver moon)
    const satCos = Math.cos(body.satAngle);
    const satSin = Math.sin(body.satAngle);
    const hasSat =
      config.kind === "venus-rose" || config.kind === "sun-moon-gold";
    const drawSatellite = () => {
      const orbitRx = r * 1.72;
      const orbitRy = r * 0.62;
      const sx = x + satCos * orbitRx;
      const sy = y + satSin * orbitRy;
      const satR = Math.max(3.2, r * (config.kind === "sun-moon-gold" ? 0.27 : 0.23));
      const sg = ctx.createRadialGradient(
        sx - satR * 0.3,
        sy - satR * 0.3,
        satR * 0.1,
        sx,
        sy,
        satR,
      );
      if (config.kind === "sun-moon-gold") {
        sg.addColorStop(0, "#FFFFFF");
        sg.addColorStop(0.55, "#CBD5E1");
        sg.addColorStop(1, "#475569");
      } else {
        sg.addColorStop(0, "#FCE7F3");
        sg.addColorStop(0.55, "#F9A8D4");
        sg.addColorStop(1, "#831843");
      }
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(sx, sy, satR, 0, Math.PI * 2);
      ctx.fill();
    };

    if (config.kind === "saturn-violet") drawSaturnRingsHalf(false);
    if (hasSat && satSin < 0) drawSatellite();

    // 3. Main 3D Volume Body
    if (config.kind === "jade-meteorite" || config.kind === "ice-comet") {
      // Sculpted craggy angular polyhedron rotating in 3D
      const verts = config.kind === "jade-meteorite" ? 9 : 8;
      const seedOffset = config.kind === "jade-meteorite" ? 1.3 : 2.7;
      ctx.save();
      ctx.beginPath();
      const pts: Array<[number, number]> = [];
      for (let i = 0; i < verts; i += 1) {
        const a = (i / verts) * Math.PI * 2 + body.spin * 0.45;
        const jag =
          0.78 +
          0.26 * Math.sin(i * 2.4 + seedOffset) +
          0.1 * Math.cos(i * 3.7 + body.spin * 0.6);
        const px = x + Math.cos(a) * r * jag;
        const py = y + Math.sin(a) * r * jag;
        pts.push([px, py]);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();

      const bodyGrad = ctx.createRadialGradient(lx, ly, r * 0.12, x, y, r * 1.18);
      if (config.kind === "jade-meteorite") {
        bodyGrad.addColorStop(0, "#334155");
        bodyGrad.addColorStop(0.45, "#1E293B");
        bodyGrad.addColorStop(1, "#070B14");
      } else {
        bodyGrad.addColorStop(0, "#F0F9FF");
        bodyGrad.addColorStop(0.45, "#38BDF8");
        bodyGrad.addColorStop(1, "#0C4A6E");
      }
      ctx.fillStyle = bodyGrad;
      ctx.fill();

      // Glowing jade fissures or icy frost facets clipped inside the polygon
      ctx.clip();
      ctx.strokeStyle =
        config.kind === "jade-meteorite"
          ? `rgba(52, 211, 153, ${(0.72 + 0.24 * Math.sin(t * 2.6)).toFixed(2)})`
          : "rgba(224, 242, 254, 0.72)";
      ctx.lineWidth = config.kind === "jade-meteorite" ? 1.8 : 1.3;
      ctx.beginPath();
      for (let i = 0; i < pts.length; i += 2) {
        const [px, py] = pts[i];
        ctx.moveTo(x + Math.sin(body.spin + i) * r * 0.22, y + Math.cos(body.spin + i) * r * 0.22);
        ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.restore();
    } else {
      // Spherical shaded planet with rotating procedural cloud bands & terminator
      const grad = ctx.createRadialGradient(lx, ly, r * 0.1, x, y, r * 1.15);
      if (config.kind === "saturn-violet") {
        grad.addColorStop(0, "#E9D5FF");
        grad.addColorStop(0.32, "#A855F7");
        grad.addColorStop(0.7, "#4C1D95");
        grad.addColorStop(1, "#14082E");
      } else if (config.kind === "star-globe") {
        grad.addColorStop(0, "#BAE6FD");
        grad.addColorStop(0.32, "#0284C7");
        grad.addColorStop(0.72, "#1E3A8A");
        grad.addColorStop(1, "#081432");
      } else if (config.kind === "venus-rose") {
        grad.addColorStop(0, "#FEF3C7");
        grad.addColorStop(0.34, "#F472B6");
        grad.addColorStop(0.72, "#9D174D");
        grad.addColorStop(1, "#2A0A1E");
      } else {
        // sun-moon-gold
        grad.addColorStop(0, "#FFFBEB");
        grad.addColorStop(0.34, "#E8C574");
        grad.addColorStop(0.74, "#92621A");
        grad.addColorStop(1, "#281706");
      }

      ctx.save();
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();

      // Subtle rotating surface cloud / meridian bands clipped to sphere
      ctx.clip();
      const shift = Math.sin(body.spin * 0.85) * r * 0.35;
      ctx.strokeStyle =
        config.kind === "star-globe"
          ? "rgba(247, 227, 168, 0.38)"
          : "rgba(255, 255, 255, 0.18)";
      ctx.lineWidth = Math.max(1, r * 0.08);
      for (let bIdx = -1; bIdx <= 1; bIdx += 1) {
        ctx.beginPath();
        ctx.ellipse(
          x + shift * (bIdx === 0 ? 1 : -0.6),
          y + bIdx * r * 0.38,
          r * 1.15,
          r * 0.22,
          -0.2,
          0,
          Math.PI * 2,
        );
        ctx.stroke();
      }
      ctx.restore();

      // Crisp luminous atmospheric rim
      ctx.strokeStyle = `${config.glowHex}${body.hoverGlow > 0.2 ? "B0" : "58"}`;
      ctx.lineWidth = 1.2 + body.hoverGlow * 1.1;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.stroke();
    }

    // 4. Front overlays: Saturn front rings, Star-Globe counter-rotating meridians, Front satellites
    if (config.kind === "saturn-violet") drawSaturnRingsHalf(true);
    if (config.kind === "star-globe") {
      // 2 counter-rotating crossed luminous meridian rings
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(0.45 + t * 0.35);
      ctx.strokeStyle = "rgba(186, 230, 253, 0.72)";
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 1.56, r * 0.44, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(-0.62 - t * 0.3);
      ctx.strokeStyle = "rgba(247, 227, 168, 0.68)";
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 1.48, r * 0.38, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    if (hasSat && satSin >= 0) drawSatellite();

    ctx.restore();
  }

  // =========================================================================
  // 5. MAIN 60FPS ANIMATION LOOP
  // =========================================================================
  let isHidden = document.hidden;
  let rafId = 0;
  let lastTs = performance.now();
  let elapsed = 0;

  const handleVis = () => {
    isHidden = document.hidden;
    if (!isHidden) {
      lastTs = performance.now();
      if (rafId === 0) rafId = window.requestAnimationFrame(animate);
    }
  };
  document.addEventListener("visibilitychange", handleVis);

  const animate = (now: number) => {
    if (isHidden) {
      rafId = 0;
      return;
    }
    rafId = window.requestAnimationFrame(animate);

    const dt = Math.max(0, Math.min((now - lastTs) * 0.001, 0.05));
    lastTs = now;
    elapsed += dt;

    const isPortal = modeRef.current === "portal";
    const dampFast = 1 - Math.exp(-7.5 * dt);
    const dampSmooth = 1 - Math.exp(-4.2 * dt);
    const dampCam = 1 - Math.exp(-5.2 * dt);

    portalVisibility += ((isPortal ? 1 : 0) - portalVisibility) * dampSmooth;

    const tpx = pointerActive && !isDragging ? pointerNdcX : 0;
    const tpy = pointerActive && !isDragging ? pointerNdcY : 0;
    smoothPx += (tpx - smoothPx) * dampSmooth;
    smoothPy += (tpy - smoothPy) * dampSmooth;

    // Pause / slow orbits smoothly on hover so clicking is effortless
    const targetSpeed =
      isPortal && hoveredIdRef.current !== null && !warpActive && !isDragging
        ? 0.08
        : 1.0;
    orbitSpeedScale += (targetSpeed - orbitSpeedScale) * dampFast;

    // Camera motion (Intro Fly-in, Mouse Parallax + Drag-to-Orbit, or Warp Zoom)
    let activeFov = viewWidth < 768 ? 58 : 50;
    if (warpActive && warpBodyId) {
      warpElapsed += dt;
      const wt = clamp(warpElapsed / WARP_DURATION_SEC, 0, 1);
      const eased = Math.pow(wt, 2.1);
      camPos.x = warpStartCam.x + (warpTargetPos.x - warpStartCam.x) * eased * 0.9;
      camPos.y = warpStartCam.y + (warpTargetPos.y - warpStartCam.y) * eased * 0.9;
      camPos.z = warpStartCam.z + (warpTargetPos.z - warpStartCam.z) * eased * 0.9;
      camLookAt.x = warpTargetPos.x * smoothstep(0, 0.45, wt);
      camLookAt.y = warpTargetPos.y * smoothstep(0, 0.45, wt);
      camLookAt.z = warpTargetPos.z * smoothstep(0, 0.45, wt);
      activeFov = 50 + 24 * eased;

      if (warpOverlayRef.current) {
        warpOverlayRef.current.style.opacity = (
          smoothstep(0.42, 1.0, wt) * 0.88
        ).toFixed(3);
      }
    } else {
      if (introActive) {
        introElapsed += dt;
        const p = clamp(introElapsed / INTRO_DURATION_SEC, 0, 1);
        const easeOut = 1 - Math.pow(1 - p, 3);
        introDist = 54 + (targetZoomDist - 54) * easeOut;
        introPitch = 0.74 + (userPitch - 0.74) * easeOut;
        introYaw = -0.34 + (userYaw - -0.34) * easeOut;
        if (p >= 1) introActive = false;
      }

      const ambientPull = (1 - portalVisibility) * 5.2;
      const desiredDist = (introActive ? introDist : targetZoomDist) + ambientPull;
      currentZoomDist += (desiredDist - currentZoomDist) * dampCam;

      const desiredYaw = introActive ? introYaw : userYaw;
      const desiredPitch = introActive ? introPitch : userPitch;
      currentYaw += (desiredYaw - currentYaw) * dampCam;
      currentPitch += (desiredPitch - currentPitch) * dampCam;

      const pStrength = isPortal ? 1.0 : 0.65;
      const az =
        currentYaw + smoothPx * 0.28 * pStrength + Math.sin(elapsed * 0.14) * 0.03;
      const el = clamp(
        currentPitch + smoothPy * 0.16 * pStrength + (1 - portalVisibility) * 0.08,
        MIN_PITCH,
        MAX_PITCH,
      );

      camPos.x = Math.sin(az) * Math.cos(el) * currentZoomDist;
      camPos.y = Math.sin(el) * currentZoomDist;
      camPos.z = Math.cos(az) * Math.cos(el) * currentZoomDist;
      camLookAt.x = smoothPx * 0.65;
      camLookAt.y = -smoothPy * 0.4;
      camLookAt.z = 0;
    }

    updateCameraBasis(activeFov);

    // =========================================================================
    // DRAW FRAME
    // =========================================================================
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // 1. Deep Space Gradient + Multi-Layer Nebula Glows
    const bgGrad = ctx.createRadialGradient(
      viewWidth * 0.5 - smoothPx * 40,
      viewHeight * 0.45 - smoothPy * 30,
      20,
      viewWidth * 0.5,
      viewHeight * 0.5,
      Math.max(viewWidth, viewHeight) * 0.85,
    );
    bgGrad.addColorStop(0, "#0C1030");
    bgGrad.addColorStop(0.45, "#06081A");
    bgGrad.addColorStop(1, "#03040A");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, viewWidth, viewHeight);

    const nebulae = [
      {
        x: viewWidth * 0.22 - smoothPx * 28,
        y: viewHeight * 0.26 - smoothPy * 22,
        r: Math.max(viewWidth, viewHeight) * 0.42,
        c0: "rgba(88, 28, 135, 0.24)",
      },
      {
        x: viewWidth * 0.78 - smoothPx * 34,
        y: viewHeight * 0.34 - smoothPy * 18,
        r: Math.max(viewWidth, viewHeight) * 0.44,
        c0: "rgba(30, 58, 138, 0.22)",
      },
      {
        x: viewWidth * 0.52 - smoothPx * 20,
        y: viewHeight * 0.78 - smoothPy * 24,
        r: Math.max(viewWidth, viewHeight) * 0.36,
        c0: "rgba(13, 148, 136, 0.14)",
      },
    ];
    for (const neb of nebulae) {
      const ng = ctx.createRadialGradient(neb.x, neb.y, 0, neb.x, neb.y, neb.r);
      ng.addColorStop(0, neb.c0);
      ng.addColorStop(1, "rgba(3, 4, 10, 0)");
      ctx.fillStyle = ng;
      ctx.fillRect(0, 0, viewWidth, viewHeight);
    }

    // 2. 1,800+ Multi-Depth Twinkling 3D Stars + Milky Way
    const starRot = elapsed * 0.008;
    const cosSR = Math.cos(starRot);
    const sinSR = Math.sin(starRot);
    for (let i = 0; i < stars.length; i += 1) {
      const s = stars[i];
      const rx = s.x * cosSR - s.z * sinSR;
      const rz = s.x * sinSR + s.z * cosSR;
      const pr = project3D(rx, s.y, rz);
      if (!pr.visible) continue;
      if (
        pr.sx < -4 ||
        pr.sx > viewWidth + 4 ||
        pr.sy < -4 ||
        pr.sy > viewHeight + 4
      ) {
        continue;
      }
      const twinkle = 0.52 + 0.48 * Math.sin(elapsed * s.speed + s.phase);
      const radiusPx = clamp(s.size * (38 / Math.max(pr.depth, 14)), 0.45, 2.8);
      ctx.globalAlpha = s.baseAlpha * twinkle;
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(pr.sx, pr.sy, radiusPx, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // 3. Delicate 3D Constellations
    ctx.save();
    ctx.strokeStyle = "rgba(247, 227, 168, 0.22)";
    ctx.lineWidth = 0.85;
    for (const c of CONSTELLATION_DEFS) {
      const projPts = c.stars.map(([lx, ly, lz]) => {
        const wx = c.center[0] + lx * c.scale;
        const wy = c.center[1] + ly * c.scale;
        const wz = c.center[2] + lz * c.scale;
        return project3D(wx * cosSR - wz * sinSR, wy, wx * sinSR + wz * cosSR);
      });
      ctx.beginPath();
      for (const [a, b] of c.edges) {
        const pa = projPts[a];
        const pb = projPts[b];
        if (pa.visible && pb.visible) {
          ctx.moveTo(pa.sx, pa.sy);
          ctx.lineTo(pb.sx, pb.sy);
        }
      }
      ctx.stroke();
      ctx.fillStyle = "#FFF2C6";
      for (const p of projPts) {
        if (!p.visible) continue;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();

    // 4. Spiral Galaxy Arms around the Core
    const galRot = elapsed * 0.032;
    for (let i = 0; i < spiralStars.length; i += 1) {
      const g = spiralStars[i];
      const a = g.angle + galRot;
      const p3 = evalOrbitPoint3D(g.radius, g.radius, 0.22, -0.1, a);
      const pr = project3D(p3.x, p3.y + g.yOffset, p3.z);
      if (!pr.visible) continue;
      const tw = 0.55 + 0.45 * Math.sin(elapsed * 2.1 + g.phase);
      ctx.globalAlpha = 0.62 * tw;
      ctx.fillStyle = g.color;
      ctx.beginPath();
      ctx.arc(pr.sx, pr.sy, clamp(g.size * (24 / pr.depth), 0.7, 2.4), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // 5. Asteroid Belt Rocks
    for (let i = 0; i < beltRocks.length; i += 1) {
      const rock = beltRocks[i];
      rock.angle += rock.speed * dt;
      const p3 = evalOrbitPoint3D(rock.radius, rock.radius, 0.14, -0.07, rock.angle);
      const pr = project3D(p3.x, p3.y + rock.yOffset, p3.z);
      if (!pr.visible) continue;
      const rPx = clamp(rock.size * (24 / pr.depth), 0.8, 3.2);
      ctx.fillStyle = rock.shade;
      ctx.globalAlpha = 0.68;
      ctx.beginPath();
      ctx.arc(pr.sx, pr.sy, rPx, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // 6. Random Shooting Stars
    nextMeteorCooldown -= dt;
    if (nextMeteorCooldown <= 0) {
      const slot = shootingStars.find((m) => !m.active);
      if (slot) {
        const fromLeft = rand() > 0.5;
        slot.active = true;
        slot.age = 0;
        slot.duration = 0.75 + rand() * 0.55;
        slot.x = fromLeft ? viewWidth * (0.05 + rand() * 0.4) : viewWidth * (0.55 + rand() * 0.4);
        slot.y = viewHeight * (0.04 + rand() * 0.32);
        const speed = 460 + rand() * 340;
        const ang = fromLeft ? 0.36 + rand() * 0.25 : Math.PI - 0.36 - rand() * 0.25;
        slot.vx = Math.cos(ang) * speed;
        slot.vy = Math.sin(ang) * speed;
        slot.len = 75 + rand() * 80;
      }
      nextMeteorCooldown = 2.4 + rand() * 3.8;
    }
    for (const m of shootingStars) {
      if (!m.active) continue;
      m.age += dt;
      const p = m.age / m.duration;
      if (p >= 1) {
        m.active = false;
        continue;
      }
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      const fade = Math.sin(p * Math.PI);
      const mag = Math.hypot(m.vx, m.vy) || 1;
      const tx = m.x - (m.vx / mag) * m.len * fade;
      const ty = m.y - (m.vy / mag) * m.len * fade;
      const mg = ctx.createLinearGradient(m.x, m.y, tx, ty);
      mg.addColorStop(0, `rgba(255, 248, 220, ${(fade * 0.95).toFixed(2)})`);
      mg.addColorStop(0.35, `rgba(168, 85, 247, ${(fade * 0.62).toFixed(2)})`);
      mg.addColorStop(1, "rgba(56, 189, 248, 0)");
      ctx.strokeStyle = mg;
      ctx.lineWidth = 2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(m.x, m.y);
      ctx.lineTo(tx, ty);
      ctx.stroke();
    }

    // 7. Update & Project Cosmic Core + 6 Celestial Bodies (Depth-Sorted Back-to-Front!)
    const coreProj = project3D(0, 0, 0);
    const hoveredId = hoveredIdRef.current;

    if (portalVisibility > 0.015) {
      for (const b of bodies) {
        const isHov = hoveredId === b.config.id;
        b.angle += b.config.orbitSpeed * orbitSpeedScale * dt;
        b.spin += b.config.selfSpinSpeed * dt;
        b.satAngle += dt * (b.config.kind === "sun-moon-gold" ? 0.95 : 1.15);
        b.hoverScale += ((isHov ? 1.2 : 1.0) - b.hoverScale) * dampFast;
        b.hoverGlow += ((isHov ? 1.0 : 0.0) - b.hoverGlow) * dampFast;

        const wPos = evalOrbitPoint3D(
          b.config.orbitRadiusX,
          b.config.orbitRadiusZ,
          b.config.orbitInclinationX,
          b.config.orbitInclinationZ,
          b.angle,
        );
        b.worldPos = wPos;
        const pr = project3D(wPos.x, wPos.y, wPos.z);
        b.visible = pr.visible;
        b.screenX = pr.sx;
        b.screenY = pr.sy;
        b.depth = pr.depth;
        b.screenRadius = clamp(b.config.bodyRadius * pr.scale, 13, 62);

        drawBodyOrbit(b, isHov, portalVisibility);
      }
    }

    // Painter's depth-sort: render furthest -> closest so planets pass naturally behind & in front of the Core!
    type DrawItem = { depth: number; draw: () => void };
    const drawList: DrawItem[] = [
      {
        depth: coreProj.depth,
        draw: () =>
          drawCosmicCore(coreProj, elapsed, isPortal ? 1.0 : 0.72),
      },
    ];
    if (portalVisibility > 0.015) {
      for (const b of bodies) {
        if (!b.visible) continue;
        drawList.push({
          depth: b.depth,
          draw: () => drawCelestialBody(b, coreProj, elapsed, portalVisibility),
        });
      }
    }
    drawList.sort((a, b) => b.depth - a.depth);
    for (const item of drawList) item.draw();

    // 8. Hyperspace Radial Star-Streaks & Wormhole Rings during Warp Zoom
    if (warpActive) {
      const wt = clamp(warpElapsed / WARP_DURATION_SEC, 0, 1);
      const cx = viewWidth * 0.5;
      const cy = viewHeight * 0.5;
      const maxR = Math.hypot(cx, cy);
      const streakAlpha = Math.sin(wt * Math.PI) * 0.9;

      ctx.save();
      ctx.lineCap = "round";
      for (const s of warpSeeds) {
        const travel = (s.r0 + wt * s.speed * 1.45) % 1.15;
        const r1 = travel * maxR;
        const r0 = Math.max(0, r1 - (35 + wt * 210));
        const c = Math.cos(s.angle);
        const si = Math.sin(s.angle);
        ctx.strokeStyle = s.color;
        ctx.globalAlpha = streakAlpha * clamp(travel * 1.4, 0.15, 1);
        ctx.lineWidth = 1.4 + wt * 1.8;
        ctx.beginPath();
        ctx.moveTo(cx + c * r0, cy + si * r0);
        ctx.lineTo(cx + c * r1, cy + si * r1);
        ctx.stroke();
      }
      // Expanding wormhole shockwave rings
      for (let i = 0; i < 3; i += 1) {
        const rp = clamp(wt * 1.25 - i * 0.14, 0, 1);
        ctx.strokeStyle =
          i === 0 ? "#FFF2C6" : i === 1 ? "#A855F7" : "#38BDF8";
        ctx.globalAlpha = Math.sin(rp * Math.PI) * 0.65;
        ctx.lineWidth = 2.2 - i * 0.4;
        ctx.beginPath();
        ctx.arc(cx, cy, 24 + Math.pow(rp, 0.72) * maxR * 0.7, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 9. Update Projected Borderless Floating Vietnamese Labels via DOM Refs (0 React re-renders)
    for (const b of bodies) {
      const labelEl = labelRefs.current?.[b.config.id];
      if (!labelEl) continue;

      if (!isPortal || warpActive || !b.visible || portalVisibility < 0.05) {
        labelEl.style.opacity = "0";
        labelEl.style.pointerEvents = "none";
        continue;
      }

      const depthScale = clamp(27.5 / Math.max(b.depth, 10), 0.85, 1.08);
      const isThisHov = hoveredId === b.config.id;
      const vOffset = b.screenRadius * b.hoverScale + 10;
      const clampedX = clamp(b.screenX, 66, viewWidth - 66);
      const clampedY = clamp(b.screenY + vOffset, 68, viewHeight - 72);
      const pillScale = isThisHov ? depthScale * 1.07 : depthScale;

      labelEl.style.transform = `translate3d(${clampedX.toFixed(1)}px, ${clampedY.toFixed(1)}px, 0) translate(-50%, 0) scale(${pillScale.toFixed(3)})`;
      const alpha = isThisHov ? 1 : hoveredId !== null ? 0.44 : 0.94;
      labelEl.style.opacity = (portalVisibility * alpha).toFixed(3);
      labelEl.style.pointerEvents = portalVisibility > 0.5 ? "auto" : "none";

      const descEl = descRefs.current?.[b.config.id];
      if (descEl) {
        const approxHalf = Math.min(viewWidth * 0.39, 170);
        const shiftX =
          clampedX - approxHalf < 16
            ? 16 - (clampedX - approxHalf)
            : clampedX + approxHalf > viewWidth - 16
              ? viewWidth - 16 - (clampedX + approxHalf)
              : 0;
        descEl.style.transform = `translateX(calc(-50% + ${shiftX.toFixed(1)}px))`;
      }
    }
  };

  rafId = window.requestAnimationFrame(animate);

  return () => {
    if (rafId !== 0) window.cancelAnimationFrame(rafId);
    if (warpNavTimer !== null) window.clearTimeout(warpNavTimer);
    if (warpResetTimer !== null) window.clearTimeout(warpResetTimer);
    triggerWarpRef.current = null;
    canvasElementRef.current = null;

    document.removeEventListener("visibilitychange", handleVis);
    window.removeEventListener("pointermove", handlePointerMove);
    window.removeEventListener("pointerup", handlePointerUpOrCancel);
    window.removeEventListener("pointercancel", handlePointerUpOrCancel);
    window.removeEventListener("pointerleave", handlePointerLeave);
    window.removeEventListener("wheel", handleWheel);
    window.removeEventListener("universe:warp", handleCustomWarp);
    canvas.removeEventListener("pointerdown", handleCanvasPointerDown);
    resizeObserver.disconnect();

    if (canvas.parentNode === canvasHost) {
      canvasHost.removeChild(canvas);
    }
  };
}
