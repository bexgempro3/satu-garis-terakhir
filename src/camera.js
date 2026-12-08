import * as THREE from "three";
import { ROOF, clamp, dampedOsc, easeInOutCubic, easeOutCubic, invLerp, lerp } from "./constants.js";
import { FINAL_SLASH_TIME, IMPACTS, RAILING_HIT_TIME, SHOTS } from "./choreography.js";

const SHAKE_EVENTS = [
  { t: IMPACTS[0].t, amp: 0.11 },
  { t: IMPACTS[1].t, amp: 0.13 },
  { t: IMPACTS[2].t, amp: 0.18 },
  { t: RAILING_HIT_TIME, amp: 0.16 },
  { t: 22.2, amp: 0.11 },
  { t: IMPACTS[3].t, amp: 0.22 },
  { t: 24.3, amp: 0.18 },
  { t: 31.95, amp: 0.09 },
  { t: 34.45, amp: 0.14 },
  { t: FINAL_SLASH_TIME, amp: 0.24 },
];

function clampCameraClearance(pos) {
  pos.x = clamp(pos.x, -5.85, 5.85);
  pos.z = clamp(pos.z, -9.5, 10.35);
  pos.y = clamp(pos.y, 0.36, 9.8);

  // Keep camera clear of West Bulkhead volume
  const b = ROOF.BULKHEAD;
  if (pos.x < b.maxX + 0.38 && pos.z > b.minZ - 0.38 && pos.z < b.maxZ + 0.38 && pos.y < b.h + 0.35) {
    pos.x = b.maxX + 0.38;
  }
  // Keep camera clear of HVAC units
  if (pos.x > 3.05 && pos.z > -1.0 && pos.z < 2.4 && pos.y < 1.65) {
    pos.x = 3.05;
  }
}

const _pos = new THREE.Vector3();
const _look = new THREE.Vector3();

/**
 * Motivated vertical 9:16 camera rig covering all 7 shots (including the 180-deg S5 bullet-time orbit).
 */
