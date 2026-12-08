#!/usr/bin/env python3
"""
Hybrid 3-stem stereo audio mix for 'Satu Garis Terakhir' (48 kHz).
Combines Gemini TTS narration, verified CC0 recordings, and physical-modeling DSP foley
locked 100% to audio/events.json.
"""

import json
import os
import sys
import numpy as np

sys.path.insert(0, os.path.abspath("tools"))
from dsp import (
    SR,
    add,
    bp,
    brown,
    bus,
    compress,
    duck,
    env_ar,
    env_exp,
    fade,
    hp,
    limit,
    load_wav,
    lp,
    make_rng,
    modal,
    noise,
    norm,
    pink,
    room,
    samples,
    saturate,
    save_wav,
    stereo_wide,
    sweep,
    swept_bp,
    time_axis,
)

LEAD_IN = 0.35
SILENCE_START = 35.45
SILENCE_END = 36.15

ev_data = json.load(open("audio/events.json", encoding="utf-8"))
DUR = float(ev_data["dur"])
EV = ev_data["ev"]
rng = make_rng(707)

vo = bus(DUR)
fx = bus(DUR)


def safe_load(path, pitch=1.0, mono=True):
    if not os.path.exists(path):
        return None
    sig = load_wav(path, mono=mono, pitch=pitch)
    return fade(hp(sig, 55.0), 0.004, 0.015)


def synth_whoosh(dur, f0, f1, rng_loc):
    t = time_axis(dur)
    u = t / max(dur, 1e-4)
    curve = f0 + (f1 - f0) * np.sin(u * np.pi)
    air = swept_bp(pink(dur, rng_loc), curve, bw_ratio=0.42)
    env = np.sin(u * np.pi) ** 1.4
    snap = hp(noise(dur, rng_loc), 1800.0) * env_exp(dur, 0.025) * 0.16
    return norm(fade(air * env + snap, 0.008, 0.02))


def synth_sub_punch(dur, f_hi, f_lo, tau=0.14):
    t = time_axis(dur)
    f_curve = f_lo + (f_hi - f_lo) * np.exp(-t / 0.032)
    return sweep(f_curve) * env_exp(dur, tau)


