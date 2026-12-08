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
  // S1: Three enemies drop from dusk sky onto concrete rooftop
  { t: 0.18, type: "land_heavy", v: 0.92, pan: 0.25 },
  { t: 0.2, type: "concrete_crack", v: 0.72, pan: 0.25 },
  { t: 0.56, type: "land_heavy", v: 0.95, pan: -0.28 },
  { t: 0.58, type: "concrete_crack", v: 0.75, pan: -0.28 },
  { t: 0.96, type: "land_heavy", v: 1.08, pan: 0.02 },
  { t: 0.98, type: "concrete_crack", v: 0.88, pan: 0.02 },
  { t: 5.4, type: "blade_draw", v: 0.68, pan: 0.0 },
  { t: 8.65, type: "dash_whoosh", v: 0.55, pan: 0.28 },

  // S2: Enemy 1 blitzes past HVAC, Hero reads balance & throws into iron railing
  { t: 9.6, type: "dash_whoosh", v: 0.72, pan: 0.32 },
  { t: 10.65, type: "dash_whoosh", v: 0.82, pan: 0.18 },
  { t: 11.65, type: "slash_miss", v: 0.88, pan: 0.08 },
  { t: 12.65, type: "slash_miss", v: 0.78, pan: -0.1 },
  { t: 13.35, type: "grab_thud", v: 0.82, pan: 0.04 },
  { t: 14.45, type: "dash_whoosh", v: 0.88, pan: 0.22 },
  { t: 15.2, type: "railing_smash", v: 1.05, pan: 0.42 },
  { t: 15.72, type: "ink_shatter", v: 0.86, pan: 0.42 },

  // S3: Enemy 2 spear + Enemy 3 heavy cleaver double pressure to roof brink
  { t: 18.6, type: "dash_whoosh", v: 0.72, pan: -0.18 },
  { t: 21.35, type: "spear_whoosh", v: 0.85, pan: -0.15 },
  { t: 22.2, type: "blade_clash", v: 0.96, pan: -0.05 },
  { t: 23.1, type: "leap_whoosh", v: 0.8, pan: 0.16 },
  { t: 23.8, type: "cleaver_slam", v: 1.08, pan: 0.08 },
  { t: 24.3, type: "blade_clash", v: 1.02, pan: 0.0 },
  { t: 24.55, type: "skid_concrete", v: 0.82, pan: 0.0 },

  // S4: Breathing beat at brink
  { t: 27.1, type: "pebble_drop", v: 0.72, pan: 0.08 },
  { t: 29.35, type: "hilt_grip", v: 0.62, pan: 0.0 },
  { t: 30.55, type: "breath_pull", v: 0.58, pan: 0.0 },

  // S5: Wall-kick launch & 180-degree mid-air bullet-time clash
  { t: 31.3, type: "dash_whoosh", v: 0.9, pan: -0.25 },
  { t: 31.95, type: "wall_kick", v: 0.98, pan: -0.34 },
  { t: 32.45, type: "leap_whoosh", v: 0.84, pan: -0.18 },
  { t: 32.72, type: "leap_whoosh", v: 0.9, pan: 0.2 },
  { t: 33.08, type: "bullet_time_drop", v: 0.94, pan: 0.0 },
  { t: 34.45, type: "midair_clash", v: 1.12, pan: 0.0 },

  // S6: Silence beat -> one-knee landing -> Satu Garis Terakhir vertical slash
  { t: 35.8, type: "knee_land", v: 0.76, pan: 0.0 },
  { t: 39.55, type: "final_slash", v: 1.18, pan: 0.0 },
  { t: 40.2, type: "ink_dissolve_wind", v: 0.92, pan: 0.12 },

  // S7: Calm dusk wind & bokken settle
  { t: 42.1, type: "wind_swell_outro", v: 0.65, pan: 0.0 },
  { t: 42.85, type: "bokken_settle", v: 0.52, pan: 0.0 },
];

// Sakuga 2-3 frame impact flash moments & world anchor points
export const IMPACT_FLASHES = [
  { t: 22.2, dur: 0.09, world: [0.0, 1.25, 5.1], style: "parry" },
  { t: 24.3, dur: 0.10, world: [0.2, 1.15, 7.6], style: "heavy" },
  { t: 34.45, dur: 0.11, world: [0.0, 3.45, 1.6], style: "clash" },
  { t: 39.55, dur: 0.14, world: [0.0, 1.35, 3.4], style: "finisher" },
];

// Spark burst moments in 3D space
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
  "rShX", "rShY", "rShZ", "rElb", "rWrX", "rWrY", "rWrZ",
  "lShX", "lShY", "lShZ", "lElb", "lWrX", "lWrY", "lWrZ",
  "rHipX", "rHipY", "rHipZ", "rKnee", "rAnk",
  "lHipX", "lHipY", "lHipZ", "lKnee", "lAnk",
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
  // Optional parabolic arc lift for jumps/throws
  if (b.arcY) {
    out.y += Math.sin(rawU * Math.PI) * b.arcY;
  }
  return out;
}

