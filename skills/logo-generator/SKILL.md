---
name: logo-generator
description: Generate clean, scalable logos as editable SVG vector code. Use this skill whenever the user wants a logo, wordmark, monogram, brand mark, app icon, emblem, or any visual identity mark — including requests like "make a logo for my coffee shop", "design a brand mark for my startup", "I need an app icon", "create a monogram from my initials", or "give me a logo for this event". Trigger even when the user doesn't say the word "logo" but clearly needs a visual brand mark. Produces hand-written SVG (no external API, infinitely scalable, easy to recolor and edit) plus a preview page and full-color/monochrome/favicon variants.
---

# Logo Generator

Generate logos as clean, hand-authored **SVG vector code**. SVG is the right medium for logos: it scales to any size without pixelation, stays a tiny text file, and every color and shape can be edited later. Your job is to turn a short brief into a small set of considered, production-ready logo options — not a single guess.

## The workflow

1. **Gather a brief** (fast — don't interrogate). Get just enough to design well: the **name/text**, what the org *does*, and the **feeling** it should project. If the user already gave these, don't re-ask. If something essential is missing, ask one compact question rather than a long form. Sensible things to know:
   - Name / text (and any tagline)
   - Industry or what it does
   - Personality (e.g. playful, premium, technical, organic, bold, minimal)
   - Any color or style preference — and anything to avoid
   - Where it'll be used (web, app icon, print, signage) if it matters

   When the user is vague ("just make something nice"), pick a defensible direction and say what you assumed. A concrete option they can react to beats a stalled conversation.

2. **Choose logo type(s).** Match the mark to the need. See `references/logo-types.md` for the six standard types and when each fits. When unsure, a **combination mark** (symbol + wordmark) is the safest default because it works whether or not the audience already knows the brand.

3. **Design 2–3 distinct options**, not variations of one idea. Give the user real choices: e.g. one wordmark-led, one symbol-led, one more expressive. Follow the craft rules in `references/design-principles.md` — simplicity, one strong idea, optical balance, and true scalability.

4. **Produce clean SVG** following the technical rules below.

5. **Deliver variants and a preview.** For the chosen direction(s), provide the full-color mark plus a monochrome version and a favicon/app-icon crop, and render them all in a preview page so the user can judge them in context. See "Deliverables" below.

## Writing good logo SVG

These make the difference between amateur and professional output:

- **Always set a `viewBox`** and design on a tidy coordinate system (e.g. `0 0 240 80` for a horizontal lockup, `0 0 100 100` for a square mark). Never rely on fixed `width`/`height` alone — the `viewBox` is what makes it scale.
- **Keep it geometrically clean.** Reuse a small set of shapes, align to a grid, and prefer a few deliberate curves over many fussy points. If you're hand-writing path data, keep control points meaningful. Complexity is not sophistication — the strongest logos are simple.
- **Group and label parts** with `<g>` and comments (`<!-- symbol -->`, `<!-- wordmark -->`) so the user can edit or separate them.
- **Make recoloring trivial.** Define brand colors once (CSS custom properties in a `<style>` block, or a `<defs>` of reusable fills) and reference them, so changing one value restyles the whole logo. For single-color contexts, use `fill="currentColor"` where possible so the mark inherits text color.
- **Set typography as vector text** with an explicit `font-family` stack, weight, and letter-spacing. For a truly portable/locked wordmark the user will ship, offer to convert text to outlined `<path>` data so it renders identically without the font installed — but keep an editable text version too.
- **Balance optically, not just mathematically.** Round shapes and pointed shapes need slight overshoot to *look* the same size as square ones. Adjust spacing by eye.
- **No raster.** Don't embed PNG/JPEG `<image>` data — that defeats the purpose. Everything is vector.

## Deliverables

For each direction the user wants to keep, provide:

1. **Primary logo** — full color, in its natural lockup (horizontal or stacked).
2. **Monochrome** — a single-color version (works for one-color print, stamps, watermarks, dark/light backgrounds). This is a real test of the design: a logo that only works in full color is fragile.
3. **Favicon / app icon** — a square crop (usually the symbol alone, or a monogram) that stays legible at 32×32 px. If the full lockup won't survive shrinking, that's expected — that's why the symbol exists.

Write each as its own `.svg` file with a clear name (`acme-logo.svg`, `acme-logo-mono.svg`, `acme-icon.svg`), then build a **preview page** using `assets/preview-template.html` as a starting point. The preview should show each mark on both light and dark backgrounds and at large and small sizes, so the user can judge legibility and versatility at a glance. Render/offer the preview so they can actually see the result, not just read code.

Briefly explain the concept behind each option — what the idea is and why it fits the brief. A logo lands better when the user understands the thinking.

## Reference files

- `references/logo-types.md` — the six logo types (wordmark, lettermark, pictorial, abstract, mascot, combination/emblem) and when to use each.
- `references/design-principles.md` — craft rules: simplicity, scalability, color, typography, and common mistakes to avoid.
- `assets/preview-template.html` — a self-contained HTML page for showing logo variants on light/dark backgrounds at multiple sizes.