def build_event_sound(e, rng_loc):
    kind = e["type"]
    p_var = float(rng_loc.uniform(0.92, 1.09))

    if kind == "land_heavy":
        cc0 = safe_load("assets/sfx/rock_impact.wav", pitch=p_var * 0.92)
        sub = synth_sub_punch(0.45, 125.0, 34.0, tau=0.14) * 0.85
        grit = lp(hp(noise(0.28, rng_loc), 450.0), 3600.0) * env_exp(0.28, 0.045) * 0.35
        out = np.zeros(max(len(sub), len(cc0) if cc0 is not None else 0))
        out[: len(sub)] += sub
        out[: len(grit)] += grit
        if cc0 is not None:
            out[: len(cc0)] += norm(cc0) * 0.72
        return norm(fade(saturate(out, 1.5), 0.002, 0.03))

    if kind == "concrete_crack":
        cc0 = safe_load("assets/sfx/rock_pebble.wav", pitch=p_var * 1.05)
        imp = hp(noise(0.015, rng_loc), 900.0) * env_exp(0.015, 0.004)
        stone = modal(imp, [(620 * p_var, 0.04, 0.7), (1450 * p_var, 0.03, 0.5), (2900 * p_var, 0.02, 0.35)], tail_sec=0.32)
        out = np.zeros(max(len(stone), len(cc0) if cc0 is not None else 0))
        out[: len(stone)] += norm(stone) * 0.55
        if cc0 is not None:
            out[: len(cc0)] += norm(cc0) * 0.78
        return norm(fade(out, 0.002, 0.03))

    if kind == "blade_draw":
        cc0 = safe_load("assets/sfx/sword_draw.wav", pitch=1.02)
        ring = swept_bp(pink(0.65, rng_loc), (1600.0, 3400.0), bw_ratio=0.18) * env_ar(0.65, 0.08, 0.28)
        out = np.zeros(max(len(ring), len(cc0) if cc0 is not None else 0))
        out[: len(ring)] += norm(ring) * 0.35
        if cc0 is not None:
            out[: len(cc0)] += norm(cc0) * 0.85
        return norm(fade(out, 0.01, 0.08))

    if kind in ("dash_whoosh", "slash_miss", "spear_whoosh", "leap_whoosh"):
        if kind == "slash_miss":
            return synth_whoosh(0.28, 340 * p_var, 2400 * p_var, rng_loc)
        if kind == "spear_whoosh":
            return synth_whoosh(0.32, 420 * p_var, 2900 * p_var, rng_loc)
        if kind == "leap_whoosh":
            return synth_whoosh(0.46, 180 * p_var, 1150 * p_var, rng_loc)
        return synth_whoosh(0.34, 220 * p_var, 1450 * p_var, rng_loc)

    if kind == "grab_thud":
        sub = synth_sub_punch(0.18, 160.0, 58.0, tau=0.05)
        slap = bp(noise(0.08, rng_loc), 400.0, 2600.0) * env_exp(0.08, 0.016) * 0.75
        out = sub.copy()
        out[: len(slap)] += slap
        return norm(fade(out, 0.002, 0.02))

    if kind == "railing_smash":
        cc0 = safe_load("assets/sfx/metal_hit.wav", pitch=p_var * 0.96)
        imp = hp(noise(0.012, rng_loc), 600.0) * env_exp(0.012, 0.003)
        pipe = modal(
            imp,
            [(188 * p_var, 0.38, 0.85), (492 * p_var, 0.30, 0.65), (915 * p_var, 0.22, 0.5), (1680 * p_var, 0.14, 0.35)],
            tail_sec=0.85,
        )
        sub = synth_sub_punch(0.38, 130.0, 42.0, tau=0.11)
        out = np.zeros(max(len(pipe), len(cc0) if cc0 is not None else 0))
        out[: len(pipe)] += norm(pipe) * 0.68
        out[: len(sub)] += sub * 0.62
        if cc0 is not None:
            out[: len(cc0)] += norm(cc0) * 0.80
        return norm(fade(saturate(out, 1.4), 0.002, 0.04))

    if kind in ("ink_shatter", "ink_dissolve_wind"):
        dur = 0.85 if kind == "ink_shatter" else 1.85
        mist = swept_bp(pink(dur, rng_loc), (2400.0, 580.0), bw_ratio=0.45) * env_ar(dur, 0.02, dur * 0.65)
        # Rapid staccato ink-droplet bursts
        drops = np.zeros(samples(dur))
        n_drops = 24 if kind == "ink_shatter" else 42
        for _ in range(n_drops):
            pos = int(rng_loc.uniform(0.01, dur * 0.72) * SR)
            f = rng_loc.uniform(900.0, 3200.0)
            d = modal(noise(0.004, rng_loc), [(f, 0.012, 1.0)], tail_sec=0.05)
            end = min(len(drops), pos + len(d))
            drops[pos:end] += d[: end - pos] * rng_loc.uniform(0.15, 0.45)
        return norm(fade(mist * 0.78 + norm(drops) * 0.42, 0.006, 0.12))

    if kind in ("blade_clash", "midair_clash"):
        path = "assets/sfx/sword_clang.wav" if kind == "midair_clash" else "assets/sfx/sword_clash.wav"
        cc0 = safe_load(path, pitch=p_var)
        imp = hp(noise(0.008, rng_loc), 1400.0) * env_exp(0.008, 0.002)
        steel = modal(
            imp,
            [(1180 * p_var, 0.32, 0.75), (2640 * p_var, 0.24, 0.68), (4380 * p_var, 0.16, 0.52), (6120 * p_var, 0.09, 0.3)],
            tail_sec=0.75,
        )
        sub = synth_sub_punch(0.32, 145.0, 44.0, tau=0.09) * (0.95 if kind == "midair_clash" else 0.55)
        out = np.zeros(max(len(steel), len(cc0) if cc0 is not None else 0))
        out[: len(steel)] += norm(steel) * 0.62
        out[: len(sub)] += sub
        if cc0 is not None:
            out[: len(cc0)] += norm(cc0) * 0.88
        return norm(fade(saturate(out, 1.35), 0.001, 0.04))

    if kind == "cleaver_slam":
        cc0 = safe_load("assets/sfx/rock_impact.wav", pitch=0.76)
        sub = synth_sub_punch(0.65, 110.0, 28.0, tau=0.22) * 0.95
        scrape = swept_bp(noise(0.35, rng_loc), (2100.0, 480.0), bw_ratio=0.3) * env_exp(0.35, 0.09) * 0.48
        out = np.zeros(max(len(sub), len(cc0) if cc0 is not None else 0))
        out[: len(sub)] += sub
        out[: len(scrape)] += scrape
        if cc0 is not None:
            out[: len(cc0)] += norm(cc0) * 0.85
        return norm(fade(saturate(out, 1.6), 0.002, 0.05))

    if kind == "skid_concrete":
        dur = 0.72
        grit = swept_bp(pink(dur, rng_loc), (1900.0, 620.0), bw_ratio=0.45) * env_ar(dur, 0.04, 0.42)
        scrape = bp(noise(dur, rng_loc), 2200.0, 5600.0) * env_ar(dur, 0.02, 0.35) * 0.35
        return norm(fade(grit + scrape, 0.01, 0.06))

    if kind == "pebble_drop":
        imp = hp(noise(0.005, rng_loc), 1200.0) * env_exp(0.005, 0.0015)
        c1 = modal(imp, [(2150, 0.018, 0.8), (3850, 0.012, 0.55)], tail_sec=0.09)
        c2 = modal(imp, [(2420, 0.015, 0.65), (4250, 0.010, 0.45)], tail_sec=0.08)
        out = np.zeros(samples(0.45))
        out[: len(c1)] += norm(c1) * 0.85
        off = int(0.16 * SR)
        out[off : off + len(c2)] += norm(c2) * 0.55
        return norm(fade(out, 0.002, 0.02))

    if kind in ("hilt_grip", "bokken_settle"):
        creak = bp(brown(0.24, rng_loc), 240.0, 1400.0) * env_ar(0.24, 0.03, 0.14)
        wood = modal(hp(noise(0.006, rng_loc), 500.0), [(480, 0.025, 0.8), (1120, 0.018, 0.5)], tail_sec=0.14)
        out = np.zeros(max(len(creak), len(wood)))
        out[: len(creak)] += norm(creak) * 0.55
        out[: len(wood)] += norm(wood) * 0.65
        return norm(fade(out, 0.004, 0.02))

    if kind == "breath_pull":
        dur = 0.55
        air = swept_bp(pink(dur, rng_loc), (320.0, 980.0), bw_ratio=0.32) * env_ar(dur, 0.22, 0.24)
        return norm(fade(air, 0.03, 0.06))

    if kind == "wall_kick":
        sub = synth_sub_punch(0.22, 180.0, 52.0, tau=0.065)
        slap = bp(noise(0.06, rng_loc), 600.0, 3200.0) * env_exp(0.06, 0.014) * 0.72
        whoosh = synth_whoosh(0.32, 300.0, 1750.0, rng_loc) * 0.52
        out = np.zeros(len(whoosh))
        out[: len(sub)] += sub * 0.88
        out[: len(slap)] += slap
        out += whoosh
        return norm(fade(out, 0.002, 0.03))

    if kind == "bullet_time_drop":
        dur = 1.65
        t = time_axis(dur)
        f_curve = 34.0 + 72.0 * np.exp(-t / 0.34)
        sub = sweep(f_curve) * env_ar(dur, 0.04, 1.15)
        air = swept_bp(brown(dur, rng_loc), (620.0, 140.0), bw_ratio=0.4) * env_ar(dur, 0.08, 1.0) * 0.55
        return norm(fade(saturate(sub * 0.88 + air, 1.25), 0.01, 0.14))

    if kind == "knee_land":
        sub = synth_sub_punch(0.20, 115.0, 42.0, tau=0.055)
        grit = bp(noise(0.09, rng_loc), 450.0, 2200.0) * env_exp(0.09, 0.02) * 0.45
        out = sub.copy()
        out[: len(grit)] += grit
        return norm(fade(out, 0.002, 0.02))

    if kind == "final_slash":
        # Monumental post-silence razor vertical cut!
        cc0 = safe_load("assets/sfx/sword_clang.wav", pitch=1.18)
        dur = 1.85
        razor = swept_bp(pink(dur, rng_loc), (4200.0, 780.0), bw_ratio=0.22) * env_exp(dur, 0.22)
        imp = hp(noise(0.01, rng_loc), 1600.0) * env_exp(0.01, 0.002)
        ring = modal(imp, [(1540, 0.72, 0.7), (3180, 0.55, 0.65), (5280, 0.35, 0.45)], tail_sec=1.65)
        sub = synth_sub_punch(0.85, 130.0, 29.0, tau=0.26) * 0.95
        out = np.zeros(max(len(razor), len(ring), len(cc0) if cc0 is not None else 0))
        out[: len(razor)] += norm(razor) * 0.72
        out[: len(ring)] += norm(ring) * 0.65
        out[: len(sub)] += sub
        if cc0 is not None:
            out[: len(cc0)] += norm(cc0) * 0.85
        return norm(fade(saturate(out, 1.55), 0.001, 0.18))

    if kind == "wind_swell_outro":
        dur = 3.2
        swell = swept_bp(pink(dur, rng_loc), (260.0, 740.0), bw_ratio=0.48) * env_ar(dur, 0.75, 1.9)
        return norm(fade(swell, 0.12, 0.45))

    return None


