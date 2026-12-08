import { clamp, easeInCubic, easeInOutCubic, easeOutCubic, easeOutExpo, invLerp, lerp, smoothstep } from "./constants.js";

// Locked film duration matching 44.71s narration + 0.35s lead-in + 3.74s visual title hold
export const FILM_DUR = 48.8;

// Exact shot boundaries locked to audio/subtitles.vtt & audio/transcript.json
export const SHOTS = {
  S1_START: 0.0,
  S2_START: 9.35,
  S3_START: 18.2,
  S4_START: 26.25,
  S5_START: 31.15,
  S5_ORBIT_START: 33.05,
  S6_START: 35.45,
  S7_START: 41.6,
};

// Concrete impact craters (3 enemy drops in S1 + heavy cleaver slam in S3)
export const IMPACTS = [
  { t: 0.18, x: 1.9, z: 2.1, radius: 1.05, rot: 0.3 },
  { t: 0.56, x: -2.15, z: 0.9, radius: 1.1, rot: 1.7 },
  { t: 0.96, x: 0.15, z: -0.9, radius: 1.45, rot: 2.8 },
  { t: 23.8, x: 0.35, z: 6.4, radius: 1.55, rot: 0.9 },
];

export const RAILING_HIT_TIME = 15.2;
export const PEBBLE_DROP_TIME = 27.1;
export const SILENCE_WINDOW = { start: 35.45, end: 36.15 };
export const FINAL_SLASH_TIME = 39.55;
export const TITLE_IN_TIME = 44.6;

// Complete audio-synced timeline events exported to audio/events.json
export const TIMELINE_EVENTS = [
  { t: 0.18, type: "land_heavy", v: 0.92, pan: 0.25 },
  { t: 0.2, type: "concrete_crack", v: 0.72, pan: 0.25 },
  { t: 0.56, type: "land_heavy", v: 0.95, pan: -0.28 },
  { t: 0.58, type: "concrete_crack", v: 0.75, pan: -0.28 },
  { t: 0.96, type: "land_heavy", v: 1.08, pan: 0.02 },
  { t: 0.98, type: "concrete_crack", v: 0.88, pan: 0.02 },
  { t: 5.4, type: "blade_draw", v: 0.68, pan: 0.0 },
  { t: 8.65, type: "dash_whoosh", v: 0.55, pan: 0.28 },

  { t: 9.6, type: "dash_whoosh", v: 0.72, pan: 0.32 },
  { t: 10.65, type: "dash_whoosh", v: 0.82, pan: 0.18 },
  { t: 11.65, type: "slash_miss", v: 0.88, pan: 0.08 },
  { t: 12.65, type: "slash_miss", v: 0.78, pan: -0.1 },
  { t: 13.35, type: "grab_thud", v: 0.82, pan: 0.04 },
  { t: 14.45, type: "dash_whoosh", v: 0.88, pan: 0.22 },
  { t: 15.2, type: "railing_smash", v: 1.05, pan: 0.42 },
  { t: 15.72, type: "ink_shatter", v: 0.86, pan: 0.42 },

  { t: 18.6, type: "dash_whoosh", v: 0.72, pan: -0.18 },
  { t: 21.35, type: "spear_whoosh", v: 0.85, pan: -0.15 },
  { t: 22.2, type: "blade_clash", v: 0.96, pan: -0.05 },
  { t: 23.1, type: "leap_whoosh", v: 0.8, pan: 0.16 },
  { t: 23.8, type: "cleaver_slam", v: 1.08, pan: 0.08 },
  { t: 24.3, type: "blade_clash", v: 1.02, pan: 0.0 },
  { t: 24.55, type: "skid_concrete", v: 0.82, pan: 0.0 },

  { t: 27.1, type: "pebble_drop", v: 0.72, pan: 0.08 },
  { t: 29.35, type: "hilt_grip", v: 0.62, pan: 0.0 },
  { t: 30.55, type: "breath_pull", v: 0.58, pan: 0.0 },

  { t: 31.3, type: "dash_whoosh", v: 0.9, pan: -0.25 },
  { t: 31.95, type: "wall_kick", v: 0.98, pan: -0.34 },
  { t: 32.45, type: "leap_whoosh", v: 0.84, pan: -0.18 },
  { t: 32.72, type: "leap_whoosh", v: 0.9, pan: 0.2 },
  { t: 33.08, type: "bullet_time_drop", v: 0.94, pan: 0.0 },
  { t: 34.45, type: "midair_clash", v: 1.12, pan: 0.0 },

  { t: 35.8, type: "knee_land", v: 0.76, pan: 0.0 },
  { t: 39.55, type: "final_slash", v: 1.18, pan: 0.0 },
  { t: 40.2, type: "ink_dissolve_wind", v: 0.92, pan: 0.12 },

  { t: 42.1, type: "wind_swell_outro", v: 0.65, pan: 0.0 },
  { t: 42.85, type: "bokken_settle", v: 0.52, pan: 0.0 },
];

export const IMPACT_FLASHES = [
  { t: 22.2, dur: 0.09, world: [0.0, 1.25, 5.1], style: "parry" },
  { t: 24.3, dur: 0.10, world: [0.2, 1.15, 7.6], style: "heavy" },
  { t: 34.45, dur: 0.11, world: [0.0, 3.45, 1.6], style: "clash" },
  { t: 39.55, dur: 0.14, world: [0.0, 1.35, 3.4], style: "finisher" },
];

export const SPARK_BURSTS = [
  { t: 15.2, dur: 0.55, world: [6.05, 0.95, 3.3], count: 22, color: "warm" },
  { t: 22.2, dur: 0.5, world: [0.0, 1.25, 5.1], count: 26, color: "warm" },
  { t: 23.8, dur: 0.55, world: [0.35, 0.25, 6.4], count: 24, color: "red" },
  { t: 24.3, dur: 0.6, world: [0.2, 1.15, 7.6], count: 30, color: "warm" },
  { t: 31.95, dur: 0.35, world: [-3.15, 1.65, -2.1], count: 14, color: "dust" },
  { t: 34.45, dur: 0.95, world: [0.0, 3.45, 1.6], count: 40, color: "clash" },
  { t: 39.55, dur: 0.85, world: [0.0, 1.5, 2.2], count: 36, color: "finisher" },
];