// Reusable base pose templates for grounded physical anatomy
const BASE_IDLE = {
  y: 0, crouch: 0.07, spinePitch: 0.04, spineYaw: 0, spineRoll: 0,
  headPitch: 0.03, headYaw: 0, headRoll: 0,
  rShX: 0.16, rShY: 0, rShZ: -0.2, rElb: -0.42, rWrX: 0.1,
  lShX: 0.08, lShY: 0, lShZ: 0.18, lElb: -0.35,
  rHipX: -0.1, rKnee: 0.12, rHipZ: -0.08,
  lHipX: 0.12, lKnee: 0.08, lHipZ: 0.08,
  scarfEnergy: 1.0,
};

const HERO_TRACK = [
  // S1: Standing composed facing enemies at south-center; calm draw at 5.40s
  { t: 0.0, ...BASE_IDLE, x: 0.0, z: 5.2, yaw: Math.PI, crouch: 0.06, rShX: 0.18, rShZ: -0.16, rElb: -0.38, lShX: 0.05, lShZ: 0.16, scarfEnergy: 1.45 },
  { t: 0.3, ...BASE_IDLE, x: 0.0, z: 5.2, yaw: Math.PI, crouch: 0.11, spinePitch: 0.1, rShX: 0.25, rShZ: -0.22, scarfEnergy: 1.9, ease: "out" },
  { t: 1.3, ...BASE_IDLE, x: 0.0, z: 5.2, yaw: Math.PI, crouch: 0.08, spinePitch: 0.04, rShX: 0.16, rShZ: -0.18, scarfEnergy: 1.35 },
  // Calm deliberate bokken ready draw at 5.40s
  { t: 5.0, ...BASE_IDLE, x: 0.0, z: 5.2, yaw: Math.PI - 0.15, crouch: 0.09, spineYaw: -0.18, rShX: -0.45, rShZ: 0.25, rElb: -1.15, lShX: -0.4, lShZ: 0.35, lElb: -0.85 },
  { t: 5.65, ...BASE_IDLE, x: 0.0, z: 5.15, yaw: Math.PI - 0.12, crouch: 0.14, spinePitch: 0.1, spineYaw: 0.22, rShX: 0.65, rShZ: -0.45, rElb: -0.45, rWrX: -0.35, lShX: 0.35, lShZ: 0.28, lElb: -0.75, rHipX: -0.26, lHipX: 0.28, ease: "expo" },
  { t: 9.2, ...BASE_IDLE, x: 0.0, z: 5.1, yaw: Math.PI - 0.18, crouch: 0.16, spinePitch: 0.12, spineYaw: 0.2, rShX: 0.55, rShZ: -0.42, rElb: -0.5, lShX: 0.32, lShZ: 0.3, lElb: -0.78, rHipX: -0.28, lHipX: 0.28 },

  // S2: Enemy 1 rushes in; Hero leans smoothly back to evade twin blades, grabs & throws into east railing!
  { t: 11.15, ...BASE_IDLE, x: 0.1, z: 5.0, yaw: Math.PI - 0.45, crouch: 0.18, spinePitch: 0.14, spineYaw: 0.3, rShX: 0.4, rShZ: -0.55, rElb: -0.6, lShX: 0.45, lShZ: 0.35, lElb: -0.7 },
  // 11.65s: Matrix-like clean torso lean-back dodge as dagger arcs past chest
  { t: 11.68, ...BASE_IDLE, x: -0.18, z: 5.15, yaw: Math.PI - 0.5, crouch: 0.25, spinePitch: -0.46, spineYaw: -0.35, headPitch: 0.28, rShX: 0.32, rShZ: -0.85, rElb: -0.4, lShX: 0.55, lShZ: 0.55, lElb: -0.5, rHipX: -0.35, lHipX: 0.42, scarfEnergy: 1.75, ease: "expo" },
  // 12.65s: Step inside second slash
  { t: 12.68, ...BASE_IDLE, x: 0.22, z: 4.55, yaw: Math.PI - 0.8, crouch: 0.26, spinePitch: 0.28, spineYaw: 0.45, rShX: 0.25, rShZ: -0.75, rElb: -0.45, lShX: 1.25, lShZ: 0.18, lElb: -0.35, rHipX: -0.4, lHipX: 0.35, ease: "out" },
  // 13.35s: Hook & lock Enemy 1's wrist
  { t: 13.4, ...BASE_IDLE, x: 0.45, z: 4.2, yaw: Math.PI * 0.55, crouch: 0.28, spinePitch: 0.22, spineYaw: -0.55, rShX: 0.3, rShZ: -0.8, rElb: -0.5, lShX: 1.32, lShZ: 0.22, lElb: -0.85, rHipX: -0.35, lHipX: 0.4, ease: "out" },
  // 14.48s: Explosive rotational hurl toward east railing (+X)
  { t: 14.52, ...BASE_IDLE, x: 0.85, z: 4.1, yaw: Math.PI * 0.45, crouch: 0.19, spinePitch: 0.18, spineYaw: 0.85, headYaw: -0.3, rShX: -0.25, rShZ: -0.9, rElb: -0.3, lShX: 1.48, lShZ: -0.35, lElb: -0.18, rHipX: -0.42, lHipX: 0.45, scarfEnergy: 1.9, ease: "expo" },
  // 15.8s: Settle watching Enemy 1 shatter on railing, then pivot back toward Enemy 2 & 3
  { t: 16.4, ...BASE_IDLE, x: 0.8, z: 4.1, yaw: Math.PI * 0.55, crouch: 0.12, spinePitch: 0.08, spineYaw: 0.25, rShX: 0.38, rShZ: -0.45, rElb: -0.45, lShX: 0.2, lShZ: 0.25, lElb: -0.4 },
  { t: 18.1, ...BASE_IDLE, x: 0.4, z: 4.4, yaw: Math.PI + 0.15, crouch: 0.18, spinePitch: 0.14, rShX: 0.65, rShZ: -0.48, rElb: -0.55, lShX: 0.4, lShZ: 0.32, lElb: -0.7 },

  // S3: Double-team corridor pressure — parry spear, block heavy cleaver, skid to north brink!
  { t: 21.1, ...BASE_IDLE, x: 0.15, z: 4.8, yaw: Math.PI + 0.08, crouch: 0.22, spinePitch: 0.16, spineYaw: -0.28, rShX: 0.95, rShZ: -0.62, rElb: -0.65, lShX: 0.55, lShZ: 0.35, lElb: -0.8 },
  // 22.20s: Crisp cross-parry against Enemy 2's crimson spear
  { t: 22.22, ...BASE_IDLE, x: 0.05, z: 5.5, yaw: Math.PI + 0.1, crouch: 0.28, spinePitch: 0.12, spineYaw: 0.55, rShX: 1.65, rShZ: 0.25, rElb: -0.52, rWrX: -0.55, lShX: 1.15, lShZ: -0.2, lElb: -0.85, rHipX: -0.35, lHipX: 0.45, scarfEnergy: 1.85, ease: "expo" },
  // 23.75s: Brace low as Enemy 3 slams cleaver
  { t: 23.82, ...BASE_IDLE, x: 0.15, z: 7.2, yaw: Math.PI, crouch: 0.32, spinePitch: 0.22, spineYaw: -0.2, rShX: 1.85, rShZ: -0.35, rElb: -0.72, lShX: 1.55, lShZ: 0.35, lElb: -0.85, ease: "out" },
  // 24.30s: Heavy overhead block & shock recoil
  { t: 24.32, ...BASE_IDLE, x: 0.15, z: 7.85, yaw: Math.PI, crouch: 0.38, spinePitch: -0.14, rShX: 2.35, rShZ: -0.18, rElb: -0.85, rWrX: -0.8, lShX: 2.15, lShZ: 0.22, lElb: -0.95, rHipX: -0.42, lHipX: 0.48, scarfEnergy: 2.0, ease: "expo" },
  // 25.45s: Skidding backward until heel stops right at north brink (z = 10.12)
  { t: 25.65, ...BASE_IDLE, x: 0.15, z: 10.12, yaw: Math.PI, crouch: 0.31, spinePitch: 0.26, rShX: 0.45, rShZ: -0.62, rElb: -0.48, lShX: 0.72, lShZ: 0.55, lElb: -0.45, rHipX: -0.48, lHipX: 0.45, scarfEnergy: 1.65, ease: "out" },

  // S4: Breathing beat at parapet edge — stillness, calm hilt grip, deep anticipation coil
  { t: 26.5, ...BASE_IDLE, x: 0.15, z: 10.15, yaw: Math.PI, crouch: 0.24, spinePitch: 0.16, headPitch: 0.12, rShX: 0.38, rShZ: -0.38, rElb: -0.52, lShX: 0.22, lShZ: 0.24, lElb: -0.5, rHipX: -0.25, lHipX: 0.32, scarfEnergy: 0.85 },
  { t: 28.8, ...BASE_IDLE, x: 0.15, z: 10.15, yaw: Math.PI, crouch: 0.22, spinePitch: 0.14, headPitch: 0.06, rShX: 0.48, rShZ: -0.28, rElb: -0.68, lShX: 0.42, lShZ: 0.18, lElb: -0.72, scarfEnergy: 0.72 },
  // 29.45s: Two-hand calm firm hilt lock
  { t: 29.55, ...BASE_IDLE, x: 0.15, z: 10.12, yaw: Math.PI - 0.18, crouch: 0.26, spinePitch: 0.2, spineYaw: -0.25, rShX: 0.72, rShZ: -0.18, rElb: -0.92, lShX: 0.75, lShZ: -0.05, lElb: -0.95, scarfEnergy: 0.68 },
  // 30.85s: Deep coiled spring anticipation facing bulkhead wall
  { t: 30.95, ...BASE_IDLE, x: 0.05, z: 9.85, yaw: Math.PI + 0.45, crouch: 0.40, spinePitch: 0.42, headPitch: -0.28, rShX: -0.35, rShZ: -0.52, rElb: -0.75, lShX: 0.65, lShZ: 0.42, lElb: -0.85, rHipX: -0.55, lHipX: 0.55, scarfEnergy: 0.9 },

  // S5: Explosive sprint -> bulkhead wall-kick -> high arc -> 180-deg mid-air bullet-time clash!
  { t: 31.45, ...BASE_IDLE, x: -1.45, z: 4.2, y: 0.18, yaw: Math.PI + 0.32, crouch: 0.26, spinePitch: 0.52, rShX: -0.75, rShZ: -0.38, rElb: -0.45, lShX: 0.85, lShZ: 0.32, lElb: -0.85, rHipX: -0.72, rKnee: 0.65, lHipX: 0.65, lKnee: 0.95, scarfEnergy: 2.1, ease: "in" },
  // 31.95s: Right foot plants squarely onto west bulkhead face (x = -3.02, y = 1.65, z = -2.1)
  { t: 31.95, ...BASE_IDLE, x: -2.92, y: 1.55, z: -2.1, yaw: Math.PI * 0.48, rootRoll: -0.42, crouch: 0.34, spinePitch: 0.32, rShX: -0.55, rShZ: -0.65, rElb: -0.6, lShX: 0.95, lShZ: 0.45, lElb: -0.75, rHipX: -0.88, rKnee: 1.35, lHipX: 0.25, lKnee: 0.85, scarfEnergy: 2.2, ease: "out" },
  // 33.05s: Soaring into bullet-time apex (0.0, 3.45, 1.6)
  { t: 33.08, ...BASE_IDLE, x: -0.22, y: 3.35, z: 1.35, yaw: 0.35, rootPitch: 0.28, rootRoll: 0.18, crouch: 0.18, spinePitch: 0.22, spineYaw: -0.42, rShX: 1.95, rShZ: -0.58, rElb: -0.52, rWrX: -0.4, lShX: 1.15, lShZ: 0.65, lElb: -0.65, rHipX: -0.65, rKnee: 1.15, lHipX: 0.48, lKnee: 0.72, arcY: 0.65, scarfEnergy: 0.35, ease: "out" },
  // 34.45s: Mid-air slow-motion deflection peak during 180-deg orbit!
  { t: 34.45, ...BASE_IDLE, x: 0.08, y: 3.48, z: 1.62, yaw: 0.55, rootPitch: 0.18, rootRoll: -0.15, crouch: 0.15, spinePitch: 0.15, spineYaw: 0.68, rShX: 1.55, rShZ: 0.38, rElb: -0.25, rWrX: -0.62, lShX: 0.92, lShZ: 0.85, lElb: -0.42, rHipX: -0.52, rKnee: 0.98, lHipX: 0.58, lKnee: 0.55, scarfEnergy: 0.3, ease: "linear" },
  // 35.35s: Follow-through spinning dive past staggered foes
  { t: 35.35, ...BASE_IDLE, x: 0.15, y: 3.15, z: 2.15, yaw: 0.15, rootPitch: 0.45, crouch: 0.2, spineYaw: 0.9, rShX: 0.85, rShZ: 0.75, rElb: -0.35, lShX: 0.4, lShZ: 0.7, rHipX: -0.4, rKnee: 0.85, lHipX: 0.4, lKnee: 0.85, scarfEnergy: 0.5 },

  // S6: Silence drop -> crisp one-knee landing behind enemies (35.80s) -> Iaido draw -> Satu Garis Terakhir (39.55s)
  { t: 35.8, ...BASE_IDLE, x: 0.0, y: 0.0, z: 3.85, yaw: 0.08, rootPitch: 0, rootRoll: 0, crouch: 0.39, spinePitch: 0.38, spineYaw: -0.35, headPitch: -0.18, rShX: -0.42, rShZ: -0.45, rElb: -0.82, lShX: 0.95, lShZ: 0.25, lElb: -0.35, rHipX: -0.65, rKnee: 1.35, lHipX: 0.52, lKnee: 1.25, scarfEnergy: 0.35, ease: "expo" },
  // Hold coiled silhouette tension through "Nggak perlu seratus serangan"
  { t: 39.25, ...BASE_IDLE, x: 0.0, y: 0.0, z: 3.85, yaw: 0.04, crouch: 0.34, spinePitch: 0.3, spineYaw: -0.55, headPitch: -0.12, rShX: -0.38, rShZ: 0.18, rElb: -1.18, lShX: 0.52, lShZ: -0.18, lElb: -0.95, rHipX: -0.52, rKnee: 1.1, lHipX: 0.45, lKnee: 0.95, scarfEnergy: 0.45 },
  // 39.55s: ONE CLEAN VERTICAL RISING SLASH!
  { t: 39.62, ...BASE_IDLE, x: 0.0, y: 0.0, z: 3.72, yaw: -0.06, crouch: 0.12, spinePitch: -0.14, spineYaw: 0.58, headPitch: 0.08, rShX: 2.55, rShZ: -0.12, rElb: -0.14, rWrX: -0.25, lShX: -0.25, lShZ: 0.55, lElb: -0.55, rHipX: -0.25, rKnee: 0.25, lHipX: 0.28, lKnee: 0.18, scarfEnergy: 2.15, ease: "expo" },
  { t: 41.3, ...BASE_IDLE, x: 0.0, y: 0.0, z: 3.72, yaw: -0.06, crouch: 0.11, spinePitch: -0.08, spineYaw: 0.45, rShX: 2.42, rShZ: -0.18, rElb: -0.18, lShX: -0.18, lShZ: 0.45, scarfEnergy: 1.25 },

  // S7: Calm rise, bokken lowers to side, faces dusk horizon serenely
  { t: 42.9, ...BASE_IDLE, x: 0.0, y: 0.0, z: 3.75, yaw: Math.PI * 0.92, crouch: 0.06, spinePitch: 0.03, spineYaw: 0.05, rShX: 0.18, rShZ: -0.22, rElb: -0.32, rWrX: 0.25, lShX: 0.08, lShZ: 0.18, lElb: -0.32, scarfEnergy: 1.05, ease: "inOut" },
  { t: 48.8, ...BASE_IDLE, x: 0.0, y: 0.0, z: 3.75, yaw: Math.PI * 0.94, crouch: 0.05, spinePitch: 0.02, spineYaw: 0.02, rShX: 0.15, rShZ: -0.2, rElb: -0.3, rWrX: 0.28, lShX: 0.06, lShZ: 0.16, lElb: -0.3, scarfEnergy: 0.95 },
];

