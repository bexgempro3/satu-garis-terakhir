import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { PALETTE, ROOF, clamp, dampedOsc, mulberry32 } from "./constants.js";
import { createConcreteTextures, createCrackDecalTexture, createSteelTextures } from "./textures.js";

// Dusk sun direction (low golden sun in South-West sky for dramatic shadows & S5 silhouette)
export const SUN_DIR = new THREE.Vector3(-0.46, 0.24, -0.855).normalize();

function createSkyDome() {
  const geo = new THREE.SphereGeometry(165, 36, 24);
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      uSunDir: { value: SUN_DIR.clone() },
      uZenith: { value: new THREE.Color(PALETTE.skyZenith) },
      uMid: { value: new THREE.Color(PALETTE.skyMid) },
      uHorizon: { value: new THREE.Color(PALETTE.skyHorizon) },
      uGround: { value: new THREE.Color(0x3a2a2c) },
      uSunColor: { value: new THREE.Color(0xfff1d6) },
      uTime: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uSunDir;
      uniform vec3 uZenith;
      uniform vec3 uMid;
      uniform vec3 uHorizon;
      uniform vec3 uGround;
      uniform vec3 uSunColor;
      uniform float uTime;
      varying vec3 vDir;

      void main() {
        vec3 d = normalize(vDir);
        float h = d.y;

        vec3 col;
        if (h >= 0.0) {
          float t1 = smoothstep(0.0, 0.26, h);
          float t2 = smoothstep(0.22, 0.82, h);
          col = mix(uHorizon, uMid, t1);
          col = mix(col, uZenith, t2);
        } else {
          col = mix(uHorizon * 0.85, uGround, smoothstep(0.0, -0.35, h));
        }

        // Subtle calm stretched dusk cloud bands
        float band = sin(d.x * 5.0 + d.z * 3.0 + uTime * 0.04) * 0.5 + 0.5;
        float band2 = sin(d.x * 11.0 - d.z * 7.0 - uTime * 0.025) * 0.5 + 0.5;
        float cloudMask = smoothstep(0.04, 0.22, h) * (1.0 - smoothstep(0.26, 0.55, h));
        float cloud = smoothstep(0.55, 0.92, band * 0.65 + band2 * 0.35) * cloudMask;
        col = mix(col, mix(uHorizon, uSunColor, 0.35), cloud * 0.22);

        // Low blazing dusk sun disc + Mie atmospheric halo
        float sunDot = max(dot(d, normalize(uSunDir)), 0.0);
        float haloWide = pow(sunDot, 7.0) * 0.38;
        float haloTight = pow(sunDot, 48.0) * 0.65;
        float disc = smoothstep(0.9962, 0.9982, sunDot);
        col += vec3(1.0, 0.58, 0.30) * haloWide;
        col += vec3(1.0, 0.82, 0.56) * haloTight;
        col = mix(col, uSunColor * 1.35, disc);

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.renderOrder = -10;
  return { mesh, mat };
}

function buildWaterTower(steelMat, concreteMat) {
  const grp = new THREE.Group();
  const wt = ROOF.WATER_TOWER;
  grp.position.set(wt.x, 0, wt.z);

  const legSpread = 0.95;
  const legTopSpread = 0.72;
  const plinthGeo = new RoundedBoxGeometry(0.46, 0.22, 0.46, 2, 0.03);
  const legGeo = new THREE.BoxGeometry(0.11, wt.baseH + 0.12, 0.11);

  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const plinth = new THREE.Mesh(plinthGeo, concreteMat);
      plinth.position.set(sx * legSpread, 0.11, sz * legSpread);
      plinth.castShadow = true;
      plinth.receiveShadow = true;
      grp.add(plinth);

      const leg = new THREE.Mesh(legGeo, steelMat);
      const bx = sx * legSpread;
      const bz = sz * legSpread;
      const tx = sx * legTopSpread;
      const tz = sz * legTopSpread;
      leg.position.set((bx + tx) * 0.5, wt.baseH * 0.5 + 0.12, (bz + tz) * 0.5);
      leg.rotation.z = Math.atan2(bx - tx, wt.baseH);
      leg.rotation.x = -Math.atan2(bz - tz, wt.baseH);
      leg.castShadow = true;
      leg.receiveShadow = true;
      grp.add(leg);
    }
  }

  // Horizontal tie beams & cross-braces
  const beamGeo = new THREE.BoxGeometry(legSpread * 1.9, 0.08, 0.08);
  for (const h of [1.15, 2.2, wt.baseH]) {
    const scale = 1 - (h / wt.baseH) * 0.22;
    for (const s of [-1, 1]) {
      const bx = new THREE.Mesh(beamGeo, steelMat);
      bx.scale.x = scale;
      bx.position.set(0, h, s * legSpread * scale);
      bx.castShadow = true;
      grp.add(bx);

      const bz = new THREE.Mesh(beamGeo, steelMat);
      bz.scale.x = scale;
      bz.rotation.y = Math.PI * 0.5;
      bz.position.set(s * legSpread * scale, h, 0);
      bz.castShadow = true;
      grp.add(bz);
    }
  }

  // Diagonal X-braces on front & side
  const diagLen = Math.hypot(legSpread * 1.75, 1.05);
  const diagGeo = new THREE.BoxGeometry(diagLen, 0.045, 0.045);
  for (const s of [-1, 1]) {
    for (const sign of [-1, 1]) {
      const d1 = new THREE.Mesh(diagGeo, steelMat);
      d1.position.set(0, 1.68, s * 0.82);
      d1.rotation.z = sign * 0.54;
      grp.add(d1);

      const d2 = new THREE.Mesh(diagGeo, steelMat);
      d2.position.set(s * 0.82, 1.68, 0);
      d2.rotation.y = Math.PI * 0.5;
      d2.rotation.z = sign * 0.54;
      grp.add(d2);
    }
  }

  // Platform deck & cylindrical tank (LatheGeometry with conical roof + vent cap)
  const deck = new THREE.Mesh(new THREE.CylinderGeometry(wt.radius + 0.25, wt.radius + 0.22, 0.14, 24), steelMat);
  deck.position.y = wt.baseH + 0.08;
  deck.castShadow = true;
  deck.receiveShadow = true;
  grp.add(deck);

  const pts = [
    new THREE.Vector2(0.01, 0),
    new THREE.Vector2(wt.radius, 0),
    new THREE.Vector2(wt.radius, wt.tankH),
    new THREE.Vector2(wt.radius + 0.1, wt.tankH + 0.06),
    new THREE.Vector2(0.16, wt.tankH + 0.92),
    new THREE.Vector2(0.16, wt.tankH + 1.18),
    new THREE.Vector2(0.01, wt.tankH + 1.22),
  ];
  const tank = new THREE.Mesh(new THREE.LatheGeometry(pts, 28), steelMat);
  tank.position.y = wt.baseH + 0.14;
  tank.castShadow = true;
  tank.receiveShadow = true;
  grp.add(tank);

  // Structural steel compression bands around the tank
  const bandMat = new THREE.MeshStandardMaterial({ color: 0x2a272a, roughness: 0.72, metalness: 0.7 });
  for (const frac of [0.18, 0.42, 0.68, 0.9]) {
    const band = new THREE.Mesh(new THREE.TorusGeometry(wt.radius + 0.025, 0.028, 8, 28), bandMat);
    band.rotation.x = Math.PI * 0.5;
    band.position.y = wt.baseH + 0.14 + wt.tankH * frac;
    grp.add(band);
  }

  // Downpipe running into roof slab
  const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, wt.baseH + 0.2, 12), bandMat);
  pipe.position.set(-0.35, (wt.baseH + 0.2) * 0.5, 0.35);
  pipe.castShadow = true;
  grp.add(pipe);

  return grp;
}

