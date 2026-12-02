# Soluna Foundation — Design System

**Direction: "Sun side, moon side."** The site is quiet and editorial, made mostly of warm white and near-black. Headings use a light, high-contrast serif that mixes upright and *italic* words, and body text uses a clean grotesk. The logo's gold appears only in the sun artwork and in tiny details, so the pages read as white rather than yellow.

The whole site follows a day/night rhythm. Sun sections are white and cover growth, opportunity and hope. Moon sections are near-black and cover support through hardship. On the home page, the sun from the logo turns into a moon when you scroll or press a button.

The layout patterns are adapted from miligram.pt: an off-white page, a light serif with italic accent words, a rotating word in the hero headline, a large object on the right of the hero, a sticky left heading beside a scrolling list of categories, and outline pill buttons with italic labels. The site also borrows that reference's tag chips, its dark sections with thin rounded outline frames, and its dark footer with a large serif tagline. Everything is rebuilt around Soluna's logo and its sun/moon story; no copy, imagery or branding is taken from that site.

Tokens live in `css/styles.css` under `:root`. Pages use the token names, never raw values.

---

## Colour

**Sun side (light)**

| Token | Value | Role |
| --- | --- | --- |
| `--day` | `#FAF9F6` | Page background, the main "white" |
| `--day-alt` | `#F2F0EB` | Alternate light sections, chips, inputs |
| `--surface` | `#FFFFFF` | Cards and panels on light |
| `--ink` | `#161616` | Text, headings, primary buttons |
| `--ink-muted` | `#5B5955` | Secondary text |
| `--line` | `#E0DDD6` | 1px borders and dividers on light |

**Moon side (dark)**

| Token | Value | Role |
| --- | --- | --- |
| `--night` | `#111418` | Moon section background, footer, mobile menu |
| `--night-alt` | `#191D23` | Cards inside moon sections |
| `--night-line` | `#30353D` | 1px borders and frames on dark |
| `--night-text` | `#C9CCD2` | Body text on dark |
| `--moon` | `#E6E8EC` | Headings on dark and the moon artwork |

**Accents (used sparingly)**

| Token | Value | Role |
| --- | --- | --- |
| `--sun` | `#F0BB50` | The logo gold. Used for sun artwork, the sun icon in eyebrows and the focus ring. Never used as a section background or as text. |
| `--sun-deep` | `#8F5F05` | Small gold-toned details on light, such as link underlines on hover |
| `--logo-grey` | `#6B6862` | The logo grey, used for the ring in the sun artwork |
| `--success` | `#2F6B3A` | Success messages |
| `--error` | `#A3261B` | Errors and invalid fields |

Rule: about 90% of any light page is white or ink, and gold never fills an area larger than an icon. Sections alternate between sun (light) and moon (dark).

## Typography

| Family | Token | Use |
| --- | --- | --- |
| **Newsreader** (300/400, roman and italic) | `--font-serif` | Headings, button labels, nav CTA, large numbers. Each heading sets one or two key words in *italic*. |
| **Hanken Grotesk** (400/500/600) | `--font-sans` | Body text, nav links, labels, chips, forms |

| Step | Size | Line height | Weight |
| --- | --- | --- | --- |
| Display (home hero) | `clamp(3rem, 7vw, 5.75rem)` | 1.0 | 300 |
| H1 | `clamp(2.75rem, 5.5vw, 4.5rem)` | 1.04 | 300 |
| H2 | `clamp(2.1rem, 4vw, 3.25rem)` | 1.08 | 300 |
| H3 | `1.5rem` | 1.2 | 400 |
| Lead | `1.25rem` sans | 1.55 | 400 |
| Body | `1.0625rem` (17px) | 1.6 | 400; paragraphs max 62ch |
| Small | `0.9375rem` | 1.5 | 400 |
| Label / chip | `0.8125rem` | 1.3 | 500 |

## Spacing

An 8px scale: `--space-1` 0.5rem, `--space-2` 1rem, `--space-3` 1.5rem, `--space-4` 2rem, `--space-6` 3rem, `--space-8` 4rem, `--space-12` 6rem. Sections use `clamp(5rem, 11vw, 9rem)` of vertical padding. Content width is 1240px. Layouts lean on generous white space and asymmetric columns, such as a sticky left heading next to content on the right.

## Shape and depth

- Radius: `--radius-sm` 10px (inputs), `--radius` 20px (cards, frames), `--radius-pill` 999px (buttons, chips).
- Borders: 1px `--line` on light and 1px `--night-line` on dark. Moon sections often sit inside a rounded outline frame.
- Shadows: none on cards. The only depth on the site is the hero orb's soft drop shadow, which becomes a pale glow in moon mode.

