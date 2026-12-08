# Playbook: Satu Garis Terakhir

## 1. Concept & Creative Direction
- **Logline:** Di atas atap beton saat matahari tinggal sejengkal dari cakrawala, seorang pendekar stickman tinta hitam menghadapi tiga bayangan tinta merah—bukan dengan tenaga lebih besar, melainkan dengan kesabaran dingin hingga satu tarikan garis yang bersih.
- **Creative Differentiation:**
  - *Opsi A (Klasik):* Stickman 2D putih polos langsung baku hantam tanpa konteks ruang -> terasa generik dan mudah terlewat di feed Shorts.
  - *Opsi B (Narasi Motivasi Berat):* Dialog trailer epik penuh kalimat klise -> terasa seperti konten template AI.
  - *Opsi Terpilih (Sumi Brutalist 2.5D + Narator Santai Observasional):* Memadukan realisme brutalist 3D (atap beton berdebu, cahaya senja oranye tajam, kamera 180° orbit sungguhan) dengan narasi Bahasa Indonesia yang santai, tenang, dan tajam—menciptakan kontras keren antara komentar kalem sang narator dan ledakan koreografi sakuga di layar.
- **Narrative / Structural Arc:**
  1. *Hook (S1):* Ancaman langsung jatuh di 0.15 detik pertama—3 bayangan merah menghujam atap beton di sekeliling Hero.
  2. *Escalation 1 (S2):* Lawan pertama yang terburu-buru dibaca gerakannya dan dibanting ke pagar besi hingga terurai jadi tinta.
  3. *Escalation 2 / Complication (S3):* Dua lawan tersisa bekerja sama (tombak pengunci jarak + golok berat dari atas), memaksa Hero menangkis keras dan terdesak tepat ke bibir jurang atap.
  4. *Turn / Breathing Beat (S4):* Perlambatan total—kerikil jatuh dari tepi parapet, napas tenang, Hero membaca satu celah.
  5. *Signature Set-Piece (S5):* Hero *wall-kick* ke udara, dua lawan menyergap; waktu melambat di puncak lompatan sementara kamera mengorbit 180° penuh mengelilingi benturan di depan matahari senja.
  6. *Climax (S6):* Hening sejenak (`0.65s`), mendarat satu lutut, satu tebasan vertikal membelah layar (*vertical frame-split*), kedua bayangan pecah jadi titik tinta.
  7. *Resolution (S7):* Atap kembali sunyi diterpa angin senja, syal merah berkibar pelan, judul **"SATU GARIS TERAKHIR"** ditahan bersih.
- **Signature Shot:** **S5 Mid-Air 180° Bullet-Time Orbit** — Hero melompat dari dinding bulkhead di atas atap beton, ditabrak silang oleh tombak dan golok raksasa di udara tepat di depan cakram matahari sore; waktu melambat ke `0.14x` sementara kamera berputar 180° penuh mengelilingi pita smear tinta hitam-vermilion dan ledakan percikan api.
- **Selected Native Moves & Transitions:** Projected Calligraphy Smear Arcs, 2–3 Frame Sakuga Impact Flashes, Bullet-Time 180° Silhouette Orbit, Vertical Ink Frame-Split, dan Concrete Crack & Debris Wake. Transisi antar-shot memanfaatkan *whip-pan* mengikuti arah gerak senjata, *impact cut* pada benturan keras, dan *J-cut* angin/suara logam.
- **Target Duration & Voice:** `~45 detik` (`1080x1920`, `24 fps`), voiceover Bahasa Indonesia santai (`Achird`, Gemini 3.8 TTS) + word-synced VTT dynamic subtitles.

## 2. Asset & Material Breakdown