function buildHvacUnit(cfg, steelMat) {
  const grp = new THREE.Group();
  grp.position.set(cfg.x, 0, cfg.z);

  const darkMat = new THREE.MeshStandardMaterial({ color: 0x222024, roughness: 0.84, metalness: 0.45 });

  // Ground skid rails
  const skidGeo = new THREE.BoxGeometry(cfg.w + 0.1, 0.1, 0.14);
  for (const sz of [-cfg.d * 0.36, cfg.d * 0.36]) {
    const skid = new THREE.Mesh(skidGeo, darkMat);
    skid.position.set(0, 0.05, sz);
    skid.castShadow = true;
    skid.receiveShadow = true;
    grp.add(skid);
  }

  // Main beveled housing
  const body = new THREE.Mesh(new RoundedBoxGeometry(cfg.w, cfg.h - 0.1, cfg.d, 3, 0.045), steelMat);
  body.position.y = 0.1 + (cfg.h - 0.1) * 0.5;
  body.castShadow = true;
  body.receiveShadow = true;
  grp.add(body);

  // Side intake louver slats (facing combat arena -X)
  const slatGeo = new THREE.BoxGeometry(0.05, 0.045, cfg.d * 0.72);
  for (let i = 0; i < 6; i++) {
    const slat = new THREE.Mesh(slatGeo, darkMat);
    slat.position.set(-cfg.w * 0.5 - 0.012, 0.36 + i * 0.135, 0);
    slat.rotation.z = 0.32;
    grp.add(slat);
  }

  // Top dark fan shroud & rotating 5-blade rotor
  const shroud = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.5, 0.12, 24), darkMat);
  shroud.position.set(0, cfg.h + 0.03, 0);
  shroud.castShadow = true;
  grp.add(shroud);

  const fanGroup = new THREE.Group();
  fanGroup.position.set(0, cfg.h + 0.075, 0);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.06, 12), steelMat);
  fanGroup.add(hub);
  const bladeGeo = new THREE.BoxGeometry(0.36, 0.018, 0.13);
  for (let b = 0; b < 5; b++) {
    const piv = new THREE.Group();
    piv.rotation.y = (b / 5) * Math.PI * 2;
    const bl = new THREE.Mesh(bladeGeo, steelMat);
    bl.position.x = 0.22;
    bl.rotation.x = 0.28;
    piv.add(bl);
    fanGroup.add(piv);
  }
  grp.add(fanGroup);

  // Protective grille ring
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.022, 8, 24), steelMat);
  ring.rotation.x = Math.PI * 0.5;
  ring.position.set(0, cfg.h + 0.1, 0);
  grp.add(ring);

  // Side conduit duct dropping to roof
  const duct = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.78, 0.24), steelMat);
  duct.position.set(cfg.w * 0.5 + 0.12, 0.39, -0.2);
  duct.castShadow = true;
  grp.add(duct);

  return { group: grp, fan: fanGroup };
}