const ENEMY1_TRACK = [
  // Drops from sky at 0.18s onto (1.9, 0, 2.1)
  { t: 0.0, ...BASE_IDLE, x: 2.1, y: 9.5, z: 2.0, yaw: -0.4, crouch: 0.25, spinePitch: 0.45, rShX: -0.6, rShZ: -0.6, lShX: -0.6, lShZ: 0.6 },
  { t: 0.18, ...BASE_IDLE, x: 1.9, y: 0.0, z: 2.1, yaw: -0.45, crouch: 0.4, spinePitch: 0.52, rShX: 0.55, rShZ: -0.58, rElb: -0.8, lShX: 0.55, lShZ: 0.58, lElb: -0.8, ease: "in" },
  { t: 1.1, ...BASE_IDLE, x: 1.9, y: 0.0, z: 2.1, yaw: -0.45, crouch: 0.24, spinePitch: 0.28, rShX: 0.42, rShZ: -0.48, rElb: -0.85, lShX: 0.42, lShZ: 0.48, lElb: -0.85, ease: "out" },
  // Impatient twitch & spring coil at end of S1
  { t: 8.6, ...BASE_IDLE, x: 1.95, y: 0.0, z: 2.05, yaw: -0.35, crouch: 0.34, spinePitch: 0.44, rShX: -0.55, rShZ: -0.65, rElb: -0.75, lShX: -0.45, lShZ: 0.65, lElb: -0.75 },
  // S2: High-speed zig-zag dash past HVAC toward Hero
  { t: 9.65, ...BASE_IDLE, x: 2.75, y: 0.0, z: 2.85, yaw: -0.78, crouch: 0.3, spinePitch: 0.55, rShX: -0.85, rShZ: -0.52, lShX: -0.75, lShZ: 0.52, rHipX: -0.7, rKnee: 0.85, lHipX: 0.6, lKnee: 0.6, ease: "out" },
  { t: 10.7, ...BASE_IDLE, x: 1.45, y: 0.0, z: 4.15, yaw: -0.85, crouch: 0.28, spinePitch: 0.52, rShX: 1.45, rShZ: -0.72, lShX: 1.25, lShZ: 0.62, rHipX: 0.62, rKnee: 0.55, lHipX: -0.68, lKnee: 0.88, ease: "inOut" },
  // 11.65s: Overcommitted wild twin-dagger cross-slash past Hero!
  { t: 11.66, ...BASE_IDLE, x: 0.35, y: 0.15, z: 4.9, yaw: -0.65, crouch: 0.22, spinePitch: 0.48, spineYaw: 0.72, rShX: 1.65, rShZ: 0.48, rElb: -0.22, lShX: 1.52, lShZ: -0.38, lElb: -0.25, arcY: 0.35, ease: "expo" },
  // 12.65s: Second reckless reverse swing
  { t: 12.68, ...BASE_IDLE, x: 0.78, y: 0.0, z: 4.65, yaw: -1.15, crouch: 0.24, spinePitch: 0.38, spineYaw: -0.65, rShX: 1.35, rShZ: -0.68, lShX: 1.45, lShZ: 0.52, ease: "out" },
  // 13.38s: Off-balance caught by wrist!
  { t: 13.4, ...BASE_IDLE, x: 1.15, y: 0.05, z: 4.25, yaw: -1.3, rootRoll: 0.22, crouch: 0.16, spinePitch: 0.32, rShX: 1.75, rShZ: -0.22, rElb: -0.15, lShX: 0.55, lShZ: 0.85, ease: "out" },
  // 14.50s -> 15.20s: Hurled arcing through the air right into east iron railing (6.05, 0.88, 3.3)!
  { t: 14.52, ...BASE_IDLE, x: 1.75, y: 0.65, z: 4.0, yaw: -1.45, rootPitch: 0.85, rootRoll: 0.75, crouch: 0.2, rShX: 1.8, rShZ: -0.8, lShX: 1.4, lShZ: 0.9, ease: "in" },
  { t: 15.2, ...BASE_IDLE, x: 5.95, y: 0.78, z: 3.3, yaw: -1.55, rootPitch: 1.35, rootRoll: 0.4, crouch: 0.3, spinePitch: -0.45, rShX: 1.2, rShZ: -1.1, lShX: 1.1, lShZ: 1.1, arcY: 0.95, ease: "linear" },
  // 15.72s -> 17.6s: Shatters into ink shards sweeping downwind!
  { t: 15.65, ...BASE_IDLE, x: 5.98, y: 0.62, z: 3.3, yaw: -1.55, rootPitch: 1.45, crouch: 0.32, dissolve: 0.0 },
  { t: 17.6, ...BASE_IDLE, x: 6.05, y: 0.45, z: 3.3, yaw: -1.55, rootPitch: 1.45, crouch: 0.32, dissolve: 1.0, visible: false, ease: "linear" },
  { t: 48.8, ...BASE_IDLE, x: 6.05, y: -10, z: 3.3, dissolve: 1.0, visible: false },
];

