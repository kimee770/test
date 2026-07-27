# Logo Design Principles

Craft rules that separate a professional mark from a first-draft guess. Apply these while designing, then check the result against the "common mistakes" list.

## The five properties of a good logo
A strong logo is:
1. **Simple** — reduced to one clear idea. If you can't describe it in a sentence, it's doing too much. Simplicity is what makes it memorable *and* reproducible.
2. **Memorable** — a distinct silhouette or a single surprising detail the eye latches onto.
3. **Timeless** — avoid of-the-moment gradients, trendy effects, and gimmicks that date fast. Aim for something that still works in ten years.
4. **Versatile** — works in one color, at tiny and huge sizes, on light and dark, in print and on screen.
5. **Appropriate** — the tone fits the audience. A law firm and a children's toy brand should not feel the same.

## One idea, executed well
The most common failure is cramming multiple concepts into one mark. Pick the single strongest idea and commit. A logo is not a place to illustrate everything the company does — it's a signature.

## Scalability is a hard requirement
Design the symbol so it survives at **32×32 px** (favicon). If detail disappears or the shapes merge into a blob when small, simplify until it holds. Test mentally at both a business-card size and a billboard size.

## Color
- **Start in black and white.** If the logo works in pure monochrome, color is a bonus; if it *only* works in color, the underlying form is weak. Always deliver a one-color version.
- **Keep the palette tight** — one or two brand colors plus neutrals. More colors = more cost and less reproducibility.
- **Mind contrast and meaning.** Colors carry associations (blue = trust/tech, green = growth/nature, black = premium). Ensure legibility on both light and dark backgrounds; provide an inverse version if needed.
- **Define colors once** in the SVG (CSS variables or shared `<defs>`) so the whole mark recolors from a single value.

## Typography (for wordmarks and lockups)
- Choose a typeface whose personality matches the brief; then **tune it** — adjust kerning, weight, and letter-spacing rather than shipping a default font render.
- Custom detail in one or two letters gives ownership without redrawing the whole alphabet.
- Pair the wordmark and symbol with intentional spacing and optical alignment — the baseline and visual center matter more than mathematical centering.
- Offer an outlined-path version for a locked, font-independent deliverable, plus an editable text version.

## Optical adjustment
Mathematically equal shapes don't look equal. Circles and triangles need slight **overshoot** past the cap height to appear the same size as squares. Balance whitespace by eye, not by coordinates.

## Composition & the grid
Build on a simple grid and a small set of geometric relationships (shared radii, consistent stroke weights, angles that repeat). This underlying order is what makes a mark feel resolved rather than arbitrary — even when the viewer can't name why.

## Common mistakes to avoid
- **Overcomplication** — too many elements, fine detail that won't scale, or trying to say everything at once.
- **Raster thinking** — embedded photos, drop shadows, and 3D bevels. Keep it flat vector.
- **Trend-chasing** — heavy gradients, generic "tech swoosh," overused mascot clip-art, the letter as a literal object cliché.
- **Default type dumped in** — an untuned system font as a "wordmark" reads as a placeholder.
- **Only-works-in-one-context** — fragile if it breaks in monochrome, at small size, or on a dark background.
- **Accidental resemblance** — check it doesn't unintentionally echo a famous existing logo or form an unfortunate shape in the negative space.
- **Cluttered negative space** — the empty areas are part of the design; let the mark breathe.

## A quick self-check before delivering
- Does it read at 32px? 
- Does it work in one flat color? 
- Is there a single clear idea? 
- Does the tone fit the brief? 
- Would it still look fine with the color swapped? 
If any answer is "no," simplify and revise before showing the user.
