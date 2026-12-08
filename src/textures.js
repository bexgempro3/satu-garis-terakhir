import * as THREE from "three";
import { mulberry32 } from "./constants.js";

function makeCanvas(size) {
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  return c;
}

function finalizeTexture(canvas, { repeatX = 1, repeatY = 1, srgb = true } = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Procedural weathered poured-concrete PBR texture set (albedo + bump + roughness).
 */
export function createConcreteTextures(seed = 101, { repeatX = 3, repeatY = 4, tint = [138, 132, 124] } = {}) {
  const S = 1024;
  const rng = mulberry32(seed);
  const cCol = makeCanvas(S);
  const cBmp = makeCanvas(S);
  const cRgh = makeCanvas(S);
  const ctxC = cCol.getContext("2d");
  const ctxB = cBmp.getContext("2d");
  const ctxR = cRgh.getContext("2d");

  ctxC.fillStyle = `rgb(${tint[0]}, ${tint[1]}, ${tint[2]})`;
  ctxC.fillRect(0, 0, S, S);
  ctxB.fillStyle = "#808080";
  ctxB.fillRect(0, 0, S, S);
  ctxR.fillStyle = "#e6e6e6";
  ctxR.fillRect(0, 0, S, S);

  // Broad tonal concrete pours & moisture mottling
  for (let i = 0; i < 220; i++) {
    const x = rng() * S;
    const y = rng() * S;
    const r = 45 + rng() * 170;
    const delta = (rng() - 0.5) * 26;
    const g = ctxC.createRadialGradient(x, y, 0, x, y, r);
    const rv = Math.max(0, Math.min(255, Math.round(tint[0] + delta)));
    const gv = Math.max(0, Math.min(255, Math.round(tint[1] + delta * 0.96)));
    const bv = Math.max(0, Math.min(255, Math.round(tint[2] + delta * 0.92)));
    g.addColorStop(0, `rgba(${rv},${gv},${bv},0.22)`);
    g.addColorStop(1, `rgba(${rv},${gv},${bv},0)`);
    ctxC.fillStyle = g;
    ctxC.fillRect(x - r, y - r, r * 2, r * 2);

    const bVal = Math.round(128 + delta * 1.1);
    const gb = ctxB.createRadialGradient(x, y, 0, x, y, r);
    gb.addColorStop(0, `rgba(${bVal},${bVal},${bVal},0.16)`);
    gb.addColorStop(1, `rgba(${bVal},${bVal},${bVal},0)`);
    ctxB.fillStyle = gb;
    ctxB.fillRect(x - r, y - r, r * 2, r * 2);
  }

  // Brutalist formwork slab grid seams
  const cols = 4;
  const rows = 4;
  const cellW = S / cols;
  const cellH = S / rows;
  for (let i = 0; i < cols; i++) {
    const x = Math.round(i * cellW) + 0.5;
    ctxC.strokeStyle = "rgba(46, 43, 40, 0.34)";
    ctxC.lineWidth = 3;
    ctxC.beginPath();
    ctxC.moveTo(x, 0);
    ctxC.lineTo(x, S);
    ctxC.stroke();

    ctxB.strokeStyle = "rgba(40, 40, 40, 0.65)";
    ctxB.lineWidth = 4;
    ctxB.beginPath();
    ctxB.moveTo(x, 0);
    ctxB.lineTo(x, S);
    ctxB.stroke();
  }
  for (let j = 0; j < rows; j++) {
    const y = Math.round(j * cellH) + 0.5;
    ctxC.strokeStyle = "rgba(46, 43, 40, 0.34)";
    ctxC.lineWidth = 3;
    ctxC.beginPath();
    ctxC.moveTo(0, y);
    ctxC.lineTo(S, y);
    ctxC.stroke();

    ctxB.strokeStyle = "rgba(40, 40, 40, 0.65)";
    ctxB.lineWidth = 4;
    ctxB.beginPath();
    ctxB.moveTo(0, y);
    ctxB.lineTo(S, y);
    ctxB.stroke();

    // Formwork tie-rod holes inside each panel
    for (let i = 0; i < cols; i++) {
      for (const ox of [0.22, 0.78]) {
        for (const oy of [0.28, 0.72]) {
          const tx = i * cellW + ox * cellW;
          const ty = j * cellH + oy * cellH;
          ctxC.fillStyle = "rgba(38, 35, 34, 0.42)";
          ctxC.beginPath();
          ctxC.arc(tx, ty, 4.5, 0, Math.PI * 2);
          ctxC.fill();

          ctxB.fillStyle = "#282828";
          ctxB.beginPath();
          ctxB.arc(tx, ty, 5.2, 0, Math.PI * 2);
          ctxB.fill();
        }
      }
    }
  }

  // Vertical rain weathering streaks
  for (let i = 0; i < 130; i++) {
    const x = rng() * S;
    const y0 = rng() * S * 0.4;
    const len = 120 + rng() * 440;
    const w = 1.5 + rng() * 5.5;
    const grad = ctxC.createLinearGradient(x, y0, x, y0 + len);
    grad.addColorStop(0, "rgba(42, 39, 37, 0.14)");
    grad.addColorStop(1, "rgba(42, 39, 37, 0)");
    ctxC.fillStyle = grad;
    ctxC.fillRect(x, y0, w, len);
  }

  // Fine mineral aggregate grit + subtle hairline fractures
  for (let i = 0; i < 6500; i++) {
    const x = rng() * S;
    const y = rng() * S;
    const sz = 1 + rng() * 2.4;
    const light = rng() > 0.5;
    ctxC.fillStyle = light ? "rgba(210, 200, 188, 0.14)" : "rgba(34, 32, 30, 0.18)";
    ctxC.fillRect(x, y, sz, sz);
    ctxB.fillStyle = light ? "rgba(215, 215, 215, 0.28)" : "rgba(50, 50, 50, 0.30)";
    ctxB.fillRect(x, y, sz, sz);
    ctxR.fillStyle = light ? "rgba(248, 248, 248, 0.25)" : "rgba(180, 180, 180, 0.25)";
    ctxR.fillRect(x, y, sz, sz);
  }

  for (let k = 0; k < 14; k++) {
    let cx = rng() * S;
    let cy = rng() * S;
    ctxC.strokeStyle = "rgba(35, 32, 30, 0.26)";
    ctxC.lineWidth = 1.1;
    ctxB.strokeStyle = "rgba(30, 30, 30, 0.55)";
    ctxB.lineWidth = 1.4;
    ctxC.beginPath();
    ctxB.beginPath();
    ctxC.moveTo(cx, cy);
    ctxB.moveTo(cx, cy);
    let ang = rng() * Math.PI * 2;
    for (let s = 0; s < 10; s++) {
      ang += (rng() - 0.5) * 0.8;
      cx += Math.cos(ang) * (10 + rng() * 18);
      cy += Math.sin(ang) * (10 + rng() * 18);
      ctxC.lineTo(cx, cy);
      ctxB.lineTo(cx, cy);
    }
    ctxC.stroke();
    ctxB.stroke();
  }

  return {
    map: finalizeTexture(cCol, { repeatX, repeatY, srgb: true }),
    bumpMap: finalizeTexture(cBmp, { repeatX, repeatY, srgb: false }),
    roughnessMap: finalizeTexture(cRgh, { repeatX, repeatY, srgb: false }),
  };
}

/**
 * Procedural dark weathered steel texture set for HVAC units, water tower, and railings.
 */
export function createSteelTextures(seed = 202) {
  const S = 512;
  const rng = mulberry32(seed);
  const cCol = makeCanvas(S);
  const cBmp = makeCanvas(S);
  const cRgh = makeCanvas(S);
  const ctxC = cCol.getContext("2d");
  const ctxB = cBmp.getContext("2d");
  const ctxR = cRgh.getContext("2d");

  ctxC.fillStyle = "#413f43";
  ctxC.fillRect(0, 0, S, S);
  ctxB.fillStyle = "#808080";
  ctxB.fillRect(0, 0, S, S);
  ctxR.fillStyle = "#a8a8a8";
  ctxR.fillRect(0, 0, S, S);

  // Horizontal brushed scratches
  for (let i = 0; i < 850; i++) {
    const y = rng() * S;
    const x = rng() * S;
    const w = 25 + rng() * 140;
    const l = rng() > 0.5 ? "rgba(155,152,158,0.08)" : "rgba(20,18,22,0.12)";
    ctxC.fillStyle = l;
    ctxC.fillRect(x, y, w, 1.2);
    ctxR.fillStyle = rng() > 0.5 ? "rgba(130,130,130,0.22)" : "rgba(210,210,210,0.18)";
    ctxR.fillRect(x, y, w, 1.5);
  }

  // Subtle rust patina near panel edges
  for (let i = 0; i < 45; i++) {
    const x = rng() * S;
    const y = S * 0.72 + rng() * S * 0.28;
    const r = 12 + rng() * 38;
    const g = ctxC.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, "rgba(116, 72, 48, 0.30)");
    g.addColorStop(1, "rgba(116, 72, 48, 0)");
    ctxC.fillStyle = g;
    ctxC.fillRect(x - r, y - r, r * 2, r * 2);

    const gr = ctxR.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, "rgba(245, 245, 245, 0.55)");
    gr.addColorStop(1, "rgba(245, 245, 245, 0)");
    ctxR.fillStyle = gr;
    ctxR.fillRect(x - r, y - r, r * 2, r * 2);
  }

  // Panel borders & rivets
  ctxC.strokeStyle = "rgba(22, 20, 24, 0.55)";
  ctxC.lineWidth = 3;
  ctxC.strokeRect(4, 4, S - 8, S - 8);
  ctxB.strokeStyle = "#303030";
  ctxB.lineWidth = 4;
  ctxB.strokeRect(4, 4, S - 8, S - 8);

  for (let p = 24; p < S; p += 48) {
    for (const [rx, ry] of [
      [p, 16],
      [p, S - 16],
      [16, p],
      [S - 16, p],
    ]) {
      ctxC.fillStyle = "rgba(120, 118, 125, 0.55)";
      ctxC.beginPath();
      ctxC.arc(rx, ry, 3, 0, Math.PI * 2);
      ctxC.fill();
      ctxB.fillStyle = "#dcdcdc";
      ctxB.beginPath();
      ctxB.arc(rx, ry, 3.2, 0, Math.PI * 2);
      ctxB.fill();
    }
  }

  return {
    map: finalizeTexture(cCol, { repeatX: 1, repeatY: 1, srgb: true }),
    bumpMap: finalizeTexture(cBmp, { repeatX: 1, repeatY: 1, srgb: false }),
    roughnessMap: finalizeTexture(cRgh, { repeatX: 1, repeatY: 1, srgb: false }),
  };
}