function buildBulkhead(concreteWallMat, steelMat) {
  const b = ROOF.BULKHEAD;
  const w = b.maxX - b.minX;
  const d = b.maxZ - b.minZ;
  const cx = (b.minX + b.maxX) * 0.5;
  const cz = (b.minZ + b.maxZ) * 0.5;

  const grp = new THREE.Group();
  grp.position.set(cx, 0, cz);

  // Main brutalist concrete structure
  const shell = new THREE.Mesh(new RoundedBoxGeometry(w, b.h, d, 3, 0.05), concreteWallMat);
  shell.position.y = b.h * 0.5;
  shell.castShadow = true;
  shell.receiveShadow = true;
  grp.add(shell);

  // Overhanging concrete roof cornice cap
  const cap = new THREE.Mesh(new RoundedBoxGeometry(w + 0.24, 0.18, d + 0.24, 2, 0.03), concreteWallMat);
  cap.position.y = b.h + 0.06;
  cap.castShadow = true;
  cap.receiveShadow = true;
  grp.add(cap);

  // Recessed steel fire door on +X face (facing combat arena)
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x2b282b, roughness: 0.75, metalness: 0.65 });
  const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.16, 1.18), frameMat);
  doorFrame.position.set(w * 0.5 + 0.015, 1.08, 0.65);
  doorFrame.castShadow = true;
  grp.add(doorFrame);

  const doorPanel = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.04, 1.02), steelMat);
  doorPanel.position.set(w * 0.5 + 0.055, 1.04, 0.65);
  doorPanel.receiveShadow = true;
  grp.add(doorPanel);

  const handle = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.62), frameMat);
  handle.position.set(w * 0.5 + 0.11, 1.02, 0.65);
  grp.add(handle);

  // Exhaust vent box on south face (+Z)
  const vent = new THREE.Mesh(new RoundedBoxGeometry(0.95, 0.68, 0.2, 2, 0.025), steelMat);
  vent.position.set(0.15, 1.85, d * 0.5 + 0.08);
  vent.castShadow = true;
  grp.add(vent);

  // Vertical steel conduit pipe + wall clamps on +X wall
  const conduit = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, b.h - 0.15, 10), frameMat);
  conduit.position.set(w * 0.5 + 0.07, b.h * 0.5, -1.25);
  conduit.castShadow = true;
  grp.add(conduit);

  // Warm bulkhead cage sconce lamp (subtle muted dusk tungsten glow)
  const lampGlassMat = new THREE.MeshStandardMaterial({
    color: 0xffd19a,
    emissive: 0xe68842,
    emissiveIntensity: 1.35,
    roughness: 0.35,
  });
  const sconce = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), lampGlassMat);
  sconce.position.set(w * 0.5 + 0.09, 2.38, 0.65);
  grp.add(sconce);

  return grp;
}