const ENEMY2_TRACK = [
  // Drops from sky at 0.56s onto (-2.15, 0, 0.9)
  { t: 0.0, ...BASE_IDLE, x: -2.25, y: 12.0, z: 0.9, yaw: 0.42, crouch: 0.2 },
  { t: 0.35, ...BASE_IDLE, x: -2.2, y: 9.8, z: 0.9, yaw: 0.42, crouch: 0.2 },
  { t: 0.56, ...BASE_IDLE, x: -2.15, y: 0.0, z: 0.9, yaw: 0.44, crouch: 0.38, spinePitch: 0.42, rShX: 0.85, rShZ: -0.35, rElb: -0.65, lShX: 0.95, lShZ: 0.25, ease: "in" },
  { t: 1.45, ...BASE_IDLE, x: -2.15, y: 0.0, z: 0.9, yaw: 0.44, crouch: 0.14, spinePitch: 0.12, rShX: 0.65, rShZ: -0.28, rElb: -0.78, lShX: 0.85, lShZ: 0.12, lElb: -0.62, ease: "out" },
  { t: 17.8, ...BASE_IDLE, x: -2.0, y: 0.0, z: 1.2, yaw: 0.36, crouch: 0.14, spinePitch: 0.12, rShX: 0.68, rShZ: -0.25, rElb: -0.75, lShX: 0.88, lShZ: 0.1, lElb: -0.6 },

  // S3: Advances decisively & thrusts crimson spear closing Hero's escape space
  { t: 19.6, ...BASE_IDLE, x: -1.45, y: 0.0, z: 2.65, yaw: 0.32, crouch: 0.22, spinePitch: 0.28, rShX: 0.55, rShZ: -0.35, rElb: -0.95, lShX: 1.05, lShZ: 0.15, lElb: -0.45 },
  { t: 21.35, ...BASE_IDLE, x: -0.95, y: 0.0, z: 3.45, yaw: 0.28, crouch: 0.26, spinePitch: 0.34, spineYaw: -0.45, rShX: 0.22, rShZ: -0.38, rElb: -1.15, lShX: 1.15, lShZ: 0.2, lElb: -0.35 },
  // 22.20s: Full extended spear lunge met by Hero's parry!
  { t: 22.22, ...BASE_IDLE, x: -0.45, y: 0.0, z: 4.15, yaw: 0.22, crouch: 0.28, spinePitch: 0.42, spineYaw: 0.52, rShX: 1.48, rShZ: -0.15, rElb: -0.18, rWrX: 0.42, lShX: 1.38, lShZ: -0.18, lElb: -0.35, rHipX: -0.52, lHipX: 0.52, ease: "expo" },
  { t: 23.2, ...BASE_IDLE, x: -1.15, y: 0.0, z: 5.1, yaw: 0.3, crouch: 0.22, spinePitch: 0.2, rShX: 0.72, rShZ: -0.32, rElb: -0.75, lShX: 0.92, lShZ: 0.18 },
  // Closing in during S4 cornered beat
  { t: 26.4, ...BASE_IDLE, x: -1.35, y: 0.0, z: 6.4, yaw: 0.32, crouch: 0.16, spinePitch: 0.15, rShX: 0.75, rShZ: -0.25, rElb: -0.72, lShX: 0.95, lShZ: 0.15 },
  { t: 30.8, ...BASE_IDLE, x: -1.3, y: 0.0, z: 7.45, yaw: 0.3, crouch: 0.22, spinePitch: 0.22, rShX: 0.85, rShZ: -0.22, rElb: -0.68, lShX: 1.05, lShZ: 0.12 },

  // S5: Vaults upward from left flank to impale Hero mid-air!
  { t: 32.35, ...BASE_IDLE, x: -2.25, y: 0.0, z: 4.2, yaw: 0.95, crouch: 0.36, spinePitch: 0.38, rShX: 0.45, rShZ: -0.35, rElb: -0.95, ease: "in" },
  { t: 33.12, ...BASE_IDLE, x: -1.45, y: 3.15, z: 1.65, yaw: 1.48, rootPitch: 0.32, crouch: 0.2, spinePitch: 0.25, spineYaw: -0.38, rShX: 1.25, rShZ: -0.22, rElb: -0.55, rWrX: 0.38, lShX: 1.2, lShZ: 0.15, arcY: 0.7, ease: "out" },
  // 34.45s: Spear thrust deflected sideways into Enemy 3!
  { t: 34.45, ...BASE_IDLE, x: -1.1, y: 3.42, z: 1.62, yaw: 1.52, rootPitch: 0.22, crouch: 0.16, spinePitch: 0.28, spineYaw: 0.55, rShX: 1.62, rShZ: -0.1, rElb: -0.15, rWrX: 0.52, lShX: 1.42, lShZ: -0.12, ease: "linear" },
  { t: 35.35, ...BASE_IDLE, x: -0.9, y: 3.15, z: 1.45, yaw: 1.35, rootPitch: -0.28, rootRoll: -0.25, crouch: 0.2, rShX: 1.95, rShZ: -0.65, lShX: 1.3, lShZ: 0.55, ease: "linear" },

  // S6: Drops staggered behind Hero -> cleaved by Satu Garis Terakhir at 39.55s -> dissolves into ink rain!
  { t: 35.95, ...BASE_IDLE, x: -1.1, y: 0.0, z: 1.35, yaw: 0.18, rootPitch: 0, rootRoll: 0, crouch: 0.3, spinePitch: 0.35, rShX: 0.72, rShZ: -0.45, rElb: -0.65, lShX: 0.45, lShZ: 0.45, ease: "out" },
  { t: 39.5, ...BASE_IDLE, x: -1.05, y: 0.0, z: 1.45, yaw: 0.15, crouch: 0.24, spinePitch: 0.25, rShX: 0.85, rShZ: -0.35, rElb: -0.65 },
  { t: 39.75, ...BASE_IDLE, x: -1.15, y: 0.05, z: 1.35, yaw: 0.12, spinePitch: -0.32, rShX: 1.25, rShZ: -0.85, lShX: 1.15, lShZ: 0.85, dissolve: 0.0, ease: "expo" },
  { t: 40.2, ...BASE_IDLE, x: -1.2, y: 0.05, z: 1.3, yaw: 0.1, spinePitch: -0.35, dissolve: 0.04 },
  { t: 42.6, ...BASE_IDLE, x: -1.25, y: 0.0, z: 1.25, yaw: 0.1, dissolve: 1.0, visible: false, ease: "linear" },
  { t: 48.8, ...BASE_IDLE, x: -1.25, y: -10, z: 1.25, dissolve: 1.0, visible: false },
];