/**
 * Transparent radial fractured concrete crack decal for heavy landing impacts.
 */
export function createCrackDecalTexture(seed = 303) {
  const S = 512;
  const rng = mulberry32(seed);
  const c = makeCanvas(S);
  const ctx = c.getContext("2d");
  const cx = S * 0.5;
  const cy = S * 0.5;

  // Pulverized scorched concrete crater shadow
  const crater = ctx.createRadialGradient(cx, cy, 4, cx, cy, S * 0.34);
  crater.addColorStop(0, "rgba(16, 15, 17, 0.78)");
  crater.addColorStop(0.28, "rgba(38, 35, 34, 0.42)");
  crater.addColorStop(0.65, "rgba(95, 88, 80, 0.16)");
  crater.addColorStop(1, "rgba(95, 88, 80, 0)");
  ctx.fillStyle = crater;
  ctx.fillRect(0, 0, S, S);

  // Jagged primary & secondary radial fracture lines
  const rays = 11;
  for (let i = 0; i < rays; i++) {
    let ang = (i / rays) * Math.PI * 2 + (rng() - 0.5) * 0.35;
    let x = cx + Math.cos(ang) * 6;
    let y = cy + Math.sin(ang) * 6;
    const steps = 6 + Math.floor(rng() * 5);
    for (let s = 0; s < steps; s++) {
      const t = s / steps;
      ang += (rng() - 0.5) * 0.52;
      const dist = 16 + rng() * 22;
      const nx = x + Math.cos(ang) * dist;
      const ny = y + Math.sin(ang) * dist;

      // Subtle rim highlight beside fracture
      ctx.strokeStyle = `rgba(218, 206, 192, ${(1 - t) * 0.32})`;
      ctx.lineWidth = (1 - t) * 4.2 + 1.1;
      ctx.beginPath();
      ctx.moveTo(x + 1.8, y + 1.5);
      ctx.lineTo(nx + 1.8, ny + 1.5);
      ctx.stroke();

      // Deep dark crack fissure
      ctx.strokeStyle = `rgba(14, 13, 15, ${(1 - t * 0.7) * 0.92})`;
      ctx.lineWidth = (1 - t) * 3.6 + 0.8;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(nx, ny);
      ctx.stroke();

      // Occasional branching fork
      if (s === 2 && rng() > 0.35) {
        const bAng = ang + (rng() > 0.5 ? 0.65 : -0.65);
        const bx = nx + Math.cos(bAng) * 34;
        const by = ny + Math.sin(bAng) * 34;
        ctx.strokeStyle = "rgba(18, 16, 18, 0.7)";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(nx, ny);
        ctx.lineTo(bx, by);
        ctx.stroke();
      }
      x = nx;
      y = ny;
    }
  }

  // Concentric stress ring fracture
  ctx.strokeStyle = "rgba(20, 18, 19, 0.55)";
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  for (let a = 0; a <= 24; a++) {
    const th = (a / 24) * Math.PI * 2;
    const rad = 42 + (rng() - 0.5) * 14;
    const px = cx + Math.cos(th) * rad;
    const py = cy + Math.sin(th) * rad;
    if (a === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
