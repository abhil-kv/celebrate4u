# Invitation Templates Specification (15 Events × 2 Templates = 30)

Detailed design and structure spec for every template in the invitation platform. This is the reference for **Step 4** (Wedding) and **Step 5** (remaining 14 events) of the build prompts. Hand it to the AI/developer together with the project brief.

---

## Table of contents

1. [How templates work](#1-how-templates-work)
2. [Folder structure per template](#2-folder-structure-per-template)
3. [Global rules for all templates](#3-global-rules-for-all-templates)
4. [Shared section library](#4-shared-section-library)
5. [Layout coordinate system](#5-layout-coordinate-system)
6. [Template specs by event](#6-template-specs-by-event)
7. [Uniqueness matrix](#7-uniqueness-matrix)
8. [Build prompts (batches)](#8-build-prompts-batches)
9. [QA checklist](#9-qa-checklist)

---

## 1. How templates work

A template is **not** hand-coded HTML. It is:

- a **manifest** (what the user may edit/add/remove),
- a **`createDefaultMetadata()`** factory (all sample text, images, fonts, colours, positions, section order),
- optional **template-specific decorative components** (e.g. a mandap border, confetti layer).

All of them render through the shared `<TemplateRenderer metadata mode device />`. The metadata JSON is the single source of truth, so a template is fully described by data: text values, fonts, font sizes, colours, image orientation/size/position, and section order.

## 2. Folder structure per template

```
web/templates/
  index.ts                       registry: templateId -> { manifest, createDefaultMetadata }
  _shared/
    sections/                    shared section components (see §4)
    decor/                       confetti, sparkles, clouds, borders, patterns
    icons/
  wedding/
    wedding-01-royal-mandap/
      manifest.ts
      defaultMetadata.ts
      decor/                     template-only decorative components/SVGs
      assets/                    bundled sample images (webp) + licence note
      template.test.ts           validates default metadata + manifest
    wedding-02-minimal-botanical/
      ...
  engagement/ ... (same pattern for all 15 events)
```

Template id format: `<event>-<NN>` (e.g. `wedding-01`), with `templateNo` 1 or 2. Folder slug is for humans only.

## 3. Global rules for all templates

- **Mobile-first**: every template is designed at 390 px width first, then enhanced for tablet (768) and desktop (1200+). Each element has a desktop layout and may have a `breakpoints.mobile` override.
- **Percent layouts**: element `x, y, w, h` are percentages of their section box (see §5).
- **Sections**: 6 to 9 per template; `hero` and `footer` are locked (cannot be deleted); other sections may be hidden, reordered, duplicated or deleted unless the manifest locks them.
- **Images**: each image slot has an id, a recommended orientation, shape, min resolution, default focal point and a bundled sample image. Slots must work with any orientation upload via `fit: cover` plus the focal point.
- **Text elements**: each has a stable `key` (e.g. `hero.names`) so event data (names, date, venue) can bind to many elements. Provide realistic sample copy, never "Lorem ipsum".
- **Fonts**: max 3 families per template (heading, body, script/accent), all from Google Fonts, lazy-loaded; the manifest lists allowed alternates. Indic-friendly fallbacks (Noto Sans/Serif Devanagari, Tamil, Kannada) added to the font stack.
- **Animation**: scroll-reveal on sections (fade-up, slide, zoom, etc.), one signature animation per template, all disabled under `prefers-reduced-motion`.
- **Accessibility**: text/background contrast >= 4.5:1 in defaults; all images need alt text (sample alt provided); animations never carry essential information.
- **Performance**: sample images <= 150 KB WebP each; hero preloaded; decorative SVGs inlined or sprite-based; no layout shift (reserve aspect ratios).
- **Sample content**: use neutral, inclusive placeholder names (e.g. "Aarav & Meera", "Riya", "Kabir") and a future placeholder date; no real brands, no copyrighted characters or artwork. Illustrations must be original or licensed (note licence in `assets/LICENSE.md`).
- **Manifest defaults** (unless a template overrides): text `editable.text = true`; decorative elements `move=false, resize=false, delete=false`; image `move/resize=true`; min image size 10% x 10%; max 100%.

## 4. Shared section library

Section `type` values used across templates (each template picks a `layoutVariant`):

| type                 | purpose                             | typical elements                          |
| -------------------- | ----------------------------------- | ----------------------------------------- |
| `hero`               | first screen                        | title/names, date, tagline, photo(s), CTA |
| `couple` / `profile` | about the host(s) / guest of honour | 1-2 portraits, bios                       |
| `story`              | journey / timeline                  | text blocks, small photos                 |
| `eventDetails`       | what/when/where                     | date, time, venue, dress code             |
| `countdown`          | live timer                          | 4 number blocks                           |
| `schedule`           | programme                           | list of time + title + place              |
| `gallery`            | photo grid/strip                    | 3 to 9 images                             |
| `venue`              | location                            | address, map button, embed                |
| `familyList`         | families/hosts                      | names, relations                          |
| `hostMessage`        | personal note/blessing              | quote text, signature                     |
| `rsvp`               | response                            | form CTA, deadline                        |
| `gifts`              | registry/wishes                     | text + links                              |
| `dressCode`          | attire                              | swatches, notes                           |
| `video`              | optional video                      | embed URL                                 |
| `footer`             | closing                             | thanks, hashtag, watermark                |
| `custom`             | event-specific                      | e.g. poll, speakers, lineup               |

## 5. Layout coordinate system

- Origin is the top-left of the **section box**; `x, y, w, h` are 0-100 (%) of that box; `z` is layer; `rotation` in degrees.
- Section box height is defined by the section's `minHeight` (in vh or aspect ratio) and grows with content flow where `layoutVariant` is flow-based.
- Specs below give coordinates as `(x, y, w x h)` for the **desktop** layout, with a mobile note when it differs.

---

## 6. Template specs by event

Each spec lists: **concept, palette, fonts, section order, hero composition, image slots, signature elements and animation, event-specific sections, sample copy, mobile behaviour, manifest notes.**

---

### 6.1 WEDDING

#### `wedding-01` Royal Mandap

- **Concept**: traditional Indian royal wedding; opulent, symmetrical, festive.
- **Palette**: primary `#6B0F1A` (deep maroon), secondary `#C9A227` (antique gold), accent `#F4E2B8` (cream gold), background `#3B0910`, surface `#4E0E17`, text `#FBEFD0`, muted `#D9C089`.
- **Fonts**: heading **Cinzel** 600; body **Cormorant Garamond** 500; script **Great Vibes**.
- **Section order**: Hero > Blessings (hostMessage) > Couple > Event Timeline (schedule) > Countdown > Gallery > Venue > Family > RSVP > Footer.
- **Hero**: centred symmetrical composition, min-height 100vh. Gold ornate border frame decor (inset 3%). Top-centre motif slot (Ganesh/Om icon, swappable) `(42, 4, 16 x 12)`. Arch-shaped couple photo `(30, 20, 40 x 48)` portrait. Names in script `(10, 70, 80 x 10)`, "Together with their families" small caps above photo `(25, 15, 50 x 4)`, date + city `(20, 83, 60 x 6)`, "Save the Date" button `(38, 91, 24 x 5)`.
- **Image slots**: `hero.couple` (portrait, arch, focal 0.5/0.35), `gallery.1..6` (mixed, rounded with gold border), `couple.groom`, `couple.bride` (portrait, circle).
- **Signature**: slowly drifting gold-dust particles in the hero; border corners draw in on load (SVG stroke animation); marigold garland divider between sections.
- **Specific sections**: **Event Timeline** as a vertical line with gold diamond nodes for Mehendi, Haldi, Sangeet, Wedding, Reception (each: date, time, venue, dress code). **Blessings** with a Sanskrit-style shloka text slot (user-editable).
- **Sample copy**: "Aarav weds Meera", "With the blessings of our elders and the love of our families, we invite you to celebrate our wedding."
- **Mobile**: all stacked centred; arch photo 70% width; timeline becomes single-column with left line.
- **Manifest**: hero motif icon replaceable from an icon set (Ganesh, Om, Kalash, Lotus, Cross, Crescent, none); border decor locked; Event Timeline items add/remove up to 8.

#### `wedding-02` Minimal Botanical

- **Concept**: modern, airy, editorial; soft sage line-art on ivory.
- **Palette**: primary `#5F7A61` (sage), secondary `#A8B8A0`, accent `#C97B63` (terracotta), background `#FBF8F1`, surface `#FFFFFF`, text `#2B2F2A`, muted `#7A8277`.
- **Fonts**: heading **Jost** 300 uppercase wide tracking; body **Jost** 400; script **Allura** (accent only on "&").
- **Section order**: Hero (split) > Welcome note > Our Story (polaroids) > Details > Schedule > Venue > RSVP > Footer (7 sections; Gallery optional).
- **Hero (split 50/50)**: left half full-bleed photo `(0, 0, 50 x 100)` portrait, soft inner shadow; right half text block: small "We're getting married" `(56, 28, 38 x 4)`, names stacked large `(56, 34, 38 x 22)` with script "&", date `(56, 60, 38 x 6)`, venue line `(56, 67, 38 x 4)`, line-art leaf SVG top-right `(80, 4, 16 x 18)` and bottom-left of the right half.
- **Image slots**: `hero.photo` (portrait, rect), `story.1..4` (polaroid frames, slight rotation -4 to +5 deg, landscape/portrait mixed), `venue.photo` (landscape, rounded 12).
- **Signature**: line-art leaves "grow" (stroke draw) on load; polaroids drop in with a slight bounce on scroll.
- **Specific sections**: **Our Story** as 4 polaroids with captions (e.g. "First met", "First trip", "The proposal", "Forever"); **Details** as three minimal columns (Ceremony, Reception, Dress code).
- **Sample copy**: "Priya & Rohan", "We can't wait to celebrate with you."
- **Mobile**: hero becomes photo on top (60vh) then text; polaroids as a horizontal snap-scroll carousel.
- **Manifest**: leaf decor colour follows `theme.palette.secondary`; polaroid rotation editable within +-10 deg.

---

### 6.2 ENGAGEMENT

#### `engagement-01` Ring Glow

- **Concept**: romantic, glowing, celebratory.
- **Palette**: primary `#D98B9B` (rose), secondary `#E8C4A0` (rose gold), accent `#FFF1E6`, background gradient `#FFE6EC > #FFF6EE` (160 deg), text `#5A2D3A`, muted `#A07A86`.
- **Fonts**: heading **Playfair Display** 600; body **Lato** 400; script **Pinyon Script**.
- **Section order**: Hero > Announcement > Couple > Details > Countdown > Gallery > Venue > RSVP > Footer.
- **Hero**: two overlapping circular portraits (bride-to-be, groom-to-be) centred: left circle `(24, 22, 28 x 40)`, right circle `(46, 28, 28 x 40)` overlapping about 6%, with a rose-gold ring SVG linking them at the overlap `(40, 44, 14 x 14)`. Script "We're Engaged!" `(20, 8, 60 x 10)`, names `(15, 70, 70 x 9)`, date `(25, 81, 50 x 5)`.
- **Image slots**: `hero.partnerA`, `hero.partnerB` (square, circle); `gallery.1..6` (square grid, circle or rounded toggle).
- **Signature**: ring sparkle (small star glints twinkle on the ring SVG every few seconds); soft rose-gold shimmer sweep across the heading.
- **Specific sections**: **Announcement** with a short "She said yes!" story paragraph and proposal date.
- **Sample copy**: "Ananya & Vikram are engaged!", "Join us for an evening of love, laughter and dinner."
- **Mobile**: circles scale to 40% width each, still overlapping; countdown shrinks to 2x2 grid.
- **Manifest**: ring SVG locked (position fixed relative to circles), colour follows `secondary`.

#### `engagement-02` Editorial Duo

- **Concept**: fashion-magazine feel; high contrast, asymmetric grid.
- **Palette**: primary `#111111`, secondary `#FFFFFF`, accent `#C9A24B` (gold), background `#F5F5F2`, text `#111111`, muted `#6F6F6F`.
- **Fonts**: heading **Bodoni Moda** 700 (large, tight leading); body **Inter** 400; accent **Space Mono** for small labels.
- **Section order**: Hero (cover) > Date feature > Duo (about) > Details > Gallery (asymmetric) > Map > RSVP > Footer.
- **Hero (magazine cover)**: masthead-style title across the top "THE ENGAGEMENT" `(5, 3, 90 x 8)`; large numeric date "12.12.26" `(5, 12, 55 x 26)` in oversized Bodoni; two asymmetric photos: tall portrait `(55, 12, 38 x 60)` and smaller landscape overlapping `(35, 52, 32 x 26)`, z above; names `(5, 80, 60 x 10)`; thin gold rule lines and issue-style tag "Vol. 1 / Forever" `(70, 90, 25 x 4)`.
- **Image slots**: `hero.tall` (portrait), `hero.small` (landscape), `gallery.1..5` (asymmetric mosaic: mix of portrait/landscape).
- **Signature**: images slide in from opposite sides; number counts up/flips (date digits roll).
- **Specific sections**: **Date feature** is a full-width band with a huge date and a one-line quote; **Gallery** as a 12-col mosaic.
- **Sample copy**: "SAHIL + ISHA", "Said yes. 12.12.26."
- **Mobile**: cover stacks (date, then tall photo, then small photo offset); mosaic becomes 2 columns.
- **Manifest**: date text size constrained 6vw-18vw; gold rules locked.

---

### 6.3 BIRTHDAY

#### `birthday-01` Confetti Pop

- **Concept**: loud, fun, colourful kids/teen party.
- **Palette**: primary `#FF4D6D`, secondary `#FFC300`, accent `#3A86FF`, extra `#8338EC`, `#06D6A0`, background `#FFF9E6`, text `#2B2D42`, muted `#6B6F85`.
- **Fonts**: heading **Baloo 2** 800; body **Nunito** 600; script **Pacifico** (accent only).
- **Section order**: Hero > Party Details > Countdown > Activities > Photo Collage > Venue > RSVP > Footer.
- **Hero**: gigantic age number as the hero element: "7" `(34, 10, 32 x 50)`, 28vw tall, multicolour gradient fill, slight tilt -5 deg, with a circular photo badge of the birthday child overlapping the number `(60, 42, 26 x 34)`; text "Rohan is turning" `(20, 6, 60 x 6)`, "SEVEN!" or date-line `(15, 66, 70 x 9)`, balloon SVG cluster left `(2, 40, 18 x 40)`, party hat decor top-right.
- **Image slots**: `hero.badge` (square, circle with white border + shadow), `collage.1..5` (sticker-style: white border, rotation -8 to +8, drop shadow, stacked and overlapping).
- **Signature**: confetti pieces falling continuously over the hero (canvas/CSS, max 60 pieces, paused offscreen); age number bounces on load; balloons float gently.
- **Specific sections**: **Activities** as colourful chips (Bouncy castle, Magic show, Cake, Games); **Photo Collage** of overlapping stickers that straighten on hover/tap.
- **Sample copy**: "Rohan is turning 7!", "Come party with us: cake, games and loads of fun!"
- **Mobile**: age number 45vw; collage becomes a 2-column staggered layout; confetti reduced to 30 pieces.
- **Manifest**: the age number is a text element bound to `eventData.age`; confetti toggle in theme panel (on/off).

#### `birthday-02` Elegant Milestone

- **Concept**: sophisticated adult birthday (30/40/50/60).
- **Palette**: primary `#0B1B3A` (navy), secondary `#C9A24B` (gold), accent `#F1E3B8`, background `#0B1B3A`, surface `#13264D`, text `#F6F1E3`, muted `#AEB7C9`.
- **Fonts**: heading **Cormorant Garamond** 600; body **Montserrat** 300; numerals **Playfair Display** 700.
- **Section order**: Hero > Message > Details > Gallery (3 photos) > Venue > Dress Code > RSVP > Footer.
- **Hero**: full-bleed single large portrait `(0, 0, 100 x 100)` with a dark vignette overlay (radial, opacity 0.55) and a thin gold inner frame inset 4%; milestone numeral "40" in gold outline `(35, 20, 30 x 30)`; "Celebrating" small caps `(35, 12, 30 x 4)`; name `(15, 54, 70 x 10)`; date + venue `(25, 68, 50 x 8)`; scroll cue arrow bottom `(48, 92, 4 x 4)`.
- **Image slots**: `hero.portrait` (portrait or landscape; focal point critical), `gallery.1..3` (portrait, thin gold frame).
- **Signature**: slow Ken-Burns zoom (scale 1 > 1.06 over 20 s) on the hero photo; gold shimmer passes over the numeral once.
- **Specific sections**: **Message** with a short toast-style line and host signature; **Dress Code** with three colour swatches and a note ("Black tie optional").
- **Sample copy**: "Celebrating 40 years of Kavya", "An evening of fine dining, music and memories."
- **Mobile**: portrait fills 100svh; text bottom-aligned over a gradient.
- **Manifest**: overlay opacity editable 0.2-0.8; frame inset editable 0-8%.

---

### 6.4 ANNIVERSARY

#### `anniversary-01` Years Together

- **Concept**: warm, nostalgic memory lane.
- **Palette**: primary `#8C5A3C` (sepia brown), secondary `#D9B38C`, accent `#B8432F` (heart red), background `#F6EBDD`, surface `#FFF8EE`, text `#3E2A1D`, muted `#8B7360`.
- **Fonts**: heading **Playfair Display** 700 italic; body **Lora** 400; script **Homemade Apple** (accent).
- **Section order**: Hero > Years Counter > Our Journey (timeline) > Gallery > Details > Venue > RSVP > Footer.
- **Hero**: heart-framed couple photo (heart mask) centred `(30, 14, 40 x 46)`; "25" huge numeral behind the photo `(25, 8, 50 x 60)`, sepia tint 12% opacity; "Years of Love" `(20, 62, 60 x 8)`; couple names script `(15, 72, 70 x 9)`; date `(25, 83, 50 x 5)`.
- **Image slots**: `hero.couple` (square/portrait, `heart` shape), `journey.1..5` (small round-corner photos in the timeline), `gallery.1..6` (film-strip style with sepia filter default, user can remove).
- **Signature**: heart gently "beats" (scale 1 to 1.03 loop); timeline line draws downward as you scroll; photos have a subtle old-photo grain overlay.
- **Specific sections**: **Years Counter** counts 1 > 25 on scroll into view; **Our Journey** timeline with milestone years (1999 Met, 2001 Married, 2008 First home, 2026 Silver).
- **Sample copy**: "25 Years of Us", "Celebrate our silver anniversary with us."
- **Mobile**: timeline single column; heart photo 75% width.
- **Manifest**: sepia filter toggle in image properties; years numeral bound to `eventData.years`.

#### `anniversary-02` Golden Jubilee

- **Concept**: regal and luxurious; 50th anniversary or any milestone.
- **Palette**: primary `#B8860B` (dark gold), secondary `#E6C766`, accent `#FFF4CC`, background `#FBF6E9`, surface `#FFFFFF`, text `#3A2F12`, muted `#8A7A4A`; metallic gold gradient `#B8860B > #F5D77A > #B8860B`.
- **Fonts**: heading **Cinzel Decorative** 700; body **EB Garamond** 400; script **Parisienne**.
- **Section order**: Hero > Vows/Message > Our Years (stats) > Gallery > Details > Venue > RSVP > Footer.
- **Hero**: diamond-frame (rotated 45 deg square mask, `shape: diamond`) couple photo `(32, 16, 36 x 42)`; "50" in metallic gold gradient text `(36, 4, 28 x 12)`; "Golden Jubilee" `(20, 60, 60 x 8)`; names `(15, 70, 70 x 9)`; ornamental gold flourishes left/right `(2, 30, 18 x 14)` / `(80, 30, 18 x 14)`.
- **Image slots**: `hero.couple` (square, diamond), `gallery.1..5` (portrait, gold double-border).
- **Signature**: gold gradient shimmer sweeps across "50" and flourishes; sparkle particles at diamond corners.
- **Specific sections**: **Vows / Message** (a renewed-vows style quote block, two columns "His words / Her words"); **Our Years** as 3 stat cards (Years together, Children, Grandchildren) with count-up.
- **Sample copy**: "Fifty Golden Years", "Renewing our vows, and we want you beside us."
- **Mobile**: diamond photo 70% width; stats become horizontal swipe cards.
- **Manifest**: stat cards editable label/value, 2-5 cards.

---

### 6.5 BRIDE-TO-BE

#### `bride-to-be-01` Blush Bachelorette

- **Concept**: playful, girly, fun.
- **Palette**: primary `#F28CA6` (pink), secondary `#F7E1C8` (champagne), accent `#E8B4B8`, background `#FFF1F4`, surface `#FFFFFF`, text `#4A2A35`, muted `#A27C88`.
- **Fonts**: heading **Poppins** 700; body **Poppins** 400; script **Sacramento** (large).
- **Section order**: Hero > The Plan > Bride Tribe (photo strip) > Details > Dress Code > RSVP > Footer.
- **Hero**: bride portrait centred `(32, 14, 36 x 46)` rounded 24; huge script "Bride" `(10, 4, 80 x 14)` and "to Be" `(30, 58, 40 x 10)` with a champagne glass SVG accent; "Meera's Bachelorette" `(15, 71, 70 x 8)`; date/place `(25, 81, 50 x 6)`; scattered tiny hearts/stars `z` low.
- **Image slots**: `hero.bride` (portrait), `tribe.1..6` (circle, 6 friends, horizontally scrolling strip with name label under each).
- **Signature**: sparkle/champagne bubble rising loop in hero; strip auto-scrolls slowly (pause on touch).
- **Specific sections**: **Bride Tribe** strip with names + roles ("Maid of Honour"); **The Plan** as a 3-step playful itinerary (Brunch, Spa, Night out).
- **Sample copy**: "She's tying the knot!", "Meera's last fling before the ring."
- **Mobile**: tribe strip swipeable; hero photo 70%.
- **Manifest**: tribe members add/remove 3-10; names editable.

#### `bride-to-be-02` Spa & Sip

- **Concept**: relaxed boho pastel retreat day.
- **Palette**: primary `#B5C4B1` (sage), secondary `#E9D8C7` (sand), accent `#D9A7A0` (dusty rose), background `#FAF5EF`, surface `#FFFFFF`, text `#3F4A41`, muted `#8A958B`.
- **Fonts**: heading **DM Serif Display**; body **Quicksand** 500; script **Dancing Script**.
- **Section order**: Hero > Welcome > Activities Grid > Schedule > Dress Code > Details/Map > RSVP > Footer.
- **Hero**: rounded card layout: a large rounded rectangle photo `(8, 8, 84 x 56)` radius 28; overlapping white info card `(16, 54, 68 x 34)` radius 24 with shadow containing "Spa & Sip", bride name, date; pampas-grass / eucalyptus SVG at top-right corner `(74, 0, 24 x 30)`.
- **Image slots**: `hero.photo` (landscape), `activity.1..4` (square, rounded 20), `details.photo` (landscape).
- **Signature**: card floats up over the photo on load; eucalyptus gently sways.
- **Specific sections**: **Activities Grid** (2x2 rounded cards: Massage, Mimosas, Yoga, Face masks) each with icon and image; **Dress Code** as a swatch row of pastels + "Wear comfy, bring your robe".
- **Sample copy**: "Spa & Sip with the Bride", "A day of calm before the big day."
- **Mobile**: card overlaps less (-10%); activities 1 column.
- **Manifest**: 2-6 activity cards; swatch colours editable.

---

### 6.6 GROOM-TO-BE

#### `groom-to-be-01` Whiskey Lounge

- **Concept**: dark, masculine, classy bachelor night.
- **Palette**: primary `#1A120B` (dark wood), secondary `#C58B3A` (amber), accent `#E8C688`, background `#120C07`, surface `#241A11`, text `#F2E3C9`, muted `#A89274`.
- **Fonts**: heading **Oswald** 700 uppercase; body **Inter** 400; accent **Bebas Neue**.
- **Section order**: Hero > The Night > Lineup/Itinerary > Guests > Details > RSVP > Footer.
- **Hero**: wood-grain texture background; groom portrait in grayscale with amber duotone `(50, 0, 50 x 100)` right half, bleeding into the dark; left text: "THE LAST NIGHT OF FREEDOM" `(5, 20, 44 x 22)` in huge condensed type, "Kabir's Bachelor Party" `(5, 46, 44 x 6)`, date/place `(5, 56, 44 x 8)`, cigar/whiskey glass/ice icon row `(5, 70, 30 x 6)`.
- **Image slots**: `hero.groom` (portrait, grayscale + amber filter default), `guests.1..6` (square, desaturated, with amber border on hover).
- **Signature**: smoke wisps drifting upward at hero edge (low opacity CSS/canvas); amber glow pulses on icons.
- **Specific sections**: **The Night** with bold cards (Whiskey tasting, Poker, Live music); **Lineup** as a ticket-style itinerary with times.
- **Sample copy**: "One last night as a free man", "Whiskey, cards and legends."
- **Mobile**: photo becomes top banner with gradient fade; text below.
- **Manifest**: image filter locked to allowed presets (original, mono, amber duotone).

#### `groom-to-be-02` Adventure Boys

- **Concept**: outdoor trip / trek / road-trip bachelor.
- **Palette**: primary `#556B2F` (olive), secondary `#B5532A` (rust), accent `#E3C28B` (sand), background `#EFE7D6`, surface `#F8F3E8`, text `#2E3320`, muted `#7A7F66`.
- **Fonts**: heading **Anton** (uppercase); body **Rubik** 400; accent **Permanent Marker** (handwritten notes).
- **Section order**: Hero > Trip Brief > Itinerary (day-by-day) > Pack List > Crew > Map/Meetup > RSVP > Footer.
- **Hero**: topographic contour-line pattern background (SVG, opacity 0.12); large group/groom photo with torn-paper edge mask `(0, 0, 100 x 62)`; title "ADVENTURE BEFORE I DO" `(6, 64, 88 x 14)`; compass SVG `(78, 6, 16 x 22)` rotating slowly; "Goa Trek, 14-16 Nov" tag on a rust ribbon `(6, 80, 40 x 6)`.
- **Image slots**: `hero.photo` (landscape, torn-edge), `crew.1..6` (square, polaroid-taped look, rotation +-6 deg), `map.photo` (landscape).
- **Signature**: contour lines slowly pan (parallax); compass needle swings then settles; polaroids "tape" in on scroll.
- **Specific sections**: **Itinerary** as day cards (Day 1 / Day 2 / Day 3) with activity bullets and elevation/distance chips; **Pack List** checklist (tick icons).
- **Sample copy**: "Adventure Before I Do", "Pack your boots, we're hitting the trail."
- **Mobile**: day cards stack; hero photo 50vh.
- **Manifest**: Itinerary days add/remove 1-7; pack list items 3-15.

---

### 6.7 BABY SHOWER

#### `baby-shower-01` Cloud Nine

- **Concept**: dreamy pastel clouds and stars, gender-neutral.
- **Palette**: primary `#A7C7E7` (baby blue), secondary `#F8C8DC` (baby pink), accent `#FFF3B0` (soft yellow), background `#F5FAFF`, surface `#FFFFFF`, text `#4B5A73`, muted `#8E9BB3`.
- **Fonts**: heading **Fredoka** 600; body **Nunito** 500; script **Chewy**.
- **Section order**: Hero > Welcome > Details > Games/Activities > Wishes > Gift Registry > RSVP > Footer.
- **Hero**: sky-gradient background with 4 layered cloud SVGs at different depths; hot-air-balloon / balloon bunch SVG floating `(70, 10, 20 x 40)`; title "Baby on the Way" `(12, 28, 76 x 14)`; mum-to-be name `(20, 46, 60 x 8)`; date/place `(22, 58, 56 x 8)`; optional ultrasound/photo in a cloud-shaped mask `(34, 66, 32 x 24)`.
- **Image slots**: `hero.photo` (optional, `cloud` mask), `wishes.photo` (square), `gallery.1..3` (rounded, pastel border).
- **Signature**: balloon floats up/down; clouds drift slowly (parallax); stars twinkle.
- **Specific sections**: **Games** as pastel chips (Guess the due date, Diaper raffle, Baby bingo); **Wishes** box for advice/wishes with a call to action.
- **Sample copy**: "Baby Mehta is on the way!", "Shower the mum-to-be with love."
- **Mobile**: clouds reduce to 2 layers; balloon smaller.
- **Manifest**: cloud mask optional; balloon colours follow palette.

#### `baby-shower-02` Safari Cub

- **Concept**: playful jungle/safari, warm earthy.
- **Palette**: primary `#C68642` (savanna tan), secondary `#7A9E6B` (leaf green), accent `#F2C14E` (sun yellow), background `#FBF3E4`, surface `#FFFFFF`, text `#4A3622`, muted `#8F7A62`.
- **Fonts**: heading **Chango** or **Baloo 2** 800; body **Quicksand** 500; script **Caveat**.
- **Section order**: Hero > Welcome > Details > Registry & Wishes > Safari Games > Gallery > RSVP > Footer.
- **Hero**: leafy illustrated border (original palm/monstera SVG) framing the screen; original cute animal illustrations (lion cub, giraffe, elephant; custom-drawn, not copyrighted characters) peeking from corners `(2, 60, 22 x 30)` and `(76, 60, 22 x 30)`; centred "Oh Baby! A little cub is coming" `(15, 22, 70 x 18)`; date `(25, 44, 50 x 6)`; round photo or sonogram `(36, 54, 28 x 34)`.
- **Image slots**: `hero.photo` (square, circle with leaf wreath), `gallery.1..4` (rounded, wood-sign frame).
- **Signature**: animals peek in (slide + bounce); leaves sway; paw-print trail divider between sections.
- **Specific sections**: **Registry & Wishes** with registry link buttons (stores) and a wish card; **Safari Games** (Animal charades, Guess the baby animal, Name game).
- **Sample copy**: "A Little Cub is Coming!", "Join the safari for Sneha's baby shower."
- **Mobile**: animals scale down; border reduced to corners only.
- **Manifest**: registry links 0-5; illustrations locked, colourable via palette.

---

### 6.8 GENDER REVEAL

#### `gender-reveal-01` Pink or Blue

- **Concept**: playful split-colour suspense.
- **Palette**: pink `#F7A8C4`, blue `#8EC5FC`, accent `#FFD166`, background `#FFFFFF`, text `#3B3B58`, muted `#8A8AA3`.
- **Fonts**: heading **Baloo 2** 800; body **Nunito** 600; script **Pacifico**.
- **Section order**: Hero > Reveal Info > Poll (team boy/girl) > Details > Countdown > Venue > RSVP > Footer.
- **Hero**: diagonal split background (pink top-left, blue bottom-right, 20 deg cut); giant "?" centred `(36, 12, 28 x 50)` in white with drop shadow; "Pink or Blue?" `(15, 62, 70 x 10)`; parents' names `(20, 74, 60 x 6)`; date `(25, 82, 50 x 6)`; tiny bow/bow-tie icons on each colour half.
- **Image slots**: `hero.parents` (optional, square, circle `(40, 50, 20 x 20)`), `gallery.1..2` (rounded).
- **Signature**: the "?" wobbles/flips; tapping/clicking it triggers a tasteful confetti burst (pink and blue); the diagonal gently animates.
- **Specific sections**: **Poll** with two buttons "Team Boy" / "Team Girl" storing guest votes (anonymous count shown after voting); **Reveal Info** explaining the reveal method (cake cutting, balloon pop, etc.).
- **Sample copy**: "Pink or Blue? We're about to find out!", "Place your vote and celebrate with us."
- **Mobile**: diagonal becomes a horizontal angled split; "?" 50vw.
- **Manifest**: poll toggle on/off; split colours bound to theme.

#### `gender-reveal-02` Mystery Box

- **Concept**: luxurious neutral gold mystery, countdown-driven.
- **Palette**: primary `#D4AF37` (gold), secondary `#F5E6B3`, accent `#B98B2A`, background `#1C1C24`, surface `#2A2A35`, text `#F7F3E7`, muted `#A9A596`.
- **Fonts**: heading **Playfair Display** 700; body **Montserrat** 300; numerals **Orbitron** (countdown only).
- **Section order**: Hero > Countdown (large) > Teaser > Details > Venue > RSVP > Footer.
- **Hero**: dark background with a gold gift-box SVG centred `(34, 18, 32 x 38)` with a gold ribbon and a glowing "?" above; "What are we having?" `(15, 6, 70 x 8)`; "The Big Reveal" `(20, 58, 60 x 8)`; names `(20, 68, 60 x 6)`; date `(25, 76, 50 x 6)`.
- **Image slots**: `teaser.photo` (square, blurred with gold frame, "revealed" later), `gallery.1..3` (optional).
- **Signature**: confetti-cannon animation: on tap of the box (or at zero on countdown) gold + pink + blue confetti bursts from both bottom corners; box lid lifts and glow spills out.
- **Specific sections**: **Countdown** large digit cards (days, hrs, min, sec) in Orbitron with gold glow, a prominent section directly after hero; **Teaser** with a clue riddle text.
- **Sample copy**: "The Big Reveal", "Boy or girl? Be there when we find out."
- **Mobile**: countdown digits 2x2; box 60vw.
- **Manifest**: confetti colours editable (up to 4); countdown target bound to `eventData.date`.

---

### 6.9 NAMING CEREMONY

#### `naming-ceremony-01` Little Lotus

- **Concept**: gentle, traditional Indian naming (Namkaran) with a lotus motif.
- **Palette**: primary `#F4B6A0` (peach), secondary `#B8E0D2` (mint), accent `#E58C8A` (lotus pink), background `#FFF8F2`, surface `#FFFFFF`, text `#5A3E36`, muted `#A68B80`.
- **Fonts**: heading **Cormorant Garamond** 700; body **Nunito** 500; script **Satisfy**; Devanagari fallback **Noto Serif Devanagari**.
- **Section order**: Hero > Blessings > About Baby > Ceremony Details > Gallery > Venue > Family > RSVP > Footer.
- **Hero**: large lotus line-art SVG centred behind `(25, 10, 50 x 50)` opening petals; baby photo in a circle in the lotus centre `(36, 20, 28 x 30)`; "Namkaran Sanskar" `(20, 6, 60 x 6)`; "Welcome Baby ___" `(15, 56, 70 x 9)`; date/time `(22, 68, 56 x 6)`; small decorative mandala dividers.
- **Image slots**: `hero.baby` (square, circle), `about.1..2` (rounded), `gallery.1..4` (rounded).
- **Signature**: lotus petals open (scale + rotate) on load; soft petal fall (6-8 petals) loop.
- **Specific sections**: **Blessings** with a traditional text block (editable, e.g. "May you be blessed with health, happiness and wisdom"); **About Baby** with birth details (date, weight, time; optional).
- **Sample copy**: "Namkaran of Baby Aarohi", "Join us as we announce her name and shower her with blessings."
- **Mobile**: lotus 90% width; family section as a stacked list.
- **Manifest**: name reveal field ("Baby ___") editable; Devanagari font swap available.

#### `naming-ceremony-02` Tiny Moon

- **Concept**: night-sky, whimsical, modern.
- **Palette**: primary `#1D2B53` (night navy), secondary `#F3E9C6` (moon cream), accent `#FFD76A` (star yellow), background `#10183A`, surface `#1A2550`, text `#F7F2E0`, muted `#9FA8CF`.
- **Fonts**: heading **Fraunces** 600; body **Nunito** 400; script **Kalam**.
- **Section order**: Hero > Name Reveal > Details > Moments > Venue > RSVP > Footer.
- **Hero**: starfield background (3 parallax layers); crescent moon SVG `(60, 8, 26 x 34)` with baby photo inside a small circular window `(66, 16, 14 x 18)`; "A little star has arrived" `(10, 40, 80 x 8)`; "Name Reveal" `(20, 50, 60 x 6)`; date `(22, 60, 56 x 6)`; small cloud + star clusters.
- **Image slots**: `hero.baby` (circle in the moon), `moments.1..4` (round, soft glow border).
- **Signature**: **name-reveal animation**: letters of the baby's name appear one by one (with star sparkle) when the section scrolls into view; moon rocks gently; stars twinkle.
- **Specific sections**: **Name Reveal** a dedicated full-height section; **Moments** a horizontal carousel with captions ("Day 1", "First smile").
- **Sample copy**: "Our little star has a name", "Come be part of the moonlit name ceremony."
- **Mobile**: moon moves to top-right, reduced; reveal letters wrap.
- **Manifest**: reveal speed editable (slow/normal/fast); name text bound to `eventData.babyName`.

---

### 6.10 HOUSEWARMING

#### `housewarming-01` Griha Pravesh

- **Concept**: traditional Indian Griha Pravesh with marigold warmth.
- **Palette**: primary `#E8700A` (marigold), secondary `#B3261E` (red), accent `#FFD166` (haldi yellow), background `#FFF6E0`, surface `#FFFFFF`, text `#4A1F0F`, muted `#9A6B4F`.
- **Fonts**: heading **Yatra One**; body **Poppins** 400; Devanagari **Noto Sans Devanagari**; script **Kalam**.
- **Section order**: Hero > Welcome > Pooja Schedule > New Home > Gallery > Venue > RSVP > Footer.
- **Hero**: rangoli corner patterns at all four corners (SVG) `(0, 0, 22 x 22)` mirrored; marigold garland across the top `(0, 0, 100 x 10)` (toranam); centred kalash (coconut + mango leaves) SVG `(40, 12, 20 x 26)`; "Griha Pravesh" `(15, 40, 70 x 12)`; "Join us as we step into our new home" `(18, 54, 64 x 6)`; family name + date `(22, 63, 56 x 8)`; optional house photo in an arch `(34, 74, 32 x 20)`.
- **Image slots**: `hero.house` (landscape, arch), `newhome.1..4` (rounded with marigold border), `gallery.1..4`.
- **Signature**: diya flames flicker on either side; marigold garland swings gently; rangoli draws in.
- **Specific sections**: **Pooja Schedule** timeline (Ganapati Pooja, Vastu Shanti, Havan, Griha Pravesh, Lunch) with times and a "Muhurat" highlight; **New Home** address card with a house photo.
- **Sample copy**: "Griha Pravesh", "With Lord's blessings, we welcome you to our new home."
- **Mobile**: garland and rangoli scaled; timeline single column.
- **Manifest**: pooja items 2-10; muhurat time highlighted in `accent`.

#### `housewarming-02` Modern Home

- **Concept**: clean, architectural, map-first for modern/urban housewarming.
- **Palette**: primary `#1F2937` (charcoal), secondary `#E5E7EB`, accent `#F59E0B` (key amber), background `#FAFAFA`, surface `#FFFFFF`, text `#111827`, muted `#6B7280`.
- **Fonts**: heading **Sora** 700; body **Inter** 400; accent **Space Grotesk**.
- **Section order**: Hero > Map & Directions > Details > House Tour/Gallery > Parking/Notes > RSVP > Footer.
- **Hero**: architectural grid lines (thin 1px) and an isometric/line-drawn house; a large house/key photo `(0, 0, 62 x 100)` (landscape or portrait) cropped with a sharp diagonal edge; right text column `(66, 20, 30 x 50)`: "WE MOVED." heading, "Housewarming" sub, date/time, address line; key icon `(66, 8, 8 x 8)` amber.
- **Image slots**: `hero.house` (landscape/portrait), `tour.1..6` (grid, sharp corners, hover caption: Living, Kitchen, Garden...).
- **Signature**: key swings (rotate -20 > 0 deg) on load; grid lines "draw" in; photos reveal with a clip-path wipe.
- **Specific sections**: **Map & Directions** immediately after the hero: embedded map (or static map image) `(0, 0, 100 x 60)` with "Get directions" buttons (Google/Apple) and landmark text; **Parking/Notes** (parking info, shoe-free home note, kids/pets note).
- **Sample copy**: "We moved. Come see.", "Join us for the housewarming of our new home."
- **Mobile**: map becomes full-width (height 50vh) with a sticky "Directions" button.
- **Manifest**: map coordinates bound to `eventData.venue`; address copy-to-clipboard button.

---

### 6.11 RELIGIOUS CEREMONY

#### `religious-ceremony-01` Sacred Light

- **Concept**: divine, warm, devotional (puja, satyanarayan katha, etc.).
- **Palette**: primary `#F28C28` (saffron), secondary `#C9A227` (gold), accent `#FFE2A8`, background `#2B0F05`, surface `#3C1A0B`, text `#FFEFD0`, muted `#D9B98A`.
- **Fonts**: heading **Cinzel** 600; body **Cormorant Garamond** 500; Devanagari **Tiro Devanagari Hindi**; script **Great Vibes** (sparingly).
- **Section order**: Hero > Mantra > About the Ceremony > Schedule > Venue > Prasad/Notes > RSVP > Footer.
- **Hero**: dark warm background with soft radial glow behind the deity; deity image slot centred in an arch/halo frame `(30, 12, 40 x 46)` (a user-supplied deity/symbol image; sample is an original illustrated om/lotus, not a copyrighted likeness); halo of gold rays; diya SVGs left/right `(8, 52, 12 x 14)` / `(80, 52, 12 x 14)`; "|| Shree Ganeshaya Namah ||"-style invocation line `(20, 4, 60 x 5)`; event title `(15, 62, 70 x 10)`; date/time/place `(20, 75, 60 x 10)`.
- **Image slots**: `hero.deity` (portrait, arch + glow), `about.photo` (landscape, optional), `gallery.1..3`.
- **Signature**: diya flames flicker; halo rays slowly rotate; soft floating light particles.
- **Specific sections**: **Mantra** a centred, large mantra text block (editable, bilingual line) with a decorative divider; **Prasad/Notes** (prasad, dress code, shoes policy).
- **Sample copy**: "Satyanarayan Puja", "Seek blessings with us and join the prasad."
- **Mobile**: arch 70% width; diyas pushed to bottom corners.
- **Manifest**: invocation line editable; the halo/rays locked; the deity image slot accepts any image/symbol.

#### `religious-ceremony-02` Serene Prayer

- **Concept**: calm, minimal, faith-neutral (church service, nikah dua, gurdwara akhand path, etc.).
- **Palette**: primary `#6C8EBF` (soft blue), secondary `#DCE6F5`, accent `#BFA66A` (muted gold), background `#FFFFFF`, surface `#F5F8FC`, text `#2C3A4E`, muted `#7E8CA3`.
- **Fonts**: heading **Marcellus**; body **Lato** 300; accent **Cormorant Garamond** italic.
- **Section order**: Hero > Welcome Message > Programme > Venue > Notes > RSVP > Footer.
- **Hero**: pure white with a soft blue gradient glow; a **selectable ornament** icon centred `(44, 12, 12 x 12)` from a faith-neutral set: Cross, Crescent & Star, Om, Khanda, Star of David, Dharma Wheel, Lotus, Dove, None; title `(15, 28, 70 x 12)`; a one-line verse/quote `(20, 44, 60 x 6)` in italic; date/time `(25, 56, 50 x 8)`; venue `(25, 66, 50 x 6)`; thin divider line with a small dot `(30, 76, 40 x 1)`.
- **Image slots**: `hero.photo` (optional, circle or arch, off by default), `venue.photo` (landscape, rounded 8).
- **Signature**: ornament fades in with a soft glow; light rays gently shift; extremely calm motion.
- **Specific sections**: **Welcome Message** with a short message from the host or clergy/elder; **Programme** as a simple list (Prayer, Reading, Hymn, Blessing, Fellowship meal).
- **Sample copy**: "A Service of Thanksgiving", "Come as you are, and share a moment of peace."
- **Mobile**: all centred; generous whitespace.
- **Manifest**: ornament chosen from the icon set (selectable in properties); verse text optional.

---

### 6.12 GRADUATION

#### `graduation-01` Cap & Gown

- **Concept**: classic academic ceremony.
- **Palette**: primary `#0F2A5C` (navy), secondary `#C9A24B` (gold), accent `#F2E7C8`, background `#F7F4EC`, surface `#FFFFFF`, text `#0F2A5C`, muted `#6B7A99`.
- **Fonts**: heading **Playfair Display** 700; body **Source Serif 4** 400; accent **Cinzel** (small caps labels).
- **Section order**: Hero > About the Graduate > Ceremony Details > Journey (timeline) > Gallery > Celebration Dinner > RSVP > Footer.
- **Hero**: large graduate portrait on the right `(48, 4, 48 x 92)` cut out/blended with a navy-to-transparent gradient on its left edge; text block left: "CLASS OF 2026" `(5, 14, 42 x 10)` gold small caps; graduate name huge `(5, 26, 44 x 22)`; degree + university `(5, 52, 42 x 8)`; "You are invited to celebrate" `(5, 64, 42 x 6)`; date `(5, 72, 42 x 6)`; mortarboard SVG with tassel `(38, 6, 12 x 12)` rotated 12 deg; diploma-scroll divider at the bottom `(0, 94, 100 x 6)`.
- **Image slots**: `hero.graduate` (portrait; focal point on face), `journey.1..4` (small, landscape), `gallery.1..6` (square).
- **Signature**: mortarboard "toss" (rises and falls once on load); tassel swings; diploma scroll unrolls on scroll into view.
- **Specific sections**: **About the Graduate** (degree, honours, favourite memory, next steps); **Journey** timeline (2022 Joined, 2024 Internship, 2026 Graduated); **Celebration Dinner** with time/place.
- **Sample copy**: "Class of 2026", "Aditi Rao completes B.Tech in Computer Science."
- **Mobile**: portrait on top with gradient fade; text below; timeline vertical.
- **Manifest**: year bound to `eventData.year`; mortarboard decor locked.

#### `graduation-02` Future Bright

- **Concept**: modern, energetic, youthful grad party.
- **Palette**: gradient `#7F5AF0 > #2CB1BC` (purple to teal), accent `#FFD166`, secondary `#FF6B9D`, background `#0E0B1F`, surface `#1A1535`, text `#FFFFFF`, muted `#B7B0D6`.
- **Fonts**: heading **Syne** 800; body **DM Sans** 400; numerals **Space Grotesk** 700.
- **Section order**: Hero > Achievements Strip > Party Details > Memories > Venue > RSVP > Footer.
- **Hero**: dark background with a vivid animated gradient blob; giant "CLASS OF '26" `(5, 8, 90 x 28)` with gradient-filled text; round graduate photo with gradient ring `(58, 38, 34 x 46)` (circle); name `(5, 42, 50 x 14)`; "Graduation Party" tag `(5, 60, 40 x 6)`; date/place `(5, 68, 45 x 8)`; sticker emojis/shapes (star, spark) scattered.
- **Image slots**: `hero.graduate` (portrait, circle + gradient ring), `memories.1..6` (masonry, rounded 16).
- **Signature**: gradient blob morphs slowly; sparkles pop on scroll; headline letters stagger-in.
- **Specific sections**: **Achievements Strip** a horizontally scrolling marquee of chips ("First Class Honours", "Dean's List", "Hackathon Winner", "Internship @ ..."); **Memories** as a masonry grid.
- **Sample copy**: "Class of '26: Future's Looking Bright", "Celebrate with Kunal at his graduation party."
- **Mobile**: headline 3 lines; strip is swipeable.
- **Manifest**: chips 3-12 editable; gradient angle editable.

---

### 6.13 RETIREMENT

#### `retirement-01` Next Chapter

- **Concept**: warm, reflective, celebrating a career and what comes next.
- **Palette**: primary `#2A7F7F` (calm teal), secondary `#E8DCC4` (sand), accent `#D98E4A` (amber), background `#F8F3EA`, surface `#FFFFFF`, text `#23413F`, muted `#7E9391`.
- **Fonts**: heading **Fraunces** 600; body **Lora** 400; script **Caveat**.
- **Section order**: Hero > Tribute > Career Timeline (gallery) > Thank-You Message > Details > Venue > RSVP > Footer.
- **Hero**: horizontal split: left a large portrait `(0, 0, 45 x 100)`; right "Turning the page" `(50, 18, 46 x 10)`, name `(50, 30, 46 x 12)`, "Retiring after 35 years at ___" `(50, 46, 46 x 8)`, date `(50, 58, 46 x 6)`; a bookmark/open-book SVG `(86, 4, 8 x 12)`; subtle wave divider at the bottom.
- **Image slots**: `hero.portrait` (portrait), `career.1..6` (landscape/portrait mix, captions with years), `message.photo` (small circle).
- **Signature**: pages "turn" (a page-flip clip-path animation on the heading); the timeline photos slide in alternating left/right.
- **Specific sections**: **Career Timeline** horizontal scroll gallery with year labels (1991 Joined, 1999 Manager, 2012 Director, 2026 Retire); **Thank-You Message** a heartfelt note from the retiree or colleagues.
- **Sample copy**: "Turning the Page", "After 35 wonderful years, Mr. Sharma retires."
- **Mobile**: split stacks (photo on top); timeline vertical.
- **Manifest**: timeline 3-10 items; "years of service" bound to `eventData.years`.

#### `retirement-02` Sunset Celebration

- **Concept**: warm sunset glow, relaxed toast to a new lifestyle.
- **Palette**: gradient `#FF9966 > #FF5E62 > #6A3093` (sunset), accent `#FFD9A0`, background `#2B1B3D`, surface `#3A2652`, text `#FFF4E6`, muted `#D6B8C8`.
- **Fonts**: heading **Abril Fatface**; body **Josefin Sans** 300; script **Yellowtail**.
- **Section order**: Hero > Quote > Details > Memories > Guest Wishes > Venue > RSVP > Footer.
- **Hero**: full-bleed sunset gradient with a sun disc `(38, 54, 24 x 34)` at the horizon and silhouette waves/hills `(0, 80, 100 x 20)`; large portrait with soft vignette `(0, 0, 100 x 100)` optional blending; overlay quote in script `(12, 14, 76 x 14)` ("The best is yet to come"); name `(15, 34, 70 x 12)`; "Retirement Party" `(25, 48, 50 x 6)`; date/place `(25, 58, 50 x 8)`.
- **Image slots**: `hero.portrait` (landscape/portrait; blended), `memories.1..5` (rounded, warm filter).
- **Signature**: sun slowly rises/sets (translateY), light rays rotate, gradient shifts slightly with scroll.
- **Specific sections**: **Guest Wishes** a grid of editable wish cards ("Best wishes, ..."), and (if the backend RSVP is enabled) guests can add wishes; **Quote** a large centred quote with an author line.
- **Sample copy**: "Here's to the Next Adventure", "Raise a glass to Mrs. Iyer's retirement."
- **Mobile**: sun scaled; wishes 1 column.
- **Manifest**: gradient stops editable (3); quote editable.

---

### 6.14 CORPORATE EVENT

#### `corporate-event-01` Executive Summit

- **Concept**: professional conference/summit with logo, speakers, agenda, sponsors.
- **Palette**: primary `#0B2545` (deep blue), secondary `#13315C`, accent `#00B4D8` (cyan), background `#FFFFFF`, surface `#F3F6FA`, text `#0B2545`, muted `#5C6F8A`.
- **Fonts**: heading **Poppins** 700; body **Inter** 400; accent **IBM Plex Mono** (labels/tags).
- **Section order**: Hero > About > Speakers Grid > Agenda Table > Venue > Sponsors > Register/RSVP > Footer.
- **Hero**: dark-blue gradient with a subtle grid/dots pattern; company logo slot top-left `(5, 4, 14 x 8)`; event tag "ANNUAL LEADERSHIP SUMMIT 2026" `(5, 22, 55 x 6)` cyan mono; title `(5, 30, 60 x 22)`; subtitle `(5, 54, 55 x 8)`; date + city + venue chips `(5, 66, 55 x 8)`; "Register now" button `(5, 78, 20 x 7)`; right side abstract hero photo/graphic `(64, 10, 32 x 78)` (portrait or landscape).
- **Image slots**: `brand.logo` (landscape, contain), `hero.visual` (portrait), `speakers.1..8` (square, circle or rounded), `sponsors.1..8` (landscape, contain, grayscale default).
- **Signature**: dots pattern parallax; stat counters (e.g. 500+ attendees, 20 speakers, 3 tracks) tick up.
- **Specific sections**: **Speakers Grid** (photo, name, title, company; 4 per row desktop) with an optional bio modal; **Agenda Table** with tabs for Day 1/Day 2 (time, session, speaker, room); **Sponsors Strip** logo rows by tier (Platinum / Gold / Silver).
- **Sample copy**: "Annual Leadership Summit 2026", "Two days of insights from industry leaders."
- **Mobile**: agenda table becomes accordion cards; speakers 2 per row.
- **Manifest**: speakers 2-16; agenda days 1-4; sponsors 0-16; logo slot required.

#### `corporate-event-02` Launch Party

- **Concept**: bold, energetic product launch/after-party.
- **Palette**: primary `#0A0A12` (near black), secondary `#1B1B2F`, accent `#39FF14` (neon green), accent2 `#00E5FF`, accent3 `#FF2BD6`, background `#0A0A12`, text `#F4F4FF`, muted `#8F8FB3`.
- **Fonts**: heading **Space Grotesk** 700; body **Inter** 400; accent **Orbitron** (countdown).
- **Section order**: Hero > Countdown > What's Launching > Agenda > Venue > Register CTA > Footer.
- **Hero**: dark background with a **diagonal cut** hero (clip-path polygon, 12 deg) containing the product image/visual `(40, 6, 56 x 78)` rotated 4 deg; neon outline headline "INTRODUCING ___" `(5, 20, 50 x 28)`; sub text `(5, 52, 42 x 10)`; date/place chips `(5, 66, 42 x 7)`; big neon CTA "Reserve your spot" `(5, 78, 24 x 8)` with glow.
- **Image slots**: `hero.product` (landscape/portrait, diagonal mask), `highlights.1..3` (rounded 16, neon border).
- **Signature**: neon glow flicker on headline; diagonal light sweep; countdown digits flip.
- **Specific sections**: **Countdown** big Orbitron digits with neon glow; **What's Launching** 3 feature cards (icon, title, text); **Register CTA** a full-width neon button linking to an external URL or the RSVP form.
- **Sample copy**: "Introducing Nova One", "Be the first to see what's next."
- **Mobile**: diagonal reduced to 6 deg; the CTA is sticky at the bottom.
- **Manifest**: CTA link editable (internal RSVP / external URL); neon colours editable with contrast warnings.

---

### 6.15 PARTY & GET-TOGETHER

#### `party-get-together-01` Neon Night

- **Concept**: nightlife, DJ, club vibe.
- **Palette**: background `#07070D`, surface `#12121F`, neon pink `#FF2E97`, neon cyan `#00F0FF`, neon purple `#A855F7`, text `#F5F5FF`, muted `#8A8AAE`.
- **Fonts**: heading **Righteous** (neon sign look); body **Rubik** 400; accent **Orbitron**.
- **Section order**: Hero > The Vibe > Lineup > Details > Dress Code > Venue > RSVP > Footer.
- **Hero**: black background with neon-tube text effect heading "NEON NIGHT" `(8, 22, 84 x 22)` (text-shadow multi-layer glow); DJ silhouette/headphones SVG `(38, 4, 24 x 18)`; date/time in a neon box `(25, 50, 50 x 10)`; venue `(25, 62, 50 x 6)`; laser lines sweeping behind `z` low; optional host/DJ photo in a neon-outlined hex or circle `(36, 70, 28 x 24)`.
- **Image slots**: `hero.dj` (square, hex/circle, neon outline), `lineup.1..4` (portrait, neon border, name label).
- **Signature**: neon flicker on the heading; laser beams sweep; equaliser bars animate at the footer of the hero (CSS only).
- **Specific sections**: **Lineup** as DJ/performer cards with set times; **The Vibe** short text + music genre tags (Techno, House, Bollywood); **Dress Code** ("Glow & Neon"), with an optional UV-reactive tip.
- **Sample copy**: "NEON NIGHT", "One night. Loud music. Zero rules."
- **Mobile**: heading wraps in 2 lines; lasers reduced; lineup swipeable.
- **Manifest**: neon colours editable (3); animation intensity low/high toggle.

#### `party-get-together-02` Backyard Brunch

- **Concept**: casual, sunny, hand-drawn picnic/brunch/potluck.
- **Palette**: primary `#F2994A` (orange), secondary `#6FCF97` (leaf green), accent `#F2C94C` (yellow), background `#FFFAF0`, surface `#FFFFFF`, text `#3B2F2F`, muted `#8C7B6B`.
- **Fonts**: heading **Amatic SC** 700 (large); body **Patrick Hand**; accent **Caveat**.
- **Section order**: Hero > What's on the Menu > Bring-a-Dish List > Games & Fun > Details > Map > RSVP > Footer.
- **Hero**: paper texture background with hand-drawn doodle borders (SVG); title "Backyard Brunch" `(10, 10, 80 x 18)` with a wobbly underline; a slightly rotated (-3 deg) taped photo `(55, 30, 36 x 40)` (landscape) with washi tape corners; hand-drawn arrows pointing to details `(10, 34, 40 x 8)` "Sun, 24 Nov / 11 AM"; food and drink doodles (coffee cup, croissant, lemonade, watermelon) scattered; gingham tablecloth strip along the bottom `(0, 90, 100 x 10)`.
- **Image slots**: `hero.photo` (landscape, taped), `games.1..3` (square, taped polaroid), `details.photo` (optional).
- **Signature**: doodles draw themselves (stroke animation); the steam from the coffee cup loops; a lightly wobbling tape.
- **Specific sections**: **Bring-a-Dish List** a sign-up style list of categories (Mains, Sides, Desserts, Drinks) with example dishes; the backend can optionally store claims later; **Menu** as a chalkboard card; **Games & Fun** (Lawn games, Playlist, Photo booth).
- **Sample copy**: "Backyard Brunch", "Bring a dish, bring a smile, bring your friends!"
- **Mobile**: doodle borders reduced; taped photo centred.
- **Manifest**: dish categories 2-8; doodle colours follow the palette; tape editable on/off.

---

## 7. Uniqueness matrix

Confirms each template is structurally different from its sibling (not just a recolour).

| Event           | T1 hero type                    | T2 hero type                      | Image shape T1 / T2     | Section count | Differentiator               |
| --------------- | ------------------------------- | --------------------------------- | ----------------------- | ------------- | ---------------------------- |
| Wedding         | Centred symmetrical, arch photo | 50/50 split                       | arch / rect + polaroid  | 10 / 7        | ornate vs minimal            |
| Engagement      | Overlapping circles + ring      | Magazine cover asymmetric         | circle / rect           | 9 / 8         | romantic vs editorial        |
| Birthday        | Giant age number + badge        | Full-bleed portrait vignette      | circle sticker / rect   | 8 / 8         | playful vs classy            |
| Anniversary     | Heart-framed                    | Diamond-framed                    | heart / diamond         | 8 / 8         | nostalgic vs regal           |
| Bride-to-Be     | Portrait + script + tribe strip | Rounded card over photo           | rounded / rounded       | 7 / 8         | glam vs boho                 |
| Groom-to-Be     | Right-half duotone portrait     | Torn-paper top banner             | rect / polaroid         | 7 / 8         | lounge vs outdoors           |
| Baby Shower     | Sky + clouds + balloon          | Illustrated border + animals      | cloud mask / circle     | 8 / 8         | dreamy vs safari             |
| Gender Reveal   | Diagonal split + "?"            | Dark gift box + countdown         | circle / square         | 8 / 7         | split colour vs gold mystery |
| Naming Ceremony | Lotus + circular photo          | Night sky + crescent window       | circle / circle         | 9 / 7         | traditional vs celestial     |
| Housewarming    | Rangoli corners + kalash        | Left photo + diagonal + map-first | arch / rect             | 8 / 7         | traditional vs modern        |
| Religious       | Dark halo + deity arch          | White minimal + ornament icon     | arch / optional         | 8 / 7         | devotional vs neutral        |
| Graduation      | Right portrait + navy gradient  | Gradient blob + circle ring       | rect / circle           | 8 / 7         | academic vs youthful         |
| Retirement      | Left photo split                | Full-bleed sunset overlay         | rect / full-bleed       | 8 / 8         | reflective vs sunset         |
| Corporate       | Left text + right visual        | Diagonal-cut product              | contain logo / diagonal | 8 / 7         | summit vs launch             |
| Party           | Neon centred                    | Hand-drawn taped photo            | hex-circle / taped      | 8 / 8         | club vs picnic               |

## 8. Build prompts (batches)

Use these after Step 4 (Wedding) is accepted.

**Batch prompt template**

```
Using the engine from Step 4 and the spec in TEMPLATES_README.md §6, build the templates for:
<EVENT A>, <EVENT B>, <EVENT C>.

For each template:
1. Create the folder structure in §2 (manifest.ts, defaultMetadata.ts, decor/, assets/, template.test.ts).
2. Implement createDefaultMetadata() exactly per the spec: palette, fonts, section order, element
   keys, desktop layouts in percentages, mobile overrides, sample copy, alt text, animations.
3. Implement template-specific decor components; reuse shared sections and primitives.
4. Provide a manifest with editable flags, min/max sizes, allowed fonts, allowed sections, locked
   hero/footer, and item limits as listed under "Manifest".
5. Register the template in templates/index.ts.
6. Add unit tests: default metadata passes validateMetadata(); manifest consistent with metadata;
   all image slots have alt text; contrast >= 4.5 for default text/background pairs.
7. Show every new template in /dev/templates (desktop and mobile).
Then pause and summarise what was built so I can review visually before the next batch.
```

**Batch order**

1. Engagement, Birthday, Anniversary
2. Bride-to-Be, Groom-to-Be, Baby Shower
3. Gender Reveal, Naming Ceremony, Housewarming
4. Religious Ceremony, Graduation, Retirement
5. Corporate Event, Party & Get-Together (then a final review of all 30)

## 9. QA checklist

Per template:

- [ ] Renders correctly at 390, 768 and 1280 px widths with no horizontal scroll.
- [ ] Default metadata validates against the shared Zod schema; manifest matches.
- [ ] Sections match the spec's order; hero and footer are locked.
- [ ] Every image slot works with a portrait, landscape and square upload (focal point keeps the subject).
- [ ] Text edits, font changes and colour changes propagate everywhere (bound fields update all uses).
- [ ] Signature animation works and is disabled under `prefers-reduced-motion`.
- [ ] Contrast >= 4.5:1 for default text; alt text present; keyboard focus visible.
- [ ] Layout is clearly different from its sibling (see §7).
- [ ] No copyrighted characters or artwork; asset licences recorded.
- [ ] Sample images each <= 150 KB; Lighthouse performance >= 90 on the public page.
- [ ] Mobile override layout verified in the editor (Mobile device mode).
- [ ] Rendering is identical in the gallery, editor, preview and public page.