const POSE_KEYS = [
  "x", "y", "z", "yaw", "rootPitch", "rootRoll",
  "crouch", "pelvisLift",
  "spinePitch", "spineYaw", "spineRoll",
  "headPitch", "headYaw", "headRoll",
  "rArmPitch", "rArmYaw", "rArmOut", "rElbBend", "rWrX", "rWrY", "rWrZ",
  "lArmPitch", "lArmYaw", "lArmOut", "lElbBend", "lWrX", "lWrY", "lWrZ",
  "rHipPitch", "rHipYaw", "rHipOut", "rKneeBend", "rAnk",
  "lHipPitch", "lHipYaw", "lHipOut", "lKneeBend", "lAnk",
  "dissolve", "scarfEnergy",
];

function lerpAngle(a, b, u) {
  let diff = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return a + diff * u;
}

function sampleTrack(frames, t) {
  if (t <= frames[0].t) return { ...frames[0] };
  const last = frames[frames.length - 1];
  if (t >= last.t) return { ...last };

  let idx = 0;
  for (let i = 0; i < frames.length - 1; i++) {
    if (t >= frames[i].t && t <= frames[i + 1].t) {
      idx = i;
      break;
    }
  }

  const a = frames[idx];
  const b = frames[idx + 1];
  const rawU = invLerp(a.t, b.t, t);
  let u = rawU;
  const ease = b.ease || "inOut";
  if (ease === "out") u = easeOutCubic(rawU);
  else if (ease === "in") u = easeInCubic(rawU);
  else if (ease === "expo") u = easeOutExpo(rawU);
  else if (ease === "linear") u = rawU;
  else u = easeInOutCubic(rawU);

  const out = { visible: b.visible !== undefined && rawU > 0.99 ? b.visible : a.visible !== false };
  for (const k of POSE_KEYS) {
    const va = a[k] ?? 0;
    const vb = b[k] ?? va;
    if (k === "yaw") out[k] = lerpAngle(va, vb, u);
    else out[k] = lerp(va, vb, u);
  }
  if (b.arcY) {
    out.y += Math.sin(rawU * Math.PI) * b.arcY;
  }
  return out;
}

// Natural grounded martial base pose (positive pitch = forward, positive out = away from body!)
const BASE = {
  y: 0, crouch: 0.08, spinePitch: 0.06, spineYaw: 0, spineRoll: 0,
  headPitch: 0.02, headYaw: 0, headRoll: 0,
  rArmPitch: 0.22, rArmYaw: 0, rArmOut: 0.24, rElbBend: 0.42, rWrX: 0.0,
  lArmPitch: 0.16, lArmYaw: 0, lArmOut: 0.24, lElbBend: 0.36,
  rHipPitch: 0.16, rHipOut: 0.1, rKneeBend: 0.08,
  lHipPitch: -0.16, lHipOut: 0.1, lKneeBend: 0.1,
  scarfEnergy: 1.0,
};

