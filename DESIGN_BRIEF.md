# FocusFlow — Design Brief

A handoff brief for implementing a visual redesign of FocusFlow, the RSVP
speed-reading app. Goal: give the app a **calm, minimal landing-page feel** and
**fix how the UI sits in the viewport** so every screen feels intentionally
composed rather than dumped at the top of the page.

**Direction:** Calm & minimal — generous whitespace, muted tones, one accent
color, quiet motion. The aesthetic should reinforce focus, not compete with it.

**Scope:** Whole app — Home (landing), Reader, and History — with one shared
visual system.

---

## 1. Current state (what we're improving)

| Screen | What it does today | The problem |
| --- | --- | --- |
| **Home** (`src/views/HomeView.vue`) | `<h1>`, tagline, textarea, speed selector, Start button, history link | Content is top-aligned and feels like a raw form, not a product landing. No hero, no breathing room. |
| **Reader** (`src/views/ReaderView.vue`) | Fullscreen word display, progress bar + speed + controls pinned to bottom | Vertical centering is okay, but spacing/typography are unrefined and the bottom cluster feels cramped. |
| **History** (`src/views/HistoryView.vue`) | Aggregates row + sessions table | Plain table, no visual hierarchy; aggregates don't read as "stats." |
| **Theme toggle** (`src/App.vue`) | Fixed top-right ☀/☾ button | Floats awkwardly; needs to feel part of the system. |

Existing theme tokens live in `src/style.css` (dark is the default/baseline).
The current accent is `#ff5a5f` (coral). Keep an accent, but the redesign
should make it feel calmer and more deliberate.

---

## 2. Design system

Define these as CSS custom properties in `src/style.css` for both `:root` (dark,
baseline) and `:root[data-theme='light']`. Centralizing them keeps every screen
consistent.

### Color

Calm, low-saturation palette. Suggested values (tune to taste):

```
/* Dark (default) */
--bg:        #0e0f13;   /* page background */
--surface:   #16181f;   /* cards, panels, inputs */
--surface-2: #1e2129;   /* hover / raised */
--fg:        #e9eaee;   /* primary text */
--fg-muted:  #9aa0ac;   /* secondary text, captions */
--border:    #272b34;   /* hairlines */
--accent:    #6ea8fe;   /* single calm accent (soft blue) */
--accent-fg: #0e0f13;   /* text on accent */

/* Light */
--bg:        #fbfbfd;
--surface:   #ffffff;
--surface-2: #f2f3f6;
--fg:        #1a1c20;
--fg-muted:  #5b606b;
--border:    #e4e6ea;
--accent:    #3b6fd4;
--accent-fg: #ffffff;
```

> A soft blue accent reads calmer than the current coral. If brand attachment to
> coral matters, a muted version (`#e8746f`) also works — just pick **one**.

### Spacing scale

Use a consistent rhythm instead of ad-hoc rems:

```
--space-1: 0.25rem;  --space-2: 0.5rem;  --space-3: 0.75rem;
--space-4: 1rem;     --space-6: 1.5rem;  --space-8: 2rem;
--space-12: 3rem;    --space-16: 4rem;
```

### Typography

- Keep `system-ui` stack — it's clean and loads instantly.
- Scale: hero `clamp(2.5rem, 6vw, 3.75rem)`, h1 `2rem`, body `1rem`,
  caption `0.875rem`.
- Line height `1.6` for prose, `1.2` for headings.
- Headings: weight 600–700, slight negative letter-spacing (`-0.02em`).

### Shape & depth

- Radius: `--radius: 12px` for cards/inputs, `8px` for buttons.
- Borders over shadows in dark mode; in light mode a single soft shadow
  (`0 1px 3px rgba(0,0,0,0.06)`) on raised surfaces is enough.
- Avoid heavy drop shadows — they fight the calm tone.

### Layout primitives

- `--content-max: 720px` — reuse the existing max-width for text-heavy screens.
- `--measure: 60ch` — max line length for readable paragraphs.
- A shared page wrapper that **vertically and horizontally centers** content in
  the viewport, so screens don't cling to the top.

### Motion

- Transitions: `150–200ms ease` on color/background/transform only.
- Respect `prefers-reduced-motion` — disable non-essential animation.

---

## 3. Layout positioning (the core ask)

The central complaint is that the UI is poorly positioned. Fix it with a
**centered, balanced layout** on every screen.

### Global app shell (`src/App.vue`)

- Wrap `<router-view />` in a layout container that establishes a min-height of
  `100dvh` and centers its child both axes for short content, while allowing
  natural scroll for long content:
  ```css
  .app-shell {
    min-height: 100dvh;
    display: grid;
    place-items: center;       /* centers short pages */
    padding: var(--space-8) var(--space-4);
  }
  ```
- Move the theme toggle into a small fixed top-right control that matches the
  button system (icon button, subtle border, hover → `--surface-2`). Give it a
  visible focus ring and an `aria-label`.

### Home → landing page (`src/views/HomeView.vue`)

Turn the form into a composed landing screen, top-to-bottom:

