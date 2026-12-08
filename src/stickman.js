import * as THREE from "three";
import { PALETTE, clamp, mulberry32 } from "./constants.js";
import { SUN_DIR } from "./world.js";

/**
 * Sumi-ink material with subtle warm sunset Fresnel rim so dark ink silhouettes separate crisply.
 */
function createInkMaterial(baseHex, rimHex, rimStrength = 0.58) {
  const mat = new THREE.MeshStandardMaterial({
    color: baseHex,
    roughness: 0.85,
    metalness: 0.05,
  });
  const rimCol = new THREE.Color(rimHex);
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uRimColor = { value: rimCol };
    shader.uniforms.uRimStrength = { value: rimStrength };
    shader.uniforms.uSunDir = { value: SUN_DIR.clone() };
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
         uniform vec3 uRimColor;
         uniform float uRimStrength;
         uniform vec3 uSunDir;`
      )
      .replace(
        "#include <dithering_fragment>",
        `
         vec3 viewN = normalize(normal);
         vec3 viewV = normalize(vViewPosition);
         float fres = pow(1.0 - clamp(abs(dot(viewN, viewV)), 0.0, 1.0), 2.8);
         vec3 sunV = normalize((viewMatrix * vec4(uSunDir, 0.0)).xyz);
         float sunBias = 0.30 + 0.70 * clamp(dot(viewN, sunV) * 0.5 + 0.5, 0.0, 1.0);
         gl_FragColor.rgb += uRimColor * fres * uRimStrength * sunBias;
         #include <dithering_fragment>
        `
      );
  };
  return mat;
}

/**
 * Seamless organic calligraphy-brush limb (pivot at y=0, extends to y=-length with spherical caps).
 */
function createBrushLimbGeometry(length, rTop, rMid, rBot) {
  const pts = [];
  const capSteps = 5;
  for (let i = 0; i <= capSteps; i++) {
    const a = (i / capSteps) * (Math.PI * 0.5);
    pts.push(new THREE.Vector2(Math.max(0.001, Math.sin(a) * rTop), Math.cos(a) * rTop));
  }
  const shaftSteps = 8;
  for (let i = 1; i <= shaftSteps; i++) {
    const u = i / shaftSteps;
    const bell = Math.sin(u * Math.PI);
    const r = rTop * (1 - u) + rBot * u + (rMid - (rTop + rBot) * 0.5) * bell;
    pts.push(new THREE.Vector2(Math.max(0.003, r), -u * length));
  }
  for (let i = 1; i <= capSteps; i++) {
    const a = (i / capSteps) * (Math.PI * 0.5);
    pts.push(new THREE.Vector2(Math.max(0.001, Math.cos(a) * rBot), -length - Math.sin(a) * rBot));
  }
  return new THREE.LatheGeometry(pts, 14);
}

/**
 * Sleek organic stickman torso (pivot at pelvis y=0, extends up to y=length).
 */
function createTorsoGeometry(length, rHip, rWaist, rChest) {
  const pts = [
    new THREE.Vector2(0.002, -rHip * 0.85),
    new THREE.Vector2(rHip, 0.0),
    new THREE.Vector2(rWaist, length * 0.36),
    new THREE.Vector2(rChest * 0.94, length * 0.76),
    new THREE.Vector2(rChest, length * 0.94),
    new THREE.Vector2(rChest * 0.62, length + 0.02),
    new THREE.Vector2(0.002, length + 0.06),
  ];
  return new THREE.LatheGeometry(pts, 16);
}

/**
 * Expressive sculpted stickman head (pivot cleanly at neck top y=0).
 */
function createHeadGeometry(rx, ry) {
  const pts = [];
  const steps = 14;
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const a = u * Math.PI;
    const chinTaper = 0.88 + 0.16 * Math.sin(u * Math.PI * 0.85);
    const r = Math.max(0.002, Math.sin(a) * rx * chinTaper);
    const y = (1 - Math.cos(a)) * ry;
    pts.push(new THREE.Vector2(r, y));
  }
  return new THREE.LatheGeometry(pts, 18);
}

/**
 * Sculpted flat-sole stickman foot extending forward along +Z (sole bottom at y = -footH).
 */
function createFootGeometry(len, width, height) {
  const sh = new THREE.Shape();
  sh.moveTo(-len * 0.22, -height);
  sh.lineTo(len * 0.78, -height);
  sh.quadraticCurveTo(len * 0.85, -height * 0.35, len * 0.65, -height * 0.15);
  sh.lineTo(len * 0.12, height * 0.25);
  sh.quadraticCurveTo(-len * 0.22, height * 0.15, -len * 0.22, -height);
  const geo = new THREE.ExtrudeGeometry(sh, {
    depth: width,
    bevelEnabled: true,
    bevelSize: 0.009,
    bevelThickness: 0.009,
    bevelSegments: 2,
  });
  // Rotate so shape +X maps to local +Z (forward toe), thickness centered on X
  geo.rotateY(-Math.PI * 0.5);
  geo.translate(width * 0.5, 0, 0);
  return geo;
}

/**
 * Hero sleek wrapped vermilion scarf (tight double-wrap cloth muffler + 2 wide tapered silk-ink tails).
 */
function createScarfAssembly() {
  const grp = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color: PALETTE.vermilion,
    roughness: 0.88,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });

  // Two sleek overlapping angled cloth wraps hugging neck & clavicle (no puffy donut!)
  const wrap1 = new THREE.Mesh(new THREE.TorusGeometry(0.078, 0.024, 10, 22), mat);
  wrap1.rotation.set(Math.PI * 0.5 + 0.14, 0, 0.12);
  wrap1.scale.set(1.12, 1.04, 0.92);
  wrap1.position.set(0, 0.012, 0.008);
  wrap1.castShadow = true;
  grp.add(wrap1);

  const wrap2 = new THREE.Mesh(new THREE.TorusGeometry(0.084, 0.021, 10, 22), mat);
  wrap2.rotation.set(Math.PI * 0.5 - 0.16, 0, -0.1);
  wrap2.scale.set(1.16, 1.06, 0.86);
  wrap2.position.set(0, -0.015, 0.005);
  wrap2.castShadow = true;
  grp.add(wrap2);

  // Tapered knot fold tucked behind left shoulder
  const knot = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 8), mat);
  knot.scale.set(1.15, 0.85, 1.3);
  knot.position.set(-0.03, 0.0, -0.078);
  grp.add(knot);

  const makeRibbon = (segCount, length, wStart, wMid, wEnd) => {
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array((segCount + 1) * 2 * 3);
    const indices = [];
    for (let i = 0; i < segCount; i++) {
      const a = i * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      indices.push(a, c, b, b, c, d);
    }
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setIndex(indices);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = true;
    mesh.frustumCulled = false;
    grp.add(mesh);
    return { geo, pos, segCount, length, wStart, wMid, wEnd };
  };

  const tailMain = makeRibbon(14, 1.62, 0.072, 0.115, 0.02);
  const tailSub = makeRibbon(10, 0.98, 0.055, 0.082, 0.014);

  function update(t, localWindDir, speedFactor = 1.0) {
    const updateRibbon = (rib, phaseOff, droop, spreadX) => {
      const { pos, segCount, length, wStart, wMid, wEnd } = rib;
      for (let i = 0; i <= segCount; i++) {
        const u = i / segCount;
        const dist = u * length;
        const bell = Math.sin(u * Math.PI);
        const w = (wStart * (1 - u) + wEnd * u + (wMid - (wStart + wEnd) * 0.5) * bell) * 0.5;
        const wave1 = Math.sin(t * 7.2 - u * 5.2 + phaseOff) * (0.03 + 0.16 * u * u) * speedFactor;
        const wave2 = Math.cos(t * 10.6 - u * 7.8 + phaseOff * 1.6) * (0.015 + 0.07 * u * u);

        const cx = -0.02 + spreadX * u + localWindDir.x * dist + wave2;
        const cy = -droop * u * u + localWindDir.y * dist + wave1 * 0.65;
        const cz = -0.08 + localWindDir.z * dist + wave1 * 0.32;

        // Vertical ribbon edge so cloth reads broad and dramatic from side & front views
        const twist = 0.45 + Math.sin(t * 5.2 - u * 3.8 + phaseOff) * 0.55 * u;
        const wx = Math.cos(twist) * w;
        const wy = Math.sin(twist) * w;

        const idx = i * 6;
        pos[idx] = cx - wx;
        pos[idx + 1] = cy - wy;
        pos[idx + 2] = cz;
        pos[idx + 3] = cx + wx;
        pos[idx + 4] = cy + wy;
        pos[idx + 5] = cz;
      }
      rib.geo.attributes.position.needsUpdate = true;
      rib.geo.computeVertexNormals();
    };

    updateRibbon(tailMain, 0.0, 0.22, 0.05);
    updateRibbon(tailSub, 1.95, 0.34, -0.08);
  }

  return { group: grp, update };
}

/**
 * Weapon builders mounted cleanly inside wrist sockets (extend forward along +Z when arm reaches forward).
 */
function buildWeapon(kind) {
  const grp = new THREE.Group();
  const hiltMat = new THREE.MeshStandardMaterial({ color: 0x161417, roughness: 0.85 });
  const darkBladeMat = new THREE.MeshStandardMaterial({ color: 0x201e24, roughness: 0.38, metalness: 0.8 });
  const glintEdgeMat = new THREE.MeshStandardMaterial({
    color: 0xf4ece2,
    emissive: 0x453224,
    emissiveIntensity: 0.42,
    roughness: 0.22,
    metalness: 0.9,
  });
  const crimsonEdgeMat = new THREE.MeshStandardMaterial({
    color: PALETTE.vermilion,
    emissive: 0xaa2216,
    emissiveIntensity: 0.9,
    roughness: 0.3,
    metalness: 0.55,
  });

  const baseLocal = new THREE.Vector3(0, 0.15, 0);
  const tipLocal = new THREE.Vector3(0, 1.0, 0);

  if (kind === "bokken") {
    const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.022, 0.27, 10), hiltMat);
    hilt.position.y = -0.02;
    grp.add(hilt);

    const tsuba = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.016, 14), hiltMat);
    tsuba.position.y = 0.115;
    grp.add(tsuba);

    const sh = new THREE.Shape();
    sh.moveTo(-0.017, 0.12);
    sh.lineTo(0.022, 0.12);
    sh.quadraticCurveTo(0.052, 0.65, 0.018, 1.12);
    sh.lineTo(-0.008, 1.18);
    sh.quadraticCurveTo(0.014, 0.65, -0.017, 0.12);
    const blade = new THREE.Mesh(
      new THREE.ExtrudeGeometry(sh, { depth: 0.012, bevelEnabled: true, bevelSize: 0.003, bevelThickness: 0.003, bevelSegments: 2 }),
      darkBladeMat
    );
    blade.position.z = -0.006;
    blade.castShadow = true;
    grp.add(blade);

    const edge = new THREE.Mesh(new THREE.BoxGeometry(0.011, 0.99, 0.007), glintEdgeMat);
    edge.position.set(0.026, 0.63, 0);
    edge.rotation.z = 0.02;
    grp.add(edge);

    baseLocal.set(0, 0.15, 0);
    tipLocal.set(0.01, 1.18, 0);
  } else if (kind === "dagger") {
    const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.17, 8), hiltMat);
    grp.add(hilt);

    const sh = new THREE.Shape();
    sh.moveTo(-0.015, 0.08);
    sh.lineTo(0.026, 0.08);
    sh.quadraticCurveTo(0.068, 0.36, 0.006, 0.66);
    sh.quadraticCurveTo(0.018, 0.36, -0.015, 0.08);
    const blade = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.012, bevelEnabled: false }), darkBladeMat);
    blade.position.z = -0.006;
    blade.castShadow = true;
    grp.add(blade);

    const edge = new THREE.Mesh(new THREE.BoxGeometry(0.013, 0.52, 0.008), crimsonEdgeMat);
    edge.position.set(0.032, 0.36, 0);
    edge.rotation.z = 0.055;
    grp.add(edge);

    baseLocal.set(0, 0.1, 0);
    tipLocal.set(0.02, 0.66, 0);
  } else if (kind === "spear") {
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.02, 2.28, 10), hiltMat);
    shaft.position.y = 0.44;
    shaft.castShadow = true;
    grp.add(shaft);

    const head = new THREE.Mesh(new THREE.ConeGeometry(0.064, 0.48, 4), crimsonEdgeMat);
    head.position.y = 1.78;
    head.scale.set(0.52, 1, 1.25);
    head.castShadow = true;
    grp.add(head);

    const pennant = new THREE.Mesh(
      new THREE.PlaneGeometry(0.13, 0.52),
      new THREE.MeshStandardMaterial({ color: PALETTE.crimson, roughness: 0.9, side: THREE.DoubleSide })
    );
    pennant.position.set(0, 1.36, -0.09);
    pennant.rotation.x = 0.22;
    grp.add(pennant);

    baseLocal.set(0, 1.38, 0);
    tipLocal.set(0, 2.02, 0);
  } else if (kind === "cleaver") {
    const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.03, 0.44, 10), hiltMat);
    hilt.position.y = -0.04;
    grp.add(hilt);

    const sh = new THREE.Shape();
    sh.moveTo(-0.042, 0.18);
    sh.lineTo(0.062, 0.18);
    sh.lineTo(0.145, 1.52);
    sh.lineTo(0.055, 1.72);
    sh.lineTo(-0.072, 1.6);
    sh.lineTo(-0.042, 0.18);
    const blade = new THREE.Mesh(
      new THREE.ExtrudeGeometry(sh, { depth: 0.026, bevelEnabled: true, bevelSize: 0.005, bevelThickness: 0.005, bevelSegments: 1 }),
      darkBladeMat
    );
    blade.position.z = -0.013;
    blade.castShadow = true;
    grp.add(blade);

    const edge = new THREE.Mesh(new THREE.BoxGeometry(0.02, 1.38, 0.02), crimsonEdgeMat);
    edge.position.set(0.102, 0.86, 0);
    edge.rotation.z = -0.052;
    grp.add(edge);

    baseLocal.set(0, 0.22, 0);
    tipLocal.set(0.08, 1.72, 0);
  }

  return { group: grp, baseLocal, tipLocal };
}

function buildDissolvePool(seed) {
  const count = 68;
  const geo = new THREE.PlaneGeometry(0.19, 0.052);
  const mat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.94,
  });
  const inst = new THREE.InstancedMesh(geo, mat, count);
  inst.frustumCulled = false;
  inst.visible = false;

  const rng = mulberry32(seed);
  const items = Array.from({ length: count }, (_, i) => ({
    x0: (rng() - 0.5) * 0.45,
    y0: 0.25 + rng() * 1.5,
    z0: (rng() - 0.5) * 0.35,
    vx: 1.8 + rng() * 4.4,
    vy: (rng() - 0.32) * 3.0,
    vz: (rng() - 0.5) * 3.2,
    rx: rng() * 8,
    ry: rng() * 8,
    sc: 0.55 + rng() * 1.5,
    isRed: i % 4 === 0,
  }));

  const redCol = new THREE.Color(PALETTE.vermilion);
  const inkCol = new THREE.Color(0x120d10);
  for (let i = 0; i < count; i++) {
    inst.setColorAt(i, items[i].isRed ? redCol : inkCol);
  }
  if (inst.instanceColor) inst.instanceColor.needsUpdate = true;

  const dummy = new THREE.Object3D();
  function update(progress, windDir) {
    if (progress <= 0.001 || progress >= 1.0) {
      inst.visible = false;
      return;
    }
    inst.visible = true;
    const dt = progress * 2.25;
    const fade = 1 - clamp((progress - 0.55) / 0.45, 0, 1);
    for (let i = 0; i < count; i++) {
      const it = items[i];
      const px = it.x0 + (it.vx * 0.55 + windDir.x * 4.0) * dt;
      const py = Math.max(0.05, it.y0 + it.vy * dt + 0.35 * dt * dt);
      const pz = it.z0 + (it.vz * 0.55 + windDir.z * 2.4) * dt;
      dummy.position.set(px, py, pz);
      dummy.rotation.set(it.rx * dt, it.ry * dt, it.rx * 0.5 * dt);
      const s = it.sc * fade * clamp(progress * 8, 0, 1);
      dummy.scale.set(s * 1.55, s, 1);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    }
    inst.instanceMatrix.needsUpdate = true;
  }

  return { mesh: inst, update };
}

export const FIGHTER_PROFILES = {
  hero: {
    scale: 1.0,
    torsoW: 0.94,
    limbThick: 0.86,
    baseHex: PALETTE.sumiInk,
    rimHex: PALETTE.sunRim,
    rimStrength: 0.58,
    hasScarf: true,
    crest: "none",
    rWeapon: "bokken",
    lWeapon: null,
    seed: 11,
  },
  enemy1: {
    scale: 0.96,
    torsoW: 0.88,
    limbThick: 0.82,
    baseHex: PALETTE.enemyCore,
    rimHex: PALETTE.crimson,
    rimStrength: 0.86,
    hasScarf: false,
    crest: "spikes",
    rWeapon: "dagger",
    lWeapon: "dagger",
    seed: 22,
  },
  enemy2: {
    scale: 1.07,
    torsoW: 0.86,
    limbThick: 0.8,
    baseHex: 0x1b1216,
    rimHex: PALETTE.vermilion,
    rimStrength: 0.82,
    hasScarf: false,
    crest: "fin",
    rWeapon: "spear",
    lWeapon: null,
    seed: 33,
  },
  enemy3: {
    scale: 1.15,
    torsoW: 1.24,
    limbThick: 1.12,
    baseHex: PALETTE.enemyHeavyCore,
    rimHex: PALETTE.vermilion,
    rimStrength: 0.78,
    hasScarf: false,
    crest: "horns",
    rWeapon: "cleaver",
    lWeapon: null,
    seed: 44,
  },
};

/**
 * Factory creating a seamless, anatomically sound 3D Sumi-Ink Stickman rig.
 */
export function createStickman(profileKey) {
  const cfg = FIGHTER_PROFILES[profileKey];
  const inkMat = createInkMaterial(cfg.baseHex, cfg.rimHex, cfg.rimStrength);
  const accentMat = new THREE.MeshStandardMaterial({
    color: PALETTE.crimson,
    emissive: 0x7a1616,
    emissiveIntensity: 0.62,
    roughness: 0.55,
  });

  const s = cfg.scale;
  const lt = cfg.limbThick * s;
  const tw = cfg.torsoW * s;

  const L = {
    footH: 0.058 * s,
    thigh: 0.44 * s,
    shin: 0.44 * s,
    torso: 0.52 * s,
    neck: 0.095 * s,
    upperArm: 0.31 * s,
    forearm: 0.3 * s,
    hipHalfW: 0.088 * tw,
    shoulderHalfW: 0.145 * tw,
  };

  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const pelvis = new THREE.Group();
  pelvis.position.set(0, L.thigh + L.shin + L.footH, 0);
  bodyGroup.add(pelvis);

  // Seamless pelvis bridge connecting left & right hip sockets cleanly
  const hipBridge = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.056 * lt, L.hipHalfW * 2.0, 6, 12),
    inkMat
  );
  hipBridge.rotation.z = Math.PI * 0.5;
  hipBridge.castShadow = true;
  pelvis.add(hipBridge);

  const spine = new THREE.Group();
  pelvis.add(spine);

  const torsoMesh = new THREE.Mesh(
    createTorsoGeometry(L.torso, 0.068 * tw, 0.054 * tw, 0.096 * tw),
    inkMat
  );
  torsoMesh.castShadow = true;
  torsoMesh.receiveShadow = true;
  spine.add(torsoMesh);

  const chest = new THREE.Group();
  chest.position.set(0, L.torso, 0);
  spine.add(chest);

  // Seamless clavicle bridge spanning both shoulders so arms NEVER detach!
  const clavicle = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.048 * lt, L.shoulderHalfW * 2.0, 6, 12),
    inkMat
  );
  clavicle.rotation.z = Math.PI * 0.5;
  clavicle.position.y = -0.02 * s;
  clavicle.castShadow = true;
  chest.add(clavicle);

  // Enemy 3 organic sculpted solid ink-mantle shoulder collar (closed cleanly into torso, no hollow lip)
  if (profileKey === "enemy3") {
    const mantlePts = [
      new THREE.Vector2(0.055 * s, 0.055 * s),
      new THREE.Vector2(0.165 * s, 0.032 * s),
      new THREE.Vector2(0.245 * s, -0.045 * s),
      new THREE.Vector2(0.205 * s, -0.145 * s),
      new THREE.Vector2(0.088 * s, -0.175 * s),
      new THREE.Vector2(0.055 * s, -0.15 * s),
    ];
    const mantle = new THREE.Mesh(new THREE.LatheGeometry(mantlePts, 14), inkMat);
    mantle.scale.set(1.16, 1.0, 0.7);
    mantle.position.set(0, 0.015 * s, -0.008 * s);
    mantle.castShadow = true;
    chest.add(mantle);
  }

  // Tapered connecting neck stem (prevents floating head!)
  const neck = new THREE.Group();
  neck.position.set(0, 0.0, 0);
  chest.add(neck);

  const neckMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.036 * lt, 0.046 * lt, L.neck + 0.04 * s, 10), inkMat);
  neckMesh.position.y = L.neck * 0.5;
  neckMesh.castShadow = true;
  neck.add(neckMesh);

  const head = new THREE.Group();
  head.position.set(0, L.neck, 0);
  neck.add(head);

  const headMesh = new THREE.Mesh(createHeadGeometry(0.114 * s, 0.136 * s), inkMat);
  headMesh.castShadow = true;
  headMesh.receiveShadow = true;
  head.add(headMesh);

  if (cfg.crest === "spikes") {
    for (let k = 0; k < 3; k++) {
      const sp = new THREE.Mesh(new THREE.ConeGeometry(0.032 * s, (0.19 - k * 0.028) * s, 6), accentMat);
      sp.position.set(0, (0.22 - k * 0.04) * s, (-0.055 - k * 0.038) * s);
      sp.rotation.x = -0.78 - k * 0.25;
      head.add(sp);
    }
  } else if (cfg.crest === "fin") {
    const fin = new THREE.Mesh(new THREE.ConeGeometry(0.038 * s, 0.28 * s, 5), accentMat);
    fin.position.set(0, 0.25 * s, -0.05 * s);
    fin.rotation.x = -0.45;
    head.add(fin);
  } else if (cfg.crest === "horns") {
    for (const side of [-1, 1]) {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.03 * s, 0.22 * s, 6), accentMat);
      horn.position.set(side * 0.088 * s, 0.23 * s, 0.015 * s);
      horn.rotation.z = -side * 0.45;
      horn.rotation.x = 0.2;
      head.add(horn);
    }
  }

  if (profileKey !== "hero") {
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xff6238 });
    for (const side of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.BoxGeometry(0.036 * s, 0.014 * s, 0.018 * s), eyeMat);
      eye.position.set(side * 0.038 * s, 0.148 * s, 0.104 * s);
      eye.rotation.z = -side * 0.18;
      head.add(eye);
    }
  }

  let scarf = null;
  if (cfg.hasScarf) {
    scarf = createScarfAssembly();
    scarf.group.position.set(0, 0.028 * s, 0);
    chest.add(scarf.group);
  }

  // Arms: rotation order ZXY (abduction first, then forward flexion)
  const makeArm = (side, weaponKind) => {
    const shoulder = new THREE.Group();
    shoulder.rotation.order = "ZXY";
    shoulder.position.set(side * L.shoulderHalfW, -0.02 * s, 0);
    chest.add(shoulder);

    const upper = new THREE.Mesh(createBrushLimbGeometry(L.upperArm, 0.048 * lt, 0.044 * lt, 0.038 * lt), inkMat);
    upper.castShadow = true;
    shoulder.add(upper);

    const elbow = new THREE.Group();
    elbow.position.set(0, -L.upperArm, 0);
    shoulder.add(elbow);

    const fore = new THREE.Mesh(createBrushLimbGeometry(L.forearm, 0.038 * lt, 0.034 * lt, 0.026 * lt), inkMat);
    fore.castShadow = true;
    elbow.add(fore);

    const wrist = new THREE.Group();
    wrist.position.set(0, -L.forearm, 0);
    elbow.add(wrist);

    let weapon = null;
    if (weaponKind) {
      weapon = buildWeapon(weaponKind);
      // Forward natural combat grip: blade extends along +Z (forward) and slightly upward
      weapon.group.rotation.x = Math.PI * 0.48;
      wrist.add(weapon.group);
    }
    return { shoulder, elbow, wrist, weapon };
  };

  const lArm = makeArm(-1, cfg.lWeapon);
  const rArm = makeArm(1, cfg.rWeapon);

  // Legs
  const makeLeg = (side) => {
    const hip = new THREE.Group();
    hip.rotation.order = "YXZ";
    hip.position.set(side * L.hipHalfW, 0, 0);
    pelvis.add(hip);

    const thigh = new THREE.Mesh(createBrushLimbGeometry(L.thigh, 0.056 * lt, 0.052 * lt, 0.042 * lt), inkMat);
    thigh.castShadow = true;
    hip.add(thigh);

    const knee = new THREE.Group();
    knee.position.set(0, -L.thigh, 0);
    hip.add(knee);

    const shin = new THREE.Mesh(createBrushLimbGeometry(L.shin, 0.042 * lt, 0.036 * lt, 0.028 * lt), inkMat);
    shin.castShadow = true;
    knee.add(shin);

    const ankle = new THREE.Group();
    ankle.position.set(0, -L.shin, 0);
    knee.add(ankle);

    const foot = new THREE.Mesh(createFootGeometry(0.22 * s, 0.062 * lt, L.footH), inkMat);
    foot.castShadow = true;
    foot.receiveShadow = true;
    ankle.add(foot);

    return { hip, knee, ankle };
  };

  const lLeg = makeLeg(-1);
  const rLeg = makeLeg(1);

  const dissolvePool = buildDissolvePool(cfg.seed * 97);
  root.add(dissolvePool.mesh);

  const _tmpBase = new THREE.Vector3();
  const _tmpTip = new THREE.Vector3();
  const _tmpWind = new THREE.Vector3();

  /**
   * Apply a pure deterministic semantic pose (zero accumulated state).
   * Semantic conventions:
   * - rArmPitch / lArmPitch > 0 swings arm FORWARD & UP (+Z -> +Y)
   * - rArmOut / lArmOut > 0 abducts arm OUTWARD away from torso
   * - rElbBend / lElbBend > 0 bends forearm naturally FORWARD toward chest/face
   * - rHipPitch / lHipPitch > 0 swings leg FORWARD (+Z)
   * - rKneeBend / lKneeBend > 0 bends shin naturally BACKWARD (-Z)
   */
  function applyPose(p, t = 0) {
    root.visible = p.visible !== false;
    root.position.set(p.x || 0, p.y || 0, p.z || 0);
    root.rotation.set(p.rootPitch || 0, p.yaw || 0, p.rootRoll || 0);

    const diss = clamp(p.dissolve || 0, 0, 1);
    const bodyScale = diss > 0.01 ? clamp(1 - diss * 2.4, 0, 1) : 1;
    bodyGroup.visible = bodyScale > 0.01;
    bodyGroup.scale.set(bodyScale, bodyScale, bodyScale);

    spine.rotation.set(p.spinePitch || 0, p.spineYaw || 0, p.spineRoll || 0);
    head.rotation.set(p.headPitch || 0, p.headYaw || 0, p.headRoll || 0);

    // Arms converted cleanly to Three.js right-hand-rule rotations
    const rPitch = p.rArmPitch ?? 0.25;
    const rOut = p.rArmOut ?? 0.22;
    const rElb = clamp(p.rElbBend ?? 0.42, 0.04, 2.5);
    rArm.shoulder.rotation.set(-rPitch, p.rArmYaw || 0, rOut);
    rArm.elbow.rotation.set(-rElb, 0, 0);
    rArm.wrist.rotation.set(p.rWrX || 0, p.rWrY || 0, p.rWrZ || 0);

    const lPitch = p.lArmPitch ?? 0.18;
    const lOut = p.lArmOut ?? 0.22;
    const lElb = clamp(p.lElbBend ?? 0.38, 0.04, 2.5);
    lArm.shoulder.rotation.set(-lPitch, p.lArmYaw || 0, -lOut);
    lArm.elbow.rotation.set(-lElb, 0, 0);
    lArm.wrist.rotation.set(p.lWrX || 0, p.lWrY || 0, p.lWrZ || 0);

    // Legs with exact trigonometric pelvis height so feet stay planted flush on groundY = 0!
    const crouch = clamp(p.crouch || 0, 0, 0.45);
    const autoKnee = crouch * 1.48;
    const rHipP = (p.rHipPitch ?? 0.12) + autoKnee * 0.52;
    const rKneeB = clamp((p.rKneeBend ?? 0.06) + autoKnee, 0.02, 2.4);
    const lHipP = (p.lHipPitch ?? -0.14) + autoKnee * 0.52;
    const lKneeB = clamp((p.lKneeBend ?? 0.08) + autoKnee, 0.02, 2.4);

    rLeg.hip.rotation.set(-rHipP, p.rHipYaw || 0, p.rHipOut ?? 0.08);
    rLeg.knee.rotation.set(rKneeB, 0, 0);
    rLeg.ankle.rotation.set(rHipP - rKneeB + (p.rAnk || 0), 0, 0);

    lLeg.hip.rotation.set(-lHipP, p.lHipYaw || 0, -(p.lHipOut ?? 0.08));
    lLeg.knee.rotation.set(lKneeB, 0, 0);
    lLeg.ankle.rotation.set(lHipP - lKneeB + (p.lAnk || 0), 0, 0);

    // Exact vertical reach of lowest leg from pelvis -> sole bottom = y=0 when grounded!
    const rReach = L.thigh * Math.cos(rHipP) + L.shin * Math.cos(rHipP - rKneeB);
    const lReach = L.thigh * Math.cos(lHipP) + L.shin * Math.cos(lHipP - lKneeB);
    const groundedHipY = Math.max(rReach, lReach, 0.28 * s) + L.footH;
    pelvis.position.y = groundedHipY + (p.pelvisLift || 0);

    // Scarf local wind direction
    if (scarf) {
      const worldWindX = 0.85 - (p.vx || 0) * 0.22;
      const worldWindY = 0.14 - (p.vy || 0) * 0.14;
      const worldWindZ = 0.42 - (p.vz || 0) * 0.22;
      const cosY = Math.cos(-(p.yaw || 0));
      const sinY = Math.sin(-(p.yaw || 0));
      _tmpWind.set(
        worldWindX * cosY - worldWindZ * sinY,
        worldWindY,
        worldWindX * sinY + worldWindZ * cosY
      );
      if (_tmpWind.lengthSq() > 1e-4) _tmpWind.normalize();
      else _tmpWind.set(0, 0, -1);
      scarf.update(p.windTime ?? t, _tmpWind, p.scarfEnergy ?? 1.0);
    }

    if (diss > 0.001) {
      const cosY = Math.cos(-(p.yaw || 0));
      const sinY = Math.sin(-(p.yaw || 0));
      _tmpWind.set(0.85 * cosY - 0.45 * sinY, 0.2, 0.85 * sinY + 0.45 * cosY);
      dissolvePool.update(diss, _tmpWind);
    } else {
      dissolvePool.update(0, _tmpWind);
    }
  }

  function getWeaponWorldPoints(hand = "r") {
    const w = hand === "l" ? lArm.weapon : rArm.weapon;
    if (!w || !root.visible || !bodyGroup.visible) return null;
    root.updateMatrixWorld(true);
    _tmpBase.copy(w.baseLocal).applyMatrix4(w.group.matrixWorld);
    _tmpTip.copy(w.tipLocal).applyMatrix4(w.group.matrixWorld);
    return { base: _tmpBase.clone(), tip: _tmpTip.clone() };
  }

  return {
    root,
    pelvis,
    chest,
    head,
    rArm,
    lArm,
    rLeg,
    lLeg,
    applyPose,
    getWeaponWorldPoints,
  };
}
