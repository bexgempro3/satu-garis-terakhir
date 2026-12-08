import * as THREE from "three";
import { HEIGHT, LEAD_IN, PALETTE, SAFE_ZONE, WIDTH, clamp, easeOutCubic, easeOutExpo, mulberry32 } from "./constants.js";
import { FINAL_SLASH_TIME } from "./choreography.js";

const _proj = new THREE.Vector3();

function projectToScreen(worldPt, camera) {
  _proj.copy(worldPt).project(camera);
  if (_proj.z > 1.02) return null; // behind camera
  return {
    x: (_proj.x * 0.5 + 0.5) * WIDTH,
    y: (-_proj.y * 0.5 + 0.5) * HEIGHT,
    depth: _proj.z,
  };
}

/**
 * Group word-level transcript into clean, well-punctuated Indonesian mobile subtitle phrases.
 */
export function buildSubtitlePhrases(transcript) {
  const words = (transcript?.words || []).map((w) => ({
    word: String(w.word || "").trim(),
    start: Number(w.start) + LEAD_IN,
    end: Number(w.end) + LEAD_IN,
  }));
  if (!words.length) return [];

  // Clean manual phrase break targets aligned to spoken cadence (keeps clauses natural & readable)
  const breakAfterWords = new Set([
    "atap.",
    "logika,",
    "adil.",
    "buru-buru.",
    "depan,",
    "dibaca.",
    "sendiri.",
    "gerak,",
    "buta.",
    "terpojok,",
    "berisik.",
    "Sekarang,",
    "mundur",
    "serangan",
    "cukup",
    "bereskan",
  ]);

  const phrases = [];
  let cur = [];
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    cur.push(w);
    const isBreak = breakAfterWords.has(w.word) || i === words.length - 1;
    if (isBreak && cur.length) {
      const start = cur[0].start;
      const rawEnd = cur[cur.length - 1].end;
      const nextStart = i + 1 < words.length ? words[i + 1].start : rawEnd + 1.2;
      // Hold phrase comfortably for human reading without overlapping the next phrase
      const end = Math.max(start + 0.45, Math.min(nextStart - 0.02, Math.max(rawEnd + 0.42, start + 1.55)));
      phrases.push({
        start,
        end,
        words: cur.map((x, wi) => {
          // Polish terminal punctuation where Whisper omitted period
          let text = x.word;
          if (wi === cur.length - 1 && !/[.,!?]$/.test(text)) {
            text += ".";
          }
          return { ...x, display: text };
        }),
      });
      cur = [];
    }
  }
  return phrases;
}

function drawSmearRibbon(ctx, samples, style, baseWidth) {
  const valid = samples.filter((s) => s && s.tip && s.base);
  if (valid.length < 3) return;

  const tips = valid.map((s) => s.tip);
  const first = tips[0];
  const last = tips[tips.length - 1];
  const dist = Math.hypot(last.x - first.x, last.y - first.y);
  if (dist < 28) return;

  // Tapered inner edge: needle-thin at trail tail (u=0), graceful crescent band (~38% blade length) near tip
  const inners = valid.map((s, idx) => {
    const u = idx / (valid.length - 1);
    const frac = 1.0 - Math.sin(u * Math.PI * 0.82) * 0.36;
    return {
      x: s.base.x + (s.tip.x - s.base.x) * frac,
      y: s.base.y + (s.tip.y - s.base.y) * frac,
    };
  });

  const traceSmooth = (pts, moveFirst) => {
    if (moveFirst) ctx.moveTo(pts[0].x, pts[0].y);
    else ctx.lineTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length - 1; i++) {
      const mx = (pts[i].x + pts[i + 1].x) * 0.5;
      const my = (pts[i].y + pts[i + 1].y) * 0.5;
      ctx.quadraticCurveTo(pts[i].x, pts[i].y, mx, my);
    }
    const end = pts[pts.length - 1];
    ctx.lineTo(end.x, end.y);
  };

  ctx.save();
  // Smooth tapered calligraphy crescent polygon
  ctx.beginPath();
  traceSmooth(tips, true);
  traceSmooth([...inners].reverse(), false);
  ctx.closePath();

  const grad = ctx.createLinearGradient(first.x, first.y, last.x, last.y);
  if (style === "crimson") {
    grad.addColorStop(0, "rgba(25, 14, 18, 0.0)");
    grad.addColorStop(0.35, "rgba(155, 22, 28, 0.52)");
    grad.addColorStop(0.82, "rgba(217, 56, 30, 0.84)");
    grad.addColorStop(1, "rgba(255, 232, 210, 0.90)");
  } else if (style === "heroVermilion") {
    grad.addColorStop(0, "rgba(13, 14, 18, 0.0)");
    grad.addColorStop(0.32, "rgba(13, 14, 18, 0.84)");
    grad.addColorStop(0.76, "rgba(217, 56, 30, 0.86)");
    grad.addColorStop(1, "rgba(255, 240, 220, 0.92)");
  } else {
    grad.addColorStop(0, "rgba(13, 14, 18, 0.0)");
    grad.addColorStop(0.42, "rgba(13, 14, 18, 0.82)");
    grad.addColorStop(0.85, "rgba(42, 36, 38, 0.85)");
    grad.addColorStop(1, "rgba(255, 216, 168, 0.88)");
  }
  ctx.fillStyle = grad;
  ctx.fill();

  // Razor-fine dry-brush ink & glint highlight along leading arc
  ctx.beginPath();
  traceSmooth(tips, true);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.lineWidth = Math.max(3, baseWidth * 0.14);
  ctx.strokeStyle = style === "crimson" ? "rgba(255, 222, 198, 0.82)" : "rgba(255, 247, 236, 0.88)";
  ctx.stroke();

  ctx.restore();
}

