import * as THREE from "three";
import { HEIGHT, PALETTE, WIDTH } from "./constants.js";
import { FILM_DUR, TIMELINE_EVENTS, evaluateChoreography } from "./choreography.js";
import { updateCamera } from "./camera.js";
import { createOverlay2D } from "./overlay2d.js";
import { createStickman } from "./stickman.js";
import { createWorld } from "./world.js";

const params = new URLSearchParams(window.location.search);
const showQaTimecode = params.get("qa") === "1";

const glCanvas = document.getElementById("gl");
const fxCanvas = document.getElementById("fx");
glCanvas.width = WIDTH;
glCanvas.height = HEIGHT;
fxCanvas.width = WIDTH;
fxCanvas.height = HEIGHT;

const renderer = new THREE.WebGLRenderer({
  canvas: glCanvas,
  antialias: true,
  powerPreference: "high-performance",
  preserveDrawingBuffer: true,
});
renderer.setSize(WIDTH, HEIGHT, false);
renderer.setPixelRatio(1);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(56, WIDTH / HEIGHT, 0.08, 220);

const world = createWorld(scene);
const fighters = {
  hero: createStickman("hero"),
  enemy1: createStickman("enemy1"),
  enemy2: createStickman("enemy2"),
  enemy3: createStickman("enemy3"),
};
Object.values(fighters).forEach((f) => scene.add(f.root));

// Dedicated neutral-studio Asset QA scene for window.renderAsset(asset, view)
const assetScene = new THREE.Scene();
assetScene.background = new THREE.Color(0xcbc4bb);
const assetCam = new THREE.PerspectiveCamera(42, WIDTH / HEIGHT, 0.05, 40);
const assetKey = new THREE.DirectionalLight(0xfff4e6, 2.2);
assetKey.position.set(3.5, 5.5, 4.5);
assetScene.add(assetKey);
const assetFill = new THREE.HemisphereLight(0xeef2f7, 0x7a7066, 1.05);
assetScene.add(assetFill);
const assetFloor = new THREE.Mesh(
  new THREE.CylinderGeometry(2.2, 2.2, 0.08, 32),
  new THREE.MeshStandardMaterial({ color: 0x9e978e, roughness: 0.9 })
);
assetFloor.position.y = -0.04;
assetScene.add(assetFloor);

const assetModels = {
  hero: createStickman("hero"),
  enemy1: createStickman("enemy1"),
  enemy2: createStickman("enemy2"),
  enemy3: createStickman("enemy3"),
};
Object.values(assetModels).forEach((m) => {
  m.root.visible = false;
  assetScene.add(m.root);
});

const ASSET_SHOWCASE_POSE = {
  hero: { x: 0, y: 0, z: 0, yaw: 0, crouch: 0.14, spinePitch: 0.1, spineYaw: 0.18, rArmPitch: 0.88, rArmOut: 0.34, rElbBend: 0.45, rWrX: -0.25, lArmPitch: 0.48, lArmOut: 0.35, lElbBend: 0.72, rHipPitch: 0.24, lHipPitch: -0.24, scarfEnergy: 1.2 },
  enemy1: { x: 0, y: 0, z: 0, yaw: 0, crouch: 0.24, spinePitch: 0.28, rArmPitch: 0.72, rArmOut: 0.62, rElbBend: 0.82, lArmPitch: 0.72, lArmOut: 0.62, lElbBend: 0.82, rHipPitch: 0.28, lHipPitch: -0.28 },
  enemy2: { x: 0, y: 0, z: 0, yaw: 0, crouch: 0.14, spinePitch: 0.12, rArmPitch: 0.78, rArmOut: 0.28, rElbBend: 0.72, lArmPitch: 0.96, lArmOut: 0.14, lElbBend: 0.58, rHipPitch: 0.22, lHipPitch: -0.22 },
  enemy3: { x: 0, y: 0, z: 0, yaw: 0, crouch: 0.16, spinePitch: 0.14, rArmPitch: 0.52, rArmOut: 0.38, rElbBend: 0.52, lArmPitch: 0.24, lArmOut: 0.32, lElbBend: 0.42, rHipPitch: 0.2, lHipPitch: -0.2 },
};

