// Shared palette, spatial layout, safe zones, PRNG, and deterministic math helpers.

export const WIDTH = 1080;
export const HEIGHT = 1920;
export const FPS = 24;
export const LEAD_IN = 0.35;

export const PALETTE = {
  skyHorizon: 0xe8925a,
  skyMid: 0x7a5b6b,
  skyZenith: 0x1e2433,
  fogColor: 0x8d6558,

  sumiInk: 0x0d0e12,
  enemyCore: 0x1d1317,
  enemyHeavyCore: 0x171114,

  concreteLight: 0x8a847c,
  concreteMid: 0x64605b,
  concreteDark: 0x484442,
  steelDark: 0x403e42,
  steelRust: 0x6b4737,

  vermilion: 0xd9381e,
  crimson: 0xc92a2a,
  sunKey: 0xffba82,
  sunRim: 0xffd8a8,
  creamGlint: 0xfff7ec,

  // 2D CSS strings
  cssInk: "#0D0E12",
  cssVermilion: "#D9381E",
  cssCrimson: "#C92A2A",
  cssCream: "#FFF7EC",
  cssAmber: "#FFB870",
  cssSunGlow: "#FFD8A8",
};

// Shared metric dimensions (1 unit = 1m)
export const ROOF = {
  W: 14.0,
  D: 22.0,
  HALF_W: 7.0,
  HALF_D: 11.0,
  PARAPET_H: 1.05,
  PARAPET_T: 0.42,
  BULKHEAD: { minX: -6.58, maxX: -3.2, minZ: -5.2, maxZ: -0.8, h: 2.85 },
  HVAC_1: { x: 4.35, z: 1.55, w: 1.85, h: 1.32, d: 1.25 },
  HVAC_2: { x: 4.35, z: -0.2, w: 1.85, h: 1.32, d: 1.25 },
  WATER_TOWER: { x: 4.55, z: -7.2, baseH: 3.1, tankH: 2.85, radius: 1.35 },
  RAILING: { x: 6.18, zMin: -1.6, zMax: 8.6, h: 1.12 },
};

// Mobile 9:16 safe zones (clear of TikTok/Reels/Shorts right icons & bottom caption bar)
export const SAFE_ZONE = {
  left: 92,
  right: 918,
  top: 210,
  bottom: 1500,
  subCenterX: 505,
  subY: 1418,
  titleY: 365,
};

export function groundY(x, z) {
  const b = ROOF.BULKHEAD;
  if (x >= b.minX && x <= b.maxX && z >= b.minZ && z <= b.maxZ) {
    return b.h;
  }
  const innerX = ROOF.HALF_W - ROOF.PARAPET_T;
  const innerZ = ROOF.HALF_D - ROOF.PARAPET_T;
  if (Math.abs(x) >= innerX && Math.abs(x) <= ROOF.HALF_W && Math.abs(z) <= ROOF.HALF_D) {
    return ROOF.PARAPET_H;
  }
  if (Math.abs(z) >= innerZ && Math.abs(z) <= ROOF.HALF_D && Math.abs(x) <= ROOF.HALF_W) {
    return ROOF.PARAPET_H;
  }
  return 0.0;
}

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

export function lerp(a, b, u) {
  return a + (b - a) * u;
}

export function invLerp(a, b, v) {
  if (Math.abs(b - a) < 1e-6) return v >= b ? 1 : 0;
  return clamp((v - a) / (b - a), 0, 1);
}

export function smoothstep(edge0, edge1, x) {
  const u = invLerp(edge0, edge1, x);
  return u * u * (3 - 2 * u);
}

export function smootherstep(edge0, edge1, x) {
  const u = invLerp(edge0, edge1, x);
  return u * u * u * (u * (u * 6 - 15) + 10);
}

export function easeOutCubic(u) {
  const c = clamp(u, 0, 1);
  return 1 - Math.pow(1 - c, 3);
}

export function easeInCubic(u) {
  const c = clamp(u, 0, 1);
  return c * c * c;
}

export function easeInOutCubic(u) {
  const c = clamp(u, 0, 1);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

export function easeOutExpo(u) {
  const c = clamp(u, 0, 1);
  return c === 1 ? 1 : 1 - Math.pow(2, -10 * c);
}

export function easeOutBack(u, s = 1.35) {
  const c = clamp(u, 0, 1) - 1;
  return 1 + (s + 1) * c * c * c + s * c * c;
}

export function dampedOsc(dt, freqHz = 12, tau = 0.14) {
  if (dt < 0 || dt > tau * 7) return 0;
  return Math.sin(dt * freqHz * Math.PI * 2) * Math.exp(-dt / Math.max(tau, 1e-4));
}
