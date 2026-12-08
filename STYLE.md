# Sumi Brutalist 2.5D — Style Bible

> Hand-inked sumi stick silhouettes fighting across raw, weathered 3D brutalist concrete under a low amber dusk sky, accented by razor-sharp projected 2D calligraphy smear arcs and fleeting high-contrast sakuga impact frames.
> References (visual grammar only): brutalist architectural dusk photography, traditional sumi-e calligraphy brush taper, classic kinetic stick-figure sakuga choreography, and graphic comic ink-on-concrete contrast.

## 1. Essence, and what it is not
- **Core Premise:** Tactile, heavy 3D architectural reality (poured concrete slabs, steel ducts, sharp sunset shadows, drifting roof grit) collides with razor-clean, hyper-expressive black-and-vermilion ink figures whose attacks slice through screen space with 2D calligraphic smears and kinetic impact flashes.
- **One-Glance Traits:**
  1. Sculpted 3D sumi-ink stick figures with organically tapered brush limbs, subtle sunset Fresnel rim-light, and long cast shadows across weathered concrete.
  2. Muted warm-grey brutalist concrete architecture bathed in low-angle amber dusk sunlight (`#E8925A` -> `#1E2433` sky gradient) with deep indigo-charcoal ambient bounce.
  3. Disciplined chromatic restraint: Vermilion (`#D9381E`) and Crimson (`#C92A2A`) reserved strictly for flowing cloth, enemy edge trim, spark cores, and peak slash accents.
  4. Projected 2D calligraphic smear ribbons and 2–3 frame graphic black/cream/vermilion impact flashes locked mathematically to 3D blade tips.
  5. Crisp unboxed editorial vertical typography positioned strictly inside 9:16 mobile safe zones.
- **What it is NOT:**
  - NOT flat 2D Flash stickmen floating on an empty white or grey canvas.
  - NOT dark neon-cyberpunk glowing wireframes or black-void bloom demos.
  - NOT glossy smooth plastic cylinders, primitive box kitbashing, or rubbery ragdolls.
  - NOT cluttered with web-dashboard UI cards, pill badges, emoji stickers, or noisy per-frame film grain.

## 2. Materials & rendering
- **Medium & Render Pipeline:** Hybrid dual-canvas `1080x1920` stack. Bottom canvas (`#gl`): Three.js WebGL2 direct MSAA (`antialias: true`, `SRGBColorSpace`, `ACESFilmicToneMapping`, `toneMappingExposure = 1.08`, `PCFSoftShadowMap` 2048px tight shadow frustum with `bias = -0.0004`, `normalBias = 0.025`). Top canvas (`#fx`): transparent 1:1 `CanvasRenderingContext2D` projecting 3D world anchors through the active Three.js camera for 2D smears, impact flashes, vertical slash splits, and self-hosted cinema typography.
- **Scale & Form Construction:** Metric scale (`1 unit = 1m`). Adult stick figure height `1.78m` (tall/heavy variants `1.88m–2.12m`). Every character limb is sculpted via custom tapered `LatheGeometry` brush profiles (never uniform cylinders) nested cleanly at anatomical joint pivots. Architecture uses real structural proportions (`1.05m` parapet height with beveled coping, `0.42m` wall thickness, flanged steel conduits, louvered vents, cross-braced water tower stilts).
- **Surface Finish & Textures:** Procedural 1024px offscreen canvas PBR maps (`map` + `roughnessMap` + `bumpMap`):
  - Poured concrete: formwork seam grid, tie-rod dimples, aggregate speckle, vertical rain streaking, `roughness: 0.88–0.96`, `metalness: 0.02`, subtle warm/cool grime variation.
  - Weathered rooftop steel: brushed directional grain, panel seams, subtle rust patina at edges, `roughness: 0.58–0.74`, `metalness: 0.65`.
  - Sumi-ink figures: deep matte ink base (`roughness: 0.82`) enhanced with an `onBeforeCompile` / custom Fresnel warm-amber grazing rim so black-on-black limbs separate cleanly in 3D silhouettes.