function buildSafetyRailing(steelMat) {
  const r = ROOF.RAILING;
  const grp = new THREE.Group();
  const postMat = steelMat;

  // Fixed stanchions outside the S2 impact span (z in [1.9, 4.7] is deformable)
  const zPosts = [-1.6, 0.1, 1.85, 4.75, 6.65, 8.6];
  const postGeo = new THREE.CylinderGeometry(0.032, 0.036, r.h, 10);
  const footGeo = new THREE.BoxGeometry(0.14, 0.04, 0.14);

  for (const zp of zPosts) {
    const p = new THREE.Mesh(postGeo, postMat);
    p.position.set(r.x, r.h * 0.5, zp);
    p.castShadow = true;
    grp.add(p);

    const ft = new THREE.Mesh(footGeo, postMat);
    ft.position.set(r.x, 0.02, zp);
    grp.add(ft);
  }

  // Static rail segments (north & south of impact bay)
  const addRailSpan = (z0, z1) => {
    const len = z1 - z0;
    const zc = (z0 + z1) * 0.5;
    for (const ry of [0.56, r.h - 0.04]) {
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, len, 10), postMat);
      bar.rotation.x = Math.PI * 0.5;
      bar.position.set(r.x, ry, zc);
      bar.castShadow = true;
      grp.add(bar);
    }
  };
  addRailSpan(-1.6, 1.85);
  addRailSpan(4.75, 8.6);

  // Deformable S2 impact bay (segmented bars + central stanchion that bows outward on hit!)
  const impactSpan = new THREE.Group();
  const midPost = new THREE.Mesh(postGeo, postMat);
  midPost.position.set(r.x, r.h * 0.5, 3.3);
  midPost.castShadow = true;
  impactSpan.add(midPost);

  const segCount = 8;
  const segLen = (4.75 - 1.85) / segCount;
  const impactBars = [];
  for (const ry of [0.56, r.h - 0.04]) {
    for (let i = 0; i < segCount; i++) {
      const z0 = 1.85 + i * segLen;
      const z1 = z0 + segLen;
      const mesh = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, segLen + 0.02, 10), postMat);
      mesh.rotation.x = Math.PI * 0.5;
      mesh.position.set(r.x, ry, (z0 + z1) * 0.5);
      mesh.castShadow = true;
      impactSpan.add(mesh);
      impactBars.push({ mesh, zMid: (z0 + z1) * 0.5, ry });
    }
  }
  grp.add(impactSpan);

  function setBend(amount, vib) {
    // amount: permanent plastic bend [0..1], vib: transient oscillation
    const dispCenter = amount * 0.38 + vib * 0.11;
    midPost.position.x = r.x + dispCenter;
    midPost.rotation.z = -(amount * 0.28 + vib * 0.14);
    for (const b of impactBars) {
      const u = clamp((b.zMid - 1.85) / (4.75 - 1.85), 0, 1);
      const profile = Math.sin(u * Math.PI);
      const slope = Math.cos(u * Math.PI) * Math.PI / (4.75 - 1.85);
      b.mesh.position.x = r.x + dispCenter * profile;
      b.mesh.rotation.y = Math.atan(dispCenter * slope);
    }
  }

  return { group: grp, setBend };
}