def build_living_ambience(dur, rng_loc):
    n = samples(dur)
    bed = np.zeros((n, 2), dtype=np.float64)

    # Layer 1: Continuous rooftop altitude wind from CC0 recording (crossfade-tiled cleanly)
    cc0_wind = safe_load("assets/sfx/wind_gust.wav", pitch=0.92, mono=False)
    if cc0_wind is not None:
        if cc0_wind.ndim == 1:
            cc0_wind = stereo_wide(cc0_wind, 18.0)
        cc0_wind = norm(fade(lp(hp(cc0_wind, 65.0), 2200.0), 0.6, 0.6))
        step = max(SR, len(cc0_wind) - int(1.2 * SR))
        cursor = 0
        while cursor < n:
            end = min(n, cursor + len(cc0_wind))
            bed[cursor:end] += cc0_wind[: end - cursor] * 0.62
            cursor += step

    # Layer 2: Warm deep dusk rooftop airflow + distant city low murmur
    t = time_axis(dur)
    lfo = 0.65 + 0.35 * np.sin(2.0 * np.pi * 0.13 * t + 0.4)
    rooftop_air = lp(hp(brown(dur, rng_loc), 42.0), 460.0) * lfo
    high_breeze = swept_bp(pink(dur, rng_loc), 340.0 + 190.0 * np.sin(2.0 * np.pi * 0.09 * t), bw_ratio=0.45) * 0.28
    bed += stereo_wide(rooftop_air * 0.55 + high_breeze, 15.0)

    # Layer 3: Subtle intermittent distant city gusts / rooftop antenna wire hum
    for gt in [4.2, 13.5, 25.0, 43.2]:
        gust = synth_whoosh(2.2, 170.0, 520.0, rng_loc) * 0.22
        add(bed, gust, at_sec=gt, gain=0.65, pan=float(rng_loc.uniform(-0.45, 0.45)))

    # Deliberate stark silence cut right before S6 climax vertical slash (35.45 -> 36.15s)
    env = np.ones(n, dtype=np.float64)
    s0 = int(SILENCE_START * SR)
    s1 = int(SILENCE_END * SR)
    fade_n = int(0.12 * SR)
    if s0 < n:
        env[max(0, s0 - fade_n) : s0] = np.linspace(1.0, 0.04, min(s0, fade_n))
        env[s0 : min(n, s1)] = 0.04
        r_end = min(n, s1 + fade_n)
        if r_end > s1:
            env[s1:r_end] = np.linspace(0.04, 1.0, r_end - s1)
    # Also gently tighten ambience during S4 parapet tension pause (26.6..30.9s)
    p0, p1 = int(26.6 * SR), int(30.9 * SR)
    if p1 < n:
        env[p0:p1] *= 0.68

    bed *= env[:, None]
    return fade(bed, 0.2, 1.2)


