# Skitii – scroll-driven website concept (Option B: one-person story)

A redesign concept for **skitii.com**: an Apple-style, scroll-driven product page built with plain HTML, CSS and JavaScript (no frameworks, no build step).

## Run it
Open `index.html` in any modern browser, or serve the folder:

```bash
npx serve .        # or: python3 -m http.server 8080
```

Product photos are bundled in `/assets/img/` as optimised WebP (1600 px and 900 px versions).

## Structure
```
index.html        semantic markup, SEO meta, JSON-LD
css/styles.css    design tokens, scenes, responsive + reduced-motion rules
js/main.js        scroll engine, scenes, gallery, form validation
assets/img/       product photos (chest strap, headphones, bedside monitor, full kit)
```

## How the scroll scenes work
Each `.scene` is a tall section (`--h: 220vh`, etc.) containing a `position: sticky` 100vh stage.
On scroll, `main.js` computes progress `p` (0 → 1) for each scene inside one `requestAnimationFrame` and drives transforms/opacity from it:

| Scene | What happens on scroll |
|---|---|
| Hero (light) | Headline and CTAs; the full Skitii kit rises and settles as you scroll |
| Statement | Words light up one by one |
| One-person story | Pinned. **Sense:** the chest strap wraps the patient and the sensor clicks in. **Adapt:** headphones settle onto the same person, sound waves pulse, a signal link joins sensor and headphones. **Record:** pulse rings flood the background from the sensor, an HRV line sweeps across, the bedside monitor shows "Session recorded". The matching product photo changes with each step. |
| Product | Device set zooms out; callouts name each part |

## Brand & compliance
- Palette from the Skitii candidate guidelines: navy `#142C46`, teal `#17A9A0`, aqua `#E8F7F5`, white, slate `#536477`. Small teal text uses `#0E7C75` for WCAG AA contrast; primary buttons use navy text on teal (4.8:1).
- Typeface: Manrope (approved substitute).
- Wording is investigational and evidence-conscious: no FDA/CE claims, no guaranteed outcomes; HRV is described as a physiological signal, not an emotion diagnosis.
- The interface cards are marked "Illustrative interface".

## Accessibility & performance
Skip link, landmarks, one H1, visible focus, 44px+ targets, labelled form with inline errors, `aria-live` status, keyboard-operable gallery, `prefers-reduced-motion` turns every scene into a normal static section. One passive scroll listener + rAF, transforms/opacity only, lazy-loaded images, no dependencies (~25 KB total).