| Asset | Role | Real Proportions & Sculpted Sub-Parts | Material / Surface Spec | Moving Parts & Pivots |
| :--- | :--- | :--- | :--- | :--- |
| `hero` | Hero Fighter | Height `1.78m`; sculpted tapered `LatheGeometry` sumi-ink torso, neck, organic ink head, tapered upper/lower limbs, 8-segment cloth scarf (`1.45m`), tapered ink-wood bokken (`1.08m`) | Matte sumi ink `#0D0E12` (`roughness 0.82`) + warm amber Fresnel rim; vermilion cloth `#D9381E` (`roughness 0.90`, `DoubleSide`) | Full 15-pivot anatomical rig (`pelvis` root, `shoulder` abduction->flexion, `wrist -> weaponSocket`, 8-bone wind-lag scarf) |
| `enemy1` | Dual-Blade Agile | Height `1.72m`, hunched athletic proportions; spiky ink crest, twin curved crimson-edged short blades (`0.58m`) | Charcoal-crimson ink `#1F1418` + crimson trim `#C92A2A` + metallic edge highlight `#FFF7EC` | Full 15-pivot rig + dual wrist sockets + deterministic ink-dissolve scatter |
| `enemy2` | Tall Lancer | Height `1.92m`, narrow elongated stance; crimson-tipped spear (`2.65m`) with dark torn pennant | Charcoal-crimson ink `#1D1317` + vermilion tip `#D9381E` + fluttering cloth strip | Full 15-pivot rig + two-hand spear tracking + pennant wave |
| `enemy3` | Heavy Cleaver | Height `2.08m`, broad tapered shoulders (`1.28x` width); brutalist heavy cleaver sword (`1.75m` blade) | Deep ember-charcoal `#191215` + weathered dark steel blade `#3A383C` + glowing crimson edge `#D9381E` | Full 15-pivot heavy-inertia rig + cleaver drag sparks |
| `rooftopStage` | Main Environment | `14m x 22m` slab (`y = 0`), `1.05m` parapet walls with beveled concrete cap, `3.2x4.5x2.8m` stairwell bulkhead, 2 HVAC chillers (`1.8x1.3x1.2m`), water tower on cross-braced stilts (`y = 0..6.2m`), iron safety railing (`x = 6.3m`), layered city skyline | Procedural 1024px weathered concrete (`#8A847C` / `#64605B`, `roughness 0.90`, formwork + grime bump); aged dark steel (`#424042`, `metalness 0.65`) | Spinning HVAC fan rotors, bending/vibrating iron railing on S2 smash, dynamic ground crack decals (`+0.008m`), flying concrete chips, falling parapet pebble |

## 3. Spatial Layout & Clearance Notes
- **Locations / Stages:** Single cohesive brutalist concrete rooftop (`x ∈ [-7.0, 7.0]`, `z ∈ [-11.0, 11.0]`, `groundY(x, z) = 0.0` on main slab, `parapetTopY = 1.05` around outer rim `|x| > 6.58 || |z| > 10.58`).
  - **North Edge / Drop-off Parapet (`z = +10.2`):** Hero's starting stance (`x = 0, z = 5.5`) and cornered brink (`z = 9.75` at S4).
  - **West Wall / Stairwell Bulkhead (`x ∈ [-6.6, -3.2], z ∈ [-5.2, -0.8], h = 2.85m`):** Launch wall for Hero's S5 *wall-kick* (`x = -3.15, z = -1.8, y = 1.65`).
  - **East Side / Iron Railing & HVAC Zone (`x ∈ [3.4, 6.2], z ∈ [-2.5, 4.5]`):** Musuh 1 darts around HVAC unit (`x = 4.2, z = 1.4`) and smashes into railing (`x = 6.15, z = 3.2`).
  - **North-East Water Tower (`x = 4.6, z = -7.2`):** Background vertical anchor framing the S3 corridor and S7 crane-back.
  - **Dusk Sun Direction:** Low sun positioned in South-West sky (`azimuth = -152°, elevation = 13.5°`) casting dramatic long diagonal shadows across the concrete slab and silhouetting the S5 mid-air orbit.
- **Camera Safe Corridors:** Camera clamped to `x ∈ [-5.8, 5.8]`, `z ∈ [-9.5, 9.6]`, `y ∈ [0.42, 9.5]` with explicit clearance margins around the bulkhead (`x > -2.85` when `z ∈ [-5.6, -0.4]` and `y < 3.2`) and HVAC units (`x < 3.0` when `z ∈ [0.2, 2.8]` and `y < 1.8`).

## 4. Shot-by-Shot Action Beat Sheet
*(Locked to exact `audio/subtitles.vtt` & `audio/transcript.json` timestamps with `LEAD_IN = 0.35s`; `window.DUR = 48.80s`.)*

