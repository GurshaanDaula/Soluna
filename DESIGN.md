# Soluna Foundation — Design System

**Direction: "warm retro sunrise."** Sand-coloured paper, dark warm ink, the logo's sun gold, and a deep evergreen for night sections. Headings use a chunky, soft retro serif, and short text uses a typewriter face. A script font appears in small doses, and badges, tilted note cards and framed tiles give the pages a hand-made, community-noticeboard feel.

The direction is adapted from the patterns on coparadiso.com: sand background, retro serif headings, typewriter body text, pill buttons, sticker badges, stacked note cards and double-rule framed cards. It is rebuilt around Soluna's own logo colours and its sun/moon story; no logos, copy or imagery are taken from that site.

Tokens live in `css/styles.css` under `:root`. Pages use the token names, never raw values.

---

## Colour

| Token | Value | Role |
| --- | --- | --- |
| `--sand` | `#F3E7D3` | Page background ("paper") |
| `--sand-deep` | `#EADAC0` | Alternate section background, input fills |
| `--paper` | `#FBF5EA` | Cards and framed panels on sand |
| `--ink` | `#2E2416` | Body text, headings, borders, dark buttons (12.4:1 on sand) |
| `--ink-muted` | `#5E5244` | Secondary text and captions (6.2:1 on sand, 5.5:1 on sand-deep) |
| `--sun` | `#F0BB50` | **Primary.** The logo gold: primary buttons, highlights, badges. Never used for text on sand. |
| `--sun-bright` | `#FFD35C` | Gold text and buttons on dark backgrounds (9.0:1 on night) |
| `--night` | `#1D3732` | **Secondary.** Deep evergreen "night" sections, footer, the mobile menu |
| `--night-soft` | `#2A4A43` | Borders and raised cards inside night sections |
| `--moon` | `#6B6862` | The logo grey, used only for decorative marks (not text) |
| Note colours | `--note-teal #7CCFC2`, `--note-pink #F6A9C2`, `--note-orange #F4A259`, `--note-lime #CFE57D` | Only for sticky-note cards and filter chips; always with `--ink` text |
| `--success` | `#2F6B3A` | Success messages |
| `--error` | `#A3261B` | Error messages and invalid fields |

Rules: gold and ink do most of the work. Night sections alternate with sand to tell the dark→light story. Note colours appear in small sets of tilted cards, never as full section backgrounds.

## Typography

| Family | Token | Use |
| --- | --- | --- |
| **Fraunces** (soft, 700–900) | `--font-display` | Headings, buttons, nav, numbers |
| **IBM Plex Mono** (400/500/600) | `--font-body` | Body text, leads, labels |
| **Yellowtail** | `--font-script` | One short accent line per section at most (sub-headlines, quote signatures) |

| Step | Size | Line height | Use |
| --- | --- | --- | --- |
| Display | `clamp(2.75rem, 6vw, 4.75rem)` | 0.98 | Home hero h1 |
| H1 | `clamp(2.4rem, 5vw, 3.75rem)` | 1.0 | Page titles |
| H2 | `clamp(2rem, 3.6vw, 2.9rem)` | 1.05 | Section titles |
| H3 | `1.4rem` | 1.15 | Card titles |
| Script | `clamp(1.6rem, 3vw, 2.3rem)` | 1.1 | Accent lines |
| Body | `1rem` (16px) | 1.7 | Paragraphs; max 65ch |
| Lead | `1.125rem` | 1.65 | Intro paragraphs |
| Label | `0.78rem`, uppercase, 0.14em tracking | 1.2 | Eyebrows, tags, captions |

## Spacing

An 8px scale: `--space-1` 0.5rem, `--space-2` 1rem, `--space-3` 1.5rem, `--space-4` 2rem, `--space-6` 3rem, `--space-8` 4rem. Sections use `clamp(4.5rem, 10vw, 8rem)` of vertical padding. Content width is 1200px, with 1.25rem gutters on each side.

## Shape and depth

- Radius: `--radius-sm` 8px (inputs, tags), `--radius` 14px (cards, tiles), `--radius-lg` 28px (framed panels), `--radius-pill` 999px (buttons, chips).
- Borders: 2px solid `--ink` on cards, inputs and framed panels, which gives the retro printed look.
- Shadows: blurred shadows aren't used. There is one hard offset shadow, `--shadow-hard: 5px 5px 0 var(--ink)`, for note cards and tiles. Hovering lifts the element by 3px.

## Components

- **Buttons** are pills set in Fraunces at 700.
  - *Primary:* `--ink` fill with `--sun-bright` text. Hover swaps to `--sun` fill with `--ink` text.
  - *Gold:* `--sun` fill with `--ink` text, used on night sections and in the header CTA.
  - *Outline:* 2px ink border on a transparent fill. On night sections the outline is `--sun-bright`.
  - *Focus:* a 3px `--sun` outline with a 3px offset. *Disabled:* 45% opacity and no hover.
- **Links** are ink, with a 2px gold underline that thickens on hover.
- **Navigation:** a sand header with the Fraunces wordmark and plain text links. The current page gets a gold pill behind its link, and the CTA is a gold pill. On mobile, a "Menu" pill opens a full-screen night-green menu with large Fraunces links.
- **Cards** are paper fill with a 2px ink border and 14px radius. Hovering adds the hard shadow.
- **Note cards** are tilted from −2° to 2° in the note colours, with ink text, the hard shadow and a mono uppercase caption.
- **Sticker badge** is a circular gold badge with rotating text around the Soluna mark. It's used once per page at most.
- **Framed panel** is a paper card with a 28px radius and a 2px ink border. A double horizontal rule sits above and below its heading, and it carries a script sub-line. It's used for calls to action.
- **Inputs** have a `--sand-deep` fill, a 2px ink border and an 8px radius. Focus adds the gold ring, and errors use the `--error` border plus a message underneath.
- **Footer** is dark ink brown, so it stays separate from night-green sections above it, with gold Fraunces headings and sand text.

## Imagery and icons

- **Icons:** 24px line icons with a 2px stroke, round caps, drawn in `currentColor`, inside gold rounded-square chips. Emoji are never used as icons.
- **Illustration:** the Soluna sun/moon mark and simple sun, moon and star shapes, shown in framed, slightly tilted tiles. These stand in for photography until real photos are available.
- **Photos:** when real photos of programmes and people are added, they go in the same tile treatment (2px ink border, 14px radius, hard shadow, slight tilt) with a warm, natural-light tone. Use real community photos only, never stock that suggests specific people were served.