const HERO_TRACK = [
  // S1: Calm grounded stance facing 3 red enemies; bokken held low at right side
  { t: 0.0, ...BASE, x: 0.0, z: 5.2, yaw: Math.PI, crouch: 0.08, rArmPitch: -0.05, rArmOut: 0.22, rElbBend: 0.28, rWrX: 0.32, lArmPitch: 0.12, lArmOut: 0.22, scarfEnergy: 1.4 },
  { t: 0.3, ...BASE, x: 0.0, z: 5.2, yaw: Math.PI, crouch: 0.14, spinePitch: 0.12, rArmPitch: 0.08, rArmOut: 0.3, lArmPitch: 0.28, lArmOut: 0.32, scarfEnergy: 1.95, ease: "out" },
  { t: 1.3, ...BASE, x: 0.0, z: 5.2, yaw: Math.PI, crouch: 0.09, spinePitch: 0.06, rArmPitch: -0.04, rArmOut: 0.22, rWrX: 0.35, scarfEnergy: 1.3 },
  // 5.40s: Smooth composed bokken draw into forward chudan guard!
  { t: 5.0, ...BASE, x: 0.0, z: 5.2, yaw: Math.PI - 0.18, crouch: 0.11, spineYaw: -0.25, rArmPitch: 0.42, rArmOut: -0.18, rElbBend: 1.25, lArmPitch: 0.45, lArmOut: 0.15, lElbBend: 0.95 },
  { t: 5.65, ...BASE, x: 0.0, z: 5.15, yaw: Math.PI - 0.14, crouch: 0.16, spinePitch: 0.12, spineYaw: 0.22, rArmPitch: 0.92, rArmOut: 0.32, rElbBend: 0.42, rWrX: -0.28, lArmPitch: 0.55, lArmOut: 0.38, lElbBend: 0.72, rHipPitch: 0.32, lHipPitch: -0.3, ease: "expo" },
  { t: 9.2, ...BASE, x: 0.0, z: 5.1, yaw: Math.PI - 0.2, crouch: 0.18, spinePitch: 0.14, spineYaw: 0.2, rArmPitch: 0.85, rArmOut: 0.34, rElbBend: 0.45, rWrX: -0.25, lArmPitch: 0.52, lArmOut: 0.38, lElbBend: 0.72, rHipPitch: 0.32, lHipPitch: -0.3 },

  // S2: Enemy 1 rushes in; Hero leans back cleanly to evade twin blades, grabs & hurls Enemy 1 into east railing!
  { t: 11.15, ...BASE, x: 0.05, z: 5.05, yaw: Math.PI - 0.45, crouch: 0.2, spinePitch: 0.16, spineYaw: 0.28, rArmPitch: 0.62, rArmOut: 0.45, rElbBend: 0.55, lArmPitch: 0.68, lArmOut: 0.35, lElbBend: 0.65 },
  // 11.68s: Deep lean-back dodge as Enemy 1's blades slash across air in front!
  { t: 11.68, ...BASE, x: -0.22, z: 5.2, yaw: Math.PI - 0.52, crouch: 0.26, spinePitch: -0.44, spineYaw: -0.32, headPitch: 0.28, rArmPitch: 0.28, rArmOut: 0.82, rElbBend: 0.4, lArmPitch: 0.72, lArmOut: 0.58, lElbBend: 0.48, rHipPitch: 0.42, lHipPitch: -0.35, scarfEnergy: 1.85, ease: "expo" },
  // 12.68s: Step inside Enemy 1's balance with left hand reaching to catch wrist
  { t: 12.68, ...BASE, x: 0.2, z: 4.55, yaw: Math.PI - 0.85, crouch: 0.26, spinePitch: 0.26, spineYaw: 0.45, rArmPitch: -0.15, rArmOut: 0.65, rElbBend: 0.45, lArmPitch: 1.38, lArmOut: 0.22, lElbBend: 0.32, rHipPitch: 0.42, lHipPitch: -0.35, ease: "out" },
  // 13.40s: Wrist lock pivot
  { t: 13.4, ...BASE, x: 0.45, z: 4.2, yaw: Math.PI * 0.55, crouch: 0.28, spinePitch: 0.22, spineYaw: -0.52, rArmPitch: 0.1, rArmOut: 0.72, rElbBend: 0.45, lArmPitch: 1.42, lArmOut: 0.28, lElbBend: 0.82, rHipPitch: 0.36, lHipPitch: -0.38, ease: "out" },
  // 14.52s: Full rotational hurl flinging Enemy 1 toward east railing (+X)
  { t: 14.52, ...BASE, x: 0.85, z: 4.1, yaw: Math.PI * 0.42, crouch: 0.18, spinePitch: 0.2, spineYaw: 0.82, headYaw: -0.28, rArmPitch: -0.25, rArmOut: 0.85, rElbBend: 0.28, lArmPitch: 1.55, lArmOut: 0.42, lElbBend: 0.18, rHipPitch: 0.42, lHipPitch: -0.42, scarfEnergy: 2.0, ease: "expo" },
  { t: 16.4, ...BASE, x: 0.8, z: 4.1, yaw: Math.PI * 0.55, crouch: 0.12, spinePitch: 0.08, spineYaw: 0.2, rArmPitch: 0.48, rArmOut: 0.38, rElbBend: 0.45, lArmPitch: 0.25, lArmOut: 0.28, lElbBend: 0.38 },
  { t: 18.1, ...BASE, x: 0.4, z: 4.4, yaw: Math.PI + 0.14, crouch: 0.18, spinePitch: 0.15, rArmPitch: 0.88, rArmOut: 0.38, rElbBend: 0.48, lArmPitch: 0.55, lArmOut: 0.35, lElbBend: 0.68 },

  // S3: Double-team corridor pressure — parry spear, block massive cleaver, skid to brink!
  { t: 21.1, ...BASE, x: 0.15, z: 4.8, yaw: Math.PI + 0.08, crouch: 0.22, spinePitch: 0.18, spineYaw: -0.28, rArmPitch: 1.05, rArmOut: 0.48, rElbBend: 0.62, lArmPitch: 0.62, lArmOut: 0.35, lElbBend: 0.78 },
  // 22.22s: Explosive upward diagonal parry deflecting Enemy 2's crimson spear!
  { t: 22.22, ...BASE, x: 0.05, z: 5.5, yaw: Math.PI + 0.1, crouch: 0.28, spinePitch: 0.12, spineYaw: 0.58, rArmPitch: 1.92, rArmOut: 0.45, rElbBend: 0.38, rWrX: -0.48, lArmPitch: 1.15, lArmOut: 0.42, lElbBend: 0.82, rHipPitch: 0.4, lHipPitch: -0.45, scarfEnergy: 1.9, ease: "expo" },
  // 23.82s: Low braced guard facing Enemy 3's cleaver drop
  { t: 23.82, ...BASE, x: 0.15, z: 7.2, yaw: Math.PI, crouch: 0.32, spinePitch: 0.22, spineYaw: -0.18, rArmPitch: 2.05, rArmOut: 0.32, rElbBend: 0.68, lArmPitch: 1.75, lArmOut: 0.32, lElbBend: 0.82, ease: "out" },
  // 24.32s: High two-hand shock block against cleaver sweep
  { t: 24.32, ...BASE, x: 0.15, z: 7.85, yaw: Math.PI, crouch: 0.38, spinePitch: -0.14, rArmPitch: 2.38, rArmOut: 0.28, rElbBend: 0.78, rWrX: -0.75, lArmPitch: 2.15, lArmOut: 0.28, lElbBend: 0.88, rHipPitch: 0.45, lHipPitch: -0.48, scarfEnergy: 2.05, ease: "expo" },
  // 25.65s: Skidding backward to north parapet edge (z = 10.12)
  { t: 25.65, ...BASE, x: 0.15, z: 10.12, yaw: Math.PI, crouch: 0.31, spinePitch: 0.28, rArmPitch: 0.45, rArmOut: 0.62, rElbBend: 0.48, lArmPitch: 0.82, lArmOut: 0.58, lElbBend: 0.42, rHipPitch: 0.48, lHipPitch: -0.45, scarfEnergy: 1.65, ease: "out" },

  // S4: Breathing beat at brink — stillness, composed hilt lock, deep wall-launch coil
  { t: 26.5, ...BASE, x: 0.15, z: 10.15, yaw: Math.PI, crouch: 0.22, spinePitch: 0.14, headPitch: 0.12, rArmPitch: 0.42, rArmOut: 0.32, rElbBend: 0.52, lArmPitch: 0.28, lArmOut: 0.25, lElbBend: 0.48, rHipPitch: 0.24, lHipPitch: -0.32, scarfEnergy: 0.82 },
  { t: 28.8, ...BASE, x: 0.15, z: 10.15, yaw: Math.PI, crouch: 0.2, spinePitch: 0.14, headPitch: 0.05, rArmPitch: 0.68, rArmOut: 0.22, rElbBend: 0.72, lArmPitch: 0.62, lArmOut: 0.16, lElbBend: 0.78, scarfEnergy: 0.72 },
  { t: 29.55, ...BASE, x: 0.15, z: 10.12, yaw: Math.PI - 0.16, crouch: 0.25, spinePitch: 0.18, spineYaw: -0.22, rArmPitch: 0.92, rArmOut: 0.16, rElbBend: 0.88, lArmPitch: 0.88, lArmOut: 0.08, lElbBend: 0.92, scarfEnergy: 0.68 },
  { t: 30.95, ...BASE, x: 0.05, z: 9.85, yaw: Math.PI + 0.45, crouch: 0.38, spinePitch: 0.42, headPitch: -0.25, rArmPitch: -0.32, rArmOut: 0.52, rElbBend: 0.68, lArmPitch: 0.72, lArmOut: 0.42, lElbBend: 0.82, rHipPitch: 0.52, lHipPitch: -0.52, scarfEnergy: 0.9 },

  // S5: Explosive sprint -> bulkhead wall-kick -> soaring mid-air 180-deg bullet-time clash!
  { t: 31.45, ...BASE, x: -1.45, z: 4.2, y: 0.18, yaw: Math.PI + 0.32, crouch: 0.26, spinePitch: 0.52, rArmPitch: -0.68, rArmOut: 0.38, rElbBend: 0.45, lArmPitch: 0.95, lArmOut: 0.32, lElbBend: 0.82, rHipPitch: 0.72, rKneeBend: 0.65, lHipPitch: -0.62, lKneeBend: 0.95, scarfEnergy: 2.1, ease: "in" },
  { t: 31.95, ...BASE, x: -2.92, y: 1.55, z: -2.1, yaw: Math.PI * 0.48, rootRoll: -0.38, crouch: 0.32, spinePitch: 0.32, rArmPitch: -0.45, rArmOut: 0.62, rElbBend: 0.55, lArmPitch: 1.05, lArmOut: 0.48, lElbBend: 0.72, rHipPitch: 0.88, rKneeBend: 1.32, lHipPitch: -0.28, lKneeBend: 0.82, scarfEnergy: 2.2, ease: "out" },
  // 33.08s: Soaring into bullet-time apex (0.0, 3.45, 1.6) — wide heroic silhouette!
  { t: 33.08, ...BASE, x: -0.18, y: 3.35, z: 1.4, yaw: 0.35, rootPitch: 0.24, rootRoll: 0.15, crouch: 0.16, spinePitch: 0.2, spineYaw: -0.48, rArmPitch: 2.15, rArmOut: 0.55, rElbBend: 0.45, rWrX: -0.35, lArmPitch: 1.15, lArmOut: 0.72, lElbBend: 0.55, rHipPitch: 0.68, rKneeBend: 1.12, lHipPitch: -0.45, lKneeBend: 0.68, arcY: 0.65, scarfEnergy: 0.42, ease: "out" },
  // 34.45s: Full sweeping mid-air deflection peak during 180-deg orbit!
  { t: 34.45, ...BASE, x: 0.06, y: 3.48, z: 1.62, yaw: 0.55, rootPitch: 0.14, rootRoll: -0.14, crouch: 0.14, spinePitch: 0.14, spineYaw: 0.68, rArmPitch: 1.52, rArmOut: 0.42, rElbBend: 0.2, rWrX: -0.58, lArmPitch: 0.92, lArmOut: 0.85, lElbBend: 0.38, rHipPitch: 0.52, rKneeBend: 0.95, lHipPitch: -0.55, lKneeBend: 0.52, scarfEnergy: 0.35, ease: "linear" },
  { t: 35.35, ...BASE, x: 0.15, y: 3.15, z: 2.15, yaw: 0.15, rootPitch: 0.42, crouch: 0.2, spineYaw: 0.85, rArmPitch: 0.72, rArmOut: 0.78, rElbBend: 0.32, lArmPitch: 0.42, lArmOut: 0.72, rHipPitch: 0.42, rKneeBend: 0.85, lHipPitch: -0.38, lKneeBend: 0.82, scarfEnergy: 0.55 },

  // S6: Silence drop -> crisp one-knee landing -> Iaido coil -> ONE CLEAN VERTICAL RISING SLASH!
  { t: 35.8, ...BASE, x: 0.0, y: 0.0, z: 3.85, yaw: 0.08, rootPitch: 0, rootRoll: 0, crouch: 0.38, spinePitch: 0.36, spineYaw: -0.35, headPitch: -0.16, rArmPitch: -0.25, rArmOut: 0.48, rElbBend: 0.78, lArmPitch: 0.92, lArmOut: 0.25, lElbBend: 0.32, rHipPitch: 0.65, rKneeBend: 1.25, lHipPitch: -0.52, lKneeBend: 1.18, scarfEnergy: 0.35, ease: "expo" },
  { t: 39.25, ...BASE, x: 0.0, y: 0.0, z: 3.85, yaw: 0.04, crouch: 0.32, spinePitch: 0.28, spineYaw: -0.55, headPitch: -0.12, rArmPitch: 0.22, rArmOut: -0.12, rElbBend: 1.15, lArmPitch: 0.55, lArmOut: 0.18, lElbBend: 0.92, rHipPitch: 0.52, rKneeBend: 1.05, lHipPitch: -0.45, lKneeBend: 0.92, scarfEnergy: 0.45 },
  // 39.62s: Explosive vertical rising slash (arm high skyward, blade cleaving zenith!)
  { t: 39.62, ...BASE, x: 0.0, y: 0.0, z: 3.72, yaw: -0.06, crouch: 0.12, spinePitch: -0.12, spineYaw: 0.55, headPitch: 0.08, rArmPitch: 2.62, rArmOut: 0.28, rElbBend: 0.15, rWrX: -0.22, lArmPitch: -0.25, lArmOut: 0.58, lElbBend: 0.52, rHipPitch: 0.28, lHipPitch: -0.28, scarfEnergy: 2.15, ease: "expo" },
  { t: 41.3, ...BASE, x: 0.0, y: 0.0, z: 3.72, yaw: -0.06, crouch: 0.11, spinePitch: -0.06, spineYaw: 0.42, rArmPitch: 2.48, rArmOut: 0.3, rElbBend: 0.18, lArmPitch: -0.18, lArmOut: 0.48, scarfEnergy: 1.25 },

  // S7: Calm rise, bokken lowers to side, faces dusk horizon serenely
  { t: 42.9, ...BASE, x: 0.0, y: 0.0, z: 3.75, yaw: Math.PI * 0.92, crouch: 0.06, spinePitch: 0.03, spineYaw: 0.05, rArmPitch: -0.04, rArmOut: 0.22, rElbBend: 0.25, rWrX: 0.35, lArmPitch: 0.08, lArmOut: 0.2, lElbBend: 0.28, scarfEnergy: 1.05, ease: "inOut" },
  { t: 48.8, ...BASE, x: 0.0, y: 0.0, z: 3.75, yaw: Math.PI * 0.94, crouch: 0.05, spinePitch: 0.02, spineYaw: 0.02, rArmPitch: -0.06, rArmOut: 0.2, rElbBend: 0.22, rWrX: 0.36, lArmPitch: 0.06, lArmOut: 0.18, lElbBend: 0.26, scarfEnergy: 0.95 },
];

