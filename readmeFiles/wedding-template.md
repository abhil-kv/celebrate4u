# Wedding Templates by Tradition: Futuristic, Modern & Animated (8 templates)

Extension of `TEMPLATES_README.md` §6.1 (Wedding). Adds **8 tradition-specific wedding templates** (2 each for Hindu, Muslim, Christian, Sikh) to the existing 2 generic ones (`wedding-01`, `wedding-02`), for 10 wedding templates in total. Same engine, same metadata, same manifest rules as the rest of the platform.

> Jain, Buddhist, Parsi, Jewish and other traditions can be added later with the same pattern (§3 and §9).

---

## Table of contents

1. [Scope and template list](#1-scope-and-template-list)
2. [Changes needed in the existing platform](#2-changes-needed-in-the-existing-platform)
3. [Cultural and religious sensitivity rules](#3-cultural-and-religious-sensitivity-rules)
4. [Futuristic motion system (shared)](#4-futuristic-motion-system-shared)
5. [Shared building blocks to create once](#5-shared-building-blocks-to-create-once)
6. [Hindu templates](#6-hindu-templates)
7. [Muslim templates](#7-muslim-templates)
8. [Christian templates](#8-christian-templates)
9. [Sikh templates](#9-sikh-templates)
10. [Uniqueness matrix](#10-uniqueness-matrix)
11. [Build prompts (batches)](#11-build-prompts-batches)
12. [QA checklist](#12-qa-checklist)

---

## 1. Scope and template list

| Tradition | ID | Name | One-line concept |
|---|---|---|---|
| Hindu | `wedding-03` | **Neon Mandap** | Dark indigo + neon gold; a living generative mandala; glass cards |
| Hindu | `wedding-04` | **Cosmic Saptapadi** | The seven vows as seven orbiting stars on a scroll-driven cosmic timeline |
| Muslim | `wedding-05` | **Arabesque Aurora** | Emerald + gold; self-drawing Islamic geometry under a soft aurora |
| Muslim | `wedding-06` | **Midnight Nikah** | Night sky, crescent, glowing lanterns, calligraphy name-reveal |
| Christian | `wedding-07` | **Stained Light** | Animated stained-glass geometry with light beams sweeping through |
| Christian | `wedding-08` | **Celestial Vows** | Champagne glass UI, floating doves, a scroll-unrolling vows section |
| Sikh | `wedding-09` | **Phulkari Neo** | Phulkari-inspired embroidery that stitches itself, in deep blue and saffron |
| Sikh | `wedding-10` | **Anand Karaj Glow** | Calm kesari + white minimal; luminous sacred geometry; reverent motion |

Every template is **mobile-first**, uses the shared `<TemplateRenderer>`, has a manifest and `createDefaultMetadata()`, and ships **three motion levels** (Off / Low / Full, see §4).

---

## 2. Changes needed in the existing platform

The original design assumed 2 templates per event. These small changes make room for more, and for tradition filtering. Do them **before** building these templates.

1. **Shared schema (`packages/shared`)**
   - `meta.templateNo`: change from `1 | 2` to a positive integer (`z.number().int().min(1).max(99)`).
   - Add `meta.tradition`: `"general" | "hindu" | "muslim" | "christian" | "sikh" | ...` (optional, default `"general"`).
   - Add `meta.ceremonyType` (optional string, e.g. `"nikah"`, `"anand-karaj"`, `"nuptial-mass"`), shown as a dropdown from the manifest.
   - Add `theme.motion`: `{ intensity: "off" | "low" | "full" }` (default `"full"`, but auto-lowered by the device check in §4).
   - Add `section.effects?`: optional per-section effect config (type + parameters), so effects are data, not hard-coded.
   - Add **bilingual text**: `text.value` stays the primary string; add `text.altValue?` + `text.altLang?` (e.g. English + Urdu/Hindi/Punjabi) and a manifest flag `bilingual: true` on elements that support it.
   - Add `image` shape `"arch"` (exists) plus `"window"` (pointed gothic arch) and `"octagon"` (8-point star frame) used below.
2. **Template registry**: add `tradition` and `tags[]` to each manifest. IDs follow `wedding-03` ... `wedding-10`.
3. **Gallery (`/create/wedding`)**: add filter chips **All / General / Hindu / Muslim / Christian / Sikh**. Keep the "live preview" cards.
4. **Onboarding wizard (Step 13)**: ask "Which tradition?" and pre-select the matching templates and ceremony names (e.g. Nikah vs Phere).
5. **Renderer**: support `direction: "rtl"` per text element (Urdu/Arabic lines inside an LTR page) and `lang` attributes for correct font fallback.
6. **Fonts**: lazy-load subsets only (Devanagari, Arabic, Gurmukhi). Never ship all scripts to every visitor.
7. **CSP**: allow `fonts.googleapis.com` / `fonts.gstatic.com` (or self-host fonts, which is faster and more private; recommended).

---

## 3. Cultural and religious sensitivity rules

Weddings are sacred to the people hosting them. These rules apply to every template in this file:

- **No deity likenesses, no human figures, no copyrighted religious art.** Use symbols, geometry, text and abstract light. Deity/saint image slots (where offered) are **empty by default** and filled only by the user's own uploads.
- **Sacred text is always user-editable and clearly marked as a sample.** Sample verses/mantras in this spec are widely used and short; the user should confirm wording with their family or officiant. The manifest shows a small note: "Replace with your preferred text."
- **Photos are optional in the Muslim and Sikh templates** (some families prefer no couple photos). Photo slots default to **off**; the layout must still look complete without them.
- **No symbols used decoratively where it would be disrespectful** (e.g. no Om/Khanda/cross/crescent as repeating wallpaper, no animated sacred symbols that spin, flicker or are tappable toys). Sacred symbols may fade or glow gently; they never bounce, shake or explode into confetti.
- **Respectful motion**: calmer defaults for sacred sections (ceremony, verse, vows); more expressive motion for celebration sections (Sangeet, Mehendi, Walima, Reception).
- **Inclusive wording**: sample copy uses neutral placeholder names and avoids assuming family structure.
- **Dietary/dress notes** (halal, vegetarian, head-covering at Gurdwara, modest attire in places of worship) are provided as ready-made optional info cards.
- **Right-to-left** (Urdu/Arabic) must be correct, not an afterthought: mirrored layout where needed, proper shaping, no letter-spacing on Arabic script (breaks joining).

---

## 4. Futuristic motion system (shared)

"Futuristic and modern" here means **depth, light, glass and generative motion**, done performantly.

### 4.1 Effect toolkit

| Effect | Implementation | Used for |
|---|---|---|
| Glassmorphism cards | `backdrop-filter: blur(16px) saturate(140%)`, 1px translucent border, soft inner glow | info cards, schedule, RSVP |
| Aurora / mesh gradient | layered radial gradients with `@property`-animated angles (CSS only) | backgrounds |
| Generative pattern | lightweight Canvas 2D / SVG path animation (no Three.js by default) | mandala, geometry, phulkari |
| Self-drawing line art | SVG `stroke-dasharray` / `stroke-dashoffset` driven by scroll | borders, calligraphy, stitches |
| Scroll-driven timeline | GSAP ScrollTrigger (or CSS `animation-timeline: view()` where supported) | Saptapadi, event timeline |
| Parallax depth | 3 to 4 layers, `transform: translate3d` only | hero backgrounds |
| 3D tilt | tiny pointer-tilt (max 6 deg) on photo cards; gyroscope on mobile (optional, permission-aware) | photo frames |
| Particle light | max 40 to 80 particles in one canvas, paused offscreen | embers, stars, dust |
| Text reveals | split-by-letter/word, masked slide-up, blur-to-focus | names, headlines |
| Magnetic buttons / cursor glow | desktop only, pointer: fine | CTAs |
| Smooth scroll | Lenis (optional), disabled for reduced motion | whole page |
| Optional WebGL | Three.js / OGL shader background, **lazy-loaded, desktop + capable devices only**, with a static image fallback | one "wow" hero (templates 03, 07) |

### 4.2 Motion intensity levels

- **Full**: everything on.
- **Low**: no particles, no parallax, no pointer effects; simple fades and one-time draw-ins.
- **Off**: fully static; content visible immediately; no scroll-linked JS. Automatically used when `prefers-reduced-motion: reduce`.

Auto-downgrade rule (runs once on the public page):
```
if (prefersReducedMotion)                          -> "off"
else if (saveData || connection.effectiveType in ["slow-2g","2g","3g"]) -> "low"
else if (hardwareConcurrency <= 4 || deviceMemory <= 4)                 -> "low"
else                                                -> metadata.theme.motion.intensity
```
The editor shows a "Motion: Off / Low / Full" switch and a preview of the **Low** mode, because most guests open invitations on mid-range phones via WhatsApp.

### 4.3 Performance budget (public invitation page)

- Initial JS for a view-mode template: **<= 150 KB gzip**; effect libraries (GSAP, Lenis, WebGL) are **dynamically imported** only when motion intensity is not "off".
- No layout shift: all animated elements reserve their space; animate `transform` and `opacity` only.
- Canvas effects pause via `IntersectionObserver` and `document.visibilitychange`; cap at 30 fps on low intensity.
- Lighthouse target stays **Performance >= 85** on mobile (relaxed from 90 for WebGL-heavy templates 03 and 07; their Low mode must still reach 90).
- Fonts: self-hosted WOFF2 subsets, `font-display: swap`, preload only the hero font.
- Hero image preloaded; every decorative effect has a **static fallback** (CSS gradient or SVG) shown first.

### 4.4 Accessibility for motion

- `prefers-reduced-motion` respected everywhere; no flashing above 3 flashes/second.
- Animations never carry essential info (dates, venues are plain text).
- Countdown and schedule are real text (screen-reader friendly), not canvas.
- All glass cards keep **>= 4.5:1** contrast: text sits on a solid-ish tint (min 55% opaque) over blurred backgrounds.

---

## 5. Shared building blocks to create once

Put these in `web/templates/_shared/` and reuse across the 8 templates:

| Block | Description |
|---|---|
| `GlassCard` | frosted panel with border glow, themed by palette |
| `AuroraBackground` | animated mesh gradient, CSS only, 3 colour stops from the palette |
| `DrawOnScroll` | wraps an SVG; draws strokes as it scrolls into view |
| `GenerativeMandala` | radial-symmetry canvas/SVG generator (petal count, rings, colour) |
| `GeometricTiling` | Islamic-style tiling generator (8-point star, 12-point rosette) in SVG |
| `StitchPattern` | phulkari-style diamond/zigzag stitch SVG with "stitching" animation |
| `LightBeams` | soft conic/linear light rays crossing a surface |
| `ParticleField` | single-canvas particle system (embers / stars / petals / motes) |
| `SplitText` | letter/word reveal for headings; skips for Arabic/Gurmukhi/Devanagari letter-splitting (animate by word instead to keep shaping intact) |
| `OrbitTimeline` | scroll-driven orbit/vertical timeline with N nodes |
| `TiltCard` | pointer/gyro tilt wrapper |
| `MotionGate` | reads `theme.motion.intensity` + auto-downgrade and exposes `useMotion()` |
| `BilingualText` | renders primary and alternate-language lines with correct `lang`/`dir` |
| `InfoCardSet` | reusable optional cards: Dress code, Dietary, Parking, Accommodation, Travel |

---

## 6. Hindu templates

Hindu weddings are multi-day and region-diverse (North, South, Bengali, Marathi, Gujarati, etc.). The manifest exposes a **regional preset** dropdown that swaps default function names and sample copy (e.g. "Phere" / "Saptapadi" / "Mangalyadharanam" / "Shubh Vivah").

Common functions available in schedule items: Ganesh Pooja, Haldi, Mehendi, Sangeet, Baraat, Milni, Jaimala/Varmala, Kanyadaan, Saptapadi/Phere, Sindoor/Mangalsutra, Vidaai, Reception.

---

### 6.1 `wedding-03` Neon Mandap

- **Concept**: a futuristic reimagining of the mandap. A dark indigo night with luminous gold-saffron line art, a **living mandala** that blooms as the page loads, and glass information cards floating above it.
- **Palette**: background `#0B0A24` (midnight indigo), surface `#15133A`, primary `#FFB000` (neon saffron-gold), secondary `#FF4D8D` (rose neon), accent `#00E5C8` (cyan-teal highlight), text `#F7F3FF`, muted `#A9A5D1`; glass tint `rgba(21,19,58,0.6)`.
- **Fonts**: heading **Cinzel** 600 (couple names, big) paired with **Marcellus** for labels; body **Inter** 400; script **Pinyon Script** for "weds"; Devanagari **Tiro Devanagari Hindi** / **Noto Sans Devanagari** for the invocation and bilingual lines.
- **Motion tech**: GenerativeMandala (canvas), AuroraBackground, ParticleField (embers), SplitText, DrawOnScroll, TiltCard. Optional WebGL: a soft shader "nebula" behind the mandala on capable devices.
- **Section order**: Hero > Invocation > Couple > Functions Timeline > Countdown > Gallery > Venue > Family > RSVP > Footer (10).

**Hero (full height, centred)**
- Background: AuroraBackground (indigo to violet, 2 slow-moving blobs) + ParticleField (gold embers drifting upward, 40 particles).
- Generative mandala `(15, 6, 70 x 70)` behind the content, drawn ring by ring over about 3 s (petals bloom outward), then slowly rotating at 1 rpm (Full) or static (Low/Off). Ring colours use `primary` and `secondary`.
- Top invocation line `(25, 3, 50 x 4)`: "|| Shree Ganeshaya Namah ||" (editable; bilingual Devanagari/Latin); can be set to blank or another phrase.
- Couple photo in an **octagon-arch hybrid mask** `(34, 20, 32 x 38)` (portrait), with a 1.5 px neon-gold outline that draws itself, plus a soft glow. Photo slot **optional**: without a photo the mandala centre shows the couple's initials in a gold monogram.
- Names, huge, letter-by-letter blur-to-focus `(8, 62, 84 x 12)`: "Aarav" / script "weds" / "Meera".
- Date and city `(20, 76, 60 x 6)`; "Scroll" hint with a thin animated line `(48, 92, 4 x 6)`.

**Image slots**: `hero.couple` (portrait, octagon-arch mask), `couple.groom` / `couple.bride` (portrait, circle with neon ring), `gallery.1..8` (mixed orientation, glass-framed tiles in a bento grid), `venue.photo` (landscape).

**Signature animations**
1. Mandala bloom on load (stroke draw, 3 s), then slow rotation.
2. Gold embers rising; they brighten slightly near the couple names.
3. Section headings reveal with a masked slide-up + blur-to-focus.
4. Glass cards tilt toward the pointer (desktop) or the device gyro (mobile, opt-in).
5. Between sections: a thin gold line with a travelling light pulse.

**Specific sections**
- **Functions Timeline**: vertical glowing line; each function (Haldi, Mehendi, Sangeet, Baraat, Phere, Reception) is a glass card with date, time, venue, **dress colour swatches** and a small unique line icon. The line "fills" with gold as you scroll. Up to 8 functions.
- **Invocation**: short blessing text block (editable), centred, with the mandala dimmed behind it.
- **Family**: two glass columns "Groom's family" / "Bride's family" with names and relations; an optional "With best compliments" list.
- **Countdown**: four glass digit tiles with a gold flip animation; digits are real text.

**Sample copy**: "Aarav weds Meera", "With the blessings of our elders, we invite you to celebrate the beginning of our forever."

**Mobile**: mandala scales to 120% width and is cropped; photo mask 65% width; timeline is a single column; embers reduced to 25; tilt uses gyro only if the user taps "Enable motion".

**Low/Off mode**: static mandala SVG, CSS gradient background, no embers, headings fade only.

**Manifest**
- Editable: all text, regional preset, function list (2 to 8), dress swatches (colour pickers), invocation text.
- Locked: mandala generator (but ring count 3 to 7 and colour pair are editable), glass-card styling.
- Photo optional; monogram fallback when absent.
- Allowed fonts: Cinzel, Marcellus, Cormorant Garamond for headings; Noto Sans Devanagari / Tiro Devanagari for Hindi lines.

---

### 6.2 `wedding-04` Cosmic Saptapadi

- **Concept**: the **seven steps (Saptapadi)** become the structure of the page: seven stars/planets orbit in a deep-space scene, and as you scroll, each "step" lights up with its vow. A romantic, modern, almost sci-fi take on a sacred idea.
- **Palette**: background `#07091F` to `#1B1040` (space gradient), primary `#FFD369` (star gold), secondary `#FF7AB6` (nebula pink), accent `#7C5CFF` (violet), highlight `#5CE1E6`, text `#F6F2FF`, muted `#9C98C4`.
- **Fonts**: heading **Playfair Display** 600 italic for names; labels **Space Grotesk** 500 (uppercase, wide tracking, Latin only); body **DM Sans** 400; Devanagari **Noto Serif Devanagari** for the seven vows' Sanskrit/Hindi line.
- **Motion tech**: ParticleField (stars, 3 depth layers), OrbitTimeline (GSAP ScrollTrigger pinned section), DrawOnScroll (constellation lines), SplitText, GlassCard. Optional WebGL: not required.
- **Section order**: Hero (cosmos) > Our Story > **The Seven Steps** (pinned scroll) > Functions > Gallery > Venue > RSVP > Footer (8).

**Hero**
- Starfield background with 3 parallax layers (tiny, medium, large stars; large ones twinkle). A faint nebula (CSS radial gradients, violet + pink).
- Two glowing "orbs" `(30, 30, 18 x 18)` and `(52, 30, 18 x 18)`, one for each partner, that slowly drift toward each other and **merge into a single golden orb** when the page finishes loading (about 4 s). The merged orb contains the couple's photo (circle) if provided, otherwise the monogram.
- Names appear letter by letter beneath `(8, 56, 84 x 14)`; a thin constellation line connects the initials.
- Date/city `(20, 74, 60 x 6)`; a small "Begin the journey" scroll cue with a drifting arrow.

**The Seven Steps (signature section, pinned scroll)**
- A full-viewport pinned scene: seven small star nodes sit on a curved orbit line. As the user scrolls, node 1 brightens, a glass card slides in with the vow, then node 2, and so on; the connecting line draws between them, forming a **constellation** that is complete at the seventh step.
- Each step has: number, short title, a one-line meaning (editable). Sample titles: 1 Nourishment, 2 Strength, 3 Prosperity, 4 Happiness, 5 Family, 6 Health, 7 Companionship. The user can rename them, rewrite the text, or **hide the section** entirely (for families who prefer not to include it).
- Sanskrit/Hindi line optional per step (bilingual field).
- Mobile: pinned scene becomes a vertical constellation with 7 stacked cards that light up in sequence (no pinning, lighter on low-end phones).

**Image slots**: `hero.couple` (square, circle inside the orb, optional), `story.1..4` (landscape/portrait, rounded 20 px, glass border, slow Ken-Burns), `gallery.1..6` (masonry), `venue.photo`.

**Signature animations**
1. The two orbs merging into one on load.
2. Constellation lines drawing between the seven steps while scrolling.
3. Shooting star every 12 to 20 s (Full mode only, never during text reading focus).
4. Names resolve from blur to sharp; stars brighten as the heading finishes.

**Specific sections**
- **Our Story**: three glass chapters (How we met, The proposal, The promise) with side photos.
- **Functions**: horizontal card carousel with snap scrolling; each function shows its date, time, venue and a tiny planet-style icon. Keyboard accessible.
- **RSVP**: glass form, with an animated star "ping" on submit (reduced to a static check in Low mode).

**Sample copy**: "Seven steps. One forever.", "Walk the seven steps with us as we begin our journey."

**Mobile**: orbs stack vertically then merge; stars reduced to 60; Seven Steps becomes a vertical constellation.

**Low/Off mode**: static starry gradient; the Seven Steps become a simple numbered list of glass cards.

**Manifest**
- Editable: step titles/meanings/Sanskrit lines (7 fixed, text editable), functions 2 to 8, orb colours (within palette).
- Optional: Seven Steps section can be hidden (not locked); regional preset adjusts step names (e.g. Marathi/Bengali variants).
- Allowed fonts: Playfair Display, Cormorant Garamond, Space Grotesk (labels only).

---

## 7. Muslim templates

Key functions: **Mehndi, Mayoun/Haldi (regional), Baraat, Nikah, Rukhsati, Walima**. The manifest exposes a **region/style preset** (South Asian, Arab, Turkish, Southeast Asian), changing function names and sample copy. Text supports **English + Urdu/Arabic** side by side.

Specific rules for these templates (see also §3):
- **Photos optional and off by default**; templates look complete with geometry and calligraphy alone.
- **Bismillah header** (optional, on by default): "Bismillah ir-Rahman ir-Rahim" in Arabic script. It must appear at the **top of the page** and not be placed on a decorative or interactive element that could be tapped or animated irreverently; it only fades in softly.
- **No letter-by-letter animation on Arabic/Urdu script** (breaks shaping); animate by word or fade as a whole.
- **No music autoplay** (already global); if the user adds music, the manifest warns that some families prefer no instrumental music, and supports a **Nasheed/duff-friendly** option (any user-supplied audio).
- Qur'anic/Hadith text: user-editable sample, marked "Replace with your preferred verse".

---

### 7.1 `wedding-05` Arabesque Aurora

- **Concept**: elegant, luminous Islamic geometry as the visual language. Emerald and gold, with a soft aurora glow, and a geometric tiling that **draws itself** line by line. Quiet luxury with a futuristic sheen.
- **Palette**: background `#03231F` (deep emerald), surface `#07352E`, primary `#D8B45A` (soft gold), secondary `#2FD3A0` (aurora mint), accent `#7BE7D0`, text `#F4F1E6`, muted `#9DBDB3`; glass tint `rgba(7,53,46,0.62)`.
- **Fonts**: Latin heading **Cormorant Garamond** 600; labels **Jost** 400 (small caps, wide tracking, Latin only); body **Inter** 400. Arabic/Urdu: **Amiri** (Arabic) / **Noto Nastaliq Urdu** (Urdu) / **Aref Ruqaa** (decorative calligraphic lines). No letter-spacing on Arabic script.
- **Motion tech**: GeometricTiling (SVG draw), AuroraBackground (emerald/teal), LightBeams, GlassCard, DrawOnScroll, soft ParticleField (tiny gold motes, 30).
- **Section order**: Hero > Bismillah & Verse > The Couple > Nikah Details > Events (Mehndi/Baraat/Walima) > Gallery (optional) > Venue > Dua & Notes > RSVP > Footer (10).

**Hero**
- Background: AuroraBackground (emerald with a teal and a faint gold band) beneath a **full-screen geometric tiling** (8-point star + interlace) at 12% opacity, drawn in over about 4 s from the centre outward, then static.
- Bismillah in Arabic calligraphy `(25, 4, 50 x 8)` fading in softly (no letter animation).
- Central **octagon frame** (the 8-point star outline) `(30, 16, 40 x 40)` drawn with a gold stroke; inside: the couple's photo (optional; `octagon` mask), or the monogram/initials in a refined serif.
- Names `(8, 60, 84 x 12)`: Latin names in Cormorant, with the Arabic/Urdu transliteration on a line beneath (editable).
- "Nikah" label + date + venue `(18, 76, 64 x 10)`; a slim scroll cue.

**Image slots (all optional, off by default)**: `hero.couple` (octagon), `gallery.1..6` (rounded or arch, glass border), `venue.photo` (landscape), `family.1..2` (circle).

**Signature animations**
1. Geometric tiling draws itself, then breathes (a very slow 2% scale pulse of the gold lines).
2. Light beams drift diagonally across the hero (Full mode only), like sunlight through a mashrabiya.
3. Section dividers: a small 8-point star that rotates 45 degrees as it scrolls into view, then stays still.
4. Glass cards slide up with a slight blur-in.
5. Venue section: a mashrabiya-style lattice "opens" (clip-path reveal) to show the venue photo or map.

**Specific sections**
- **Bismillah & Verse**: centred, calm. Sample (editable, marked as sample): a short, commonly used verse about tranquillity and mercy between spouses, with its English translation and reference. Arabic text in Amiri (large), translation in Cormorant italic.
- **Nikah Details**: glass card with time (Nikah), venue, and an optional "Mahr/Walimah hosted by" line (all optional text rows). A clear **dress note** option: "Modest attire requested" (toggle).
- **Events**: card trio for Mehndi, Baraat, Walima with date/time/venue, and optional **dietary badge** ("Halal catering"). Up to 6 events.
- **Dua & Notes**: a short dua request for the couple, plus the optional InfoCardSet (parking, accommodation, separate arrangements for ladies/gentlemen if the family wants them).

**Sample copy**: "Nikah of Zayd & Amina", "With the blessings of Allah, together with our families, we invite you to celebrate the Nikah of our children." (Arabic/Urdu mirror lines included in the sample metadata, flagged as sample.)

**Mobile**: tiling scales to cover the viewport; octagon 70% width; events become vertical cards.

**Low/Off mode**: tiling is a static SVG; no aurora movement; no light beams; sections fade in.

**Manifest**
- Editable: all text including Arabic/Urdu lines, event list (2 to 6), verse block, toggles (Bismillah, photo, dress note, halal badge).
- Locked: tiling generator (pattern choice: 8-point star / 12-point rosette / interlaced hex, editable in the properties panel), glass-card styling.
- Allowed fonts: Cormorant Garamond, Jost (Latin); Amiri, Noto Naskh Arabic, Noto Nastaliq Urdu, Aref Ruqaa (Arabic/Urdu).
- `direction` per text element supported (RTL lines inside the LTR page).

---

### 7.2 `wedding-06` Midnight Nikah

- **Concept**: a serene, modern **night scene**: a crescent moon, soft stars, and glowing lanterns (fanous). The couple's names are revealed in **calligraphic light** as if written with a glowing pen. Romantic, cinematic, and calm.
- **Palette**: background gradient `#070B1F` (night) to `#12204A` (deep blue), surface `#10193D`, primary `#F3D98B` (moon gold), secondary `#8FB4FF` (moonlight blue), accent `#FFB86B` (lantern amber), text `#F5F3EA`, muted `#A5B0D6`.
- **Fonts**: Latin heading **Fraunces** 500; labels **Manrope** 500; body **Manrope** 400. Arabic/Urdu: **Aref Ruqaa** (titles), **Amiri** (body), **Noto Nastaliq Urdu** (Urdu body).
- **Motion tech**: ParticleField (stars, 3 layers + occasional shooting star), DrawOnScroll (calligraphy path), animated lantern glow (CSS), parallax skyline silhouette (mosque domes and minarets as **abstract shapes**), GlassCard, soft LightBeams (moonlight).
- **Section order**: Hero (night) > Name Reveal > Bismillah & Verse > Nikah & Events > Venue > Dua > Gallery (optional) > RSVP > Footer (9).

**Hero**
- Night-sky gradient with parallax stars. A **crescent moon** SVG `(66, 6, 22 x 26)` glowing softly; a faint star sits within its curve (a well-known visual motif; kept still and decorative).
- Three-layer skyline silhouette at the bottom `(0, 70, 100 x 30)`: abstract domes and minarets in deep blue, with 2 to 3 tiny lit windows (amber) that twinkle slowly.
- Hanging **lanterns** (3 to 5 fanous) from the top edge at different heights `(10..90, 0, ... )`, swaying gently (a 1 to 2 degree pendulum) with a warm amber glow.
- Centre: Bismillah `(25, 22, 50 x 8)` then a short line "Together with their families" `(28, 34, 44 x 4)`.
- Names are drawn as **glowing calligraphy**: an SVG path (script-style Latin, or the Arabic/Urdu names in Aref Ruqaa) traced with a glowing stroke, then filled in. `(10, 42, 80 x 16)`.
- Date/venue `(20, 62, 60 x 6)`.

**Image slots (optional, off by default)**: `hero.couple` (circle inside the moon crescent or a window arch), `gallery.1..6` (`window` pointed-arch mask), `venue.photo` (landscape).

**Signature animations**
1. Calligraphy name reveal (stroke draw 3 s, then fill fade). For the Latin names: an actual script font drawn via SVG path generated from the text (fallback: a soft fade-in when the path generator is unavailable).
2. Lanterns sway and glow; the glow subtly brightens as the user scrolls down.
3. Parallax skyline; the moon drifts slowly across the sky as you scroll (a few percent only).
4. Occasional shooting star (Full mode only).
5. Section transition: a thin crescent line that draws across the viewport.

**Specific sections**
- **Name Reveal**: a full-height section with the couple's names in large calligraphy and a one-line meaning or blessing; users can write the names in Latin, Arabic or Urdu (or both).
- **Nikah & Events**: a vertical timeline with lantern-shaped nodes (each lights amber as it enters view); events: Mehndi, Nikah, Walima (add up to 6), each with time and place.
- **Dua**: a centred quiet block; no animation except a gentle fade; optional audio dua clip upload (never autoplay).

**Sample copy**: "Bilal & Sara", "Join us for the Nikah as we begin a new chapter, under the blessings of Allah."

**Mobile**: lanterns reduced to 3; skyline simplified; names scale to 90% width; calligraphy draw speeds up to 2.5 s.

**Low/Off mode**: static gradient sky with a still moon and lanterns (no sway); names fade in.

**Manifest**
- Editable: names in 2 scripts, verse/dua text, events (2 to 6), lantern count (0 to 5), moon visibility toggle.
- Optional: photo slots; calligraphy font choice (Aref Ruqaa / Amiri / a Latin script from a short list).
- Locked: skyline silhouette shapes (abstract; no recognisable specific landmark).

---

## 8. Christian templates

Christian weddings vary by denomination (Catholic, Orthodox, Protestant, Evangelical, Mar Thoma, Syrian Christian, etc.). The manifest exposes a **ceremony type** (Nuptial Mass, Church wedding, Garden/Chapel blessing, Civil + blessing) and a **denomination-neutral** default. Common items: Engagement/Betrothal (Mothiramothiram in Kerala), Church ceremony, Reception, Order of service, Bible reading.

Rules (see also §3):
- The **cross** is optional and shown quietly (static or a gentle glow); never animated as a toy.
- **Bible verse** slot is editable; the sample is a widely used passage on love (1 Corinthians 13) in a short form with reference.
- No saints/Mary/Jesus imagery generated; user-provided art only, in an optional "icon" slot.
- Optional **Order of Service** card list (Processional, Reading, Exchange of Vows, Rings, Blessing, Recessional) for guests unfamiliar with the ceremony.

---

### 8.1 `wedding-07` Stained Light

- **Concept**: a modern, animated take on **stained glass**: coloured geometric panes with light passing through them. Cathedral grandeur, but clean, graphic and digital. Jewel tones on deep navy.
- **Palette**: background `#0A1230` (navy), surface `#101B45`, jewel panes: ruby `#C4314B`, sapphire `#2D5BFF`, amber `#F2A93B`, emerald `#1FA971`, violet `#7A4DE0`; primary `#F5E3B3` (candle gold), text `#F7F4EA`, muted `#A9B3DA`.
- **Fonts**: heading **Playfair Display** 600 (names, large); labels **Cinzel** 400 (small caps); body **Lora** 400; script **Pinyon Script** ("and").
- **Motion tech**: SVG stained-glass generator (Voronoi/geometric panes with lead lines), LightBeams (volumetric rays), ParticleField (dust motes in light, 30), parallax, SplitText, TiltCard. **Optional WebGL**: a light-caustics shader that casts coloured light onto a floor plane (desktop only, lazy-loaded; static gradient fallback).
- **Section order**: Hero (rose window) > Welcome > The Couple > Order of Service > Details > Gallery > Venue (Church + Reception) > RSVP > Footer (9).

**Hero**
- Centred **rose window**: a large circular stained-glass SVG `(18, 6, 64 x 64)` made of radial panes in the jewel palette with dark "lead" lines. On load the panes **light up one ring at a time** from the centre (800 ms per ring), as if the sun is rising behind the glass.
- Light beams stream diagonally from the top-right through the window into the lower scene, with dust motes floating in them.
- In the centre of the rose window: the couple's photo in a circle (optional), or a ring/infinity monogram.
- Optional **cross** as a small quiet glyph `(48, 3, 4 x 5)` above the window (toggle; default on; static glow only).
- Names `(8, 72, 84 x 12)`: "Daniel" / script "and" / "Grace"; date + church `(20, 87, 60 x 6)`.

**Image slots**: `hero.couple` (circle in the rose window, optional), `couple.1..2` (`window` pointed-arch mask), `gallery.1..6` (tall arches in a nave-like grid), `venue.church`, `venue.reception` (landscape).

**Signature animations**
1. Rose window lighting up ring by ring; then a slow "breathing" of the glass brightness (+/- 6%).
2. Beams of light sweeping slowly with the scroll position (Full mode), and a subtle **coloured light patch** projected on the page background that shifts as the sun moves.
3. Section dividers: a thin lead-line arch that draws itself and fills with a pane colour.
4. Photo arches rise with a clip-path "reveal from the bottom", like a doorway opening.
5. Order of Service: each step fills with its pane colour when scrolled into view.

**Specific sections**
- **Welcome**: a short, warm message from the families with a small verse block (editable; sample: "Love is patient, love is kind..." with reference).
- **Order of Service**: 6-step list with pane-coloured bullets (editable; add or remove steps).
- **Venue**: two glass cards: Church (ceremony time, address, map) and Reception (time, address, map); optional "Dress code" and "Shuttle/parking" info cards.

**Sample copy**: "Daniel & Grace", "Together with God and our families, we invite you to celebrate our wedding."

**Mobile**: the rose window is 92% width and is cropped at the bottom; photo arches become a horizontal swipe gallery; WebGL disabled; beams simplified.

**Low/Off mode**: static stained-glass SVG with all panes lit; no beams, no motes.

**Manifest**
- Editable: all text, ceremony type, Order of Service (3 to 10 steps), verse, window pane palette (choose from 4 presets or custom within allowed hues), cross toggle.
- Locked: pane geometry generator (seed and ring count editable: 3 to 6 rings).
- Allowed fonts: Playfair Display, Cinzel, Cormorant Garamond, Lora.

---

### 8.2 `wedding-08` Celestial Vows

- **Concept**: airy, white and champagne **glass UI** with soft light, floating doves and a **vows scroll** that unrolls as you read. Minimal, modern, quietly futuristic; ideal for chapel and garden weddings.
- **Palette**: background gradient `#FBF8F3` to `#EEF2FA` (ivory to pale sky), surface `rgba(255,255,255,0.65)` (glass), primary `#C7A15A` (champagne gold), secondary `#8FA8D8` (soft sky), accent `#E7C9C0` (blush), text `#2B2F3A`, muted `#7C8296`.
- **Fonts**: heading **Cormorant Garamond** 500 (very large, light); labels **Montserrat** 300 (uppercase, wide tracking); body **Montserrat** 300; script **Great Vibes** (vows signature line).
- **Motion tech**: AuroraBackground (very soft pastel), floating dove silhouettes (SVG, parallax, 3 to 5), ParticleField (light dust, 25), GlassCard, scroll-driven **vows scroll** (clip-path + parchment texture), DrawOnScroll for rings, SplitText, TiltCard.
- **Section order**: Hero > Welcome > Our Story > **Our Vows (scroll)** > Ceremony & Reception > Gallery > Venue > Wedding Party > RSVP > Footer (10).

**Hero**
- Soft pastel aurora background with a faint white light halo above the names.
- Two **interlocking rings** drawn in champagne gold `(40, 8, 20 x 14)`; they draw themselves, then gently rotate toward each other until they interlock, with a tiny sparkle at the join (one sparkle only; never repeated).
- Names, huge thin serif, split-word reveal `(6, 28, 88 x 18)`: "Joshua" / script "&" / "Maria".
- Date/venue `(20, 50, 60 x 7)`.
- Couple photo in a **tall arch** `(32, 60, 36 x 36)` (portrait, optional) overlapping the bottom of the hero, with a frosted glass caption chip: "Saturday, 14 June".
- 3 to 5 doves (abstract white silhouettes) drifting slowly across at different depths; they never flap rapidly and stop in Low mode.

**Image slots**: `hero.couple` (arch, optional), `story.1..4` (rounded 24, parallax drift), `gallery.1..8` (justified rows), `party.1..8` (circle).

**Signature animations**
1. Rings interlocking (once).
2. Doves drifting with parallax; slower dove for the foreground, faster for the distance.
3. **Vows Scroll**: a glass parchment panel that unrolls vertically with the scroll (clip-path height tied to scroll progress). The groom's and bride's vows appear line by line, each line fading and de-blurring as it enters. A script signature line animates (stroke draw) at the end.
4. Section reveals: glass cards rise with soft blur-in.
5. Gallery: photos gently change scale on hover/focus (desktop), no heavy lightbox effects.

**Specific sections**
- **Our Vows**: two columns (his / hers) or one column; text is **user-written** (vows are personal), with a sample.
- **Wedding Party**: circular photos with role labels (Best man, Maid of honour, Groomsmen, Bridesmaids, Flower girl, Ring bearer); add/remove up to 12.
- **Ceremony & Reception**: glass cards; optional "Order of service", "Registry", "Dress code", "Accommodation" info cards from the InfoCardSet.

**Sample copy**: "Joshua & Maria", "Join us as we exchange vows and begin our lives together.", sample vow lines (marked as sample).

**Mobile**: rings 40% width; doves reduced to 2; vows panel is full-width, scroll-linked unroll simplified to a fade-up per line.

**Low/Off mode**: static pastel gradient; rings already interlocked; vows fully visible; no doves.

**Manifest**
- Editable: all text, vows, party members, ceremony type, ring style (plain / twisted / diamond), arch photo toggle.
- Allowed fonts: Cormorant Garamond, Montserrat, Great Vibes, Playfair Display.

---

## 9. Sikh templates

Key functions: **Roka, Kirtan/Sukhmani Sahib path, Jaago, Chooda & Kalire, Sangeet, Milni, Anand Karaj (at the Gurdwara), Doli, Reception**. Text supports **English + Punjabi (Gurmukhi)**.

Rules (see also §3):
- **Ik Onkar** and **Khanda** are sacred symbols: shown once, small, respectful, static (a soft glow at most). They are **never** used as a repeating pattern, animated object, or confetti/particle shape.
- **No photos of Gurus or Gurbani on decorative surfaces**; Gurbani lines (e.g. the Mool Mantar or a Shabad) appear in a dedicated, still, high-contrast text block with a note "Replace/confirm with your Granthi or family." Couple photos are **optional**.
- **Gurdwara etiquette info card** (optional): head covering, no shoes, no alcohol or tobacco on the premises, langar information.
- Gurmukhi must use correct shaping fonts (**Noto Sans Gurmukhi**, **Anek Gurmukhi**); no letter-by-letter animation.

---

### 9.1 `wedding-09` Phulkari Neo

- **Concept**: **phulkari** ("flower work") embroidery from Punjab reimagined as a modern digital pattern. Geometric stitch motifs **stitch themselves** across the screen in vivid thread colours on deep blue. Joyful, vibrant, celebratory, with a futuristic neon-thread glow.
- **Palette**: background `#0C1B4D` (deep navy), surface `#13286B`, thread colours: saffron `#FF9F1C`, magenta `#E5307A`, turquoise `#19C3B1`, lime `#B6E35B`, cream `#FFF3D6`; text `#FFF8E7`, muted `#B5BEE6`.
- **Fonts**: heading **Yatra One** / **Poppins** 700 for English names (bold, joyful); labels **Poppins** 500; body **Poppins** 400; Gurmukhi **Anek Gurmukhi** / **Noto Sans Gurmukhi**; script accent **Kalam** for small handwritten notes.
- **Motion tech**: StitchPattern (SVG dashed paths "sewing" in), AuroraBackground (deep blue to violet), ParticleField (tiny thread sparkles, 30), SplitText (Latin only), GlassCard, TiltCard, a **bhangra-beat** pulse (a rhythmic 100 bpm scale pulse, used only on a decorative bar graphic, **off** in Low/Off mode and by default when audio is absent).
- **Section order**: Hero > Welcome > Couple > Functions (Jaago, Mehndi, Sangeet, Anand Karaj, Reception) > Countdown > Gallery > Venue > Gurdwara Info > RSVP > Footer (10).

**Hero**
- Deep blue background with a **phulkari border frame** around the viewport: a band of diamond and zigzag stitches that sews itself clockwise around the screen in about 3.5 s (stroke-dashoffset), each stitch row in a different thread colour, with a faint neon glow.
- Centre: Ik Onkar (small, static, cream, soft glow) `(46, 6, 8 x 8)`, with a Gurmukhi line "ੴ ਸਤਿ ਨਾਮੁ" (editable; marked as sample, to be confirmed by the user's family/Granthi). Optional.
- Couple photo in a **rounded diamond mask** `(32, 18, 36 x 40)` (portrait, optional) with a stitched border (running stitches in saffron). Without a photo: the monogram inside the diamond.
- Names, bold `(6, 62, 88 x 14)`: "Harpreet" / "&" / "Simran", with a Gurmukhi mirror line beneath (editable).
- Date/city `(20, 78, 60 x 6)`; a "Save the date" glass chip `(36, 88, 28 x 6)`.

**Image slots (optional)**: `hero.couple` (diamond), `couple.1..2` (rounded), `gallery.1..8` (rounded with stitched borders, bento grid), `venue.gurdwara`, `venue.reception`.

**Signature animations**
1. The phulkari frame stitching itself around the viewport on load.
2. Section dividers: a single row of stitches (zigzag) that sews left to right as it enters view.
3. Functions as **embroidery patch cards**: each card has a different motif border (sunflower, diamond, star); on hover/focus the stitches "re-thread" once.
4. Thread sparkles drifting; they clump slightly around headings (Full mode).
5. A **Jaago / Sangeet energy section** gets slightly more playful motion (e.g. the stitched border pulses gently on a 100 bpm beat) while the Anand Karaj section is **still and calm** (no pulse, no sparkles).

**Specific sections**
- **Functions**: up to 8 patch cards; each has date, time, venue and a dress suggestion with colour swatches (e.g. "Pastel and floral" for Mehndi).
- **Gurdwara Info** (optional): Anand Karaj details, etiquette card (head covering, no shoes, no alcohol/tobacco), langar information, and parking/shuttle.
- **Welcome**: a short invitation text in English with an optional Punjabi line ("Sat Sri Akal" greeting).

**Sample copy**: "Harpreet & Simran", "With the blessings of Waheguru, we invite you to the Anand Karaj and celebrations of our children."

**Mobile**: the stitched frame wraps the screen edges only (thinner); patch cards stack; sparkles reduced to 15.

**Low/Off mode**: frame is a static stitched border; no sparkles, no beat pulse.

**Manifest**
- Editable: all text including Gurmukhi lines, function list (2 to 8), thread colours (choose 3 to 5 from presets), Ik Onkar toggle, Gurdwara info card toggle.
- Locked: Ik Onkar placement/size, stitch pattern generator (motif choice: diamond / sunflower / zigzag / mixed).
- Allowed fonts: Poppins, Yatra One, Anek Gurmukhi, Noto Sans Gurmukhi, Kalam.

---

### 9.2 `wedding-10` Anand Karaj Glow

- **Concept**: a **serene, luminous, minimal** template for the sacred centre of the day. Soft kesari (saffron) light on white, thin geometry, wide whitespace, very calm motion: it feels like early morning light in the Gurdwara.
- **Palette**: background `#FFFDF8` (warm white), surface `rgba(255,255,255,0.7)`, primary `#F28C28` (kesari), secondary `#FFD9A0` (soft saffron), accent `#1E3A8A` (navy blue, for subtle contrast), text `#2A2623`, muted `#8A7F73`.
- **Fonts**: heading **Cormorant Garamond** 500; labels **Jost** 400 (small caps); body **Jost** 300; Gurmukhi **Noto Sans Gurmukhi** / **Anek Gurmukhi** (never letter-spaced).
- **Motion tech**: AuroraBackground (very pale saffron to white), slow LightBeams (soft vertical rays from the top), DrawOnScroll for thin line geometry, SplitText (Latin only, fade by word), GlassCard. No particles by default.
- **Section order**: Hero > Welcome > Shabad (Gurbani block) > Couple > Anand Karaj & Events > Venue (Gurdwara) > Etiquette > Gallery (optional) > RSVP > Footer (10).

**Hero**
- Warm white background with a **soft saffron glow** rising from the bottom and two very slow vertical light rays from the top.
- Thin line geometry: a **lotus-like circle of 8 or 12 intersecting circles** (flower of life style, generic, not a sacred glyph) `(25, 8, 50 x 50)` drawn in fine saffron strokes (about 4 s), then still.
- At the centre: the couple's monogram or photo in a circle `(40, 22, 20 x 24)` (optional).
- Ik Onkar small and static `(47, 3, 6 x 6)` (optional, default on).
- Names `(10, 62, 80 x 12)`: calm serif, fade by word; Gurmukhi mirror line beneath.
- "Anand Karaj" label + date + Gurdwara name `(20, 78, 60 x 10)`.

**Image slots (optional)**: `hero.couple` (circle), `couple.1..2` (circle), `gallery.1..6` (tall rounded rectangles), `venue.photo` (landscape).

**Signature animations**
1. Fine-line geometry drawing itself, then fully still.
2. Slow light rays (Full mode): 2 rays, 30 to 40 s per sweep, very low opacity.
3. Sections fade up with a short 300 ms ease; **no bounce, no scale pops**.
4. Section dividers: one thin saffron line that extends from the centre outward.
5. The **Shabad block** has **no animation at all** (static, high contrast), to keep the text undisturbed.

**Specific sections**
- **Shabad**: a dedicated block for Gurbani text in Gurmukhi (large, calm), with transliteration and translation lines (all editable). A required small note in the editor: "Please confirm this text with your family or Granthi."
- **Anand Karaj & Events**: glass timeline with the day's order (Milni, Anand Karaj, Langar, Doli/Reception) and times.
- **Etiquette**: InfoCardSet specialised: head covering, remove shoes, no alcohol/tobacco on Gurdwara premises, langar, children welcome.

**Sample copy**: "Gurpreet & Amrit", "By the grace of Waheguru, we joyfully invite you to witness the Anand Karaj."

**Mobile**: geometry scales to fill the width; photos optional; timeline is vertical; light rays disabled.

**Low/Off mode**: static geometry, pale gradient; all text immediately visible.

**Manifest**
- Editable: all text, Gurmukhi blocks, events (2 to 6), etiquette cards (toggle each), geometry style (8-circle / 12-circle), Ik Onkar toggle.
- Locked: Ik Onkar placement/size; Shabad block styling and no-animation rule.
- Allowed fonts: Cormorant Garamond, Jost, Noto Sans Gurmukhi, Anek Gurmukhi.

---

## 10. Uniqueness matrix

| ID | Name | Hero concept | Primary motion | Mood | Photos | Scripts |
|---|---|---|---|---|---|---|
| wedding-03 | Neon Mandap | Generative mandala + octagon-arch | Mandala bloom, embers | Regal-futuristic | Optional (monogram fallback) | Latin + Devanagari |
| wedding-04 | Cosmic Saptapadi | Two orbs merge in a starfield | Scroll-driven constellation | Romantic sci-fi | Optional | Latin + Devanagari |
| wedding-05 | Arabesque Aurora | Self-drawing geometric tiling + octagon frame | Line draw, aurora, beams | Elegant, luminous | Off by default | Latin + Arabic/Urdu |
| wedding-06 | Midnight Nikah | Night sky, crescent, lanterns | Calligraphy draw, lantern sway | Cinematic, calm | Off by default | Latin + Arabic/Urdu |
| wedding-07 | Stained Light | Rose window lighting up | Ring-by-ring light, beams | Grand, jewel-toned | Optional | Latin |
| wedding-08 | Celestial Vows | Interlocking rings + arch photo | Doves, vows scroll unroll | Airy, minimal | Optional | Latin |
| wedding-09 | Phulkari Neo | Stitched phulkari frame | Stitching, sparkle, beat pulse (celebration only) | Vibrant, joyful | Optional | Latin + Gurmukhi |
| wedding-10 | Anand Karaj Glow | Fine-line geometry + saffron light | Slow draw, soft rays (still Shabad) | Serene, reverent | Optional | Latin + Gurmukhi |

Pairs are intentionally different **within** each tradition: dark and cosmic vs. bright and graphic (Hindu), geometry-led vs. night-scene (Muslim), saturated glass vs. airy white (Christian), festive vs. reverent (Sikh).

---

## 11. Build prompts (batches)

Use after the platform steps for templates are working (Steps 4 and 5).

**Prep prompt (do this first)**
```
Read WEDDING_RELIGIOUS_TEMPLATES_README.md sections 2, 4 and 5. Implement:
(a) the shared schema changes in section 2 (templateNo widening, meta.tradition, ceremonyType,
    theme.motion, section.effects, bilingual text fields, new image shapes window/octagon),
    with migration for existing drafts and tests;
(b) the gallery tradition filter chips and manifest tradition/tags fields;
(c) the MotionGate (useMotion) with the auto-downgrade rule in 4.2 and an editor Motion switch;
(d) the shared building blocks in section 5, each with a static fallback, reduced-motion support
    and unit/visual tests;
(e) a font loader that lazy-loads Devanagari/Arabic/Gurmukhi subsets only when used.
Show everything in /dev/templates with a Motion switch (Off/Low/Full). Then pause for review.
```

**Batch prompt template**
```
Using the engine and the building blocks, and the spec in WEDDING_RELIGIOUS_TEMPLATES_README.md
section <6|7|8|9>, build the two templates for <TRADITION>.

For each template:
1. Create the folder (manifest.ts, defaultMetadata.ts, decor/, assets/, template.test.ts).
2. Implement createDefaultMetadata() exactly per the spec: palette, fonts, section order, element
   keys, desktop layouts in percent, mobile overrides, bilingual sample copy (flagged as sample),
   alt text, effects config.
3. Implement the signature animations with all three motion levels (Full / Low / Off) and a static
   fallback for every effect.
4. Apply the cultural and religious sensitivity rules in section 3 (optional photos, no animated
   sacred symbols, correct RTL/Gurmukhi/Devanagari handling, no letter-splitting on those scripts).
5. Manifest: editable/locked flags, item limits, allowed fonts, regional/ceremony presets,
   toggles listed in the spec.
6. Register in templates/index.ts with tradition and tags.
7. Tests: default metadata validates; manifest consistent; all images have alt text; contrast >= 4.5
   for default text/background pairs (including text on glass cards); no flashing > 3/s.
8. Show in /dev/templates (desktop, mobile, Off/Low/Full, LTR/RTL where relevant).
Pause and summarise so I can review visually before the next batch.
```

**Batch order**
1. Prep (schema, motion system, shared blocks)
2. Hindu: `wedding-03`, `wedding-04`
3. Christian: `wedding-07`, `wedding-08` (lowest risk, no RTL; validates the glass/beam blocks)
4. Muslim: `wedding-05`, `wedding-06` (RTL and Arabic/Urdu shaping)
5. Sikh: `wedding-09`, `wedding-10` (Gurmukhi shaping)
6. Final review of all 10 wedding templates, Lighthouse run per template in Low and Full modes

---

## 12. QA checklist

Per template:
- [ ] Renders correctly at 390, 768 and 1280 px with no horizontal scroll.
- [ ] Default metadata validates; manifest matches; `tradition` and `tags` set.
- [ ] **Motion**: Full, Low and Off all look complete; Off shows all content immediately; auto-downgrade works (test with CPU throttling and Save-Data).
- [ ] No animation on sacred text blocks (Shabad, Bismillah, verses, mantras beyond a gentle fade-in).
- [ ] Sacred symbols (Om, Ik Onkar, Khanda, crescent/star, cross) are small, static or softly glowing, never repeated as wallpaper or used as particles.
- [ ] Photos optional where specified; layout looks complete with no photos.
- [ ] **Scripts**: Devanagari / Arabic / Urdu / Gurmukhi lines render with the right font, correct shaping, correct direction, **no letter-spacing, no letter-by-letter animation**.
- [ ] Bilingual text works in the editor (primary + alternate) and on the public page.
- [ ] Glass cards keep >= 4.5:1 text contrast over the busiest part of the background.
- [ ] Keyboard focus visible; carousels/timelines keyboard accessible; countdown and schedule are real text.
- [ ] Performance: initial JS for view mode <= 150 KB gzip; effect libs lazy-loaded; Lighthouse Performance >= 85 (Full), >= 90 (Low) on a mid-range mobile profile.
- [ ] Heavy effects (WebGL) lazy-load only on capable devices; static fallback verified.
- [ ] Sample sacred text is flagged "sample, please confirm"; no copyrighted religious artwork; asset licences recorded.
- [ ] Identical rendering in gallery, editor, preview and public page.
- [ ] Reviewed by at least one person from the relevant community before release (strongly recommended for sample wording and symbol usage).