| Shot | Time (s) | Framing, Lens & Camera Move | Subject Action (Primary) | World Reaction (Secondary) | Ambient Motion | Transition In/Out | Audio / `EV` Cues |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **S1** | `0.00–9.35` | Low-angle vertical wide (`fov 64°`), whip tilt-down -> slow determined push-in | 3 red shadows slam down (`0.18, 0.56, 0.96s`) forming triangle; Hero stands calm, draws bokken (`5.40s`); Enemy 1 coils (`8.60s`) | 3 concrete cracks expand under landings, concrete chunks bounce, Hero's vermilion scarf snaps sharply | Dusk dust motes drifting across sunset shafts, HVAC fans spinning, skyline haze | Hard slam-in -> whip-pan into S2 | `land_heavy` (x3), `concrete_crack` (x3), `blade_draw`, `amb_rooftop_wind` |
| **S2** | `9.35–18.20` | Dynamic medium-wide (`fov 56°`), lateral whip-track following darting fighter | Enemy 1 bolts zig-zag past HVAC (`9.60, 10.65s`), slashes (`11.65s`); Hero leans back smoothly, hooks wrist (`13.35s`) & hurls Enemy 1 into east iron railing (`15.20s`) | Red/black calligraphy smear arcs flash; east railing violently bows & vibrates; Enemy 1 shatters into windblown ink shards (`15.70s`) | Wind sweeps dissolved ink droplets sideways; long dusk shadows | Whip-pan in -> impact cut into S3 | `dash_whoosh` (x2), `slash_miss`, `grab_thud`, `railing_smash`, `ink_shatter` |
| **S3** | `18.20–26.25` | Urgent lateral tracking (`fov 58°`) down water-tower corridor toward north brink | Enemy 2 thrusts spear (`21.35s`, parried `22.20s`); Enemy 3 slams heavy cleaver (`23.80s`), Hero blocks (`24.30s`) & skids backward (`24.55s`) to parapet edge | Concrete crater #4 erupts under cleaver; twin spark showers & 2-frame impact flashes; dust trail behind skidding heels | Dust clouds curl upward in warm sunset rim | Impact cut in -> tight cut to macro S4 | `dash_whoosh`, `spear_whoosh`, `blade_clash` (x2), `cleaver_slam`, `skid_concrete` |
| **S4** | `26.25–31.15` | Macro insert (`fov 28°`) on heel at roof brink -> composed tight portrait (`fov 42°`) | **Breathing Beat:** Hero pauses inches from drop, lowers stance (`29.35s`), grips bokken hilt calmly, coils for vertical wall launch (`30.55s`) | Single concrete pebble rolls off parapet ledge & drops into abyss (`27.10s`); scarf settles into calm breeze ripple | Slow golden dust drift & crisp blade glint | Cut from skid -> explosive launch whip S5 | `pebble_drop`, `hilt_grip`, `breath_pull` |
| **S5** | `31.15–35.45` | **Signature Shot:** Fast crane up (`fov 54°`) -> **180° bullet-time orbit** (`fov 50°`) backlit by dusk sun | Hero sprints (`31.30s`), wall-kicks off west bulkhead (`31.95s`) into high arc; Enemy 2 & 3 leap (`32.45, 32.70s`); at apex (`33.05–35.45s`, `0.15x` slow-mo), Hero deflects spear into cleaver (`34.45s`) | Sweeping black-and-vermilion smear ribbons hang in slow-mo; radial spark burst & 2-frame impact flash during 180° orbit across sun disc | Dust motes nearly freeze in golden backlight | Explosive wall-kick -> stark drop-cut to silence S6 | `dash_whoosh`, `wall_kick`, `leap_whoosh` (x2), `bullet_time_drop`, `midair_clash` |
| **S6** | `35.45–41.60` | Tight silhouette freeze (`fov 40° -> 34°`) -> **Vertical Frame-Split** (3-frame impact flash) | **0.70s intentional silence (`35.45–36.15s`)** as Hero lands on one knee (`35.80s`) behind staggered foes; draws one clean vertical slash (`39.55s`) | Razor incandescent vermilion-cream vertical line splits 9:16 frame; both enemies cleave & burst into sweeping ink-rain (`40.20s`) | Wind rushes back sweeping dark/red ink motes | Silence drop -> calm crane-out S7 | `knee_land`, `final_slash`, `ink_dissolve_wind` |
| **S7** | `41.60–48.80` | Slow wide vertical crane-back (`fov 60°`) revealing scarred rooftop & dusk sky | Hero rises calmly (`42.80s`), lowers bokken, faces horizon as ink motes vanish | Cracked rooftop scars & bent railing remain visible; scarf flows gently; unboxed title **"SATU GARIS TERAKHIR"** holds cleanly in upper sky (`44.60–48.80s`, `4.2s`) | Warm dusk wind streaks, spinning HVAC fans, twilight horizon glow | Smooth crane out -> clean hold to end | `wind_swell_outro`, `bokken_settle` |