const ENEMY1_TRACK = [
  { t: 0.0, ...BASE, x: 2.1, y: 9.5, z: 2.0, yaw: -0.4, crouch: 0.25, spinePitch: 0.42, rArmPitch: -0.4, rArmOut: 0.65, lArmPitch: -0.4, lArmOut: 0.65 },
  { t: 0.18, ...BASE, x: 1.9, y: 0.0, z: 2.1, yaw: -0.45, crouch: 0.38, spinePitch: 0.5, rArmPitch: 0.65, rArmOut: 0.65, rElbBend: 0.85, lArmPitch: 0.65, lArmOut: 0.65, lElbBend: 0.85, ease: "in" },
  { t: 1.1, ...BASE, x: 1.9, y: 0.0, z: 2.1, yaw: -0.45, crouch: 0.24, spinePitch: 0.28, rArmPitch: 0.55, rArmOut: 0.52, rElbBend: 0.88, lArmPitch: 0.55, lArmOut: 0.52, lElbBend: 0.88, ease: "out" },
  { t: 8.6, ...BASE, x: 1.95, y: 0.0, z: 2.05, yaw: -0.35, crouch: 0.34, spinePitch: 0.44, rArmPitch: -0.45, rArmOut: 0.68, rElbBend: 0.72, lArmPitch: -0.38, lArmOut: 0.68, lElbBend: 0.72 },
  // S2: Fast zig-zag rush & sweeping wide twin-dagger cross-slash!
  { t: 9.65, ...BASE, x: 2.75, y: 0.0, z: 2.85, yaw: -0.78, crouch: 0.3, spinePitch: 0.55, rArmPitch: -0.75, rArmOut: 0.55, lArmPitch: -0.68, lArmOut: 0.55, rHipPitch: 0.7, rKneeBend: 0.85, lHipPitch: -0.6, lKneeBend: 0.6, ease: "out" },
  { t: 10.7, ...BASE, x: 1.45, y: 0.0, z: 4.15, yaw: -0.85, crouch: 0.28, spinePitch: 0.52, rArmPitch: 1.85, rArmOut: 0.92, rElbBend: 0.35, lArmPitch: 1.65, lArmOut: 0.85, lElbBend: 0.42, rHipPitch: -0.6, lHipPitch: 0.68, ease: "inOut" },
  // 11.68s: Huge sweeping forward X-slash right across camera space -> bold 2D crimson smear!
  { t: 11.68, ...BASE, x: 0.42, y: 0.14, z: 4.88, yaw: -0.68, crouch: 0.22, spinePitch: 0.46, spineYaw: 0.72, rArmPitch: 1.35, rArmOut: -0.38, rElbBend: 0.18, lArmPitch: 1.48, lArmOut: -0.25, lElbBend: 0.22, arcY: 0.35, ease: "expo" },
  { t: 12.68, ...BASE, x: 0.82, y: 0.0, z: 4.6, yaw: -1.15, crouch: 0.24, spinePitch: 0.38, spineYaw: -0.65, rArmPitch: 1.42, rArmOut: 0.88, lArmPitch: 1.52, lArmOut: 0.72, ease: "out" },
  { t: 13.4, ...BASE, x: 1.15, y: 0.05, z: 4.25, yaw: -1.3, rootRoll: 0.22, crouch: 0.16, spinePitch: 0.32, rArmPitch: 1.75, rArmOut: 0.22, rElbBend: 0.15, lArmPitch: 0.55, lArmOut: 0.85, ease: "out" },
  { t: 14.52, ...BASE, x: 1.75, y: 0.65, z: 4.0, yaw: -1.45, rootPitch: 0.85, rootRoll: 0.75, crouch: 0.2, rArmPitch: 1.8, rArmOut: 0.85, lArmPitch: 1.4, lArmOut: 0.9, ease: "in" },
  { t: 15.2, ...BASE, x: 5.95, y: 0.78, z: 3.3, yaw: -1.55, rootPitch: 1.35, rootRoll: 0.4, crouch: 0.3, spinePitch: -0.45, rArmPitch: 1.2, rArmOut: 1.15, lArmPitch: 1.1, lArmOut: 1.15, arcY: 0.95, ease: "linear" },
  { t: 15.65, ...BASE, x: 5.98, y: 0.62, z: 3.3, yaw: -1.55, rootPitch: 1.45, crouch: 0.32, dissolve: 0.0 },
  { t: 17.6, ...BASE, x: 6.05, y: 0.45, z: 3.3, yaw: -1.55, rootPitch: 1.45, crouch: 0.32, dissolve: 1.0, visible: false, ease: "linear" },
  { t: 48.8, ...BASE, x: 6.05, y: -10, z: 3.3, dissolve: 1.0, visible: false },
];

