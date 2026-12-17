# jeton.com clone: page brief

Source: https://www.jeton.com/ (English homepage). A Nuxt site that uses Lenis smooth scroll and GSAP ScrollTrigger.

## Route map

| Source | Local | Owner |
| --- | --- | --- |
| `https://www.jeton.com/` | `/` | `src/components/sites/jeton/JetonHome.tsx` |
| Every other page and locale (`/personal/...`, `/es`, `/de`, ...) | not cloned; the link goes to jeton.com | `data.ts`, `ext()` |

## Section order (section tops in px at 1440×900; document height 12108)

| Section | Top | Component | Behavior |
| --- | --- | --- | --- |
| Hero | 0 | `Hero.tsx` | Background video. On scroll the video moves 15% with power2.out. The title rises in character by character. |
| Introduction | 930 | `HeroIntroduction.tsx` | Sticky title scales from 2 to 0.3. Five snippets fan in with pointer parallax. Taglines rise in. |
| Walkthrough | 4042 | `Walkthrough.tsx` | Driven by time, not scroll. Five videos play in sequence with a stepper ring and a Restart button. Scrolling snaps to the section top. |
| App | 4942 | `Sections.tsx` (`MobileAppHero`) | |
| Card | 6349 | `Sections.tsx` (`CardOverview`) | The video tilts and settles as it scrolls in. |
| Calculator | 7500 | `ExchangeCalculator.tsx` | Flags fall on a physics canvas. Two currency dropdowns, an amount input and a swap button, using the live rates from 2026-08-01. |
| Testimonials | 8590 | `Sections.tsx` (`Testimonials`) | Cards stack up as you scroll. |
| Extra bold | 9688 | `Sections.tsx` (`ExtraBoldHero`) | An orange chevron clip-path, sampled from the source. |
| Footer | 10558 | `Footer.tsx` | The wordmark glyphs rise in. |

Styles: `jeton.css` holds the source's applied rules, with `[data-v-*]` scoping stripped. `states.css` holds the open and active states that GSAP set inline on the source.
Assets: `public/sites/jeton/`. `asset-map.json` lists the source URL of each local file.