function buildDistantSkyline() {
  const rng = mulberry32(8811);
  const group = new THREE.Group();
  const towerCount = 44;
  const geo = new THREE.BoxGeometry(1, 1, 1);

  // Architectural brutalist concrete band texture for distant towers
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 256;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#3f383f";
  ctx.fillRect(0, 0, 128, 256);
  for (let y = 8; y < 256; y += 16) {
    ctx.fillStyle = "rgba(22, 18, 24, 0.42)";
    ctx.fillRect(0, y, 128, 5);
    ctx.fillStyle = "rgba(110, 96, 102, 0.14)";
    ctx.fillRect(0, y + 5, 128, 2);
  }
  const bTex = new THREE.CanvasTexture(c);
  bTex.wrapS = THREE.RepeatWrapping;
  bTex.wrapT = THREE.RepeatWrapping;
  bTex.repeat.set(1, 3);
  bTex.colorSpace = THREE.SRGBColorSpace;

  const mat = new THREE.MeshStandardMaterial({
    map: bTex,
    color: 0xffffff,
    roughness: 0.94,
    metalness: 0.04,
  });

  const inst = new THREE.InstancedMesh(geo, mat, towerCount);
  const crownInst = new THREE.InstancedMesh(geo, mat, towerCount);
  const spireGeo = new THREE.CylinderGeometry(0.08, 0.16, 1, 6);
  const spireInst = new THREE.InstancedMesh(spireGeo, mat, towerCount);

  const dummy = new THREE.Object3D();
  const color = new THREE.Color();

  const sunAzimuth = Math.atan2(SUN_DIR.z, SUN_DIR.x);
  for (let i = 0; i < towerCount; i++) {
    const angle = (i / towerCount) * Math.PI * 2 + (rng() - 0.5) * 0.11;
    const dist = 38 + rng() * 68;
    const w = 6.2 + rng() * 9.8;
    const d = 6.2 + rng() * 9.8;
    // Open a scenic low-rise canyon along sunset sun azimuth so silhouettes read cleanly against dusk sky!
    let angDiff = Math.abs(((angle - sunAzimuth + Math.PI) % (Math.PI * 2)) - Math.PI);
    const inSunCorridor = angDiff < 0.48;
    const h = inSunCorridor ? 16 + rng() * 14 : 21 + rng() * 38;
    const baseBelow = -26;
    const rotY = (rng() - 0.5) * 0.42;
    const px = Math.cos(angle) * dist;
    const pz = Math.sin(angle) * dist;
    const topY = baseBelow + h;

    dummy.position.set(px, baseBelow + h * 0.5, pz);
    dummy.scale.set(w, h, d);
    dummy.rotation.set(0, rotY, 0);
    dummy.updateMatrix();
    inst.setMatrixAt(i, dummy.matrix);

    // Stepped brutalist penthouse setback crown
    const ch = 2.2 + rng() * 5.0;
    dummy.position.set(px, topY + ch * 0.5, pz);
    dummy.scale.set(w * 0.62, ch, d * 0.62);
    dummy.updateMatrix();
    crownInst.setMatrixAt(i, dummy.matrix);

    // Tall spire / communication mast on alternating towers
    const hasSpire = rng() > 0.45;
    const sh = hasSpire ? 5.5 + rng() * 9.0 : 0.01;
    dummy.position.set(px, topY + ch + sh * 0.5, pz);
    dummy.scale.set(1, sh, 1);
    dummy.updateMatrix();
    spireInst.setMatrixAt(i, dummy.matrix);

    const shade = 0.72 + rng() * 0.42;
    color.setRGB(shade, shade * 0.94, shade * 0.96);
    inst.setColorAt(i, color);
    crownInst.setColorAt(i, color);
  }
  inst.instanceMatrix.needsUpdate = true;
  crownInst.instanceMatrix.needsUpdate = true;
  spireInst.instanceMatrix.needsUpdate = true;
  if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
  if (crownInst.instanceColor) crownInst.instanceColor.needsUpdate = true;
  group.add(inst, crownInst, spireInst);
  return group;
}