const ENEMY2_TRACK = [
  { t: 0.0, ...BASE, x: -2.25, y: 12.0, z: 0.9, yaw: 0.42, crouch: 0.2 },
  { t: 0.35, ...BASE, x: -2.2, y: 9.8, z: 0.9, yaw: 0.42, crouch: 0.2 },
  { t: 0.56, ...BASE, x: -2.15, y: 0.0, z: 0.9, yaw: 0.44, crouch: 0.36, spinePitch: 0.42, rArmPitch: 0.88, rArmOut: 0.35, rElbBend: 0.65, lArmPitch: 1.02, lArmOut: 0.25, ease: "in" },
  { t: 1.45, ...BASE, x: -2.15, y: 0.0, z: 0.9, yaw: 0.44, crouch: 0.14, spinePitch: 0.12, rArmPitch: 0.72, rArmOut: 0.28, rElbBend: 0.78, lArmPitch: 0.92, lArmOut: 0.12, lElbBend: 0.62, ease: "out" },
  { t: 17.8, ...BASE, x: -2.0, y: 0.0, z: 1.2, yaw: 0.36, crouch: 0.14, spinePitch: 0.12, rArmPitch: 0.72, rArmOut: 0.25, rElbBend: 0.75, lArmPitch: 0.92, lArmOut: 0.1, lElbBend: 0.6 },
  { t: 19.6, ...BASE, x: -1.45, y: 0.0, z: 2.65, yaw: 0.32, crouch: 0.22, spinePitch: 0.28, rArmPitch: 0.55, rArmOut: 0.35, rElbBend: 0.95, lArmPitch: 1.12, lArmOut: 0.15, lElbBend: 0.45 },
  { t: 21.35, ...BASE, x: -0.95, y: 0.0, z: 3.45, yaw: 0.28, crouch: 0.26, spinePitch: 0.34, spineYaw: -0.45, rArmPitch: 0.22, rArmOut: 0.38, rElbBend: 1.15, lArmPitch: 1.18, lArmOut: 0.2, lElbBend: 0.35 },
  { t: 22.22, ...BASE, x: -0.45, y: 0.0, z: 4.15, yaw: 0.22, crouch: 0.28, spinePitch: 0.42, spineYaw: 0.52, rArmPitch: 1.52, rArmOut: 0.15, rElbBend: 0.18, rWrX: 0.35, lArmPitch: 1.42, lArmOut: 0.18, lElbBend: 0.35, rHipPitch: 0.52, lHipPitch: -0.52, ease: "expo" },
  { t: 23.2, ...BASE, x: -1.15, y: 0.0, z: 5.1, yaw: 0.3, crouch: 0.22, spinePitch: 0.2, rArmPitch: 0.78, rArmOut: 0.32, rElbBend: 0.75, lArmPitch: 0.95, lArmOut: 0.18 },
  { t: 26.4, ...BASE, x: -1.35, y: 0.0, z: 6.4, yaw: 0.32, crouch: 0.16, spinePitch: 0.15, rArmPitch: 0.78, rArmOut: 0.25, rElbBend: 0.72, lArmPitch: 0.98, lArmOut: 0.15 },
  { t: 30.8, ...BASE, x: -1.3, y: 0.0, z: 7.45, yaw: 0.3, crouch: 0.22, spinePitch: 0.22, rArmPitch: 0.88, rArmOut: 0.22, rElbBend: 0.68, lArmPitch: 1.08, lArmOut: 0.12 },

  // S5: Mid-air flank spear lunge with dynamic tucked airborne leap legs!
  { t: 32.35, ...BASE, x: -2.25, y: 0.0, z: 4.2, yaw: 0.95, crouch: 0.36, spinePitch: 0.38, rArmPitch: 0.45, rArmOut: 0.35, rElbBend: 0.95, ease: "in" },
  { t: 33.12, ...BASE, x: -1.25, y: 3.18, z: 1.65, yaw: 1.48, rootPitch: 0.32, crouch: 0.12, spinePitch: 0.28, spineYaw: -0.38, rArmPitch: 1.28, rArmOut: 0.22, rElbBend: 0.55, rWrX: 0.32, lArmPitch: 1.22, lArmOut: 0.15, rHipPitch: 0.88, rKneeBend: 1.42, lHipPitch: -0.55, lKneeBend: 0.85, rAnk: 0.35, lAnk: 0.45, arcY: 0.7, ease: "out" },
  { t: 34.45, ...BASE, x: -0.95, y: 3.42, z: 1.62, yaw: 1.52, rootPitch: 0.24, crouch: 0.1, spinePitch: 0.3, spineYaw: 0.55, rArmPitch: 1.62, rArmOut: 0.12, rElbBend: 0.15, rWrX: 0.45, lArmPitch: 1.42, lArmOut: 0.12, rHipPitch: 0.72, rKneeBend: 1.18, lHipPitch: -0.68, lKneeBend: 0.65, rAnk: 0.4, lAnk: 0.45, ease: "linear" },
  { t: 35.35, ...BASE, x: -0.82, y: 3.15, z: 1.45, yaw: 1.35, rootPitch: -0.26, rootRoll: -0.22, crouch: 0.14, rArmPitch: 1.92, rArmOut: 0.65, lArmPitch: 1.3, lArmOut: 0.55, rHipPitch: 0.55, rKneeBend: 1.25, lHipPitch: -0.35, lKneeBend: 1.1, ease: "linear" },

  // S6: Staggered drop behind Hero -> cleaved & dissolves!
  { t: 35.95, ...BASE, x: -1.1, y: 0.0, z: 1.35, yaw: 0.18, rootPitch: 0, rootRoll: 0, crouch: 0.3, spinePitch: 0.35, rArmPitch: 0.72, rArmOut: 0.45, rElbBend: 0.65, lArmPitch: 0.45, lArmOut: 0.45, ease: "out" },
  { t: 39.5, ...BASE, x: -1.05, y: 0.0, z: 1.45, yaw: 0.15, crouch: 0.24, spinePitch: 0.25, rArmPitch: 0.85, rArmOut: 0.35, rElbBend: 0.65 },
  { t: 39.75, ...BASE, x: -1.15, y: 0.05, z: 1.35, yaw: 0.12, spinePitch: -0.32, rArmPitch: 1.25, rArmOut: 0.85, lArmPitch: 1.15, lArmOut: 0.85, dissolve: 0.0, ease: "expo" },
  { t: 40.2, ...BASE, x: -1.2, y: 0.05, z: 1.3, yaw: 0.1, spinePitch: -0.35, dissolve: 0.04 },
  { t: 42.6, ...BASE, x: -1.25, y: 0.0, z: 1.25, yaw: 0.1, dissolve: 1.0, visible: false, ease: "linear" },
  { t: 48.8, ...BASE, x: -1.25, y: -10, z: 1.25, dissolve: 1.0, visible: false },
];