- **Lighting & Shadows:** One shadow-casting low-angle dusk directional key (`elevation ~14°`, color `#FFBA82`, intensity `2.85`), one cool slate/warm concrete `HemisphereLight` (`#52658A` / `#4A3F3A`, intensity `0.95`), and one subtle back-rim directional light (`#FFB07C`, intensity `0.65`, no shadow) to carve crisp silhouettes against shadowed walls. Outdoor depth uses `THREE.FogExp2('#8A635A', 0.0145)` matching the warm horizon haze.
- **Effects in This Medium:** All high-speed energy belongs to calligraphy ink and physical grit—deterministic multi-sample 2D brush smears, ink-droplet bursts, hot steel-on-concrete spark streaks, cracked concrete ground decals (`+0.008m` offset + `polygonOffset`), flying angular concrete chunks, and wind-carried roof dust motes.

## 3. Colour logic
- **Color Relationships:** Environment architecture remains strictly low-saturation neutral warm grey (`S < 15%`) and deep cool shadow (`#1E2433` sky bounce) so the high-contrast black ink figures (`#0D0E12`) and sparse vermilion accents (`#D9381E`) snap instantaneously on small vertical phone screens. Pure white (`#FFF7EC`) is withheld exclusively for blade glints, impact-frame flashes, and clean typography.
- **Palette:**

| Role | Hex | Usage & Coverage |
| :--- | :--- | :--- |
| Primary Sky Horizon -> Zenith | `#E8925A` -> `#7A5B6B` -> `#1E2433` | Vertical dusk sky dome & atmospheric horizon haze (~35% frame) |
| Shadow / Sumi Ink Anchor | `#0D0E12` | Hero body, deep cast shadows, calligraphic ink smears (~20% frame) |
| Midtone / Brutalist Concrete | `#8A847C` / `#64605B` | Rooftop deck, parapets, bulkhead, distant monolith skyline (~38% frame) |
| Industrial Steel Detail | `#424042` | HVAC chillers, water tower stilts, safety railings, conduits (~5% frame) |
| Focal Accent / Vermilion | `#D9381E` / `#C92A2A` | Hero flowing scarf, enemy weapon edge-trim, climax slash core (<2% frame) |
| Rim Sunlight & Blade Glint | `#FFD8A8` / `#FFF7EC` | Sunset grazing edge highlights, parry sparks, 2-frame impact flashes |
| Typography / Subtitle | `#FFF7EC` + `#FFB870` | Unboxed cinema captions (subtle `#0D0E12` soft ink shadow) + active-word amber accent |

## 4. Type & subtitles
- **Self-Hosted Fonts:** `Oswald` (`700`, condensed uppercase editorial display) for title card; `Plus Jakarta Sans` (`700`/`800`, geometric legibility) for vertical dynamic subtitles—bundled locally in `assets/fonts/`.
- **Medium-Native Treatment:** Clean, unboxed editorial cinema typography (zero pill containers, zero drop-shadow boxes). On `1080x1920` (9:16), subtitles sit cleanly in the lower-middle mobile safe zone (`y = 1405–1475px`, left/right margin `96px`, max width `840px` kept clear of the right-hand 140px engagement icons and bottom 380px caption bar). Spoken phrases display in concise 1–2 line blocks with crisp warm-amber emphasis (`#FFB870`) synced to the active spoken word. End title sits cleanly in open upper dusk sky (`y = 360px`) with wide tracking and gentle ink-wipe reveal, held `>= 3.2s`.

## 5. Motion quality
- **Cadence & Weight:** 24 fps cinematic combat timing combining heavy physical groundedness (compressed knee absorption on landings, concrete dust ejecta, resting props completely planted) with crisp sakuga velocity contrast: `0.18s` readable anticipation -> `2–3 frame` explosive strike -> tapered smear arc -> `0.12s` overshoot -> critically damped settle.
- **Contrast Between Layers:** Primary fighters snap sharply through key poses with `0.08–0.16s` limb/scarf stagger; environmental reactions (cracks, flying concrete chips, trembling iron railing) trigger on exact impact timestamps with parabolic gravity; ambient wind dust and distant haze drift continuously and calmly—slowing sharply during deliberate bullet-time moments.