# 1. Voiceover stem (Gemini 3.8 TTS narration at LEAD_IN = 0.35s)
narr = compress(load_wav("audio/narration.wav", mono=True), threshold=0.26, ratio=3.0)
narr = hp(narr, 75.0)
add(vo, narr, at_sec=LEAD_IN, gain=0.95, pan=0.0)

# 2. Event-locked hybrid foley stem
matched = 0
unmatched = []
for e in EV:
    sig = build_event_sound(e, rng)
    if sig is not None:
        matched += 1
        add(fx, sig, at_sec=float(e["t"]), gain=float(e.get("v", 1.0)) * 0.62, pan=float(e.get("pan", 0.0)))
    else:
        unmatched.append(e["type"])

fx = room(fx, size=0.34, mix=0.18, damp=0.58)

# 3. Living stereo rooftop ambience smoothly ducked under narration
amb_raw = build_living_ambience(DUR, rng)
amb = duck(amb_raw * 0.25, vo, amount=0.48, threshold=0.02, hold=0.22, smooth=0.18)

mix = limit(vo + fx + amb, ceiling=0.94)
save_wav("audio/mix.wav", mix, SR)

db = lambda b: 20.0 * np.log10(np.sqrt(np.mean(b ** 2)) + 1e-9)
print(f"events {matched}/{len(EV)} | unmatched={unmatched} | vo {db(vo):.1f}dB | fx {db(fx):.1f}dB | amb {db(amb):.1f}dB")
if matched != len(EV):
    sys.exit(1)