function buildDebrisSystem() {
  const maxChunks = 76;
  const geo = new THREE.DodecahedronGeometry(0.085, 0);
  const mat = new THREE.MeshStandardMaterial({
    color: 0x6f6962,
    roughness: 0.92,
    metalness: 0.02,
  });
  const inst = new THREE.InstancedMesh(geo, mat, maxChunks);
  inst.castShadow = true;
  inst.receiveShadow = true;
  inst.frustumCulled = false;

  const rng = mulberry32(4409);
  const specs = Array.from({ length: maxChunks }, (_, i) => ({
    burstIdx: i % 4, // 0,1,2 = S1 landings; 3 = S3 heavy cleaver slam
    ang: rng() * Math.PI * 2,
    speed: 1.4 + rng() * 3.8,
    vy: 2.2 + rng() * 4.4,
    scale: 0.45 + rng() * 1.15,
    rx: (rng() - 0.5) * 14,
    ry: (rng() - 0.5) * 14,
    rz: (rng() - 0.5) * 14,
  }));

  const dummy = new THREE.Object3D();

  function update(t, bursts) {
    const g = 14.5;
    for (let i = 0; i < maxChunks; i++) {
      const s = specs[i];
      const b = bursts[s.burstIdx];
      if (!b || t < b.t) {
        dummy.scale.set(0, 0, 0);
        dummy.position.set(0, -10, 0);
        dummy.updateMatrix();
        inst.setMatrixAt(i, dummy.matrix);
        continue;
      }
      const dt = t - b.t;
      // Single parabolic flight + damped bounce + grounded settle
      const flightT = (2 * s.vy) / g;
      let y = 0.04;
      let horizDist = 0;
      let rotT = dt;
      if (dt <= flightT) {
        y = 0.05 + s.vy * dt - 0.5 * g * dt * dt;
        horizDist = s.speed * dt;
      } else {
        const dt2 = dt - flightT;
        const vy2 = s.vy * 0.34;
        const flightT2 = (2 * vy2) / g;
        if (dt2 <= flightT2) {
          y = 0.04 + vy2 * dt2 - 0.5 * g * dt2 * dt2;
          horizDist = s.speed * flightT + s.speed * 0.42 * dt2;
        } else {
          y = 0.035;
          horizDist = s.speed * flightT + s.speed * 0.42 * flightT2;
          rotT = flightT + flightT2;
        }
      }

      const px = clamp(b.x + Math.cos(s.ang) * horizDist, -ROOF.HALF_W + 0.65, ROOF.HALF_W - 0.65);
      const pz = clamp(b.z + Math.sin(s.ang) * horizDist, -ROOF.HALF_D + 0.65, ROOF.HALF_D - 0.65);

      dummy.position.set(px, Math.max(0.032, y), pz);
      dummy.rotation.set(s.rx * rotT, s.ry * rotT, s.rz * rotT);
      const fadeOut = dt > 12 ? clamp(1 - (dt - 12) / 3, 0, 1) : 1;
      const sc = s.scale * fadeOut;
      dummy.scale.set(sc, sc * 0.72, sc * 0.9);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    }
    inst.instanceMatrix.needsUpdate = true;
  }

  return { mesh: inst, update };
}

