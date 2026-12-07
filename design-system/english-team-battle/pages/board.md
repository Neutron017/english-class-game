# Board Page Design Contract (`/board`)

> **PROJECT:** English Team Battle  
> **FOUNDATION:** Four Faceted Collectible Round Cards on a Warm Daylight Classroom Canvas (`#f4f1e8`), with every round screen and modal tailored to its card's color world, starburst emblem, and typography.

---

## Core Visual Direction

- **Canvas:** Sunlit classroom cream paper (`#f4f1e8`) + elevated ivory surfaces (`#fdfbf6`) + deep charcoal ink (`#1a1815`) for high projector legibility.
- **Typography:**
  - Display / UI Sans: `Inter` (400–800, Cyrillic + Latin, tight display tracking `-0.04em` on main title)
  - Card & Editorial Serif: `Playfair Display` (600–800, Cyrillic + Latin) for card titles, round headings, and faceted banners
  - Tabular Numerals / Slots / Timers: `IBM Plex Mono` (500–700, `tabular-nums`)
- **Four Signature Card Worlds:**
  1. **01 · 4 Pics 1 Word** — Cobalt Royal Blue (`#2154c9` / `#153687`) + Sky Cyan starburst seal (`#9fe4ff`, ink `#112f72`)
  2. **02 · Lucky 9 Cards** — Emerald Forest Green (`#1f783d` / `#124a24`) + Lime-Gold starburst seal (`#e5f596`, ink `#124722`)
  3. **03 · Jeopardy Quiz** — Terracotta / Burnt Sienna (`#bf4622` / `#822611`) + Sunburst Gold starburst seal (`#fbd479`, ink `#5e1c0c`)
  4. **04 · Explain the Word** — Amethyst Purple (`#7e36b3` / `#4f1b75`) + Orchid Lavender starburst seal (`#ebb7fc`, ink `#411363`)

## Motion & Craft Rules

- Easing: `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)` (Emil Kowalski's crisp UI ease-out).
- Hover motion gated behind `@media (hover: hover) and (pointer: fine)`; press feedback `scale(0.97)` on `:active`.
- Lobby cards enter with a single non-uniform wave (`0ms` header, `40ms / 85ms / 125ms / 160ms` cards) that never blocks clicks and collapses under `prefers-reduced-motion: reduce`.
- Incremental DOM updates preserve Round 4's 1Hz timer smoothness without re-triggering entrance animations.