let overlay = null;

function collectSmearRecords(t, state) {
  if (!state.activeSmears.length) return [];
  const records = [];
  const steps = 6;
  for (const sm of state.activeSmears) {
    const span = sm.span || 0.085;
    const fObj = fighters[sm.fighter];
    const worldSamples = [];
    for (let i = 0; i < steps; i++) {
      const sampleT = Math.max(0, t - span * (1 - i / (steps - 1)));
      const st = evaluateChoreography(sampleT);
      fObj.applyPose(st[sm.fighter], sampleT);
      const pts = fObj.getWeaponWorldPoints(sm.hand);
      if (pts) worldSamples.push(pts);
    }
    // Restore fighter to exact current timestamp t
    fObj.applyPose(state[sm.fighter], t);
    records.push({ color: sm.color, width: sm.width, worldSamples });
  }
  return records;
}

window.DUR = FILM_DUR;
window.EV = TIMELINE_EVENTS;

window.render = function render(t) {
  const sec = Math.max(0, Math.min(FILM_DUR, Number(t) || 0));
  const state = evaluateChoreography(sec);

  // Update fighters at current timestamp t
  fighters.hero.applyPose(state.hero, sec);
  fighters.enemy1.applyPose(state.enemy1, sec);
  fighters.enemy2.applyPose(state.enemy2, sec);
  fighters.enemy3.applyPose(state.enemy3, sec);

  // Update camera & rooftop environment
  updateCamera(camera, sec, state);
  world.update(sec, state, camera);

  // Sample deterministic multi-frame weapon arcs in 3D before rendering
  const smearRecords = collectSmearRecords(sec, state);

  // Render WebGL2 3D scene
  renderer.render(scene, camera);

  // Composite 2D projected sakuga smears, impact flashes, frame-split & captions
  if (overlay) {
    overlay.render(sec, state, camera, smearRecords);
  }
};

window.renderAsset = function renderAsset(assetName, view = "front") {
  Object.entries(assetModels).forEach(([k, m]) => {
    m.root.visible = k === assetName;
  });
  const model = assetModels[assetName];
  if (!model) {
    throw new Error(`Unknown asset "${assetName}"`);
  }
  model.applyPose(ASSET_SHOWCASE_POSE[assetName] || {}, 1.25);

  const views = {
    front: { pos: [0, 1.05, 4.3], look: [0, 1.02, 0] },
    "three-quarter": { pos: [2.75, 1.45, 3.3], look: [0, 1.02, 0] },
    side: { pos: [4.2, 1.05, 0.05], look: [0, 1.02, 0] },
    detail: { pos: [0.65, 1.45, 1.85], look: [0, 1.38, 0] },
  };
  const v = views[view] || views.front;
  assetCam.position.set(...v.pos);
  assetCam.lookAt(...v.look);
  renderer.render(assetScene, assetCam);

  if (overlay) {
    overlay.clear();
    const ctx = fxCanvas.getContext("2d");
    ctx.save();
    ctx.fillStyle = "rgba(13, 14, 18, 0.72)";
    ctx.fillRect(32, 32, 340, 50);
    ctx.font = `700 28px "Oswald", sans-serif`;
    ctx.fillStyle = PALETTE.cssCream;
    ctx.textBaseline = "middle";
    ctx.fillText(`${assetName.toUpperCase()} — ${view.toUpperCase()}`, 48, 57);
    ctx.restore();
  }
};

async function init() {
  let transcript = { words: [] };
  try {
    const res = await fetch("./audio/transcript.json");
    if (res.ok) transcript = await res.json();
  } catch (err) {
    console.warn("Could not load transcript.json:", err);
  }
  await document.fonts.ready;
  overlay = createOverlay2D(fxCanvas, transcript, { showQaTimecode });
  // Render initial frame cleanly so GPU pipelines warm up before READY
  window.render(0);
  window.READY = true;
}

init();