function buildWindDust() {
  const count = 115;
  // Soft feathered radial glow mote texture (never hard rectangular bars!)
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext("2d");
  const g = ctx.createRadialGradient(32, 32, 1, 32, 32, 30);
  g.addColorStop(0, "rgba(255, 228, 190, 0.95)");
  g.addColorStop(0.35, "rgba(255, 200, 148, 0.45)");
  g.addColorStop(1, "rgba(255, 190, 140, 0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;

  const geo = new THREE.PlaneGeometry(0.055, 0.055);
  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    opacity: 0.62,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const inst = new THREE.InstancedMesh(geo, mat, count);
  inst.frustumCulled = false;

  const rng = mulberry32(9102);
  const motes = Array.from({ length: count }, () => ({
    x0: (rng() - 0.5) * 18,
    y0: 0.35 + rng() * 5.6,
    z0: (rng() - 0.5) * 24,
    spd: 1.3 + rng() * 2.2,
    phase: rng() * Math.PI * 2,
    sc: 0.45 + rng() * 0.95,
  }));

  const dummy = new THREE.Object3D();
  const _p = new THREE.Vector3();
  function update(windTime, camera) {
    for (let i = 0; i < count; i++) {
      const m = motes[i];
      const wrap = (val, span) => ((((val + span * 0.5) % span) + span) % span) - span * 0.5;
      const x = wrap(m.x0 + windTime * m.spd * 0.95, 18);
      const z = wrap(m.z0 + windTime * m.spd * 0.45, 24);
      const y = m.y0 + Math.sin(windTime * 1.4 + m.phase) * 0.24;
      _p.set(x, y, z);
      // Fade/shrink dust motes that drift too close to the lens
      const camDist = _p.distanceTo(camera.position);
      const nearAtten = clamp((camDist - 2.2) / 2.0, 0, 1);
      dummy.position.copy(_p);
      dummy.quaternion.copy(camera.quaternion);
      const s = m.sc * nearAtten;
      dummy.scale.set(s * 1.35, s * 0.72, 1);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    }
    inst.instanceMatrix.needsUpdate = true;
  }

  return { mesh: inst, update };
}

export function createWorld(scene) {
  scene.fog = new THREE.FogExp2(PALETTE.fogColor, 0.0135);

  const sky = createSkyDome();
  scene.add(sky.mesh);

  // 3-point dusk lighting rig (1 shadow-casting low sunset key + hemisphere fill + rim)
  const sunLight = new THREE.DirectionalLight(PALETTE.sunKey, 2.85);
  sunLight.position.copy(SUN_DIR).multiplyScalar(32);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.left = -13;
  sunLight.shadow.camera.right = 13;
  sunLight.shadow.camera.top = 14;
  sunLight.shadow.camera.bottom = -14;
  sunLight.shadow.camera.near = 6;
  sunLight.shadow.camera.far = 65;
  sunLight.shadow.bias = -0.0004;
  sunLight.shadow.normalBias = 0.025;
  scene.add(sunLight);

  const hemiLight = new THREE.HemisphereLight(0x5d729c, 0x4c403a, 0.95);
  scene.add(hemiLight);

  const rimLight = new THREE.DirectionalLight(0xffb480, 0.72);
  rimLight.position.set(14, 7, 16);
  scene.add(rimLight);

  // Procedural PBR materials
  const slabTex = createConcreteTextures(101, { repeatX: 4, repeatY: 6, tint: [138, 132, 124] });
  const wallTex = createConcreteTextures(142, { repeatX: 2, repeatY: 1, tint: [110, 105, 100] });
  const steelTex = createSteelTextures(202);
  const crackTex = createCrackDecalTexture(303);

  const concreteFloorMat = new THREE.MeshStandardMaterial({
    map: slabTex.map,
    bumpMap: slabTex.bumpMap,
    bumpScale: 0.024,
    roughnessMap: slabTex.roughnessMap,
    roughness: 0.91,
    metalness: 0.02,
  });

  const concreteWallMat = new THREE.MeshStandardMaterial({
    map: wallTex.map,
    bumpMap: wallTex.bumpMap,
    bumpScale: 0.028,
    roughnessMap: wallTex.roughnessMap,
    roughness: 0.92,
    metalness: 0.02,
  });

  const copingMat = new THREE.MeshStandardMaterial({
    color: 0x79736b,
    bumpMap: wallTex.bumpMap,
    bumpScale: 0.015,
    roughness: 0.88,
    metalness: 0.03,
  });

  const steelMat = new THREE.MeshStandardMaterial({
    map: steelTex.map,
    bumpMap: steelTex.bumpMap,
    bumpScale: 0.018,
    roughnessMap: steelTex.roughnessMap,
    roughness: 0.65,
    metalness: 0.62,
  });

  const stageGroup = new THREE.Group();
  scene.add(stageGroup);

  // Main rooftop slab (top surface strictly at y = 0.0)
  const deck = new THREE.Mesh(new THREE.BoxGeometry(ROOF.W, 2.4, ROOF.D), concreteFloorMat);
  deck.position.set(0, -1.2, 0);
  deck.receiveShadow = true;
  stageGroup.add(deck);

  // Lower building tower shaft dropping below the roof edge
  const shaft = new THREE.Mesh(new THREE.BoxGeometry(ROOF.W - 0.25, 28, ROOF.D - 0.25), concreteWallMat);
  shaft.position.set(0, -16.4, 0);
  stageGroup.add(shaft);

  // Perimeter parapet walls (north parapet at z=+10.79 is low lip h=0.22 so brink drop feels dramatic & visible!)
  const addParapet = (x, z, w, h, d) => {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), concreteWallMat);
    wall.position.set(x, h * 0.5, z);
    wall.castShadow = true;
    wall.receiveShadow = true;
    stageGroup.add(wall);

    const coping = new THREE.Mesh(new RoundedBoxGeometry(w + 0.08, 0.09, d + 0.08, 2, 0.02), copingMat);
    coping.position.set(x, h + 0.03, z);
    coping.castShadow = true;
    coping.receiveShadow = true;
    stageGroup.add(coping);
  };

  // West, East (partial south/north), South (back), and low dramatic North curb edge
  addParapet(-ROOF.HALF_W + ROOF.PARAPET_T * 0.5, 0, ROOF.PARAPET_T, ROOF.PARAPET_H, ROOF.D);
  addParapet(ROOF.HALF_W - ROOF.PARAPET_T * 0.5, -6.4, ROOF.PARAPET_T, ROOF.PARAPET_H, 9.2);
  addParapet(0, -ROOF.HALF_D + ROOF.PARAPET_T * 0.5, ROOF.W, ROOF.PARAPET_H, ROOF.PARAPET_T);
  // Dramatic low concrete brink curb on North edge (z = +10.79) for S4 heel-on-the-edge macro shot!
  addParapet(0, ROOF.HALF_D - ROOF.PARAPET_T * 0.5, ROOF.W, 0.24, ROOF.PARAPET_T);

  // Rooftop structures
  const bulkhead = buildBulkhead(concreteWallMat, steelMat);
  stageGroup.add(bulkhead);

  const hvac1 = buildHvacUnit(ROOF.HVAC_1, steelMat);
  const hvac2 = buildHvacUnit(ROOF.HVAC_2, steelMat);
  stageGroup.add(hvac1.group, hvac2.group);

  const waterTower = buildWaterTower(steelMat, concreteWallMat);
  stageGroup.add(waterTower);

  const railing = buildSafetyRailing(steelMat);
  stageGroup.add(railing.group);

  const skyline = buildDistantSkyline();
  stageGroup.add(skyline);

  // Ground impact crack decals (+0.008m offset + polygonOffset to guarantee zero Z-fighting)
  const crackDecals = [];
  const crackGeo = new THREE.PlaneGeometry(2.3, 2.3);
  for (let i = 0; i < 4; i++) {
    const cMat = new THREE.MeshStandardMaterial({
      map: crackTex,
      transparent: true,
      opacity: 0.92,
      roughness: 0.95,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const m = new THREE.Mesh(crackGeo, cMat);
    m.rotation.x = -Math.PI * 0.5;
    m.position.set(0, 0.008, 0);
    m.visible = false;
    stageGroup.add(m);
    crackDecals.push(m);
  }

  // S4 Macro Parapet Pebble
  const pebble = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.036, 0),
    new THREE.MeshStandardMaterial({ color: 0x5c5752, roughness: 0.92 })
  );
  pebble.castShadow = true;
  pebble.position.set(0.28, 0.365, 10.62);
  stageGroup.add(pebble);

  const debris = buildDebrisSystem();
  stageGroup.add(debris.mesh);

  const dust = buildWindDust();
  stageGroup.add(dust.mesh);

  function update(t, state, camera) {
    sky.mat.uniforms.uTime.value = t;
    const wTime = state.windTime ?? t;

    // Continuous HVAC fan rotation (slows cleanly in bullet-time)
    hvac1.fan.rotation.y = wTime * 4.8;
    hvac2.fan.rotation.y = -wTime * 4.2 + 0.7;

    // Railing bend & damped oscillation from S2 throw impact
    const railHitT = state.railingHitTime ?? 999;
    if (t >= railHitT) {
      const dt = t - railHitT;
      const bend = clamp(dt / 0.14, 0, 1);
      const vib = dampedOsc(dt, 14, 0.24);
      railing.setBend(bend, vib);
    } else {
      railing.setBend(0, 0);
    }

    // Update impact crack decals & concrete debris bursts
    const bursts = state.impacts || [];
    for (let i = 0; i < crackDecals.length; i++) {
      const b = bursts[i];
      const decal = crackDecals[i];
      if (!b || t < b.t) {
        decal.visible = false;
      } else {
        decal.visible = true;
        const grow = clamp((t - b.t) / 0.1, 0, 1);
        const s = (b.radius || 1.0) * (0.35 + 0.65 * grow);
        decal.position.set(b.x, 0.008, b.z);
        decal.rotation.z = b.rot || i * 1.1;
        decal.scale.set(s, s, 1);
      }
    }
    debris.update(t, bursts);

    // S4 parapet pebble roll & drop off north edge
    const pebT = state.pebbleDropTime ?? 999;
    if (t < pebT) {
      pebble.visible = true;
      pebble.position.set(0.26, 0.36, 10.66);
      pebble.rotation.set(0.4, 0.8, 0.2);
    } else {
      const dt = t - pebT;
      if (dt < 0.38) {
        const u = dt / 0.38;
        pebble.visible = true;
        pebble.position.set(0.26 + u * 0.06, 0.36, 10.66 + u * 0.36);
        pebble.rotation.x = 0.4 + u * 5.2;
      } else if (dt < 2.2) {
        const fdt = dt - 0.38;
        pebble.visible = true;
        pebble.position.set(0.32 + fdt * 0.18, 0.36 - 0.5 * 9.8 * fdt * fdt, 11.02 + fdt * 0.62);
        pebble.rotation.x = 5.6 + fdt * 11.0;
      } else {
        pebble.visible = false;
      }
    }

    dust.update(wTime, camera);
  }

  return {
    stageGroup,
    sunLight,
    hemiLight,
    rimLight,
    update,
  };
}