## 6. Camera grammar
- **Lenses & Framing:** Vertical 9:16 composition exploiting tall architectural depth—wide `26–28mm` low-angle power frames (showing sky + towering horizon), `32–40mm` dynamic combat tracking, `50–55mm` tense duels, and `85mm` tight macro detail inserts (foot on parapet edge, hand gripping hilt).
- **Movement Vocabulary:** Motivated physical camera moves (whip push-in on drops, lateral corridor track during double-team pressure, locked still frame before the turn, continuous **180° bullet-time orbit** around mid-air climax clash, slow crane-back resolution). Damped camera shake (`exp(-dt / 0.11)`) strictly on heavy physical impacts; never aimless constant drifting.

## 7. Sound palette
- **Foley & Material Texture:** Hybrid real CC0 recordings (rooftop high-altitude wind, concrete/stone thuds, metallic clangs, iron rattle) layered with `dsp.py` physical-modeling synthesis (phase-swept sub-bass drop weights, modal steel blade harmonics, swept pink-noise air whips, crisp micro-pebble clicks).
- **Space, Voice & Silence:** Open-air rooftop acoustic space (`room(size=0.32, mix=0.16, damp=0.58)` with crisp slapback off concrete bulkheads). Relaxed, close-mic conversational narrator cleanly separated from combat peaks via smooth look-ahead ambience ducking (`amount=0.48`). Reserve one stark `0.65s` near-total silence right before the climax vertical slash so the final strike hits twice as hard.

## 8. Native moves
- **Projected Calligraphy Smear Arc:** Sample 3D weapon hilt & tip positions across 6 deterministic sub-timestamps `[t - 0.085s .. t]`, project to 2D canvas, and paint a curved, tapered sumi-ink + vermilion-edge brush ribbon directly across screen space.
- **2–3 Frame Sakuga Impact Flash:** On peak parries and the final slash, briefly invert/posterize the composite overlay for 2–3 frames into pure graphic `#0D0E12` / `#FFF7EC` / `#D9381E` radial ink spikes centered on the projected 3D clash point.
- **Bullet-Time 180° Silhouette Orbit:** Decelerate character time dilation to `0.14x` at jump apex while swinging the 3D camera smoothly 180° around the suspended clash against the giant low dusk sun.
- **Vertical Ink Frame-Split:** At the climax strike, cleave the 9:16 screen with a razor-thin incandescent vermilion-cream slash line (`#FFF7EC` core + `#D9381E` edge), briefly displacing half-frame accent geometry and shattering defeated ink shadows into windblown ink motes.
- **Concrete Crack & Debris Wake:** Spawn deterministic angular concrete chips and `+0.008m` radial crack decals locked to landing coordinates so the rooftop visibly scars across the fight.

## 9. Pitfalls of this medium
- **Floating or sunken stickman feet on landings** -> Drive every grounded contact directly from shared `groundY(x, z)` and exact ankle-offset kinematics.
- **Black-on-black silhouette soup during close combat** -> Always position characters against bright dusk concrete/sky backdrop, add warm sunset Fresnel rim shader on sumi limbs, and differentiate enemy ink with crimson trim (`#C92A2A`) and distinct weapon silhouettes.
- **Billboard popping during camera orbit** -> Build fighters as true 3D sculpted rigs (never flat 2D planes) so the 180° orbit rotates smoothly with zero perspective snapping.
- **Z-fighting on concrete cracks & wall panels** -> Offset ground crack decals by `+0.008m` above `groundY` with `polygonOffset: true` (`polygonOffsetFactor: -1, polygonOffsetUnits: -1`).
- **Camera clipping through parapet walls or HVAC units** -> Clamp all camera coordinates inside verified rooftop safe corridors (`x ∈ [-6.1, 6.1], z ∈ [-9.8, 9.8], y >= 0.45`) with obstacle clearance checks.
- **Subtitles covered by TikTok/Reels/Shorts UI** -> Lock caption baseline inside `y ∈ [1360, 1490]` with `x ∈ [96, 920]` and test legibility across all Contact-Sheet QA frames.
- **Non-deterministic smears or particles across parallel chunks** -> Compute every smear trail, scarf wave, flying chip, and ink mote purely as closed-form functions of `t` and `mulberry32(seed)`.