const ENEMY3_TRACK = [
  // Drops heavy from sky at 0.96s onto (0.15, 0, -0.9) — biggest crater!
  { t: 0.0, ...BASE_IDLE, x: 0.15, y: 15.0, z: -0.9, yaw: 0.0, crouch: 0.2 },
  { t: 0.7, ...BASE_IDLE, x: 0.15, y: 11.5, z: -0.9, yaw: 0.0, crouch: 0.25, rShX: 2.2, rShZ: -0.2 },
  { t: 0.96, ...BASE_IDLE, x: 0.15, y: 0.0, z: -0.9, yaw: 0.0, crouch: 0.41, spinePitch: 0.5, rShX: 0.85, rShZ: -0.35, rElb: -0.45, lShX: 0.55, lShZ: 0.52, ease: "in" },
  { t: 2.0, ...BASE_IDLE, x: 0.15, y: 0.0, z: -0.9, yaw: 0.0, crouch: 0.1, spinePitch: 0.08, rShX: 0.28, rShZ: -0.35, rElb: -0.52, lShX: 0.12, lShZ: 0.26, ease: "out" },
  { t: 17.8, ...BASE_IDLE, x: 0.35, y: 0.0, z: -0.4, yaw: -0.05, crouch: 0.1, spinePitch: 0.08, rShX: 0.28, rShZ: -0.35, rElb: -0.52 },

  // S3: Heavy stalk & colossal overhead cleaver leap at Hero's blind spot!
  { t: 20.6, ...BASE_IDLE, x: 1.25, y: 0.0, z: 2.4, yaw: -0.25, crouch: 0.16, spinePitch: 0.18, rShX: 0.42, rShZ: -0.45, rElb: -0.45 },
  { t: 23.05, ...BASE_IDLE, x: 1.1, y: 0.0, z: 4.5, yaw: -0.22, crouch: 0.32, spinePitch: 0.32, rShX: 2.55, rShZ: -0.22, rElb: -0.65, lShX: 2.15, lShZ: 0.25, lElb: -0.75 },
  // 23.80s: Colossal downward cleaver slam gouging concrete!
  { t: 23.82, ...BASE_IDLE, x: 0.55, y: 0.0, z: 5.95, yaw: -0.1, crouch: 0.38, spinePitch: 0.55, rShX: 0.65, rShZ: -0.12, rElb: -0.22, rWrX: 0.38, lShX: 0.65, lShZ: 0.18, lElb: -0.3, arcY: 1.55, ease: "in" },
  // 24.30s: Brutal horizontal sweep driving Hero back to the parapet edge
  { t: 24.32, ...BASE_IDLE, x: 0.42, y: 0.0, z: 6.8, yaw: -0.05, crouch: 0.24, spinePitch: 0.28, spineYaw: -0.75, rShX: 1.48, rShZ: 0.48, rElb: -0.18, lShX: 1.15, lShZ: 0.22, ease: "expo" },
  // Menacing approach during S4
  { t: 26.6, ...BASE_IDLE, x: 1.15, y: 0.0, z: 6.65, yaw: -0.28, crouch: 0.14, spinePitch: 0.12, rShX: 0.45, rShZ: -0.42, rElb: -0.45 },
  { t: 30.8, ...BASE_IDLE, x: 1.1, y: 0.0, z: 7.5, yaw: -0.25, crouch: 0.18, spinePitch: 0.18, rShX: 0.55, rShZ: -0.42, rElb: -0.45 },

  // S5: Leaps from right flank with overhead cleaver smash mid-air!
  { t: 32.55, ...BASE_IDLE, x: 2.25, y: 0.0, z: 4.1, yaw: -1.05, crouch: 0.38, spinePitch: 0.38, rShX: 2.45, rShZ: -0.28, rElb: -0.58, ease: "in" },
  { t: 33.15, ...BASE_IDLE, x: 1.45, y: 3.35, z: 1.68, yaw: -1.42, rootPitch: 0.24, crouch: 0.18, spinePitch: -0.12, spineYaw: 0.45, rShX: 2.65, rShZ: -0.18, rElb: -0.48, lShX: 2.1, lShZ: 0.22, arcY: 0.85, ease: "out" },
  // 34.45s: Cleaver crashes down straight into Enemy 2's deflected spear!
  { t: 34.45, ...BASE_IDLE, x: 1.12, y: 3.45, z: 1.62, yaw: -1.48, rootPitch: 0.35, crouch: 0.22, spinePitch: 0.38, spineYaw: -0.52, rShX: 1.25, rShZ: 0.15, rElb: -0.18, rWrX: 0.42, lShX: 1.15, lShZ: 0.2, ease: "linear" },
  { t: 35.35, ...BASE_IDLE, x: 0.95, y: 3.12, z: 1.35, yaw: -1.25, rootPitch: -0.22, rootRoll: 0.28, crouch: 0.2, rShX: 1.85, rShZ: 0.65, lShX: 1.25, lShZ: -0.45, ease: "linear" },

  // S6: Drops staggered behind Hero -> cleaved by Satu Garis Terakhir at 39.55s -> dissolves into ink rain!
  { t: 36.0, ...BASE_IDLE, x: 1.1, y: 0.0, z: 1.15, yaw: -0.22, rootPitch: 0, rootRoll: 0, crouch: 0.32, spinePitch: 0.38, rShX: 0.55, rShZ: -0.45, rElb: -0.52, ease: "out" },
  { t: 39.5, ...BASE_IDLE, x: 1.05, y: 0.0, z: 1.25, yaw: -0.18, crouch: 0.26, spinePitch: 0.28, rShX: 0.72, rShZ: -0.42, rElb: -0.5 },
  { t: 39.78, ...BASE_IDLE, x: 1.15, y: 0.05, z: 1.15, yaw: -0.15, spinePitch: -0.35, rShX: 1.35, rShZ: -0.82, lShX: 1.15, lShZ: 0.85, dissolve: 0.0, ease: "expo" },
  { t: 40.25, ...BASE_IDLE, x: 1.2, y: 0.05, z: 1.1, yaw: -0.12, spinePitch: -0.35, dissolve: 0.04 },
  { t: 42.85, ...BASE_IDLE, x: 1.25, y: 0.0, z: 1.05, yaw: -0.12, dissolve: 1.0, visible: false, ease: "linear" },
  { t: 48.8, ...BASE_IDLE, x: 1.25, y: -10, z: 1.05, dissolve: 1.0, visible: false },
];

