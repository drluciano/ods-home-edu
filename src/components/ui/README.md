# ODS design language

Shared building blocks for every ODS page. Import them from `@/components/ui`:

```tsx
import { Container, Kicker, MaskedHeadline, Reveal, stagger } from '@/components/ui';
```

Tokens (colors, letter spacing, motion) live in the `@theme` block of `src/app/globals.css` and are used as normal Tailwind utilities, for example `bg-ods-accent`, `text-ods-muted` and `tracking-ods-label`.

## Tokens

| Token                  | Value                | Use                                              |
| ---------------------- | -------------------- | ------------------------------------------------ |
| `ods-black`            | #050506              | Page background, cell fill                       |
| `ods-ink`              | #0b0b0d              | Raised panels                                    |
| `ods-muted`            | #8a8a93              | Secondary text                                   |
| `ods-accent`           | #0038a8 (XVIII Blue) | Fills, hovers, glows                             |
| `ods-accent-text`      | #5b8cff              | XVIII Blue tint for small text and dots on black |
| `tracking-ods-label`   | 0.3em                | Mono labels, eyebrows, index numbers             |
| `tracking-ods-wide`    | 0.25em               | Buttons and small mono UI text                   |
| `tracking-ods-tag`     | 0.2em                | Tags and chips                                   |
| `tracking-ods-display` | -0.04em              | Large light headlines                            |

Hairlines are `border-white/10`, and the 64px engineering grid is the `ods-grid` class.

## Primitives (`src/components/ui`)

| Component           | What it is                                                                                                                                                                        |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Container`         | The content column: `max-w-7xl` with 24px / 40px side gutters.                                                                                                                    |
| `SectionLabel`      | Section eyebrow: blue index, short rule, label ("01 —— MISSION"). Use `index='//'` on page intros.                                                                                |
| `Kicker`            | Small mono uppercase text in sizes `xs` / `sm` / `md` and tones `muted` / `accent` / `faint`. Use for column titles, field labels and index numbers.                              |
| `formatIndex(n)`    | Two-digit numbering: `1` becomes `"01"`.                                                                                                                                          |
| `MaskedHeadline`    | Big light headline whose lines rise in one after another. Sizes `display` (inner pages), `hero` (home) and `panel` (half-width). Mark a line `muted` for the dimmed second voice. |
| `ArrowLink`         | Button-styled link with the stretching arrow. `solid` is the primary action, `ghost` the secondary.                                                                               |
| `ArrowIcon`         | The arrow on its own, for `<button>`s. The parent needs the `group` class.                                                                                                        |
| `Reveal`            | Fades and rises its children into view on first scroll, or straight away if already on screen.                                                                                    |
| `stagger(i, step)`  | Delay class for the i-th item in a list (`step` 150ms by default, or 100).                                                                                                        |
| `CellGrid` + `Cell` | Grid of opaque cells separated by 1px hairlines. Put `Reveal` inside a `Cell`, never on it.                                                                                       |
| `Dot`               | Small round status dot, optionally pulsing.                                                                                                                                       |
| `Tag`               | Outlined mono chip, for example a technology on a project.                                                                                                                        |
| `Callout`           | XVIII Blue tinted box for confirmations and notices.                                                                                                                              |
| `CornerTicks`       | Corner brackets that frame a panel (the parent must be `relative`).                                                                                                               |

## Page patterns (`src/components/site`)

| Component                                        | What it is                                                                                        |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------- |
| `PageHero`                                       | Intro band for inner pages: fading grid, "//" eyebrow, masked headline, optional aside paragraph. |
| `SplitSection`                                   | Numbered label on the left third, content on the right two thirds.                                |
| `CtaBand`                                        | Closing band with one line of copy and the primary action.                                        |
| `TrackCard` / `TrackDetail`                      | A track's summary card (About) and its full write-up (Tracks).                                    |
| `ProjectCard`                                    | A portfolio project card, used by `PortfolioGrid`.                                                |
| `SiteNav`, `SiteFooter`, `Wordmark`, `HeroVideo` | Site chrome.                                                                                      |

## Conventions

- Copy lives in `src/content/site.ts`, not in components. Write natural, flowing sentences, and say "Warfighters".
- Tailwind only, no inline styles: delays and other per-item variation come from literal class lists such as `stagger`, so they work under the strict CSP.
- New UI should be built from these pieces first. If a pattern shows up a second time, add it here.