export function updateCamera(camera, t, state) {
  let fov = 56;
  let roll = 0;

  if (t < SHOTS.S2_START) {
    // S1: Low-angle power vertical wide -> determined push-in past silhouettes toward Hero
    const u1 = easeOutCubic(invLerp(0.0, 2.2, t));
    const u2 = easeInOutCubic(invLerp(2.2, SHOTS.S2_START, t));
    if (t < 2.2) {
      _pos.set(lerp(0.65, 0.45, u1), lerp(2.6, 1.32, u1), lerp(9.4, 8.95, u1));
      _look.set(0.0, lerp(2.9, 1.05, u1), lerp(1.5, 2.2, u1));
      fov = lerp(65, 62, u1);
    } else {
      _pos.set(lerp(0.45, -0.75, u2), lerp(1.32, 1.38, u2), lerp(8.95, 7.65, u2));
      _look.set(lerp(0.0, 0.05, u2), lerp(1.05, 1.32, u2), lerp(2.2, 4.75, u2));
      fov = lerp(62, 52, u2);
    }
  } else if (t < SHOTS.S3_START) {
    // S2: Dynamic lateral whip-track following Enemy 1 rush -> lean dodge -> railing throw!
    const uRush = easeInOutCubic(invLerp(9.35, 13.8, t));
    const uThrow = easeOutCubic(invLerp(14.3, 16.0, t));
    const uSettle = easeInOutCubic(invLerp(16.0, SHOTS.S3_START, t));

    if (t < 14.3) {
      _pos.set(lerp(-2.55, -2.1, uRush), lerp(1.48, 1.32, uRush), lerp(7.95, 7.25, uRush));
      _look.set(lerp(1.45, 0.55, uRush), 1.18, lerp(3.45, 4.45, uRush));
      fov = lerp(57, 50, uRush);
      roll = lerp(0.0, -0.04, uRush);
    } else if (t < 16.0) {
      // Whip-pan tracking Enemy 1 soaring cleanly into east iron railing (full railing centered in frame)
      _pos.set(lerp(-2.1, 1.35, uThrow), lerp(1.32, 1.62, uThrow), lerp(7.25, 8.65, uThrow));
      _look.set(lerp(0.55, 5.45, uThrow), lerp(1.18, 0.92, uThrow), lerp(4.45, 3.3, uThrow));
      fov = lerp(50, 58, uThrow);
      roll = lerp(-0.04, 0.04, uThrow);
    } else {
      _pos.set(lerp(1.35, 1.55, uSettle), lerp(1.62, 1.48, uSettle), lerp(8.65, 7.8, uSettle));
      _look.set(lerp(5.45, 2.2, uSettle), 1.12, lerp(3.3, 3.8, uSettle));
      fov = 55;
      roll = lerp(0.04, 0.0, uSettle);
    }
  } else if (t < SHOTS.S4_START) {
    // S3: Urgent corridor side-3/4 tracking as Enemy 2 & 3 push Hero toward north brink
    const u = easeInOutCubic(invLerp(SHOTS.S3_START, SHOTS.S4_START, t));
    const heroZ = state.hero.z;
    _pos.set(lerp(-2.55, -2.95, u), lerp(1.75, 1.42, u), clamp(heroZ + 3.2 - u * 0.4, 5.2, 10.2));
    _look.set(lerp(0.05, 0.22, u), lerp(1.22, 1.12, u), clamp(heroZ - 0.85, 2.4, 8.9));
    fov = lerp(58, 56, u);
    roll = -0.035 * Math.sin(u * Math.PI);
  } else if (t < SHOTS.S5_START) {
    // S4: Breathing beat — macro 85mm brink heel & pebble insert, then composed tight Hero portrait
    if (t < 28.45) {
      const u = easeInOutCubic(invLerp(SHOTS.S4_START, 28.45, t));
      _pos.set(lerp(1.72, 1.52, u), lerp(0.46, 0.42, u), lerp(9.95, 10.22, u));
      _look.set(0.22, lerp(0.26, 0.22, u), lerp(10.35, 10.65, u));
      fov = 29;
    } else {
      const u = easeInOutCubic(invLerp(28.45, SHOTS.S5_START, t));
      _pos.set(lerp(-1.42, -1.65, u), lerp(1.42, 1.24, u), lerp(7.75, 8.15, u));
      _look.set(0.12, lerp(1.36, 1.18, u), lerp(10.05, 9.9, u));
      fov = lerp(42, 46, u);
    }
  } else if (t < SHOTS.S6_START) {
    // S5: SIGNATURE SHOT — Fast wall-kick upward crane into full 180-deg bullet-time orbit!
    if (t < SHOTS.S5_ORBIT_START) {
      const u = easeOutCubic(invLerp(SHOTS.S5_START, SHOTS.S5_ORBIT_START, t));
      _pos.set(lerp(2.25, 2.35, u), lerp(1.38, 2.95, u), lerp(6.8, 6.1, u));
      _look.set(
        lerp(state.hero.x, 0.0, u * 0.65),
        lerp(Math.max(1.1, state.hero.y + 1.0), 3.45, u),
        lerp(state.hero.z, 1.6, u * 0.65)
      );
      fov = lerp(56, 52, u);
      roll = 0.05 * Math.sin(u * Math.PI);
    } else {
      // Smooth 180-degree orbital sweep centered on airborne triple clash (0, 3.45, 1.6)!
      // Wide vertical-safe radius keeps all 3 airborne fighters cleanly framed inside 9:16!
      const u = easeInOutCubic(invLerp(SHOTS.S5_ORBIT_START, SHOTS.S6_START, t));
      const startAng = 0.25;
      const ang = startAng + u * Math.PI;
      const rad = lerp(6.6, 6.1, Math.sin(u * Math.PI));
      const cx = 0.0;
      const cy = 3.55;
      const cz = 1.6;

      _pos.set(cx + Math.sin(ang) * rad, cy - 0.55 + Math.sin(u * Math.PI) * 0.75, cz + Math.cos(ang) * rad);
      _look.set(cx, cy, cz);
      fov = lerp(57, 53, Math.sin(u * Math.PI));
      roll = Math.sin(u * Math.PI) * -0.055;
    }
  } else if (t < SHOTS.S7_START) {
    // S6: Stark silence one-knee silhouette landing -> tight push-in -> Satu Garis Terakhir vertical split!
    const u = easeInOutCubic(invLerp(SHOTS.S6_START, FINAL_SLASH_TIME, t));
    const uPost = easeOutCubic(invLerp(FINAL_SLASH_TIME, SHOTS.S7_START, t));
    if (t < FINAL_SLASH_TIME) {
      _pos.set(lerp(0.22, 0.05, u), lerp(0.95, 1.08, u), lerp(7.7, 6.75, u));
      _look.set(0.0, lerp(1.08, 1.24, u), 2.6);
      fov = lerp(46, 40, u);
    } else {
      _pos.set(lerp(0.05, 0.35, uPost), lerp(1.08, 1.32, uPost), lerp(6.75, 7.25, uPost));
      _look.set(0.0, lerp(1.24, 1.35, uPost), 2.4);
      fov = lerp(40, 48, uPost);
    }
  } else {
    // S7: Majestic slow vertical crane-back revealing scarred rooftop, horizon & clean upper sky for title
    const u = easeInOutCubic(invLerp(SHOTS.S7_START, 48.8, t));
    _pos.set(lerp(0.35, 2.35, u), lerp(1.32, 3.65, u), lerp(7.25, 9.65, u));
    _look.set(lerp(0.0, -0.15, u), lerp(1.35, 2.45, u), lerp(2.4, 0.8, u));
    fov = lerp(48, 60, u);
  }

  // Physically damped impact camera shake (closed-form from t)
  let sx = 0;
  let sy = 0;
  for (const sh of SHAKE_EVENTS) {
    const dt = t - sh.t;
    if (dt >= 0 && dt < 0.45) {
      sx += dampedOsc(dt, 23, 0.1) * sh.amp;
      sy += dampedOsc(dt + 0.013, 19, 0.11) * sh.amp * 0.85;
    }
  }

  _pos.x += sx;
  _pos.y += sy;
  clampCameraClearance(_pos);

  camera.fov = fov;
  camera.updateProjectionMatrix();
  camera.position.copy(_pos);
  camera.lookAt(_look);
  if (Math.abs(roll) > 1e-4) {
    camera.rotateZ(roll);
  }
}