function computeWindTime(t) {
  // Smoothly dilates ambient wind/dust speed during S5 bullet-time orbit (33.05..35.45s)
  const b0 = SHOTS.S5_ORBIT_START;
  const b1 = SHOTS.S6_START;
  if (t <= b0) return t;
  if (t >= b1) return b0 + (b1 - b0) * 0.18 + (t - b1);
  return b0 + (t - b0) * 0.18;
}

function addIdleBreathing(pose, t, phase) {
  const breath = Math.sin(t * 2.4 + phase);
  pose.spinePitch = (pose.spinePitch || 0) + breath * 0.022;
  pose.rShX = (pose.rShX || 0) + breath * 0.025;
  pose.lShX = (pose.lShX || 0) - breath * 0.018;
  pose.headPitch = (pose.headPitch || 0) + Math.sin(t * 1.7 + phase) * 0.016;
  return pose;
}

/**
 * Pure deterministic scene evaluator at any timestamp t.
 */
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

  // Active smear-arc windows (deterministically specify which fighters paint 2D weapon smears)
  const activeSmears = [];
  if (t >= 11.45 && t <= 12.88) {
    activeSmears.push({ fighter: "enemy1", hand: "r", color: "crimson", width: 34 });
    activeSmears.push({ fighter: "enemy1", hand: "l", color: "crimson", width: 26 });
  }
  if (t >= 21.85 && t <= 22.42) {
    activeSmears.push({ fighter: "enemy2", hand: "r", color: "crimson", width: 28 });
    activeSmears.push({ fighter: "hero", hand: "r", color: "ink", width: 38 });
  }
  if (t >= 23.45 && t <= 24.55) {
    activeSmears.push({ fighter: "enemy3", hand: "r", color: "crimson", width: 46 });
    activeSmears.push({ fighter: "hero", hand: "r", color: "ink", width: 36 });
  }
  if (t >= 33.15 && t <= 35.25) {
    // Monumental slow-mo calligraphic trails during 180-deg orbit!
    activeSmears.push({ fighter: "hero", hand: "r", color: "heroVermilion", width: 42, span: 0.24 });
    activeSmears.push({ fighter: "enemy2", hand: "r", color: "crimson", width: 30, span: 0.22 });
    activeSmears.push({ fighter: "enemy3", hand: "r", color: "crimson", width: 48, span: 0.22 });
  }
  if (t >= 39.48 && t <= 39.95) {
    activeSmears.push({ fighter: "hero", hand: "r", color: "heroVermilion", width: 58, span: 0.095 });
  }

  // Active impact flash
  let activeFlash = null;
  for (const fl of IMPACT_FLASHES) {
    if (t >= fl.t && t <= fl.t + fl.dur) {
      activeFlash = { ...fl, u: (t - fl.t) / fl.dur };
      break;
    }
  }

  // Climax vertical frame-split progression at S6 (39.55s)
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