const ENEMY3_TRACK = [
  { t: 0.0, ...BASE, x: 0.15, y: 15.0, z: -0.9, yaw: 0.0, crouch: 0.2 },
  { t: 0.7, ...BASE, x: 0.15, y: 11.5, z: -0.9, yaw: 0.0, crouch: 0.25, rArmPitch: 2.25, rArmOut: 0.25 },
  { t: 0.96, ...BASE, x: 0.15, y: 0.0, z: -0.9, yaw: 0.0, crouch: 0.39, spinePitch: 0.48, rArmPitch: 0.85, rArmOut: 0.38, rElbBend: 0.45, lArmPitch: 0.55, lArmOut: 0.52, ease: "in" },
  { t: 2.0, ...BASE, x: 0.15, y: 0.0, z: -0.9, yaw: 0.0, crouch: 0.1, spinePitch: 0.08, rArmPitch: 0.28, rArmOut: 0.38, rElbBend: 0.52, lArmPitch: 0.15, lArmOut: 0.3, ease: "out" },
  { t: 17.8, ...BASE, x: 0.35, y: 0.0, z: -0.4, yaw: -0.05, crouch: 0.1, spinePitch: 0.08, rArmPitch: 0.3, rArmOut: 0.38, rElbBend: 0.52 },
  { t: 20.6, ...BASE, x: 1.25, y: 0.0, z: 2.4, yaw: -0.25, crouch: 0.16, spinePitch: 0.18, rArmPitch: 0.48, rArmOut: 0.45, rElbBend: 0.45 },
  { t: 23.05, ...BASE, x: 1.1, y: 0.0, z: 4.5, yaw: -0.22, crouch: 0.32, spinePitch: 0.32, rArmPitch: 2.65, rArmOut: 0.25, rElbBend: 0.65, lArmPitch: 2.25, lArmOut: 0.28, lElbBend: 0.72 },
  { t: 23.82, ...BASE, x: 0.55, y: 0.0, z: 5.95, yaw: -0.1, crouch: 0.36, spinePitch: 0.55, rArmPitch: 0.65, rArmOut: 0.18, rElbBend: 0.22, rWrX: 0.38, lArmPitch: 0.65, lArmOut: 0.22, lElbBend: 0.3, arcY: 1.55, ease: "in" },
  { t: 24.32, ...BASE, x: 0.42, y: 0.0, z: 6.8, yaw: -0.05, crouch: 0.24, spinePitch: 0.28, spineYaw: -0.75, rArmPitch: 1.48, rArmOut: -0.35, rElbBend: 0.18, lArmPitch: 1.15, lArmOut: 0.25, ease: "expo" },
  { t: 26.6, ...BASE, x: 1.15, y: 0.0, z: 6.65, yaw: -0.28, crouch: 0.14, spinePitch: 0.12, rArmPitch: 0.45, rArmOut: 0.42, rElbBend: 0.45 },
  { t: 30.8, ...BASE, x: 1.1, y: 0.0, z: 7.5, yaw: -0.25, crouch: 0.18, spinePitch: 0.18, rArmPitch: 0.55, rArmOut: 0.42, rElbBend: 0.45 },

  // S5: Mid-air heavy overhead cleaver smash with athletic leaping legs!
  { t: 32.55, ...BASE, x: 2.25, y: 0.0, z: 4.1, yaw: -1.05, crouch: 0.36, spinePitch: 0.38, rArmPitch: 2.55, rArmOut: 0.28, rElbBend: 0.58, ease: "in" },
  { t: 33.15, ...BASE, x: 1.25, y: 3.35, z: 1.68, yaw: -1.42, rootPitch: 0.22, crouch: 0.12, spinePitch: -0.1, spineYaw: 0.45, rArmPitch: 2.68, rArmOut: 0.22, rElbBend: 0.48, lArmPitch: 2.15, lArmOut: 0.25, rHipPitch: -0.52, rKneeBend: 1.22, lHipPitch: 0.82, lKneeBend: 1.35, rAnk: 0.42, lAnk: 0.32, arcY: 0.85, ease: "out" },
  { t: 34.45, ...BASE, x: 0.98, y: 3.45, z: 1.62, yaw: -1.48, rootPitch: 0.34, crouch: 0.12, spinePitch: 0.38, spineYaw: -0.52, rArmPitch: 1.25, rArmOut: 0.18, rElbBend: 0.18, rWrX: 0.38, lArmPitch: 1.15, lArmOut: 0.22, rHipPitch: 0.72, rKneeBend: 1.15, lHipPitch: -0.64, lKneeBend: 0.92, rAnk: 0.38, lAnk: 0.42, ease: "linear" },
  { t: 35.35, ...BASE, x: 0.88, y: 3.12, z: 1.35, yaw: -1.25, rootPitch: -0.22, rootRoll: 0.25, crouch: 0.14, rArmPitch: 1.85, rArmOut: 0.65, lArmPitch: 1.25, lArmOut: 0.45, rHipPitch: -0.45, rKneeBend: 1.18, lHipPitch: 0.58, lKneeBend: 1.28, ease: "linear" },

  // S6: Drops staggered behind Hero -> cleaved & dissolves!
  { t: 36.0, ...BASE, x: 1.1, y: 0.0, z: 1.15, yaw: -0.22, rootPitch: 0, rootRoll: 0, crouch: 0.32, spinePitch: 0.38, rArmPitch: 0.55, rArmOut: 0.45, rElbBend: 0.52, ease: "out" },
  { t: 39.5, ...BASE, x: 1.05, y: 0.0, z: 1.25, yaw: -0.18, crouch: 0.26, spinePitch: 0.28, rArmPitch: 0.72, rArmOut: 0.42, rElbBend: 0.5 },
  { t: 39.78, ...BASE, x: 1.15, y: 0.05, z: 1.15, yaw: -0.15, spinePitch: -0.35, rArmPitch: 1.35, rArmOut: 0.82, lArmPitch: 1.15, lArmOut: 0.85, dissolve: 0.0, ease: "expo" },
  { t: 40.25, ...BASE, x: 1.2, y: 0.05, z: 1.1, yaw: -0.12, spinePitch: -0.35, dissolve: 0.04 },
  { t: 42.85, ...BASE, x: 1.25, y: 0.0, z: 1.05, yaw: -0.12, dissolve: 1.0, visible: false, ease: "linear" },
  { t: 48.8, ...BASE, x: 1.25, y: -10, z: 1.05, dissolve: 1.0, visible: false },
];

