Concise rules for building accessible, fast, delightful UIs. Use MUST/SHOULD/NEVER to guide decisions.

## Code Style

- NEVER: Add inline or block code comments. Let names and structure carry intent; the code should read on its own.
- SHOULD: Rename or restructure instead of annotating when something is unclear.

## Architecture & Modules

- MUST: Product pages are thin. `src/pages/<name>.js` keeps only imports, `FEATURES`, `REPOS`, the exported `Head`, and the page component. Sections live one-per-file in `src/components/pages/<name>/` with a `shared.js` for cross-section primitives. That layout (PR #2153) is what lets parallel sessions work without colliding — follow it for new pages.
- MUST: Keep every React component under ~300 lines (react-doctor CI gate). Decompose the way the `hero/` directories do: `index.js` owns state/handlers/composition, effects live in `use-*.js` hooks with their bodies intact, JSX regions become presentational components whose prop names match the original bindings.
- MUST: `const REPOS = [...]` and `repos={REPOS}` stay literally in the page file — `test/integration/components/open-source-pattern.js` regex-parses page source. The home hero is pinned by behavior: `test/unit/components/pages/home/hero/` renders and mounts it (`index.js` for the demo, `layout.js` for the styles). When a change breaks one of them, fix the hero, never weaken the test.
- MUST: Reuse the shared patterns instead of copying: `patterns/Diagram` (editorial SVG primers), `patterns/LiveTiming` (live stat display), `patterns/SpeedSection` (competitor benchmark section, copy/data as props), `hook/use-error-modal-focus` (dialog focus trap/Escape/restore), `elements/SegmentedControl` (`SegmentedControl` to pick an option, `SegmentedTabs` to switch panels, `SegmentedLinks` to switch pages), `patterns/BrowserHero` (`HeroFrame`, `HeroCopy`, `DemoBox`, `HeroWindow`, `use-hero-state`, `use-hero-request`), `patterns/CodeExample`, `patterns/RequestExample` (a runnable request beside its response), `patterns/SpeedBand` (price or speed claim over streaks), `patterns/Timings/LiveTimings` with `hook/use-request-timings`, `patterns/ApiUrlBar` (copyable API URL), `patterns/ProviderEmbed` (every provider `iframe.html` from the API), `patterns/ToolPlayground` (names tools by `href`), `patterns/FeatureStory/FeatureLanding` (a `/features/*` page from its `shared.js` data), `patterns/UseCaseStory/hub/*` (outside the use case pages, import the one section from its own file: the `UseCaseStory` index loads all of them), `patterns/Tools/ToolVariants` (tabs between the pages of one tool, such as single and bulk; list the pages in `helpers/tool-variants` and keep one of them in the Tools menu), `patterns/Tools/ToolLoadingState` (capture skeleton and status bar), `patterns/ArcSpinner`, `patterns/LoadingOverlay` and `patterns/Skeleton` (product demo spinners and placeholder lines), `icons/LineIcon` (20px feature icon frame), `helpers/schema-org` (`ORGANIZATION` and `WEBSITE` JSON-LD). Each existed as diverging copies before being unified; `test/integration/segmented-control-usage.js` fails on a new hand-rolled `tablist` or `radiogroup`.
- NEVER: Rewrite a working idiom to satisfy a lint matcher. `doctor.config.json` is the ledger of verified false positives — suppress there with evidence in the commit message. When decomposing files, repoint any suppression pinned to the old path.
- NEVER: Delete an "unused" file or export on a dead-code scanner's word alone. MDX content imports (`src/content/**/*.md` has real `import` statements), Gatsby conventions (`src/html.js`, GraphQL fragment spreading) and `scripts/` usage are invisible to it — grep those first.

## Tests

`npm test` runs three vitest projects. Put a new test in the layer that matches what it touches:

| Layer | Folder | Touches | Run alone |
| --- | --- | --- | --- |
| unit | `test/unit/` | only the imported module (mocked `fs`/network is still unit) | `npm run test:unit` |
| integration | `test/integration/` | real repo files: source, config, `static/`, `data/`, temp dirs | `npm run test:integration` |
| e2e | `test/e2e/` | the real network: the live site (`AGENT_ROUTES_URL=<url>` targets another deploy) or third-party services, directly or through the module under test | `npm run test:e2e` |

The required `test` check runs unit and integration only, so an outage elsewhere never fails it. `.github/workflows/deploy-routes.yml` runs `test/e2e/agent-routes.js` against every www deploy, previews included. `.github/workflows/live.yml` runs all three layers every night, after `build:data`, so the tests that need downloaded data run there.

- MUST: Mirror the source path under the layer folder (`src/helpers/x.js` → `test/unit/helpers/x.js`). Shared helpers stay in `test/utils/`.
- MUST: Make temp folders under `os.tmpdir()`, never a hardcoded `/tmp`. `test/utils/temp-root.js` (vitest `globalSetup`) points `TMPDIR` at one folder per run and removes it at the end, and the next run removes what a killed run left. A child process given its own `env` keeps `TMPDIR` in it.

## Demo Correctness

The interactive demos (hero omniboxes, capabilities panes) share one contract:

- MUST: A JavaScript example in `src/content/docs/sdk/` or `src/content/docs/guides/` that sends a request goes inside `<SdkExample mqlCode={{…}}>` unless it is static (setup code, private-page placeholders, response shapes, or several requests, each listed in `STATIC_EXAMPLES` of `test/integration/docs-examples.js`). The wrapper is `SdkExample` from `components/markdown/SdkExample`, which keeps the fenced block as written and adds Run. `mqlCode` holds what the snippet sends, with functions as strings (webpack rewrites real ones). One request per example. `test/integration/docs-examples.js` runs both and compares them. A bare options object is not an example: write it as a `MultiCodeEditorInteractive`.
- MUST: Blur handlers read `e.target.value` at blur time and compare against the last submitted URL (`navStack[navIndex]`), not against live input state (which `handleChange` keeps synced, making the comparison always false). Enter/Escape/back/forward/history selection set `skipBlurRef` before triggering blur.
- MUST: Fetch hooks reset loading in `finally`, gated by that invocation's own abort signal — a superseded request must never clear the newer request's spinner. Deferred-clear flags (img/PdfViewer `onLoad` owns the reset) compose with this, not replace it.
- MUST: Call the Microlink API through `helpers/microlink` (`request`) or `helpers/api-fetch` (`fetchApi`), never a hand-built `window.fetch('https://api.microlink.io…')`. A pasted key runs direct on `pro.microlink.io`. A signed-in visitor runs through the dashboard `session-request` route with a fresh Clerk token (`helpers/session-request`): the dashboard holds the keys and picks them (development key first, then paid), so the browser never sees a key. A signed-in visitor never falls back to keyless: an unreachable session answers `EACCOUNT`. Keyless runs only when signed out. `components/patterns/Microlink` is the only place that imports `@microlink/react`, and only to draw the card: the wrapper fetches the data through `helpers/microlink` (lazy by default, again when a query prop changes) and passes it through `setData` with `fetchData={false}`. A failed fetch renders the plain link. Render every card through the wrapper, never `@microlink/react` directly.
- MUST: `encodeURIComponent` any user URL interpolated into displayed or copied API URLs (the fetch hooks already encode; the display strings drifted).
- MUST: Dropdown/listbox items use `onMouseDown={e => e.preventDefault()}` (protects against the blur race) with the action in `onClick` (fires for both mouse and keyboard). `onMouseDown`-only items are dead to keyboard users.
- MUST: Attract loops guard every setter after an `await` with the loop's `cancelled`/`check()` pattern, and their frozen first-render closures are deliberate — dep arrays list the destructured stable values (setters, refs, stable callbacks), never the caller's object bag.

### Tokenized Styling Syntax

- MUST: Use scalable design tokens from `src/theme/index.js` for UI styling.
- MUST: Avoid hardcoded values when a design token already exists.
- MUST: Avoid extending design tokens; use the existing token set.
- MUST: Use `theme({...})` for any property supported by styled-system before using raw CSS declarations.
- MUST: Treat every styled-system-supported property (see styled-system's prop groups and `src/theme/index.js`) as a `theme({...})`-first property, aliases included.
- MUST: Decompose raw CSS declarations into styled-system keys whenever possible (for example use `py`/`px` instead of `padding`, `mt`/`mb` instead of `margin`, and `borderBottom` + `borderBottomColor` instead of raw `border-bottom`).
- MUST: For border tokens, prefer tokenized border props over string interpolation: `borderBottom: 1` + `borderBottomColor: 'black05'` (or `borderColor` if all sides share the same color).
- MUST: Consolidate related tokenized properties into a single `theme({...})` call per selector block (and per media block), instead of multiple adjacent `theme(...)` calls.
- MUST: Prefer responsive arrays/objects for styled-system props inside one `theme({...})` call (for example `p: [3, 3, 4, 4]`) instead of token-only media-query overrides.
- MUST: Prefer semantic token references in `theme({...})`, such as `fontFamily: 'mono'`, `fontWeight: 'bold'`, `color: 'black'`, `fontSize: 1`, `lineHeight: 0`, `letterSpacing: 0`.
- MUST: Apply the same rule inside styled components and inline `css={theme({...})}` objects.
- NEVER: Use raw token interpolation (for example `font-size: ${fontSizes[0]}`) when the same style can be expressed via `theme({...})`.
- NEVER: Split tokenized style values across raw CSS and multiple `theme(...)` calls when one `theme({...})` object can express them.
- NEVER: Add media queries only to change styled-system token values that can be expressed as responsive arrays/objects in `theme({...})`.
- MUST: When a component needs responsive visibility, use responsive arrays (e.g. `display: ["none", "flex"]`) instead of hand-writing `@media` blocks that only change `display`. For `position: fixed`/`absolute` elements, always state the target `display` value explicitly (e.g. `"flex"`, `"block"`) because `inherit` resolves against the DOM parent, not the visual stacking context, and fixed/absolute elements are out of normal flow.
- SHOULD: Keep raw CSS only for unsupported/states-only patterns (for example keyframes, browser-specific values, or dynamic runtime computed styles).

### Typography Components

The typography components own their size. Compose pages from them; do not restyle their size at the call site.

| Component | Tag | Size (mobile → desktop) | Role |
| --- | --- | --- | --- |
| `Heading` | `h1` | 36 → 52 → 64 | Page title (gradient) |
| `Subhead` | `h2` | 28 → 52 | Section title |
| `Caption` | `h3` | 20 → 28 | Section/hero supporting text (the lead under a heading) |
| `Text` | `div`/`p` | 16 → 20 | Body copy, card/inline text, meta lines |
| `Caps` | `span` | 16 | Uppercase micro-labels |

- MUST: Use `Heading`/`Subhead`/`Caption` for headings and supporting text, and `Text` for body/card/meta copy. The section pattern is `Subhead` (title) + `Caption` (supporting text).
- NEVER: Pass `fontSize`, `lineHeight`, or `letterSpacing` to `Heading`, `Subhead`, or `Caption`. The component default carries them so every page stays consistent. Passing a size at the call site is the drift this repo spent PRs #2128–#2136 removing.
- MUST: If text needs to be smaller than a section `Caption` (28px), it is body copy — use `Text`, not a shrunk `Caption`.
- MUST: Left-aligned editorial pages (`/features/*`, the `CustomerStory`/`UseCaseStory`/`ExtensionStory` patterns) use these SAME components — pass `textAlign: 'left'` (an allowed layout prop) and `variant={null}` for a plain, non-gradient `Heading`. Do not fork a parallel size system with `SubheadBase` + a custom `fontSize`; that drift was folded back in.
- SHOULD: Author a page hero as `Heading` and a section title as `Subhead` — not `Text as='h1'` / `Text as='h2'` with a hand-tuned `fontSize`. The guard cannot catch this (a heading role authored on `Text`, the body component), so it is a review rule, not an enforced one. `Text as='h2'` stays valid for a card/list-item title (the card-title tier, e.g. FeatureStory `CardTitle`, the CLI hero-feature titles) and for a page with a deliberate, named-constant heading scale (`src/pages/search.js`).
- Sanctioned escapes only (each is a real, reviewed reason a heading needs a different size): `fontSize: 'inherit'` (a gradient sub-span tracking its parent), `forwardedAs='div'` (a stat-number display reusing the heading style), or a named `UPPER_SNAKE_CASE` constant (a deliberate, centrally-defined token, e.g. `CARD_TITLE_FONT_SIZE`, `SUBSECTION_TITLE_FONT_SIZE`).
- ENFORCED: `test/integration/typography-overrides.js` fails the build on any per-call override outside those escapes — including the raw `SubheadBase`/`HeadingBase`/`CaptionBase` import aliases, so renaming the import does not bypass it. Run `npm test`; do not weaken the test to pass — fix the call site.

### Buttons

`Button` (`src/components/elements/Button/Button.js`) owns the whole look: label case, weight, size, tracking, radius, hover, focus ring and loading. Compose call sites from it; do not restyle the label at the call site.

| Variant | Look | Use |
| --- | --- | --- |
| `default` (no prop) | blue fill | every normal action |
| `featured` | brand pink fill + shimmer on hover | free sign-up (through `SignupButton`), and the one conversion action of a view (Buy, Generate), at most one per view |

- MUST: Pass only `variant='featured'` or no variant. There is no outline, black, white or gradient button; those were folded into these two.
- MUST: Render every free sign-up button with `SignupButton` (`components/patterns/SignupButton`), which owns its look. Never `<SignupLink component={Button}>`. `SignupLink` stays for text links.
- MUST: A secondary action next to a button is an `ArrowLink` ("Read the docs ›"), not a second button.
- NEVER: Wrap the label in `Caps` or `Text`. `Button` uppercases and tracks the label itself; `Caps` resets it to regular weight and its own size.
- NEVER: Put an icon next to a text label. Icon-only buttons keep their icon and need an `aria-label`.
- MUST: Show a pending request with the `loading` prop. It stacks the spinner over the label so the button keeps its size. A button that reports progress in words ("Capturing 3 of 10…") renders that as its label with `disabled`, and does not pass `loading`.
- NEVER: Override the label's `fontSize`, `fontWeight`, `letterSpacing` or `textTransform` at the call site. A deliberate exception is a named `UPPER_SNAKE_CASE` constant (e.g. the code editor's `COMPACT_BUTTON_FONT_SIZE`).
- SHOULD: Change a button's corner with `--button-radius`, never `borderRadius`, so the featured shimmer ring follows it.
- ENFORCED: `test/integration/button-usage.js` fails the build on an unknown variant (also in `styled(Button).attrs`), a `Caps` label, an icon beside a label, or a label typography override. Run `npm test`; fix the call site, do not weaken the test.

## Interactions

### Keyboard

- MUST: Full keyboard support per [WAI-ARIA APG](https://www.w3.org/WAI/ARIA/apg/patterns/)
- MUST: Visible focus rings (`:focus-visible`; group with `:focus-within`)
- MUST: Manage focus (trap, move, return) per APG patterns
- NEVER: `outline: none` without visible focus replacement

### Targets & Input

- MUST: Hit target ≥24px (mobile ≥44px); if visual <24px, expand hit area
- MUST: Mobile `<input>` font-size ≥16px to prevent iOS zoom
- NEVER: Disable browser zoom (`user-scalable=no`, `maximum-scale=1`)
- MUST: `touch-action: manipulation` to prevent double-tap zoom
- SHOULD: Set `-webkit-tap-highlight-color` to match design

### Forms

- MUST: Hydration-safe inputs (no lost focus/value)
- NEVER: Block paste in `<input>`/`<textarea>`
- MUST: Loading buttons keep their size: `Button`'s `loading` shows the spinner over the original label, which stays in the markup as the accessible name
- MUST: Enter submits focused input; in `<textarea>`, ⌘/Ctrl+Enter submits
- MUST: Keep submit enabled until request starts; then disable with spinner
- MUST: Accept free text, validate after—don't block typing
- MUST: Allow incomplete form submission to surface validation
- MUST: Errors inline next to fields; on submit, focus first error
- MUST: `autocomplete` + meaningful `name`; correct `type` and `inputmode`
- SHOULD: Disable spellcheck for emails/codes/usernames
- SHOULD: Placeholders end with `…` and show example pattern
- MUST: Warn on unsaved changes before navigation
- MUST: Compatible with password managers & 2FA; allow pasting codes
- MUST: Trim values to handle text expansion trailing spaces
- MUST: No dead zones on checkboxes/radios; label+control share one hit target

### State & Navigation

- MUST: URL reflects state (deep-link filters/tabs/pagination/expanded panels)
- MUST: Back/Forward restores scroll position
- MUST: Links use `<a>`/`<Link>` for navigation (support Cmd/Ctrl/middle-click)
- NEVER: Use `<div onClick>` for navigation
- NEVER: Nest components whose styles override link underline/color inside prose `<Link>` (e.g. `<Link><CodeInline>…</CodeInline></Link>`, chips). The result no longer reads as a link — put plain text as the child (`<Link href='…'>EFORBIDDENURL</Link>`), and keep the styled component only when the token is not linked. `Text` and `Caps` are fine to combine with `Link` because they preserve link appearance.

### Feedback

- SHOULD: Optimistic UI; reconcile on response; on failure rollback or offer Undo
- MUST: Confirm destructive actions or provide Undo window
- MUST: Use polite `aria-live` for toasts/inline validation
- SHOULD: Ellipsis (`…`) for options opening follow-ups ("Rename…") and loading states ("Loading…")

### Touch & Drag

- MUST: Generous targets, clear affordances; avoid finicky interactions
- MUST: Delay first tooltip; subsequent peers instant
- MUST: `overscroll-behavior: contain` in modals/drawers
- MUST: During drag, disable text selection and set `inert` on dragged elements
- MUST: If it looks clickable, it must be clickable

### Autofocus

- SHOULD: Autofocus on desktop with single primary input; rarely on mobile

## Animation

- MUST: Honor `prefers-reduced-motion` (provide reduced variant or disable)
- MUST: Wrap transform-based hover/active movement (and the transition serving it) in `@media (prefers-reduced-motion: no-preference)` — the global reduced-motion handling only zeroes durations, so an unguarded transform still jumps
- SHOULD: Prefer CSS > Web Animations API > JS libraries
- MUST: Animate compositor-friendly props (`transform`, `opacity`) only
- NEVER: Animate layout props (`top`, `left`, `width`, `height`)
- NEVER: `transition: all`—list properties explicitly
- SHOULD: Animate only to clarify cause/effect or add deliberate delight
- SHOULD: Choose easing to match the change (size/distance/trigger)
- MUST: Animations interruptible and input-driven (no autoplay)
  - Sanctioned exception: a looping brand mark (e.g. the Nodebox cube in `components/pages/blog/introducing-nodebox`) may autoplay when it pauses off screen, holds still under `prefers-reduced-motion`, and is a button that pauses and resumes it. Do not convert it back to click-to-play.
- MUST: Correct `transform-origin` (motion starts where it "physically" should)
- MUST: SVG transforms on `<g>` wrapper with `transform-box: fill-box`

## Layout

- SHOULD: Optical alignment; adjust ±1px when perception beats geometry
- MUST: Deliberate alignment to grid/baseline/edges—no accidental placement
- MUST: Give every top-level `<section>` `py: SECTION_VERTICAL_SPACING` (imported from `theme`, `[4, 4, 5, 5]` = 64px top + 64px bottom on desktop) so the seam between any two adjacent sections is a uniform 128px. This holds for colored/full-bleed bands too (e.g. the `#timings` band) — they get 64/64 like everything else, NOT heavier padding. Heroes are the one exception: `pt` may be smaller (they sit under the nav), but keep `pb: SECTION_VERTICAL_SPACING`.
- NEVER: Rely on `Container`'s default `pt` (128px) for section spacing, or hand-tune per-section values (`pt: [5, 5, 6, 6]`, `pb: [4, 4, 5, 5]`, `mt: 4`, raw `css={{…}}` bands, etc.). Those produce off-grid 40/68/144/192/256px seams — the drift PR #21xx normalized away. Route the section's vertical padding through the token instead.
- NEVER: Re-declare `const SECTION_VERTICAL_SPACING` locally; import it from `theme`.
- The repeated benchmark band is the shared `components/patterns/Timings` component (accent gradient / title / stats as props, `py` baked in) — reuse it, do not copy-paste a new local `Timings`.
- SHOULD: Balance icon/text lockups (weight/size/spacing/color)
- MUST: Verify mobile, laptop, ultra-wide (simulate ultra-wide at 50% zoom)
- MUST: Respect safe areas (`env(safe-area-inset-*)`)
- MUST: Avoid unwanted scrollbars; fix overflows
- SHOULD: Flex/grid over JS measurement for layout

## Content & Accessibility

- SHOULD: Inline help first; tooltips last resort
- MUST: Skeletons mirror final content to avoid layout shift
- MUST: `<title>` matches current context
- MUST: No dead ends; always offer next step/recovery
- MUST: Design empty/sparse/dense/error states
- SHOULD: Curly quotes (" "); avoid widows/orphans (`text-wrap: balance`)
- MUST: `font-variant-numeric: tabular-nums` for number comparisons
- MUST: Redundant status cues (not color-only); icons have text labels
- MUST: Accessible names exist even when visuals omit labels
- MUST: Use `…` character (not `...`)
- NEVER: Use an em dash (`—`) in UI copy. It reads as generated. Use a period, comma, colon, or parentheses.
- NEVER: Wrap markdown link text in code spans. Write `[function](/path)`, not link text with inner backticks.
- MUST: `scroll-margin-top` on headings; "Skip to content" link; hierarchical `<h1>`–`<h6>`
- MUST: Resilient to user-generated content (short/avg/very long)
- MUST: Locale-aware dates/times/numbers (`Intl.DateTimeFormat`, `Intl.NumberFormat`)
- MUST: Accurate `aria-label`; decorative elements `aria-hidden`
- MUST: Icon-only buttons have descriptive `aria-label`
- MUST: Prefer native semantics (`button`, `a`, `label`, `table`) before ARIA
- MUST: Non-breaking spaces: `10&nbsp;MB`, `⌘&nbsp;K`, brand names

## Content Handling

- MUST: Text containers handle long content (`truncate`, `line-clamp-*`, `break-words`)
- MUST: Flex children need `min-w-0` to allow truncation
- MUST: Handle empty states—no broken UI for empty strings/arrays

## Performance

- SHOULD: Test iOS Low Power Mode and macOS Safari
- MUST: Measure reliably (disable extensions that skew runtime)
- MUST: Track and minimize re-renders (React DevTools/React Scan)
- MUST: Profile with CPU/network throttling
- MUST: Batch layout reads/writes; avoid reflows/repaints
- MUST: Mutations (`POST`/`PATCH`/`DELETE`) target <500ms
- SHOULD: Prefer uncontrolled inputs; controlled inputs cheap per keystroke
- MUST: Virtualize large lists (>50 items)
- MUST: Preload above-fold images; lazy-load the rest
- MUST: Prevent CLS (explicit image dimensions)
- SHOULD: `<link rel="preconnect">` for CDN domains
- SHOULD: Critical fonts: `<link rel="preload" as="font">` with `font-display: swap`

## Dark Mode & Theming

- MUST: Use existing design tokens from `src/theme/index.js` (do not add new tokens for task-specific styling).
- MUST: `color-scheme: dark` on `<html>` for dark themes
- SHOULD: `<meta name="theme-color">` matches page background
- MUST: Native `<select>`: explicit `background-color` and `color` (Windows fix)

## Hydration

- MUST: Inputs with `value` need `onChange` (or use `defaultValue`)
- SHOULD: Guard date/time rendering against hydration mismatch

## Design

- SHOULD: Layered shadows (ambient + direct)
- SHOULD: Crisp edges via semi-transparent borders + shadows
- SHOULD: Nested radii: child ≤ parent; concentric
- SHOULD: Hue consistency: tint borders/shadows/text toward bg hue
- MUST: Accessible charts (color-blind-friendly palettes)
- MUST: Meet contrast—prefer [APCA](https://apcacontrast.com/) over WCAG 2
- MUST: Increase contrast on `:hover`/`:active`/`:focus`
- SHOULD: Match browser UI to bg
- SHOULD: Avoid dark color gradient banding (use background images when needed)