1. **Hero block (centered):**
   - Eyebrow/wordmark: small "FocusFlow" lockup.
   - Headline: large, e.g. *"Read faster. Stay present."*
   - Subhead (muted, ≤ 2 lines): one sentence on what RSVP does — "One word at a
     time, at your pace. Train your attention."
2. **The action card (the product):**
   - A single `--surface` card holding the textarea, speed selector, and the
     primary CTA. This is the hero of the page — it should look like the thing
     you came to use.
   - Textarea: full-width inside card, generous padding, subtle border, focus
     state uses `--accent`.
   - Primary CTA "Start focus session" uses `--accent` / `--accent-fg`, full
     width on mobile, auto on desktop.
   - "View history" as a quiet text/ghost link below or beside the CTA — not
     competing with the primary action.
3. **Optional trust/feature strip (calm, 3 items):** tiny three-up row of
   value props ("No sign-up", "Works offline", "Your data stays local"). Keep it
   light — small muted text, no boxes if it adds noise.

Constrain the whole thing to `--content-max`, centered, with vertical rhythm
from the spacing scale. The page should feel deliberately laid out at any
height, not top-anchored.

### Reader (`src/views/ReaderView.vue`)

Layout is structurally right (fullscreen, word centered). Refinements:

- Keep the word **optically centered** in the upper-middle third, not dead
  center, so the bottom control cluster doesn't crowd it. (RSVP readers read
  best with the focal word slightly above center.)
- Bottom cluster (`progress / speed / controls`): give it a contained
  `--surface` bar or just more spacing (`--space-6`), widen `min(640px, 92%)`,
  and align items consistently. Make controls feel like one grouped unit.
- The "Session complete" state should be a calm, centered confirmation —
  generous spacing, muted secondary text, and a clear "Read again / Done" pair.
- Ensure the ORP guide letter (see `src/core/orp.js`) uses `--accent` so the
  focal point is the one bit of color on screen.

### History (`src/views/HistoryView.vue`)

- Center the column within `--content-max`; add a real page header with the
  back link styled as a quiet control.
- **Aggregates as stat cards:** three `--surface` cards in a responsive row
  (stack on mobile). Big number in `--fg`, label in `--fg-muted`.
- **Table → calmer list:** remove harsh borders; use subtle row separation
  (`--border` hairline), comfortable row padding (`--space-3`), and right-align
  numeric columns. On narrow screens, let it scroll or collapse to stacked rows.
- Empty state ("No sessions yet…") should be centered and friendly, not a bare
  sentence.

---

## 4. Components to touch

- `src/components/SpeedSelector.vue` — align with input/button styling; the
  selected speed should use the accent subtly.
- `src/components/ControlBar.vue` — group as one segmented control; consistent
  icon/label buttons, clear primary (play/pause) vs secondary (restart/exit).
- `src/components/ProgressBar.vue` — thin, rounded track using `--border` /
  `--surface-2`, fill in `--accent`.
- `src/components/ReaderDisplay.vue` — typography pass; ensure ORP alignment and
  accent on the guide character.

---

## 5. Accessibility & responsiveness

- Maintain WCAG AA contrast for `--fg`/`--fg-muted` on `--bg`/`--surface` in
  **both** themes — verify the muted tones especially.
- Visible focus rings on every interactive element (`:focus-visible` with an
  `--accent` outline).
- Touch targets ≥ 44px.
- Honor `prefers-reduced-motion`.
- Mobile-first: hero text scales with `clamp()`, card goes full-width with side
  padding, control clusters stack gracefully.
- Keyboard shortcuts already exist in the Reader (Space/←/→/Esc) — surface them
  as a small muted hint so users discover them.

---

## 6. Constraints & guardrails

- **Don't change behavior or logic** — this is purely presentational. The
  reader engine (`useReader`, `tokenizer`, `pacing`, `orp`) and the
  localStorage store stay as-is.
- **Keep the existing tests green.** Several tests query by `data-test` (e.g.
  `data-test="start"`) and by role/text. Preserve those hooks and accessible
  names when restyling. Run `npm test` after changes.
- **Dark stays the default/baseline** (no first-paint flash) — keep the dark
  values on `:root` as the project already does.
- Keep it dependency-light — plain CSS / scoped styles, no UI framework needed.
- The app deploys to GitHub Pages under a subpath — use relative asset paths if
  any images/fonts are added.

---

## 7. Suggested order of work

1. Establish the design tokens in `src/style.css` (color, spacing, radius, type)
   and the base button/input/link styles.
2. Add the centered `app-shell` layout + restyle the theme toggle in `App.vue`.
3. Rebuild **Home** as the landing page (hero + action card).
4. Polish the **Reader** layout and control cluster.
5. Restyle **History** (stat cards + calm list).
6. Sweep shared components (SpeedSelector, ControlBar, ProgressBar,
   ReaderDisplay).
7. Verify: both themes, mobile + desktop, focus states, reduced motion, and
   `npm test`.

---

## 8. Definition of done

- Every screen is centered/balanced in the viewport — nothing clings to the top.
- Home reads as a calm product landing page with a clear single CTA.
- One consistent, low-saturation visual system across all three screens in both
  light and dark themes.
- All existing tests pass; no behavioral changes.