function computeWindTime(t) {
  const b0 = SHOTS.S5_ORBIT_START;
  const b1 = SHOTS.S6_START;
  if (t <= b0) return t;
  if (t >= b1) return b0 + (b1 - b0) * 0.18 + (t - b1);
  return b0 + (t - b0) * 0.18;
}

function addIdleBreathing(pose, t, phase) {
  const breath = Math.sin(t * 2.4 + phase);
  pose.spinePitch = (pose.spinePitch || 0) + breath * 0.022;
  pose.rArmPitch = (pose.rArmPitch || 0) + breath * 0.024;
  pose.lArmPitch = (pose.lArmPitch || 0) - breath * 0.018;
  pose.headPitch = (pose.headPitch || 0) + Math.sin(t * 1.7 + phase) * 0.016;
  return pose;
}

export function evaluateChoreography(t) {
  const dtVel = 0.05;
  const windTime = computeWindTime(t);

  const evalFighter = (track, phase) => {
    const p = sampleTrack(track, t);
    const pPrev = sampleTrack(track, Math.max(0, t - dtVel));
    p.vx = (p.x - pPrev.x) / dtVel;
    p.vy = (p.y - pPrev.y) / dtVel;
    p.vz = (p.z - pPrev.z) / dtVel;
    p.windTime = windTime;
    return addIdleBreathing(p, windTime, phase);
  };

  const activeSmears = [];
  if (t >= 11.42 && t <= 12.9) {
    activeSmears.push({ fighter: "enemy1", hand: "r", color: "crimson", width: 38, span: 0.11 });
    activeSmears.push({ fighter: "enemy1", hand: "l", color: "crimson", width: 28, span: 0.11 });
  }
  if (t >= 21.85 && t <= 22.42) {
    activeSmears.push({ fighter: "enemy2", hand: "r", color: "crimson", width: 32, span: 0.1 });
    activeSmears.push({ fighter: "hero", hand: "r", color: "heroVermilion", width: 42, span: 0.1 });
  }
  if (t >= 23.45 && t <= 24.55) {
    activeSmears.push({ fighter: "enemy3", hand: "r", color: "crimson", width: 48, span: 0.11 });
    activeSmears.push({ fighter: "hero", hand: "r", color: "ink", width: 38, span: 0.1 });
  }
  if (t >= 33.15 && t <= 35.25) {
    activeSmears.push({ fighter: "hero", hand: "r", color: "heroVermilion", width: 44, span: 0.28 });
    activeSmears.push({ fighter: "enemy2", hand: "r", color: "crimson", width: 32, span: 0.26 });
    activeSmears.push({ fighter: "enemy3", hand: "r", color: "crimson", width: 48, span: 0.26 });
  }
  if (t >= 39.48 && t <= 39.95) {
    activeSmears.push({ fighter: "hero", hand: "r", color: "heroVermilion", width: 62, span: 0.11 });
  }

  let activeFlash = null;
  for (const fl of IMPACT_FLASHES) {
    if (t >= fl.t && t <= fl.t + fl.dur) {
      activeFlash = { ...fl, u: (t - fl.t) / fl.dur };
      break;
    }
  }

  const splitProgress = t >= FINAL_SLASH_TIME && t <= FINAL_SLASH_TIME + 0.95
    ? clamp((t - FINAL_SLASH_TIME) / 0.95, 0, 1)
    : 0;

  return {
    t,
    windTime,
    isBulletTime: t >= SHOTS.S5_ORBIT_START && t <= SHOTS.S6_START,
    isSilenceBeat: t >= SILENCE_WINDOW.start && t <= SILENCE_WINDOW.end,
    hero: evalFighter(HERO_TRACK, 0.0),
    enemy1: evalFighter(ENEMY1_TRACK, 1.4),
    enemy2: evalFighter(ENEMY2_TRACK, 2.7),
    enemy3: evalFighter(ENEMY3_TRACK, 4.1),
    impacts: IMPACTS,
    railingHitTime: RAILING_HIT_TIME,
    pebbleDropTime: PEBBLE_DROP_TIME,
    activeSmears,
    activeFlash,
    sparkBursts: SPARK_BURSTS,
    splitProgress,
    titleProgress: smoothstep(TITLE_IN_TIME, TITLE_IN_TIME + 0.75, t),
  };
}
