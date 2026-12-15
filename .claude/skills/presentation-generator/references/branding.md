# Branding

> Copied from the Pagaya brand kit (`pgy-hve-brand-kit-guidelines`), snapshot
> 2026-11-10, trimmed to what a forum deck needs. It is copied rather than linked
> because that plugin lives under a versioned cache path that changes on every update.

---

## Font: Poppins

**Every run of text in a forum deck is Poppins.** Titles, subtitles, body copy, table
cells, callouts, and every label inside a chart. Icon faces and monospace used
deliberately for code are the only exemptions.

> **Known conflict, stated deliberately.** The company-wide brand kit names Darker
> Grotesque for display and Manrope for body. The PL Asset Class forum decks, the PM
> Charter templates, and the reviewer rubric v10.4 all use **Poppins**, and the reviewer
> flags anything else — including Darker Grotesque — as font drift. **Poppins wins for
> these decks.** Use the brand-kit families only for non-deck artifacts such as HTML
> pages and one-pagers.

Titles are one consistent size per slide role: content slides one size, section dividers
another. A title never changes family or size partway through. If Poppins is unavailable
in the picker, fall back to Inter, then Arial — never a serif and never a decorative
font.

| Role | Weight | Slide size |
|---|---|---|
| Deck title | 700 | 40–54pt |
| Section divider | 700 | 28–36pt |
| Slide title | 600–700 | 22–26pt |
| Body | 400 | 16–20pt |
| Table cell | 400 | 10–14pt |
| Caption, footnote | 400 | 10–12pt |

Sentence case for headings, not ALL CAPS. Line height around 1.1 for large headings and
1.5 for body. Keep large stats in a single weight.

---

## Colors

### Primary blues

| Name | Hex | Role |
|---|---|---|
| Deep Cove Blue | `#070539` | Primary dark background, hero surfaces |
| Dark Blue | `#010A34` | Primary body text on light; dark sections |
| Deep Chatams Blue | `#0C2553` | Deep section fills |
| Chatams Blue | `#183D85` | Mid-tone brand blue |
| Cobalt | `#0243AC` | Links, strong blue elements |
| Cobalt Link | `#3952CB` | Secondary link tone |
| **Dodger Blue** | `#1E8CFA` | **Primary accent** — the logo mark, buttons, highlights |
| Dodger Blue Dark | `#0573E0` | Accent hover or pressed |
| Light Blue Accent | `#8CBCFF` | Accent on dark backgrounds |

### Tints and surfaces

| Name | Hex | Role |
|---|---|---|
| Light Blue BG | `#F3F9FF` | Soft section background |
| Light Baby Blue | `#F1F4F8` | Card or panel background |
| Badge Blue BG | `#D1E6FF` | Badges, pills, callouts |

### Neutrals

| Name | Hex | Role |
|---|---|---|
| White | `#FFFFFF` | Primary light background |
| Wild Sand | `#F7F7F7` | Off-white background |
| Border Soft | `#DFDFDF` | Dividers, card borders |
| Grey 50 | `#EBEBEB` | Row borders |
| Blue Grey | `#B6BECB` | Muted text on dark |
| Navy Text | `#3D406B` | Secondary or muted body text |

### Impact direction

The green and red that mark impact direction in text and in tables are the exact values
`impact-slide-creator` applies, so a hand-built cell matches a generated one:

| Direction | RGB (Slides API) | Hex |
|---|---|---|
| Positive | `0.21960784, 0.4627451, 0.11372549` | `#38761D` |
| Negative | `0.8, 0, 0` | `#CC0000` |

The brand-kit status colors `#4BB543` and `#DA4646` are for product UI, not for impact
cells in these decks.

---

## Usage

- **Accent discipline.** `#1E8CFA` is the signature accent — one clear highlight per
  slide, not a fill for large areas.
- **Light slides:** background `#FFFFFF` or `#F3F9FF`, text `#010A34`, secondary text
  `#3D406B`, accent `#1E8CFA`.
- **Dark slides:** background `#070539`, text `#FFFFFF`, secondary text `#B6BECB`,
  accent `#8CBCFF` — the lighter accent reads better on navy.
- **Gradients** stay inside the blue family (`#070539 → #0243AC`, `#0243AC → #1E8CFA`).
  No multi-hue gradients.
- **Small blue text on light uses `#0243AC`**, never `#1E8CFA` — the accent fails
  contrast at body size.

---

## Charts

Chart series use the brand blues. Reserve green and red for impact direction, where they
mean good and bad, so a two-condition comparison does not accidentally imply a verdict.
For a before/after comparison, a sound default is Chatams Blue `#183D85` against Dodger
Blue `#1E8CFA`: clearly distinct, flat fills, no hatching.

The full chart rules are in [data-presentation.md](data-presentation.md).

---

## Logos

The brand kit ships `pagaya-logo.svg`, `pagaya-logo-white.svg`, `pagaya-symbol.svg`, and
PNG equivalents. In practice the deck template already carries the correct logo on its
master, so **do not place a logo by hand** — use the template's. Only fetch an asset from
the brand-kit skill if a slide genuinely needs a standalone mark, and use the white
variant on dark backgrounds.