## Components

- **Buttons** are pills with italic Newsreader labels at about 1.25rem.
  - *Primary:* ink fill with white text. Hover lightens to `#333`.
  - *Outline:* a 1px ink border with ink text. Hover fills with ink.
  - On dark sections, both styles invert to moon white.
  - *Focus:* a 2px `--sun` ring with a 3px offset. *Disabled:* 40% opacity.
- **Links** are ink with a 1px underline, which turns `--sun-deep` on hover.
- **Eyebrow** is a small sans label with a 14px glyph in front of it: a gold sun on light sections and a pale crescent on dark ones. It says which side of the cycle a section belongs to.
- **Navigation:** the Soluna wordmark on the left, plain sans links, and an outline pill CTA on the right. The header switches to its dark version over moon sections. On mobile, a "Menu" pill opens a full-screen night menu with large serif links.
- **Hero orb (3D):** real-time three.js models in `js/orb3d.js`. The sun is the logo mark in polished gold (16 bevelled rays and the inner crescent) and satin graphite (the ring). The moon is a pearl-silver crescent with sparkling stars. The object turns slowly and leans toward the pointer. On desktop the hero is pinned and scrolling scrubs the change: the rays fold in, the sun spins away and the moon spins in. On phones the change plays over the first 260px of scrolling. The "See the night side" button smoothly scrolls to the end of that change. Without WebGL, the SVG version is shown instead.
- **Typed word:** the hero headline types, holds and deletes one italic word at a time, with a thin blinking caret. It stays static when reduced motion is on.
- **Sticky list:** a sticky serif heading on the left, with italic category titles, short text and tag chips scrolling past on the right.
- **Chips** are small sans text with a 1px border in a pill shape. They fill `--day-alt` on light and stay transparent on dark.
- **Cards** have a white surface, a 1px line border and a 20px radius. On hover the border turns ink. Moon cards use `--night-alt` with a `--night-line` border.
- **Inputs** have a `--day-alt` fill, a 1px line border and a 10px radius. Focus adds an ink border and the sun ring. Errors use an `--error` border with a message underneath.
- **Footer** is night, with a large serif tagline ("Lighting the path / *to possibility*"), link columns and a newsletter field with an underline only.

## Motion

The motion is set up in `js/motion.js`, which uses GSAP ScrollTrigger and Lenis. Interaction patterns are adapted from miligram.pt.

| Effect | Where | Values |
| --- | --- | --- |
| Smooth scrolling | Whole site | Lenis, lerp 0.09; anchor links are offset by the header height |
| Word reveal | h1, h2, `.lead`, `.script`, `.quote`, footer tagline | Each word rises from 110% to 0, fades in and un-blurs from 8px. Headings: 0.9s, stagger 0.055. Prose: 0.6s, stagger 0.012. `power3.out`, starts at 86% of the viewport |
| Blur fade-up | Cards, list rows, chips, buttons, eyebrows, stats, forms | y 24px to 0, blur 6px to 0, 0.6s `power2.out`, batched with stagger 0.06, starts at 88% |
| Clip reveal | `.duality`, `.stats`, `.cta-band`, `.donate-box`, name tiles | `inset(0 100% 0 0)` to `inset(0 0 0 0)` with a 20px radius, 1.1s `expo.inOut` |
| Sticky list items | `.sticky-list__item` | Title yPercent 30 to 0 (0.9s), text y 24 to 0 (0.72s), chips y 14 to 0 with stagger 0.035 |
| Parallax | Inner-page header sun (rises 38%), duality glyphs (rotate 180°), step icons, footer tagline | Scrubbed, 0.6 to 1.2 |
| Hero pin | Home hero (desktop) | Pinned for 110% of the viewport height; progress drives the 3D morph and switches to night at 45% |

Reduced motion: `motion.js` does not run, and `main.js` falls back to simple CSS fades and an instant day/night toggle. The same fallback runs if the libraries fail to load.

## Imagery and icons

- **Icons:** 24px line icons with a 1.5px stroke, drawn in `currentColor` with no background chip. Emoji are never used.
- **Illustration:** only the sun/moon mark and simple stars. The sun is always gold and grey, as in the logo, and the moon is always silver.
- **Photos:** when real programme photos are added, use rounded 20px frames with natural light on sun sections and dusk or evening light on moon sections. Use real community photos only.