function drawSparkBursts(ctx, t, bursts, camera) {
  for (let bIdx = 0; bIdx < bursts.length; bIdx++) {
    const b = bursts[bIdx];
    if (t < b.t || t > b.t + b.dur) continue;
    const screen = projectToScreen(new THREE.Vector3(...b.world), camera);
    if (!screen) continue;

    const u = clamp((t - b.t) / b.dur, 0, 1);
    const rng = mulberry32(7100 + bIdx * 131);
    const fade = 1 - easeOutCubic(u);

    ctx.save();
    // Initial core flash ring on first 3 frames (organic broken dust arcs for wall-kick; sharp spark flare for blades)
    if (u < 0.24) {
      const fu = u / 0.24;
      if (b.color === "dust") {
        // Soft organic concrete dust puff arcs (not a solid white O!)
        for (let k = 0; k < 5; k++) {
          const a0 = k * 1.25 + 0.2;
          const r = 18 + fu * 68;
          ctx.strokeStyle = `rgba(218, 198, 178, ${(1 - fu) * 0.52})`;
          ctx.lineWidth = (1 - fu) * 9 + 2;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.arc(screen.x, screen.y, r, a0, a0 + 0.55);
          ctx.stroke();
        }
      } else {
        const rad = 22 + fu * (b.color === "finisher" || b.color === "clash" ? 165 : 95);
        ctx.strokeStyle = b.color === "red"
          ? `rgba(217, 56, 30, ${(1 - fu) * 0.72})`
          : `rgba(255, 244, 224, ${(1 - fu) * 0.78})`;
        ctx.lineWidth = (1 - fu) * 5 + 1.2;
        ctx.beginPath();
        ctx.arc(screen.x, screen.y, rad, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    // Radiating spark & ink streaks
    for (let i = 0; i < b.count; i++) {
      const ang = rng() * Math.PI * 2;
      const spd = (120 + rng() * 520) * (b.color === "clash" ? 1.35 : 1.0);
      const grav = b.color === "dust" ? 80 : 420;
      const d1 = spd * u * (1 - 0.35 * u);
      const d0 = Math.max(0, d1 - (22 + rng() * 58) * fade);

      const x0 = screen.x + Math.cos(ang) * d0;
      const y0 = screen.y + Math.sin(ang) * d0 + 0.5 * grav * u * u * 0.6;
      const x1 = screen.x + Math.cos(ang) * d1;
      const y1 = screen.y + Math.sin(ang) * d1 + 0.5 * grav * u * u;

      const isInk = i % 3 === 0;
      if (b.color === "dust") {
        ctx.strokeStyle = `rgba(235, 215, 195, ${fade * 0.7})`;
      } else if (isInk) {
        ctx.strokeStyle = `rgba(13, 14, 18, ${fade * 0.9})`;
      } else if (b.color === "red" || i % 4 === 1) {
        ctx.strokeStyle = `rgba(217, 56, 30, ${fade * 0.95})`;
      } else {
        ctx.strokeStyle = `rgba(255, 244, 224, ${fade * 0.96})`;
      }

      ctx.lineWidth = (isInk ? 4.5 : 3.2) * fade + 1.0;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.stroke();
    }
    ctx.restore();
  }
}

function drawImpactFlash(ctx, flash, camera) {
  if (!flash) return;
  const anchor = projectToScreen(new THREE.Vector3(...flash.world), camera) || {
    x: WIDTH * 0.5,
    y: HEIGHT * 0.48,
  };
  const u = flash.u;
  const phase = u < 0.5 ? "dark" : "cream";

  ctx.save();
  // Brief high-contrast graphic sakuga posterization flash keeping colliding silhouettes readable!
  if (flash.style === "finisher") {
    ctx.fillStyle = phase === "dark" ? "rgba(13, 14, 18, 0.72)" : "rgba(255, 247, 236, 0.62)";
  } else {
    ctx.fillStyle = phase === "dark" ? "rgba(13, 14, 18, 0.42)" : "rgba(255, 247, 236, 0.34)";
  }
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // Needle-sharp calligraphic sakuga burst spikes (varied length & slender organic taper)
  const rng = mulberry32(Math.floor(flash.t * 100) + 55);
  const rays = flash.style === "finisher" ? 26 : 16;
  for (let i = 0; i < rays; i++) {
    const ang = (i / rays) * Math.PI * 2 + (rng() - 0.5) * 0.24;
    const inner = 55 + rng() * 95;
    const outer = 240 + rng() * (flash.style === "finisher" ? 960 : 620);
    const spread = 0.006 + rng() * 0.016;

    // Slender diamond-taper calligraphy spike (points sharp at both inner & outer tips)
    const midR = inner + (outer - inner) * 0.32;
    ctx.beginPath();
    ctx.moveTo(anchor.x + Math.cos(ang) * inner, anchor.y + Math.sin(ang) * inner);
    ctx.lineTo(anchor.x + Math.cos(ang - spread) * midR, anchor.y + Math.sin(ang - spread) * midR);
    ctx.lineTo(anchor.x + Math.cos(ang) * outer, anchor.y + Math.sin(ang) * outer);
    ctx.lineTo(anchor.x + Math.cos(ang + spread) * midR, anchor.y + Math.sin(ang + spread) * midR);
    ctx.closePath();

    if (i % 4 === 0) {
      ctx.fillStyle = "rgba(217, 56, 30, 0.90)";
    } else {
      ctx.fillStyle = phase === "dark" ? "rgba(255, 247, 236, 0.88)" : "rgba(13, 14, 18, 0.85)";
    }
    ctx.fill();
  }
  ctx.restore();
}

function drawVerticalFrameSplit(ctx, splitProgress) {
  if (splitProgress <= 0 || splitProgress >= 1) return;
  const u = splitProgress;
  // Diagonal-vertical razor calligraphy cut sweeping cleanly bottom -> top across 9:16 screen
  const xBot = WIDTH * 0.44;
  const xTop = WIDTH * 0.56;
  const reveal = easeOutExpo(clamp(u / 0.18, 0, 1));
  const fade = 1 - easeOutCubic(clamp((u - 0.16) / 0.84, 0, 1));

  const yStart = HEIGHT + 40;
  const yEnd = yStart - (HEIGHT + 80) * reveal;
  const curX = xBot + (xTop - xBot) * reveal;

  ctx.save();
  // Dark ink cleave bevel shadow
  ctx.strokeStyle = `rgba(13, 14, 18, ${fade * 0.92})`;
  ctx.lineWidth = 34 * fade + 4;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(xBot, yStart);
  ctx.lineTo(curX, yEnd);
  ctx.stroke();

  // Vermilion calligraphy aura edge
  ctx.strokeStyle = `rgba(217, 56, 30, ${fade * 0.95})`;
  ctx.lineWidth = 18 * fade + 2;
  ctx.beginPath();
  ctx.moveTo(xBot, yStart);
  ctx.lineTo(curX, yEnd);
  ctx.stroke();

  // Pure incandescent cream slash core
  ctx.strokeStyle = `rgba(255, 247, 236, ${fade})`;
  ctx.lineWidth = 7.5 * fade + 1.5;
  ctx.beginPath();
  ctx.moveTo(xBot, yStart);
  ctx.lineTo(curX, yEnd);
  ctx.stroke();

  // Subtle horizontal ink splatter ticks crossing the cleave line
  const rng = mulberry32(9955);
  for (let i = 0; i < 18; i++) {
    const f = rng() * reveal;
    const lx = xBot + (xTop - xBot) * f;
    const ly = yStart - (HEIGHT + 80) * f;
    const off = (rng() - 0.5) * 140 * (0.4 + u);
    ctx.fillStyle = i % 3 === 0 ? `rgba(217, 56, 30, ${fade * 0.9})` : `rgba(13, 14, 18, ${fade * 0.85})`;
    ctx.beginPath();
    ctx.ellipse(lx + off, ly + (rng() - 0.5) * 28, 3 + rng() * 14, 1.5 + rng() * 4, (rng() - 0.5) * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawSubtitles(ctx, t, phrases) {
  const active = phrases.find((p) => t >= p.start && t <= p.end);
  if (!active) return;

  const alphaIn = clamp((t - active.start) / 0.14, 0, 1);
  const alphaOut = clamp((active.end - t) / 0.16, 0, 1);
  const alpha = Math.min(alphaIn, alphaOut);
  if (alpha <= 0.01) return;

  const fontSize = 48;
  const lineH = 62;
  const maxW = SAFE_ZONE.right - SAFE_ZONE.left;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = `800 ${fontSize}px "Plus Jakarta Sans", sans-serif`;
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";

  // Wrap phrase cleanly into 1–2 balanced lines inside mobile safe zone
  const spaceW = ctx.measureText(" ").width;
  const lines = [[]];
  let curW = 0;
  for (const w of active.words) {
    const ww = ctx.measureText(w.display).width;
    if (lines[lines.length - 1].length > 0 && curW + spaceW + ww > maxW) {
      lines.push([]);
      curW = 0;
    }
    lines[lines.length - 1].push({ ...w, wWidth: ww });
    curW += (lines[lines.length - 1].length > 1 ? spaceW : 0) + ww;
  }

  const baseY = SAFE_ZONE.subY - ((lines.length - 1) * lineH) * 0.5;
  const centerX = SAFE_ZONE.subCenterX;

  for (let li = 0; li < lines.length; li++) {
    const line = lines[li];
    const totalW = line.reduce((acc, item, idx) => acc + item.wWidth + (idx > 0 ? spaceW : 0), 0);
    let x = centerX - totalW * 0.5;
    // Clamp strictly inside safe horizontal bounds (protecting right-hand TikTok/Reels icons)
    x = clamp(x, SAFE_ZONE.left, SAFE_ZONE.right - totalW);
    const y = baseY + li * lineH;

    for (let wi = 0; wi < line.length; wi++) {
      const item = line[wi];
      const isSpoken = t >= item.start - 0.03 && t <= item.end + 0.08;
      const isPast = t > item.end + 0.08;

      // Clean unboxed editorial legibility: crisp dark sumi feathering + sharp letterform
      ctx.lineJoin = "round";
      ctx.miterLimit = 2;
      ctx.lineWidth = 10;
      ctx.strokeStyle = "rgba(13, 14, 18, 0.86)";
      ctx.strokeText(item.display, x, y);

      ctx.shadowColor = "rgba(13, 14, 18, 0.65)";
      ctx.shadowBlur = 12;
      ctx.shadowOffsetY = 3;
      ctx.fillStyle = isSpoken ? PALETTE.cssAmber : isPast ? PALETTE.cssCream : "rgba(255, 247, 236, 0.90)";
      ctx.fillText(item.display, x, y);
      ctx.shadowBlur = 0;

      x += item.wWidth + spaceW;
    }
  }
  ctx.restore();
}

function drawEndTitle(ctx, titleProgress) {
  if (titleProgress <= 0.001) return;
  const a = easeOutCubic(titleProgress);
  const y = SAFE_ZONE.titleY;
  const cx = WIDTH * 0.5;

  ctx.save();
  ctx.globalAlpha = a;

  // Tapered vermilion brush-stroke horizontal rule drawn cleanly left -> right
  const ruleW = 420 * easeOutExpo(titleProgress);
  ctx.fillStyle = PALETTE.cssVermilion;
  ctx.beginPath();
  ctx.moveTo(cx - ruleW * 0.5, y + 60);
  ctx.lineTo(cx + ruleW * 0.5, y + 57);
  ctx.lineTo(cx + ruleW * 0.47, y + 65);
  ctx.lineTo(cx - ruleW * 0.48, y + 64);
  ctx.closePath();
  ctx.fill();

  // Condensed editorial title: "SATU GARIS TERAKHIR" (generous 110px side margins, zero box/card!)
  ctx.font = `700 68px "Oswald", sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.letterSpacing = "4px";

  const slideY = (1 - a) * 18;
  ctx.lineJoin = "round";
  ctx.lineWidth = 6;
  ctx.strokeStyle = "rgba(13, 14, 18, 0.55)";
  ctx.strokeText("SATU GARIS TERAKHIR", cx, y + slideY);

  ctx.shadowColor = "rgba(13, 14, 18, 0.72)";
  ctx.shadowBlur = 22;
  ctx.shadowOffsetY = 4;
  ctx.fillStyle = PALETTE.cssCream;
  ctx.fillText("SATU GARIS TERAKHIR", cx, y + slideY);

  ctx.restore();
}

function drawSubtleVignette(ctx, isBulletTime, isSilenceBeat) {
  ctx.save();
  const rad = ctx.createRadialGradient(
    WIDTH * 0.5,
    HEIGHT * 0.48,
    WIDTH * 0.36,
    WIDTH * 0.5,
    HEIGHT * 0.5,
    HEIGHT * 0.68
  );
  const edgeAlpha = isSilenceBeat ? 0.52 : isBulletTime ? 0.44 : 0.32;
  rad.addColorStop(0, "rgba(13, 14, 18, 0)");
  rad.addColorStop(1, `rgba(13, 14, 18, ${edgeAlpha})`);
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.restore();
}

function drawQaTimecode(ctx, t) {
  ctx.save();
  ctx.fillStyle = "rgba(13, 14, 18, 0.72)";
  ctx.fillRect(28, 28, 178, 44);
  ctx.font = `700 26px monospace`;
  ctx.fillStyle = "#FFF7EC";
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.fillText(`t=${t.toFixed(2)}s`, 42, 50);
  ctx.restore();
}

export function createOverlay2D(canvas, transcript, { showQaTimecode = false } = {}) {
  const ctx = canvas.getContext("2d");
  const phrases = buildSubtitlePhrases(transcript);

  function render(t, state, camera, smearRecords) {
    ctx.clearRect(0, 0, WIDTH, HEIGHT);

    // 1. Subtle framing vignette
    drawSubtleVignette(ctx, state.isBulletTime, state.isSilenceBeat);

    // 2. Projected 2D calligraphy weapon smear arcs
    for (const rec of smearRecords) {
      const projected = rec.worldSamples.map((ws) => ({
        base: projectToScreen(ws.base, camera),
        tip: projectToScreen(ws.tip, camera),
      }));
      drawSmearRibbon(ctx, projected, rec.color, rec.width);
    }

    // 3. Projected spark & ink contact bursts
    drawSparkBursts(ctx, t, state.sparkBursts, camera);

    // 4. 2-3 frame Sakuga Impact Flash
    drawImpactFlash(ctx, state.activeFlash, camera);

    // 5. Climax Vertical Frame-Split (S6 39.55s)
    drawVerticalFrameSplit(ctx, state.splitProgress);

    // 6. Unboxed mobile-safe dynamic VTT subtitles
    drawSubtitles(ctx, t, phrases);

    // 7. Editorial end title card (S7)
    drawEndTitle(ctx, state.titleProgress);

    // 8. Optional QA-only timecode stamp (?qa=1)
    if (showQaTimecode) {
      drawQaTimecode(ctx, t);
    }
  }

  return { render, clear: () => ctx.clearRect(0, 0, WIDTH, HEIGHT) };
}
