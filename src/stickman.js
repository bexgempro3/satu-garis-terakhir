import * as THREE from "three";
import { PALETTE, clamp, mulberry32 } from "./constants.js";
import { SUN_DIR } from "./world.js";

/**
 * Sumi-ink material with warm sunset Fresnel rim so overlapping dark limbs stay razor-clear.
 */
function createInkMaterial(baseHex, rimHex, rimStrength = 0.62) {
  const mat = new THREE.MeshStandardMaterial({
    color: baseHex,
    roughness: 0.84,
    metalness: 0.06,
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
         float fres = pow(1.0 - clamp(abs(dot(viewN, viewV)), 0.0, 1.0), 2.5);
         vec3 sunV = normalize((viewMatrix * vec4(uSunDir, 0.0)).xyz);
         float sunBias = 0.35 + 0.65 * clamp(dot(viewN, sunV) * 0.5 + 0.5, 0.0, 1.0);
         gl_FragColor.rgb += uRimColor * fres * uRimStrength * sunBias;
         #include <dithering_fragment>
        `
      );
  };
  return mat;
}

/**
 * Sculpted organic tapered calligraphy-brush limb (pivot cleanly at y = 0, extends to y = -length).
 */
function createBrushLimbGeometry(length, rTop, rMid, rBot) {
  const pts = [];
  const capSteps = 4;
  // Rounded top cap above y = 0 so joints never show seams
  for (let i = 0; i <= capSteps; i++) {
    const a = (i / capSteps) * (Math.PI * 0.5);
    pts.push(new THREE.Vector2(Math.max(0.002, Math.sin(a) * rTop), Math.cos(a) * rTop));
  }
  // Tapered organic calligraphy shaft from y = 0 down to y = -length
  const shaftSteps = 8;
  for (let i = 1; i <= shaftSteps; i++) {
    const u = i / shaftSteps;
    const bell = Math.sin(u * Math.PI);
    const r = rTop * (1 - u) + rBot * u + (rMid - (rTop + rBot) * 0.5) * bell;
    pts.push(new THREE.Vector2(Math.max(0.004, r), -u * length));
  }
  // Rounded bottom joint cap below y = -length
  for (let i = 1; i <= capSteps; i++) {
    const a = (i / capSteps) * (Math.PI * 0.5);
    pts.push(
      new THREE.Vector2(Math.max(0.002, Math.cos(a) * rBot), -length - Math.sin(a) * rBot)
    );
  }
  return new THREE.LatheGeometry(pts, 14);
}

/**
 * Sculpted organic ink torso (pivot at pelvis y = 0, extends UP to y = length).
 */
function createTorsoGeometry(length, rHip, rWaist, rChest) {
  const pts = [
    new THREE.Vector2(0.003, -rHip * 0.8),
    new THREE.Vector2(rHip, 0.0),
    new THREE.Vector2(rWaist, length * 0.34),
    new THREE.Vector2(rChest * 0.92, length * 0.72),
    new THREE.Vector2(rChest, length * 0.92),
    new THREE.Vector2(rChest * 0.65, length),
    new THREE.Vector2(0.003, length + 0.05),
  ];
  return new THREE.LatheGeometry(pts, 16);
}

/**
 * Sculpted expressive stickman head (slight organic ovoid, pivot at chin/neck base).
 */
function createHeadGeometry(rx, ry) {
  const pts = [];
  const steps = 14;
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const a = u * Math.PI;
    const taper = 0.86 + 0.18 * Math.sin(u * Math.PI * 0.85);
    const r = Math.max(0.002, Math.sin(a) * rx * taper);
    const y = (1 - Math.cos(a)) * ry;
    pts.push(new THREE.Vector2(r, y));
  }
  return new THREE.LatheGeometry(pts, 18);
}

/**
 * Hero vermilion flowing scarf (neck wrap + 2 dynamic tapered cloth ribbons).
 */
function createScarfAssembly() {
  const grp = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color: PALETTE.vermilion,
    roughness: 0.88,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });

  // Snug collar wrap
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.044, 10, 20), mat);
  collar.rotation.x = Math.PI * 0.5;
  collar.position.set(0, 0.02, 0.01);
  collar.castShadow = true;
  grp.add(collar);

  // Knot at back of neck
  const knot = new THREE.Mesh(new THREE.DodecahedronGeometry(0.058, 1), mat);
  knot.position.set(-0.02, 0.01, -0.11);
  grp.add(knot);

  const makeRibbon = (segCount, length, wStart, wEnd) => {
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
    return { geo, pos, segCount, length, wStart, wEnd };
  };

  const tailMain = makeRibbon(12, 1.48, 0.095, 0.024);
  const tailSub = makeRibbon(9, 0.86, 0.068, 0.016);

  function update(t, localWindDir, speedFactor = 1.0) {
    const updateRibbon = (rib, phaseOff, droop, spreadX) => {
      const { pos, segCount, length, wStart, wEnd } = rib;
      for (let i = 0; i <= segCount; i++) {
        const u = i / segCount;
        const dist = u * length;
        const w = (wStart * (1 - u) + wEnd * u) * 0.5;
        const wave1 = Math.sin(t * 7.8 - u * 5.6 + phaseOff) * (0.04 + 0.16 * u * u) * speedFactor;
        const wave2 = Math.cos(t * 11.4 - u * 8.2 + phaseOff * 1.7) * (0.02 + 0.08 * u * u);
        const cx = spreadX * u + localWindDir.x * dist + wave2;
        const cy = -droop * u * u + localWindDir.y * dist + wave1 * 0.72;
        const cz = -0.11 + localWindDir.z * dist + wave1 * 0.35;

        const twist = Math.sin(t * 5.5 - u * 4.2 + phaseOff) * 0.45 * u;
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

    updateRibbon(tailMain, 0.0, 0.24, 0.04);
    updateRibbon(tailSub, 1.85, 0.36, -0.09);
  }

  return { group: grp, update };
}

/**
 * Weapon builders tailored to each fighter silhouette.
 */
function buildWeapon(kind) {
  const grp = new THREE.Group();
  const hiltMat = new THREE.MeshStandardMaterial({ color: 0x1a1719, roughness: 0.85 });
  const darkBladeMat = new THREE.MeshStandardMaterial({ color: 0x201e23, roughness: 0.42, metalness: 0.78 });
  const glintEdgeMat = new THREE.MeshStandardMaterial({
    color: 0xeae1d5,
    emissive: 0x3b2c22,
    emissiveIntensity: 0.35,
    roughness: 0.25,
    metalness: 0.88,
  });
  const crimsonEdgeMat = new THREE.MeshStandardMaterial({
    color: PALETTE.vermilion,
    emissive: 0x991f14,
    emissiveIntensity: 0.85,
    roughness: 0.32,
    metalness: 0.55,
  });

  let tipLocal = new THREE.Vector3(0, 1.0, 0);
  let baseLocal = new THREE.Vector3(0, 0.15, 0);

  if (kind === "bokken") {
    // Hero curved matte ink-blade with crisp sunset glint spine
    const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.024, 0.26, 10), hiltMat);
    hilt.position.y = -0.02;
    grp.add(hilt);

    const tsuba = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.056, 0.018, 14), hiltMat);
    tsuba.position.y = 0.11;
    grp.add(tsuba);

    // Tapered slightly curved blade via ExtrudeGeometry
    const sh = new THREE.Shape();
    sh.moveTo(-0.018, 0.12);
    sh.lineTo(0.022, 0.12);
    sh.quadraticCurveTo(0.048, 0.62, 0.016, 1.06);
    sh.lineTo(-0.008, 1.12);
    sh.quadraticCurveTo(0.012, 0.62, -0.018, 0.12);
    const blade = new THREE.Mesh(
      new THREE.ExtrudeGeometry(sh, { depth: 0.014, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 2 }),
      darkBladeMat
    );
    blade.position.z = -0.007;
    blade.castShadow = true;
    grp.add(blade);

    // Thin pale cutting edge strip
    const edge = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.94, 0.008), glintEdgeMat);
    edge.position.set(0.024, 0.60, 0);
    edge.rotation.z = 0.02;
    grp.add(edge);

    baseLocal.set(0, 0.14, 0);
    tipLocal.set(0.01, 1.12, 0);
  } else if (kind === "dagger") {
    // Enemy 1 agile curved dual-blade with crimson edge
    const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.16, 8), hiltMat);
    grp.add(hilt);

    const sh = new THREE.Shape();
    sh.moveTo(-0.016, 0.08);
    sh.lineTo(0.026, 0.08);
    sh.quadraticCurveTo(0.068, 0.34, 0.005, 0.62);
    sh.quadraticCurveTo(0.018, 0.34, -0.016, 0.08);
    const blade = new THREE.Mesh(
      new THREE.ExtrudeGeometry(sh, { depth: 0.012, bevelEnabled: false }),
      darkBladeMat
    );
    blade.position.z = -0.006;
    blade.castShadow = true;
    grp.add(blade);

    const edge = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.48, 0.009), crimsonEdgeMat);
    edge.position.set(0.032, 0.34, 0);
    edge.rotation.z = 0.06;
    grp.add(edge);

    baseLocal.set(0, 0.1, 0);
    tipLocal.set(0.02, 0.62, 0);
  } else if (kind === "spear") {
    // Enemy 2 long 2.65m spear with crimson blade & torn dark pennant
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 2.22, 10), hiltMat);
    shaft.position.y = 0.42;
    shaft.castShadow = true;
    grp.add(shaft);

    const head = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.46, 4), crimsonEdgeMat);
    head.position.y = 1.72;
    head.scale.set(0.55, 1, 1.25);
    head.castShadow = true;
    grp.add(head);

    const pennant = new THREE.Mesh(
      new THREE.PlaneGeometry(0.14, 0.48),
      new THREE.MeshStandardMaterial({ color: PALETTE.crimson, roughness: 0.9, side: THREE.DoubleSide })
    );
    pennant.position.set(0, 1.32, -0.1);
    pennant.rotation.x = 0.25;
    grp.add(pennant);

    baseLocal.set(0, 1.35, 0);
    tipLocal.set(0, 1.96, 0);
  } else if (kind === "cleaver") {
    // Enemy 3 towering brutalist cleaver-blade (1.75m)
    const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.032, 0.42, 10), hiltMat);
    hilt.position.y = -0.04;
    grp.add(hilt);

    const sh = new THREE.Shape();
    sh.moveTo(-0.045, 0.18);
    sh.lineTo(0.065, 0.18);
    sh.lineTo(0.145, 1.48);
    sh.lineTo(0.055, 1.68);
    sh.lineTo(-0.075, 1.56);
    sh.lineTo(-0.045, 0.18);
    const blade = new THREE.Mesh(
      new THREE.ExtrudeGeometry(sh, { depth: 0.028, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 1 }),
      darkBladeMat
    );
    blade.position.z = -0.014;
    blade.castShadow = true;
    grp.add(blade);

    const edge = new THREE.Mesh(new THREE.BoxGeometry(0.022, 1.34, 0.022), crimsonEdgeMat);
    edge.position.set(0.102, 0.84, 0);
    edge.rotation.z = -0.055;
    grp.add(edge);

    baseLocal.set(0, 0.2, 0);
    tipLocal.set(0.08, 1.68, 0);
  }

  return { group: grp, baseLocal, tipLocal };
}

/**
 * Deterministic ink-shatter shard pool attached to each enemy for defeat dissolves.
 */
function buildDissolvePool(seed) {
  const count = 64;
  const geo = new THREE.PlaneGeometry(0.18, 0.055);
  const mat = new THREE.MeshBasicMaterial({
    color: 0x160f12,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.92,
  });
  const inst = new THREE.InstancedMesh(geo, mat, count);
  inst.frustumCulled = false;
  inst.visible = false;

  const rng = mulberry32(seed);
  const items = Array.from({ length: count }, (_, i) => ({
    x0: (rng() - 0.5) * 0.45,
    y0: 0.2 + rng() * 1.55,
    z0: (rng() - 0.5) * 0.38,
    vx: 1.6 + rng() * 4.2,
    vy: (rng() - 0.35) * 3.1,
    vz: (rng() - 0.5) * 3.4,
    rx: rng() * 8,
    ry: rng() * 8,
    sc: 0.55 + rng() * 1.45,
    isRed: i % 5 === 0,
  }));

  const redCol = new THREE.Color(PALETTE.vermilion);
  const inkCol = new THREE.Color(0x130d10);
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
    const dt = progress * 2.2;
    const fade = 1 - clamp((progress - 0.55) / 0.45, 0, 1);
    for (let i = 0; i < count; i++) {
      const it = items[i];
      const px = it.x0 + (it.vx * 0.55 + windDir.x * 3.8) * dt;
      const py = Math.max(0.04, it.y0 + it.vy * dt + 0.35 * dt * dt);
      const pz = it.z0 + (it.vz * 0.55 + windDir.z * 2.2) * dt;
      dummy.position.set(px, py, pz);
      dummy.rotation.set(it.rx * dt, it.ry * dt, it.rx * 0.5 * dt);
      const s = it.sc * fade * clamp(progress * 8, 0, 1);
      dummy.scale.set(s * 1.5, s, 1);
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
    torsoW: 1.0,
    limbThick: 1.0,
    baseHex: PALETTE.sumiInk,
    rimHex: PALETTE.sunRim,
    rimStrength: 0.62,
    hasScarf: true,
    crest: "none",
    rWeapon: "bokken",
    lWeapon: null,
    seed: 11,
  },
  enemy1: {
    scale: 0.96,
    torsoW: 0.92,
    limbThick: 0.92,
    baseHex: PALETTE.enemyCore,
    rimHex: PALETTE.crimson,
    rimStrength: 0.92,
    hasScarf: false,
    crest: "spikes",
    rWeapon: "dagger",
    lWeapon: "dagger",
    seed: 22,
  },
  enemy2: {
    scale: 1.07,
    torsoW: 0.88,
    limbThick: 0.88,
    baseHex: 0x1b1216,
    rimHex: PALETTE.vermilion,
    rimStrength: 0.88,
    hasScarf: false,
    crest: "fin",
    rWeapon: "spear",
    lWeapon: null,
    seed: 33,
  },
  enemy3: {
    scale: 1.15,
    torsoW: 1.32,
    limbThick: 1.24,
    baseHex: PALETTE.enemyHeavyCore,
    rimHex: PALETTE.vermilion,
    rimStrength: 0.84,
    hasScarf: false,
    crest: "horns",
    rWeapon: "cleaver",
    lWeapon: null,
    seed: 44,
  },
};

/**
 * Factory creating a fully articulated 3D Sumi-Ink Stickman rig.
 */
export function createStickman(profileKey) {
  const cfg = FIGHTER_PROFILES[profileKey];
  const inkMat = createInkMaterial(cfg.baseHex, cfg.rimHex, cfg.rimStrength);
  const accentMat = new THREE.MeshStandardMaterial({
    color: PALETTE.crimson,
    emissive: 0x6e1414,
    emissiveIntensity: 0.55,
    roughness: 0.55,
  });

  const s = cfg.scale;
  const lt = cfg.limbThick * s;
  const tw = cfg.torsoW * s;

  // Segment proportions (adult stickman ~1.78m when scale=1)
  const L = {
    thigh: 0.44 * s,
    shin: 0.44 * s,
    torso: 0.52 * s,
    upperArm: 0.31 * s,
    forearm: 0.30 * s,
    hipHalfW: 0.115 * tw,
    shoulderHalfW: 0.205 * tw,
  };

  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  // Pelvis root
  const pelvis = new THREE.Group();
  pelvis.position.set(0, L.thigh + L.shin, 0);
  bodyGroup.add(pelvis);

  // Spine & Torso
  const spine = new THREE.Group();
  pelvis.add(spine);
  const torsoMesh = new THREE.Mesh(
    createTorsoGeometry(L.torso, 0.088 * tw, 0.068 * tw, 0.115 * tw),
    inkMat
  );
  torsoMesh.castShadow = true;
  torsoMesh.receiveShadow = true;
  spine.add(torsoMesh);

  // Enemy 3 heavy angular shoulder pauldrons for instant bulky silhouette read
  if (profileKey === "enemy3") {
    const pGeo = new THREE.ConeGeometry(0.14 * s, 0.28 * s, 5);
    for (const side of [-1, 1]) {
      const pauldron = new THREE.Mesh(pGeo, inkMat);
      pauldron.position.set(side * (L.shoulderHalfW + 0.03), L.torso * 0.92, 0);
      pauldron.rotation.z = -side * 1.05;
      pauldron.castShadow = true;
      spine.add(pauldron);
    }
  }

  // Chest & Neck & Head
  const chest = new THREE.Group();
  chest.position.set(0, L.torso, 0);
  spine.add(chest);

  const neck = new THREE.Group();
  neck.position.set(0, 0.04 * s, 0);
  chest.add(neck);

  const head = new THREE.Group();
  head.position.set(0, 0.04 * s, 0);
  neck.add(head);

  const headMesh = new THREE.Mesh(createHeadGeometry(0.118 * s, 0.142 * s), inkMat);
  headMesh.castShadow = true;
  headMesh.receiveShadow = true;
  head.add(headMesh);

  // Silhouette-defining enemy ink crests / glowing eye slit
  if (cfg.crest === "spikes") {
    for (let k = 0; k < 3; k++) {
      const sp = new THREE.Mesh(new THREE.ConeGeometry(0.036 * s, (0.20 - k * 0.03) * s, 6), accentMat);
      sp.position.set(0, (0.22 - k * 0.04) * s, (-0.06 - k * 0.04) * s);
      sp.rotation.x = -0.75 - k * 0.25;
      head.add(sp);
    }
  } else if (cfg.crest === "fin") {
    const fin = new THREE.Mesh(new THREE.ConeGeometry(0.042 * s, 0.30 * s, 5), accentMat);
    fin.position.set(0, 0.26 * s, -0.05 * s);
    fin.rotation.x = -0.42;
    head.add(fin);
  } else if (cfg.crest === "horns") {
    for (const side of [-1, 1]) {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.035 * s, 0.22 * s, 6), accentMat);
      horn.position.set(side * 0.095 * s, 0.24 * s, 0.02 * s);
      horn.rotation.z = -side * 0.48;
      horn.rotation.x = 0.22;
      head.add(horn);
    }
  }

  // Subtle crimson eye slit on enemies for clear facing direction
  if (profileKey !== "hero") {
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xff5a36 });
    const eye = new THREE.Mesh(new THREE.BoxGeometry(0.11 * s, 0.018 * s, 0.02 * s), eyeMat);
    eye.position.set(0, 0.155 * s, 0.106 * s);
    head.add(eye);
  }

  // Scarf on Hero
  let scarf = null;
  if (cfg.hasScarf) {
    scarf = createScarfAssembly();
    scarf.group.position.set(0, 0.03 * s, 0);
    chest.add(scarf.group);
  }

  // Arms (rotation order ZXY: abduction first, then flexion so raised poses stay natural)
  const makeArm = (side, weaponKind) => {
    const shoulder = new THREE.Group();
    shoulder.rotation.order = "ZXY";
    shoulder.position.set(side * L.shoulderHalfW, -0.02 * s, 0);
    chest.add(shoulder);

    const upper = new THREE.Mesh(createBrushLimbGeometry(L.upperArm, 0.054 * lt, 0.048 * lt, 0.042 * lt), inkMat);
    upper.castShadow = true;
    shoulder.add(upper);

    const elbow = new THREE.Group();
    elbow.position.set(0, -L.upperArm, 0);
    shoulder.add(elbow);

    const fore = new THREE.Mesh(createBrushLimbGeometry(L.forearm, 0.042 * lt, 0.038 * lt, 0.030 * lt), inkMat);
    fore.castShadow = true;
    elbow.add(fore);

    const wrist = new THREE.Group();
    wrist.position.set(0, -L.forearm, 0);
    elbow.add(wrist);

    let weapon = null;
    if (weaponKind) {
      weapon = buildWeapon(weaponKind);
      // Natural forward grip orientation (blade extends out along local +Z/-Y)
      weapon.group.rotation.x = Math.PI * 0.45;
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

    const thigh = new THREE.Mesh(createBrushLimbGeometry(L.thigh, 0.064 * lt, 0.058 * lt, 0.048 * lt), inkMat);
    thigh.castShadow = true;
    hip.add(thigh);

    const knee = new THREE.Group();
    knee.position.set(0, -L.thigh, 0);
    hip.add(knee);

    const shin = new THREE.Mesh(createBrushLimbGeometry(L.shin, 0.048 * lt, 0.042 * lt, 0.031 * lt), inkMat);
    shin.castShadow = true;
    knee.add(shin);

    const ankle = new THREE.Group();
    ankle.position.set(0, -L.shin, 0);
    knee.add(ankle);

    // Sculpted tapered brush foot so grounded stance & macro edge shot look crisp
    const foot = new THREE.Mesh(createBrushLimbGeometry(0.18 * s, 0.034 * lt, 0.032 * lt, 0.022 * lt), inkMat);
    foot.rotation.x = -Math.PI * 0.5;
    foot.position.set(0, 0.025 * s, -0.02 * s);
    foot.castShadow = true;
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
   * Apply a pure deterministic pose descriptor (zero accumulated state).
   */
  function applyPose(p, t = 0) {
    root.visible = p.visible !== false;
    root.position.set(p.x || 0, p.y || 0, p.z || 0);
    root.rotation.set(p.rootPitch || 0, p.yaw || 0, p.rootRoll || 0);

    const diss = clamp(p.dissolve || 0, 0, 1);
    const bodyScale = diss > 0.01 ? clamp(1 - diss * 2.4, 0, 1) : 1;
    bodyGroup.visible = bodyScale > 0.01;
    bodyGroup.scale.set(bodyScale, bodyScale, bodyScale);

    // Hip drop compresses knees accurately so feet stay planted on groundY
    const crouch = clamp(p.crouch || 0, 0, 0.42);
    pelvis.position.y = (L.thigh + L.shin) * (1 - crouch * 0.62) + (p.pelvisLift || 0);

    spine.rotation.set(p.spinePitch || 0, p.spineYaw || 0, p.spineRoll || 0);
    head.rotation.set(p.headPitch || 0, p.headYaw || 0, p.headRoll || 0);

    // Arms (clamped anatomically)
    rArm.shoulder.rotation.set(p.rShX || 0, p.rShY || 0, p.rShZ ?? -0.18);
    rArm.elbow.rotation.set(clamp(p.rElb ?? -0.35, -2.55, 0.05), 0, 0);
    rArm.wrist.rotation.set(p.rWrX || 0, p.rWrY || 0, p.rWrZ || 0);

    lArm.shoulder.rotation.set(p.lShX || 0, p.lShY || 0, p.lShZ ?? 0.18);
    lArm.elbow.rotation.set(clamp(p.lElb ?? -0.35, -2.55, 0.05), 0, 0);
    lArm.wrist.rotation.set(p.lWrX || 0, p.lWrY || 0, p.lWrZ || 0);

    // Legs (knee bends strictly backward >= 0)
    const autoKnee = crouch * 1.45;
    rLeg.hip.rotation.set((p.rHipX || 0) - autoKnee * 0.55, p.rHipY || 0, p.rHipZ ?? -0.06);
    rLeg.knee.rotation.set(clamp((p.rKnee || 0) + autoKnee, 0, 2.45), 0, 0);
    rLeg.ankle.rotation.set(-(p.rHipX || 0) * 0.35 - ((p.rKnee || 0) + autoKnee) * 0.45 + (p.rAnk || 0), 0, 0);

    lLeg.hip.rotation.set((p.lHipX || 0) - autoKnee * 0.55, p.lHipY || 0, p.lHipZ ?? 0.06);
    lLeg.knee.rotation.set(clamp((p.lKnee || 0) + autoKnee, 0, 2.45), 0, 0);
    lLeg.ankle.rotation.set(-(p.lHipX || 0) * 0.35 - ((p.lKnee || 0) + autoKnee) * 0.45 + (p.lAnk || 0), 0, 0);

    // Scarf local wind direction (rooftop dusk wind + velocity lag)
    if (scarf) {
      const worldWindX = 0.85 - (p.vx || 0) * 0.22;
      const worldWindY = 0.12 - (p.vy || 0) * 0.14;
      const worldWindZ = 0.45 - (p.vz || 0) * 0.22;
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

    // Dissolve ink shards (transformed cleanly into local space)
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