## 5. Sound Design Map

| Cue / Bed | Source (`sfx.mjs` CC0 / `dsp.py` / Hybrid) | Acoustic Anatomy / Processing | Timing / Trigger | Space & Gain |
| :--- | :--- | :--- | :--- | :--- |
| `amb_rooftop_wind` | Hybrid: CC0 high-altitude wind (`sfx.mjs`) + `dsp.py` stereo `brown/pink` dusk breeze + subtle distant city hum | `hp(55Hz)` + `lp(2400Hz)`, smoothly ducked under narration (`amount=0.48`), cut down `-24dB` during S6 `0.65s` silence beat | `0.00 -> DUR` | Wide stereo, `gain 0.24` |
| `land_heavy` / `concrete_crack` | Hybrid: CC0 stone/rock thud + `dsp.py` sub sweep (`115->34Hz`) + filtered gravel crackle | Fast `3ms` noise burst + resonant low body + staggered grit scatter | `EV: land_heavy`, `cleaver_slam` | `pan` by X, `room(0.32)`, `gain 0.72` |
| `dash_whoosh` / `slash_miss` | `dsp.py` `swept_bp(pink)` + crisp cloth snap (`hp(noise)`) | Rapid upward/downward band sweep (`220->1800->380Hz`) with pitch micro-variation | `EV: dash_whoosh`, `slash_miss`, `spear_whoosh`, `leap_whoosh` | Stereo pan tracking motion, `gain 0.52` |
| `blade_clash` / `midair_clash` | Hybrid: CC0 metal clank + `dsp.py` `modal()` steel modes `(1180, 2640, 4390Hz)` + crisp transient | Tight `2ms` impulse exciting steel harmonics + sub-punch on heavy clash | `EV: blade_clash`, `midair_clash`, `blade_draw` | Crisp centered-panned, `room(0.38)`, `gain 0.75` |
| `railing_smash` | Hybrid: CC0 metal pipe hit + `dsp.py` hollow iron `modal()` `(185, 490, 910, 1640Hz)` + low impact | Metallic rattle + bent-bar decay (`0.55s`) | `EV: railing_smash` | Right pan `+0.38`, `gain 0.74` |
| `ink_shatter` / `ink_dissolve_wind` | `dsp.py` granular wet-ink hiss (`swept_bp` + rapid micro-droplet bursts) + airy wind sweep | Crisp brush-flick attack blooming into stereo mist | `EV: ink_shatter`, `ink_dissolve_wind` | Wide stereo bloom, `gain 0.56` |
| `pebble_drop` / `hilt_grip` | `dsp.py` high-Q stone `modal()` clicks + dry leather/wood squeeze | Ultra-intimate dry foley during quiet S4 tension | `EV: pebble_drop`, `hilt_grip`, `knee_land` | Dry close center, `gain 0.45` |
| `bullet_time_drop` | `dsp.py` deep phase-integrated sub dive (`95->34Hz`) + filtered air vacuum | Cinematic deceleration swell into 180° orbit | `EV: bullet_time_drop` | Center sub + wide air, `gain 0.70` |
| `final_slash` | Hybrid: CC0 blade ring + `dsp.py` razor high-sweep (`3200->900Hz`) + shockwave sub thump + long atmospheric ring | Explosive contrast immediately after `0.65s` silence | `EV: final_slash` | Full stereo impact, `room(0.45)`, `gain 0.88` |

- **Intentional Silences / Breathing Beats:**
  1. `S4` (`~22.0s`, partial pull-back): Ambience softens briefly for the intimate pebble drop & hilt grip.
  2. `S6` (`~35.2–35.85s`, stark `0.65s` near-total silence): Rooftop wind drops out completely as Hero lands on one knee, holding tense stillness before `final_slash` erupts.
