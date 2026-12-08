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
  if (samples.length < 3) return;
  const tips = [];
  const bases = [];
  for (const s of samples) {
    if (!s || !s.tip || !s.base) continue;
    tips.push(s.tip);
    bases.push(s.base);
  }
  if (tips.length < 3) return;

  // Verify weapon moved enough on screen to justify a smear arc
  const first = tips[0];
  const last = tips[tips.length - 1];
  const dist = Math.hypot(last.x - first.x, last.y - first.y);
  if (dist < 22) return;

  ctx.save();
  // Outer calligraphy ink ribbon polygon spanning blade tip -> blade base across past frames
  ctx.beginPath();
  ctx.moveTo(tips[0].x, tips[0].y);
  for (let i = 1; i < tips.length; i++) {
    ctx.lineTo(tips[i].x, tips[i].y);
  }
  for (let i = bases.length - 1; i >= 0; i--) {
    ctx.lineTo(bases[i].x, bases[i].y);
  }
  ctx.closePath();

  const grad = ctx.createLinearGradient(first.x, first.y, last.x, last.y);
  if (style === "crimson") {
    grad.addColorStop(0, "rgba(25, 14, 18, 0.0)");
    grad.addColorStop(0.35, "rgba(180, 30, 38, 0.55)");
    grad.addColorStop(0.85, "rgba(217, 56, 30, 0.88)");
    grad.addColorStop(1, "rgba(255, 247, 236, 0.96)");
  } else if (style === "heroVermilion") {
    grad.addColorStop(0, "rgba(13, 14, 18, 0.0)");
    grad.addColorStop(0.32, "rgba(13, 14, 18, 0.86)");
    grad.addColorStop(0.78, "rgba(217, 56, 30, 0.92)");
    grad.addColorStop(1, "rgba(255, 247, 236, 0.98)");
  } else {
    grad.addColorStop(0, "rgba(13, 14, 18, 0.0)");
    grad.addColorStop(0.45, "rgba(13, 14, 18, 0.84)");
    grad.addColorStop(0.88, "rgba(42, 36, 38, 0.92)");
    grad.addColorStop(1, "rgba(255, 216, 168, 0.95)");
  }
  ctx.fillStyle = grad;
  ctx.fill();

  // Razor-sharp calligraphic leading edge stroke along tip curve
  ctx.beginPath();
  ctx.moveTo(tips[0].x, tips[0].y);
  for (let i = 1; i < tips.length; i++) {
    ctx.lineTo(tips[i].x, tips[i].y);
  }
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.lineWidth = Math.max(4, baseWidth * 0.24);
  ctx.strokeStyle = style === "crimson" ? "rgba(255, 224, 198, 0.92)" : "rgba(255, 247, 236, 0.95)";
  ctx.stroke();

  // Dry-brush trailing ink filament accent
  ctx.beginPath();
  ctx.moveTo(bases[0].x, bases[0].y);
  for (let i = 1; i < bases.length; i++) {
    ctx.lineTo(bases[i].x, bases[i].y);
  }
  ctx.lineWidth = Math.max(2, baseWidth * 0.12);
  ctx.strokeStyle = style === "crimson" ? "rgba(217, 56, 30, 0.65)" : "rgba(13, 14, 18, 0.75)";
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
    // Initial core flash ring on first 3 frames
    if (u < 0.22) {
      const fu = u / 0.22;
      const rad = 24 + fu * (b.color === "finisher" || b.color === "clash" ? 190 : 110);
      ctx.strokeStyle = b.color === "red"
        ? `rgba(217, 56, 30, ${(1 - fu) * 0.85})`
        : `rgba(255, 247, 236, ${(1 - fu) * 0.92})`;
      ctx.lineWidth = (1 - fu) * 8 + 1.5;
      ctx.beginPath();
      ctx.arc(screen.x, screen.y, rad, 0, Math.PI * 2);
      ctx.stroke();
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
  const phase = u < 0.48 ? "dark" : "cream";

  ctx.save();
  // Brief high-contrast graphic sakuga posterization flash (2-3 frames only!)
  if (flash.style === "finisher") {
    ctx.fillStyle = phase === "dark" ? "rgba(13, 14, 18, 0.86)" : "rgba(255, 247, 236, 0.78)";
  } else {
    ctx.fillStyle = phase === "dark" ? "rgba(13, 14, 18, 0.58)" : "rgba(255, 247, 236, 0.46)";
  }
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // Graphic radial calligraphy impact spikes centered on exact 3D clash anchor
  const rng = mulberry32(Math.floor(flash.t * 100) + 55);
  const rays = flash.style === "finisher" ? 28 : 18;
  for (let i = 0; i < rays; i++) {
    const ang = (i / rays) * Math.PI * 2 + (rng() - 0.5) * 0.16;
    const inner = 38 + rng() * 60;
    const outer = 280 + rng() * 980;
    const spread = 0.015 + rng() * 0.035;

    ctx.beginPath();
    ctx.moveTo(anchor.x + Math.cos(ang) * inner, anchor.y + Math.sin(ang) * inner);
    ctx.lineTo(anchor.x + Math.cos(ang - spread) * outer, anchor.y + Math.sin(ang - spread) * outer);
    ctx.lineTo(anchor.x + Math.cos(ang + spread) * outer, anchor.y + Math.sin(ang + spread) * outer);
    ctx.closePath();

    if (i % 5 === 0) {
      ctx.fillStyle = PALETTE.cssVermilion;
    } else {
      ctx.fillStyle = phase === "dark" ? PALETTE.cssCream : PALETTE.cssInk;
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
  const ruleW = 460 * easeOutExpo(titleProgress);
  ctx.fillStyle = PALETTE.cssVermilion;
  ctx.beginPath();
  ctx.moveTo(cx - ruleW * 0.5, y + 66);
  ctx.lineTo(cx + ruleW * 0.5, y + 63);
  ctx.lineTo(cx + ruleW * 0.47, y + 71);
  ctx.lineTo(cx - ruleW * 0.48, y + 70);
  ctx.closePath();
  ctx.fill();

  // Condensed editorial title: "SATU GARIS TERAKHIR" (zero box/card!)
  ctx.font = `700 84px "Oswald", sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.letterSpacing = "6px";

  const slideY = (1 - a) * 18;
  ctx.shadowColor = "rgba(13, 14, 18, 0.72)";
  ctx.shadowBlur = 22;
  ctx.shadowOffsetY = 4;
  ctx.fillStyle = PALETTE.cssCream;
  ctx.fillText("SATU GARIS TERAKHIR", cx, y + slideY);

  // Subtle quiet editorial kicker underneath
  ctx.shadowBlur = 10;
  ctx.letterSpacing = "4px";
  ctx.font = `700 22px "Plus Jakarta Sans", sans-serif`;
  ctx.fillStyle = "rgba(255, 216, 168, 0.88)";
  ctx.fillText("SUMI BRUTALIST 2.5D", cx, y + 104 + slideY * 0.5);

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
