# loopback — project context

A small static site of free, client-side-only image tools: **redact** (blur/pixelate/blackout),
**compress**, **convert**, **merge**, **transform** (crop/resize/rotate/flip), **adjust**
(brightness/contrast/saturation), and **watermark** (text/logo overlay). The core promise is
that nothing is ever uploaded to a server — everything runs in the browser. That promise
should stay true through any future changes.

## Structure

```
index.html          homepage
shell.css            shared design tokens + shared component styles
shell.js              shared header/footer rendering + the TOOLS list
tools/
  redact/index.html
  compress/index.html
  convert/index.html
  merge/index.html
  transform/index.html
  adjust/index.html
  watermark/index.html
privacy/index.html
terms/index.html
credits/index.html
robots.txt / sitemap.xml   contain a PLACEHOLDER domain — replace before going live
```

No build step, no framework, on purpose — plain HTML/CSS/JS, kept simple since this is a
solo project that may eventually carry ads.

**Every non-homepage page lives at `<name>/index.html`, not `<name>.html`** — a folder +
`index.html` pattern (was flat `tools/redact.html`, `privacy.html`, etc. before). Every
static host (Netlify, Vercel, Cloudflare Pages, GitHub Pages, plain Apache/nginx) serves the
`index.html` inside a folder automatically when you visit that folder's path, no rewrite
rules or host-specific config needed — that's what makes `/tools/redact` and `/privacy` work
as clean URLs with no `.html` in the address bar (matching sites like cobalt.tools). This
means every internal link site-wide (shell.js's `TOOLS` array, the wordmark href, the footer
privacy/terms/credits links, `sitemap.xml`) points at the extensionless folder path, not a
`.html` file. It also means every page's relative path back to the shared `shell.css`/
`shell.js` is one level deeper than the page's apparent URL depth suggests — e.g.
`tools/redact/index.html` is two directories below the site root, so it loads
`../../shell.css`, not `../shell.css`; `privacy/index.html` is one level down, so it's
`../shell.css`, not the homepage's bare `shell.css`. If you add a new page, follow this
pattern (`newpage/index.html`, not `newpage.html`) and count directory depth carefully when
wiring up its `<link>`/`<script>` tags and its `root` param in the `Loopback.render*` calls.

**Important:** every page loads its shared `shell.css`/`shell.js` via relative paths sized
to its own folder depth (see above). A page will NOT render correctly opened in isolation
(e.g. a single-file preview) — always work from the real folder structure, opening
`index.html` or a `<name>/index.html` file from disk.

## Architecture principles (deliberate, don't relitigate casually)

- **Static multi-page, not an SPA.** Each tool is fully independent so adding a 4th, 5th, 10th
  tool never adds weight to the others.
- **When a new tool is proposed, actively look for related tools that should be consolidated
  into one page instead of one page per feature** — group by "family of operation," not by
  individual feature, the same way redact already combines Effect + Shape as two mode-groups
  in one tool rather than two separate pages. E.g. crop + resize + rotate + flip became one
  "Transform" tool (three fieldset groups); brightness + contrast + saturation became one
  "Adjust" tool (sliders, same pattern as redact's Strength/Brush size). Only split into
  separate tools when the capabilities are genuinely different, not just adjacent — background
  removal (a much heavier, likely ML-based feature) stays its own tool rather than folding into
  Adjust. This is deliberate: the user explicitly doesn't want a separate tool page for every
  small feature, since that gets overwhelming as tool count grows.
- **A parameter field whose visibility depends on a fieldset's own choice buttons lives
  *inside* that fieldset, not as a sibling `.toolbar` child.** `.toolbar` puts a big 28px-ish
  gap between every direct child (see Layout rhythm below), which reads as "these are
  separate, unrelated sections" — correct between Effect and Shape, wrong between Effect and
  the Strength slider that only applies to Effect. Redact's Strength field (tied to `mode`,
  hidden for blackout) now lives inside the Effect fieldset; Brush size (tied to `shape`,
  shown only for freehand) lives inside the Shape fieldset. Compress/convert's Quality field
  now lives inside the same wrapper div as the Format/Convert-to select, for the same reason
  even though it isn't conditionally hidden on compress. Merge's border color/width fields
  already did this correctly inside the Border fieldset, and transform's Resize fieldset
  already grouped its own width/height/lock-aspect this way — those were the reference
  examples this fix brought the other tools in line with.
- **shell.css/shell.js stay limited to genuinely shared bits** — header, footer, buttons,
  form fields, cards, generic panel styles. Tool-specific logic belongs in that tool's own
  file, never in the shell. This matters more, not less, as tool count grows: shell.css loads
  on every page site-wide (including the homepage and legal pages), so dumping one-off
  per-tool CSS into it makes every page pay for styles most of them never use. A tool's own
  `<style>` block staying local is what lets adding a 5th/10th/20th tool stay free for every
  other page.
- **When adding any new file (a tool page, or otherwise), check whether any of its CSS
  duplicates 2+ *other* files' local `<style>` blocks** (not shell.css) — if so, migrate the
  shared rule up to shell.css; if it's still only used by one file, leave it local. Same reuse
  threshold as design tokens above: genuinely repeated, not just coincidentally equal. This is
  the narrow, do-it-now version of the fuller "clean up" checklist below — run it right when
  something new is added, without waiting for a full cleanup pass. The general principle is
  "check a new file against existing similar files," not specifically about pages — it just
  happens that pages are the unit loopback adds.
- **"Clean up" / "consolidate" is a standing request covering CSS, HTML, *and* JavaScript** —
  a short ask like "clean up the CSS" or "consolidate things" should trigger all of the below
  across all three, the same way earlier passes this project went through each one in turn.
  This isn't unique to loopback — the same checklist applies to any project; "tool pages"
  below just means "the set of pages this particular project has," not something specific to
  the concept of a tool:
  - *Dead selectors/code*: grep every class/id declared in `shell.css` against all HTML/JS to
    find ones nothing references anymore; same idea for JS — a function or variable in
    `shell.js` or a tool page's inline `<script>` that's no longer called from anywhere.
  - *Duplicate CSS rules*: the same properties/values declared more than once anywhere — a
    tool page's local `<style>` block re-declaring something `shell.css` already sets
    identically (redact.html's local `canvas{}` rule duplicating shell.css's global one was
    exactly this, found and removed mid-session), two tool pages' local blocks now
    independently declaring the same rule (see the new-tool check above), *or* two rules
    sitting inside shell.css itself that could be merged. Not just literal copy-paste — two
    differently-written selectors landing on the same effective styling count too.
  - *Duplicate JS logic*: the same reuse threshold applies to tool pages' inline `<script>`
    blocks as to their `<style>` blocks — if 2+ tool pages independently wire up the same
    behavior (e.g. every tool's dropzone click/keydown/dragover/dragleave/drop handlers were
    identical boilerplate across all four tool pages until consolidated into a shared
    `Loopback.wireDropzone()` helper in shell.js), extract it. A tool-specific algorithm
    (redact's canvas blur/pixelate math, compress's PNG encoder) stays local — only genuinely
    repeated *plumbing* moves to shell.js, same principle as CSS.
  - *Naming clarity*: class/id/token/function/variable names that are confusing, stale, or
    over-specific for what they actually do — the same standard already applied once to every
    design token (`--paper`/`--ink`/`--rust`/etc. → names describing their actual effect) and
    every class/id (`.legal-footer` → `.site-footer`, `.soon-label` → `.other-tools-label`,
    etc., see Design tokens section below for the full history). Applies to JS identifiers
    too. Check for this again on request, not just as a one-time pass — new code added later
    can drift back into unclear names.
  - *Semantic HTML*: tags matching what the content actually is, not just what's convenient —
    the standard already applied in the `<section>`/`<nav>`/`<ul>`/`<fieldset>` pass (see
    below). Re-check this too when asked to clean up, since a hastily-added new tool page is
    exactly where a plain `<div>` might sneak back in where a `<section>` or `<fieldset>`
    belongs.
  - *Consistency across pages*: HTML structure/wording that drifted between the four tool
    pages (or between tool pages and the homepage/legal pages) without a real reason for the
    difference.
  - *Stale comments*: references to renamed/removed classes, tokens, or functions left behind
    by an earlier edit — in CSS, HTML, or JS alike.
  - *Beautify/format*: consistent indentation, spacing, and quote style, across every file —
    `shell.css`, `shell.js`, and every HTML file's markup *and* its inline `<style>`/`<script>`
    blocks. "Clean up the CSS/HTML/JS" means the actual code in every file that contains that
    language, not just `shell.css`/`shell.js` alone.
  - *Comments*: trim, don't just tidy. Comments in this codebase have a habit of piling up
    into long, dense explanations, and that's made `shell.css` in particular harder to read,
    not easier. When cleaning up:
    - Cut any comment that's just historical trivia with no bearing on future edits (e.g. "we
      dropped font-weight 700 in favor of 600" doesn't need to keep explaining itself once
      it's just how things are now) — a comment should earn its place by protecting against
      a real future mistake, not by narrating how a value got to be what it is.
    - Keep only comments that explain a genuinely non-obvious *why* — a hidden constraint, a
      cross-browser quirk, a rejected alternative and why it failed. Even those should be
      short: a sentence or two, plain English, not a paragraph.
    - If a piece of history genuinely matters long-term (a rejected approach, a renamed
      token), it likely already belongs in this file's own Design tokens / Explicitly
      rejected approaches sections above rather than as a sprawling inline comment — CLAUDE.md
      is the place for that narrative, not the CSS file itself.
  - *Broken code*: check that nothing actually broke — console errors on every page, every
    tool's core interaction (drop/choose a file, run its main action, download) still works
    end to end, no CSS selector left pointing at a class/id/tag that a rename pass changed
    elsewhere. This isn't optional even when a cleanup pass "should" be purely cosmetic —
    verify it actually is, don't assume.
  Verify every finding with grep/computed-style/functional testing before removing or
  renaming anything, the same way the token and class renames earlier in this file were
  verified — don't remove or rename something just because it looks redundant or
  awkwardly-named at a glance.
- Color, spacing, and font choices all live in CSS custom properties at the top of
  `shell.css`. Edit tokens there rather than hardcoding one-off colors in a tool page.

## Design system

- **Aesthetic:** Y2K holographic pastel, pop-art leaning — bold ~2px borders, hard offset
  drop shadows (not soft glows), solid-color heading text with a hard offset shadow.
- **Fonts:** IBM Plex Mono, universally — headings, body copy, buttons, labels, byte
  readouts, stats, all of it. Started as Baloo 2 (display) + Plus Jakarta Sans (body) + IBM
  Plex Mono (technical labels); both of the others were dropped in favor of an all-mono
  look, Plex Mono first for body text, then for headings too. Self-hosted (`fonts/`) rather
  than loaded from Google Fonts, so no request ever leaves the browser for page chrome
  either. A different display/header font may replace Plex Mono for headings later.
- **No `backdrop-filter` on any element that contains text** (header, toolbar, stage,
  about-section, nav-card all used to have it). It's a documented cause of blurry text
  rendering on HiDPI displays — confirmed by comparing against cobalt.tools, which uses
  backdrop-filter on exactly one small non-text element. Panel backgrounds are now plain
  higher-opacity semi-transparent colors instead, no blur. If backdrop-filter comes back
  for a decorative (non-text) element, that's fine — just don't reintroduce it behind body
  copy or headings.
- Nav/tool cards use per-tool pastel tint classes (`tint-pink` / `tint-mint` / `tint-sky` /
  `tint-peach` / `tint-lemon` / `tint-purple`) driven by a `tint` field on each entry in
  `shell.js`'s `TOOLS` array.
- **`TOOLS` is ordered alphabetically by name, with tint assigned by a fixed 6-color cycle
  starting from pink** — pink(~319°) → peach(~33°) → lemon(~48°) → mint(~155°) → sky(~200°) →
  purple(~285°), CYCLING back to pink once a 7th+ tool is added, rather than inventing a
  7th/8th/etc. color. Pink leads the cycle by explicit user choice (judged to simply look
  best going first), not because it's the "natural" hue-order start — the rest of the cycle
  still runs in the same rotation as before, just starting from a different point on the
  wheel. Current 7-tool mapping: Adjust=pink, Compress=peach, Convert=lemon, Merge=mint,
  Redact=sky, Transform=purple, Watermark=pink (cycled). Tints are still not permanently tied
  to a specific tool (redact isn't "the pink one" anymore, transform is) — this drives both
  the homepage grid and every tool page's "other tools" row, since both read from the same
  array.
  **When adding a future tool**: re-sort `TOOLS` alphabetically by name first (inserting the
  new tool wherever it lands), THEN reassign every entry's `tint` = the 6-color cycle (pink
  first) by array position (position 7 = position 1's color, position 8 = position 2's,
  etc.) — this means tools already in the array can and will change color when a new one is
  inserted earlier in the alphabet; that's expected, not a bug to avoid. Don't just append a
  new entry with a guessed tint at the end.
- Range sliders use fully custom track/thumb CSS (native browser styling looked like a
  "boring grey bar" and was rejected).
- **Only weights 400 and 600 are self-hosted** (`fonts/`) — nothing else exists. Requesting
  any other weight doesn't render as an in-between style: browsers match the nearest
  available face, so `font-weight:500` renders pixel-identical to 400 (verified by rendering
  both to canvas and diffing pixels — zero difference). Self-host the actual Medium (500)
  woff2 first if an in-between weight is ever wanted; don't just change the number.

### Design tokens (`:root` in shell.css)

Every color/shadow/size that's genuinely reused 2+ times is a token; one-off values stay
plain hex/px at their single call site (don't invent a token for something used once).

**Every token was renamed once already** (from an earlier, more "poetic" naming pass —
`--paper`, `--ink`, `--rust`, `--signal`, `--sheen-a/b`, `--heading-color`, `--accent-text`,
`--holo`, etc.) to names that describe what they actually do, after those names turned out
to be actively confusing (`--ink` was the light background, `--paper` was the dark text color
— backwards from what "ink on paper" implies; `--rust` was a near-black, not rust-colored).
If you see any of those old names in a stray comment or an editor's autocomplete history,
they're gone — don't reintroduce them.

**Class/ID names got the same treatment separately** (`.legal-footer` → `.site-footer`,
`.legal-row` → `.footer-links`, `.soon-label` → `.other-tools-label`,
`.val-zero`/`.val-local`/`.val` → `.stat-sent`/`.stat-local`/`.stat-value`, `.big` →
`.drop-title`, `.stage` → `.preview-area`) — mostly names that were either stale
(`.soon-label` never said "soon," it always renders "other tools") or over-specific
(`.legal-footer` implied "for legal content," when it's just the one site footer). The
matching `shell.js` functions were renamed too: `renderLegalFooter` → `renderSiteFooter`.

**The "other tools" element's actual HTML tag changed, not just its class**
(`footer.shell-footer` → `section.other-tools`, `renderToolsFooter` → `renderOtherTools`).
It was a `<footer>` tag for purely positional reasons (it sits at the bottom of `<main>`),
but "3 other tools you might want to try" is a related-links section, not footer content
(metadata, copyright, site links) — so it's a `<section>` now. **The real footer**
(copyright + privacy/terms/credits, previously a plain `<div class="legal-footer">`) is the
one that actually earns the `<footer>` tag, and now uses it: `<footer class="site-footer">`.
If you're tempted to add a `<footer>` anywhere else on the site, ask whether it's genuinely
footer-content (site-wide metadata/links) or just something that happens to render near the
bottom of the page — those aren't the same thing.

**A further semantic-HTML pass went through the rest of the site's tags** (not just
`.legal-footer`/the old tools-footer, above): every `<div class="hero">` and
`<div class="about-section">` (homepage, privacy/terms/credits, and each tool page's "About
this tool" block) is now a `<section>` — each is genuine self-contained thematic content with
its own heading/label, not a generic layout box. The homepage's `<div class="nav-grid"
id="tool-grid">` and `shell.js`'s `renderOtherTools`-generated nav-grid are both `<nav>` now
(a menu of links to the other tools/pages). Each tool page's `.toolbar` and `.preview-area`
are `<section>` too. Merge's file list (`.file-list`/`.file-row`) changed from `<div>`s to a
real `<ul>`/`<li>` — it's a genuine reorderable list, not just visually-listed boxes (needs
`list-style:none;padding:0;` since browsers add markers/indent by default). The Effect/Shape
groups in redact and Direction/Border groups in merge changed from a plain `<h2>` + `<div>` to
`<fieldset>` + `<legend>` — the correct native pairing for a labeled group of
mutually-exclusive controls, so screen readers announce the legend as the group's label; this
needed `fieldset{border:none;margin:0;padding:0;min-width:0;}` (a fieldset defaults to
`min-width:min-content` in flex/grid layouts, unlike a plain div's `min-width:0` default, and
would otherwise refuse to shrink to its grid column). Compress/convert's Format/Convert-to
groups were deliberately left as plain `<h2>` + `<div>` — each wraps one `<select>`, not a
button-choice group, so a fieldset/legend pairing doesn't apply there.

- **`--bg`** — the page's light background color.
- **`--surface-warm-rgb`** / **`--surface-cool-rgb`** — the two RGB triplets behind the
  warm→cool gradient sweep on every "flat white" panel/card/button surface.
- **`--panel-bg`** / **`--panel-bg-solid`** — the gradient fill for toolbar/stage/about-section
  panels, and the more-opaque variant for inputs/selects.
- **`--border-color`** — the one border color used everywhere (buttons, cards, panels), plus
  the header/footer wavy-line strokes.
- **`--border-color-rgb`** — `--border-color` spelled out as R,G,B for use inside `rgba()`.
- **`--border-default`** — the full `2px solid var(--border-color)` shorthand recipe.
- **`--text-color`** — the main body text color (dark purple).
- **`--accent`** (was `--heading-color`, renamed since it borders/colors buttons, cards,
  sliders, selects, and dropzones on hover, not just headings) — same hue as `--text-color`,
  just lighter/more saturated.
- **`--link-color`** — the color of plain text links (`<a>`) and the dropzone's drag-over text.
- **`--blackout`** — the near-black fill used by redact's "blackout" effect.
- **`--pink-live`** / **`--pink-live-rgb`** / **`--pink-live-dim`** — the pulsing "processed
  locally" dot, the dropzone's drag-over border, and (dim variant) merge's reorder-icon hover.
  Deliberately its own color family, not part of the pink-soft/vivid system below (it was
  never hue-matched to that family and doesn't need to be).
- **Pink two-state system**: `--pink-soft` (rest) / `--pink-vivid` (hover) / `--pink-text` —
  used by the pink toolbar buttons, the pink nav-card, and the link-hover wavy underline.
  Sky and mint have the matching `--sky-soft/--sky-vivid/--sky-text` and
  `--mint-vivid/--mint-text` (mint's soft border and all of peach's colors are still one-off
  hex — genuinely single-use, so left untokenized on purpose).
- **`--gradient-rainbow`** — the primary "Download" button's background.
- **`--shadow-panel`** — the soft ambient drop shadow under toolbar/stage/about-section.
- **`--shadow-color`** = `var(--pink-soft)`; **`--text-shadow`** =
  `1px 1px 0 var(--shadow-color)` is the one hard-offset text-shadow recipe shared by every
  heading-style element (wordmark "back", tool-title, hero h1, copyright, "other tools",
  link-hover text).
- **`--shadow-pop`** / **`--shadow-pop-sm`** — the hard-offset drop-shadow on buttons/cards vs.
  the smaller one on stickers (same color, different offset).
- **`--font-mono`** is canonical; `--font-display`/`--font-body` just alias it. All three were
  genuinely different typefaces once (see Fonts above) — kept as three names for readability
  at call sites even though the value converged to one.
- **`--font-size-base`** / **`--font-size-small`** (15px / 14px) — the two font sizes used
  everywhere.
- **`--line-height`** (1.5) — every real text element on the site uses this now, not just
  headings. The `line-height:0` on `#canvasWrap`/`#canvasStack` is a deliberate, separate
  exception (an image-wrapping whitespace hack, not text) — don't "fix" those to match.
- **`--content-width`** (1180px) — the one column-width shared by `main`,
  `.other-tools`, and `.site-footer`.

### Layout rhythm

- **28px is the standard vertical gap** between major sections — hero → nav-grid →
  about-section on the homepage/legal pages; toolbar/preview-area → the "other tools" section →
  wavy-rule → site-footer on tool pages. Comes from
  `main:not(.tool-main) > * + *{margin-top:28px}` plus matching margins on whatever follows
  `main` itself.
- **`main` always has `padding-bottom:0`.** Every page has something right after `</main>`
  that supplies its own top spacing (`.wavy-rule`'s margin, or `.other-tools`'s own
  margin/padding) — a bottom padding on `main` always stacked with that and inflated the gap
  past 28px. Don't add it back without re-checking every page that follows `main`.
- **The header's wavy edge and `.wavy-rule` don't visually fill their own box, AND the header's
  wavy edge is `mask`-clipped on top of that** — get both wrong and the math looks plausible
  but the number is still off. `header.shell-header::after` layers a repeating wavy-*stroke*
  background-image (stroke-width 4, so it paints a few px above/below the path's own
  centerline) UNDER a separate wavy-*fill* `mask-image` that follows the *same* centerline
  but as a fill boundary, not a stroke -- the mask cuts off the bottom ~2px of the stroke's own
  paint (the part of the stroke that overshoots below the mask's fill edge at each trough).
  **This was gotten wrong twice while chasing the same bug**: first pass measured the wavy
  box's own *top* edge instead of the visible stroke's *bottom*, landing `.hero`/
  `main.tool-main`'s `margin-top` at `-2.5px` and leaving only ~17px of visible gap instead of
  the site's 28px rhythm. Second pass fixed that but reconstructed only the stroke SVG on an
  off-screen canvas *without* compositing the mask on top of it, so the measured "true bottom"
  was still ~2px too low (it counted paint that the real page actually clips away), so the
  resulting `margin-top:8.45px` overshot the true 28px target by exactly that clipped 2px.
  **The right way**: render both SVGs to canvas, composite the mask onto the stroke with
  `globalCompositeOperation:'destination-in'` (matching what a CSS `mask` actually does), *then*
  read alpha on the composited result. That measurement lands the true visible stroke bottom
  ~2px higher than the unmasked version, and `margin-top:6.45px` is what actually produces a
  verified 28.0px gap on every page type (homepage, tool pages, legal
  pages — `.hero` and `main.tool-main` share the identical value and correction). Re-measure
  the same way if the header's own height or the wavy SVG ever changes.

## Explicitly rejected approaches — don't reintroduce without a good reason

- **Gradient-clip (`background-clip:text`) headings.** Tried it twice for the hero heading
  and wordmark; it read as smudgy/low-contrast against the light background both times.
  Settled on solid color + hard offset shadow instead.
- **UPNG.js** (external CDN library) for PNG compression. Couldn't verify its real behavior
  before shipping it, and it turned out to make files *larger*, not smaller. Replaced with a
  hand-written indexed-PNG encoder (median-cut quantization + manual PNG chunk/CRC32
  assembly + the native `CompressionStream` API) that was tested end-to-end in a Node
  sandbox before shipping — round-trip integrity, real size reduction across quality levels,
  and performance on large images were all verified. It's the `PngEncoder` object inline in
  `tools/compress/index.html`. If you touch PNG compression again, re-verify with a similar
  test harness rather than assuming a library or algorithm works.
- **Merging the repeated `:hover`/`:focus-visible` treatment** (`border-color:var(--accent);
  transform:var(--hover-lift); box-shadow:var(--shadow-pop);`, independently declared on
  `.mode-btn`, `.field select`, `.btn`, `.dropzone`, and `.nav-card`) into one shared
  comma-joined selector. Considered during a cleanup pass and declined: all three values
  already route through tokens, so the actual drift risk (values falling out of sync) is
  already eliminated — merging the rules would only save a few lines at the cost of scattering
  each component's hover state away from its own rest/active rules elsewhere in the file.
  This is the "coincidentally equal, not one real shared decision" case from the design-tokens
  section above, just at the rule level instead of the value level — leave these five rules
  separate and colocated with their own component.
- **Naive per-channel posterization** as a stand-in for PNG quality — doesn't meaningfully
  shrink files, since the browser's own `canvas.toBlob('image/png')` has no palette mode to
  benefit from it.
- **Rubik Bubbles**, then **Quicksand**, both tried and replaced for the display/body fonts —
  see current choices above.
- **A JSZip-based "any files" zip/unzip mode** in compress and convert — built, then removed.
  Compress and convert are images-only by design now.
- **The word "utilities."** Site uses "tools" everywhere — deliberate SEO call (higher
  search volume/intent match than "utilities").
- **Native `text-decoration:wavy` for multi-colored links** (e.g. the "loopback" wordmark,
  split into a plain-color "loop" + accent-color "back" span). `text-decoration-color` isn't
  inherited by descendants, so each differently-colored span painted its own portion of the
  underline in its own color no matter how the color was forced to match — a real
  cross-browser rendering limitation, not a value that was just set wrong. Replaced with a
  `::before`/`::after` mask + `background-color` pair (same masking technique as the header's
  wavy edge) — a flat shape painted on the link's own box, independent of the text/colors
  inside it. This is now the one link-underline mechanism site-wide (`.footer-links a`, the
  wordmark) — don't reintroduce `text-decoration` for it.

## SEO work already in place

- Unique `<title>` / `<meta description>` / Open Graph tags per page.
- Exactly **one** true `<h1>` per page — the tool title (or hero heading on the homepage).
  The wordmark/logo is intentionally *not* an h1 (it's a styled `<span>` from
  `Loopback.renderHeader` in shell.js). Don't reintroduce a second h1.
- JSON-LD `WebApplication`/`WebSite` structured data on each page.
- `robots.txt`, `sitemap.xml`, and the homepage's JSON-LD `url` field all contain
  `your-domain-here.com` as a placeholder — replace with the real domain before deploying.
- **Every `<title>`, `<meta property="og:title">`, and JSON-LD `"name"` is all lowercase**
  (`compress images online free (jpg, png, webp), no upload | loopback`, `"name": "loopback
  compress"`), matching the wordmark's own deliberately-lowercase styling. Confirmed with the
  user that letter case has no effect on search ranking — this is a branding/voice choice, not
  an SEO one. **Scope is deliberately narrow**: `<meta name="description">`, on-page `<h1>`s,
  nav-card names, and all body copy stay in normal sentence/title case, since those are read
  as prose, not browser-tab chrome — don't extend the lowercase treatment there without asking
  first, it's a much bigger visual/brand call.
- **Site copy avoids clipped, bullet-fragment phrasing** (e.g. "No accounts, no upload
  limits." or "images, free, right in your browser.") in favor of full sentences that address
  the reader directly ("You don't need to make an account, and there's no upload limit.") —
  the user flagged the terse version as reading like ad copy, not like it was written by a
  person. Applies sitewide: hero/about-section paragraphs, privacy/terms/credits body text.
  Meta descriptions were left alone (character-limited, search-result-facing, not really
  "read" as prose the way on-page text is).

## Open items / likely next asks

- **No Web Worker yet**, for the PNG encoder or redact's pixel operations, on purpose —
  only worth adding if a real user hits noticeable slowness on a large image. The encoder
  is already a standalone function so this is a contained change later.
- **Document conversion (.doc/.docx → .pdf) was discussed and explicitly scoped out.** Real
  document conversion needs much heavier tooling (e.g. mammoth.js + HTML rasterization, or
  a full WASM office suite at 100MB+) — treat as a separate, bigger project if it comes up.
- **Tool roadmap (consolidated, see the Architecture principle above)**: **Transform** (crop +
  resize + rotate + flip), **Adjust** (brightness + contrast + saturation), and **Watermark**
  (text + logo/image overlay) have all shipped — 7 tools total now. **Background removal**
  and **filters** (grayscale/sepia/invert) were discussed but not scheduled — background
  removal needs its own scoping conversation (likely a heavier ML-based feature); filters may
  end up as a fourth mode inside Adjust rather than its own tool, undecided. The user has also
  floated expanding the site to **video and audio tools** at some point — no scoping done yet,
  but worth keeping the site's plain multi-page/no-framework architecture flexible enough
  that a non-image media type wouldn't require a rewrite (e.g. don't bake "image" assumptions
  into shell.css/shell.js where a generic name would do just as well).
- **`.nav-card.tint-purple` deliberately reuses the site's own base purple tokens**
  (`--border-color`/`--accent`/`--text-color`) rather than a one-off hex, the same way
  `tint-pink` reuses `--pink-soft`/`--pink-vivid`/`--pink-text` (the toolbar buttons' own
  pink). First shipped as a colorsys-picked *distinct* hue (~285°, deliberately far from the
  site's own purple) — the user explicitly reversed that call: the purple card should read as
  "the same purple as the rest of the site," matching how pink's card already matches the pink
  toolbar buttons/sticker, not stand apart as its own new hue. Uses `rgba(125,85,231,0.28)`
  (accent's RGB, spelled out since there's no `--accent-rgb` token yet) for the gradient's
  second stop.
- **Transform's tint is `purple`** (current, per the tint-cycling note above) — tool→tint
  mapping is expected to keep shifting as more tools are added; don't treat any tool's current
  tint as permanent when writing about it.
- **`Loopback.strokeHalo()`** in shell.js is the marching-ants dashed-stroke helper shared by
  redact's brush/shape preview and transform's crop-selection preview — extracted the same
  way `wireDropzone()` was, since a second tool now needed the identical algorithm. `#overlay`,
  `#canvasStack`, and `.hint-text` moved from redact's/transform's local `<style>` blocks into
  shell.css for the same reason (both pages had started declaring them identically).
  `.history-row`/`.history-row .btn`/`.history-row .shape-icon` (the undo/redo button row)
  moved the same way once transform grew its own undo/redo, matching redact's.
- **`.field input[type=number]` was missing from shell.css entirely** — number inputs (e.g.
  transform's width/height) fell back to the browser's raw default border and focus ring (a
  jarring orange outline next to this site's purple palette). Fixed by giving it the same
  recipe as `.field select`. If a future tool adds another native input type, check it
  actually has matching shell.css styling rather than assuming — this one silently didn't.
- **Transform's crop ratio presets (Wide/Standard, was named Widescreen before it was
  shortened so the button text wouldn't wrap) each pair with their own small
  landscape/portrait toggle button** (`.ratio-row`: the preset + a 36px icon-only button),
  instead of one shared toggle below the whole list or a separate preset button per
  orientation. The small button is a genuine toggle — click flips that preset between
  landscape and portrait, back and forth, selecting it as active either way. (An earlier
  version made the small button *only* select portrait, forcing you to click the main
  preset button to get back to landscape — confusing, since the icon looks like a toggle;
  fixed after the user pointed out the mismatch between what the icon implied and what it
  did.) Orientation state (`data-portrait`) lives on the *preset* button, not the toggle
  button, since the preset button is what needs to remember and display it; clicking the
  main preset button always resets it back to landscape. Free/Square get no toggle button
  since they have no orientation to switch. Keeps the crop group at 4 preset rows instead of
  ballooning to 6+ separate ratio buttons.
- **Transform's crop has a full 9-button quick-position grid** (all of top/middle/bottom ×
  left/center/right) that instantly places a crop box at that anchor, as an alternative to
  dragging by hand. Icon-only buttons (a rounded-rect "image" outline + a dot at the anchor
  position) with descriptive `aria-label`s for screen readers, since there's no room for text
  labels in a 3-wide grid. **Reuses whatever size is already pending** (drawn by hand, or set
  by an earlier position click) as long as it still matches the currently-selected ratio —
  a position button only *moves* a selection, it doesn't resize it. Only falls back to a
  fresh default size (ratio-maximized, or 60% of the canvas for Free) when there's no pending
  selection yet, or the ratio changed since. Get this wrong and clicking a position button
  after drawing a freehand box silently replaces it with a square — a real bug that shipped
  once already, so don't reintroduce it.
- **A pending crop selection can be nudged with arrow keys** (5px per press, 1px with Shift
  held, clamped to canvas bounds) — the canvas has `tabindex="0"` so it can receive
  keyboard focus, and both a manual drag and the quick-position buttons call
  `canvas.focus()` on completion so nudging works immediately with no extra click.
- **Transform's crop-selection stroke uses the exact same color as redact's brush/shape
  preview** (`--text-color`, not a tint color) — deliberate, so the two tools' interactive
  canvas overlays look identical.
- **Transform's crop also has a "Custom crop width/height (px)" field pair + "Set crop
  size" button**, for typing an exact pixel-size selection instead of dragging or using a
  ratio preset. Same "don't move what doesn't need to move" behavior as the position
  buttons — keeps the existing pending position if one exists (clamped to the new size),
  otherwise centers. Sizes larger than the current canvas are clamped down to fit.
  **These two fields use `placeholder` text ("Width (px)"/"Height (px)") instead of a
  separate `<label>`** — the one deliberate exception to the site otherwise not using
  placeholder text. This is different from the earlier-rejected use (an "e.g. 500" example
  *alongside* a real label, which was redundant): here the placeholder *is* the field's only
  label, removed to look more compact, so an `aria-label` carries the same text for
  accessibility (placeholder text disappears once a value is typed, and isn't reliably
  announced by all screen readers). Resize's width/height fields use the same treatment for
  consistency, with one real difference worth knowing: Resize's fields get auto-filled with
  the image's actual current dimensions the moment it loads, so in practice their
  placeholder is rarely visible (only if the field is manually cleared) — Crop's custom-size
  fields stay empty far more of the time, so theirs shows up much more often. Placeholder
  text color is `--text-color` at 0.4 opacity (`.field input[type=number]::placeholder` in
  shell.css) — the same muted look as a disabled button, not the browser's plain grey default.
- **The choice-button list (`.modes` — Effect/Shape/Direction/Border/Crop-ratio) is now a
  real shell.css class, not an inline style** — it was `style="margin-top:10px;display:flex;
  flex-direction:column;gap:6px;"` copy-pasted identically onto 5 elements across 3 tool
  pages. Consolidated into `.modes{margin-top:10px;display:flex;flex-direction:column;
  gap:8px;}`, and bumped from 6px to 8px in the process to match `.actions`/`.history-row`
  (the same "a stack of related buttons" pattern, previously using a different gap value for
  no real reason). `.rotate-row` (transform-only, not yet reused elsewhere) was bumped to
  8px too for the same consistency, but stays local since it's still single-use.
- **`.field select`/`.field input[type=number]` were missing a `:disabled` style entirely**
  — a disabled field looked pixel-identical to an enabled one, with nothing to signal why
  clicking or typing did nothing (the user tried to use transform's crop/resize fields before
  loading an image and had no visual cue they were disabled). Fixed with the same recipe as
  `.btn:disabled` (`opacity:0.4;cursor:not-allowed;`), and their `:hover`/`:focus-visible`
  rules now use `:not(:disabled)` so a disabled field can't show the active-looking hover
  treatment either, matching how `.btn` already handled this.
- **Transform's crop quick-position buttons stretch full-width (`grid-template-columns:
  repeat(3,1fr)`) with content-based padding, not a fixed size or `aspect-ratio:1`** — two
  earlier attempts got this wrong in opposite directions: `aspect-ratio:1` inside `1fr`
  columns stretched them to a third of the toolbar's width (way too big, since height
  followed that stretched width); a fixed `40x40px` fixed the size but stopped them
  stretching to fill the row at all, unlike every other button group on the page
  (mode-btn, rotate-row). Letting width stretch via `1fr` while height stays content-based
  (`padding:8px`, no aspect-ratio) is what actually matches the rest of the page — squares
  and full-width stretching aren't both achievable at once here, and stretching won. Gap
  matches `.rotate-row`/`.ratio-row` at 8px regardless of which sizing approach is used.
- **Transform's crop width/height fields (both the custom-size pair and the Resize pair)
  auto-populate with the canvas's current dimensions**, same as Resize's always did — the
  shared `updateDims()` function sets all four inputs together now, not just Resize's two.
- **A "px" unit is painted on top of Transform's four number inputs via a `.field-unit`
  wrapper + `.unit-suffix` span**, not typed into the input's own value (impossible for
  `type=number`, which only accepts numeric characters). Generic in shell.css, not
  transform-only, in case a future tool needs the same "number input with a unit label"
  pattern. The placeholder text itself dropped its own "(px)" once the suffix existed, to
  avoid saying it twice. The suffix is a sibling of the input, not part of it, so
  `:disabled`'s opacity dimming doesn't reach it automatically — needs its own
  `input:disabled + .unit-suffix{opacity:0.4;}` rule to grey out at the same time,
  otherwise "px" stays fully visible next to an unusable, greyed-out field.
- **Number-input placeholder color is `--border-color` at full opacity, not `--text-color`
  at reduced opacity** — the reduced-opacity version (tried first) read as too washed-out/
  light once actually placed next to real content.
- **The native number-input up/down spin buttons are hidden entirely** (`::-webkit-inner/
  outer-spin-button{appearance:none}` plus `-moz-appearance:textfield`) rather than
  recolored — their arrow glyph is OS-drawn chrome that CSS can't reliably restyle to match
  the site palette (the same limitation `.field select`'s own dropdown-highlight comment
  already notes). Typing a value directly, or the keyboard's own arrow keys, still work — and
  a custom `+`/`-` stepper pair (below) replaces the clickable-arrow use case the native
  control used to cover.
- **Custom `.stepper`/`.stepper-btn` +/- buttons stand in for the hidden native spin
  arrows**, on all four of Transform's number fields (crop width/height, resize
  width/height) — the same "OS chrome can't be recolored, so hide it and rebuild it
  ourselves" move already used for the checkbox, applied here because the user specifically
  wanted a clickable (not just keyboard/typed) way to adjust these fields, especially for
  tapping on mobile. `.field`'s direct child is now a `.stepper` flex row (`[-] [input] [+]`);
  `.field-unit` (position:relative + the "px" suffix) moved onto the new inner
  `.stepper-input` wrapper instead of the outer `.field`, since the outer element is no
  longer the input's direct parent. Each button is a real 36px `.btn` (same size as the crop
  ratio orientation-toggle), not a copy of the tiny native arrows — deliberately bigger and
  easier to hit than what it replaces. Clicking a stepper button sets the input's value and
  dispatches a real `input` event, so each field's own existing `input` listener (crop's
  live-preview redraw, resize's lock-aspect sync) fires exactly as if the number had been
  typed, instead of duplicating that logic in the stepper handler. Generic in shell.css, not
  transform-only, same reasoning as `.field-unit` itself.
  **`.field input[type=number]` needs an explicit `width:100%;min-width:0;`** — a real bug
  that shipped with the first version of this stepper, only visible on desktop's fixed
  240px toolbar column (mobile's much wider single-column toolbar had enough slack to hide
  it). The input used to fill its row implicitly via `.field`'s own flex-stretch, back when
  it was `.field`'s direct child; now that `.stepper-input` (a plain, non-flex div) sits in
  between, the input has no flex item of its own to stretch as, so it fell back to its
  intrinsic default width and overflowed past the toolbar's right border once flanked by
  the two 36px stepper buttons. If a future field wrapper adds another layer between
  `.field` and an `input`/`select`, re-check that the control still actually fills its
  column instead of assuming flex-stretch still reaches it.
- **Transform's crop width/height fields live-sync to whatever's actually drawn on the
  canvas** — dragging a crop box, or placing one with a quick-position button, updates the
  number fields in real time (`syncCropSizeInputs()`), not just the reverse (typing in the
  fields already updated the on-canvas outline live, via `applyCropSizeFromInputs()` firing
  on every keystroke). Fields are updated by setting `.value` directly, which doesn't fire
  an `input` event — avoids a feedback loop back into `applyCropSizeFromInputs()`.
- **`.ratio-row`'s gap is 8px, not 4px** — it was a different, tighter value than every
  other button-row on the site for no real reason; unified along with the `.modes`
  consolidation above.
- **`.scroll-indicator` (the custom scrollbar) is a solid `var(--border-color)`, not a
  translucent `rgba(...,0.55)`, and uses `var(--radius)` (5px) instead of `999px` (pill-
  shaped)** — matches the opaque, 5px-cornered look used for every other border/accent on
  the site instead of being its own one-off translucent/fully-rounded exception.
- **Merge's file-row reorder/remove icon buttons (`gap:4px`) and file-list row spacing
  (`gap:6px`) were deliberately left off the button-spacing unification above** — these are
  a meaningfully smaller-scale UI element (22px icon buttons inside a compact list row, not
  the main toolbar's button system), where an 8px gap would look disproportionately wide
  relative to the buttons' own size. If this should also become 8px for full consistency,
  that's a call to make deliberately, not a leftover oversight.
- **`input[type=checkbox]` is styled generically in shell.css** (not scoped to one tool),
  matching `.field select`/`.field input[type=number]`'s recipe — reused the same
  `.mode-btn.active` pink for the checked state. The native checkbox is hidden via
  `appearance:none` and the box/checkmark are rebuilt from scratch (a rotated border corner
  for the check), since a native checkbox can't be restyled directly, only replaced.
- **`.position-grid`** (the 9-button quick-position grid) moved from transform-local
  (`.crop-position-grid`) to shell.css once Watermark needed an identical 3x3 anchor picker —
  same reuse threshold as `.field-unit`/`wireDropzone`/`strokeHalo`. Transform's own markup
  was updated to use the shared class name (`#cropPositionGrid` kept its id, just not its own
  CSS). Watermark additionally needed a `.position-grid .btn.active` variant (reusing
  `.mode-btn.active`'s pink) that Transform doesn't use — Transform's position buttons are a
  one-shot placement action with nothing to stay "selected"; Watermark's position is a
  persisted choice that drives the live preview, so showing which anchor is currently active
  matters there in a way it doesn't for Transform.
- **`.field input[type=number]` and `.field input[type=text]` now share one base rule**
  (background/border/padding/font/hover/disabled/placeholder/`width:100%`) — Watermark's text
  field needed the exact same boxed-input look, and duplicating the whole recipe a second
  time for a second type selector would've been exactly the kind of copy-paste this project's
  cleanup checklist watches for. Only the genuinely number-specific bits (spin-button hiding,
  `appearance:textfield`) stay scoped to `type=number` alone.
- **`input[type=color]` is styled generically too** (Watermark's text-color picker) — unlike
  the checkbox/spin-button/select-popup cases, the swatch itself doesn't need hiding and
  rebuilding, since its only native chrome is the color it already displays. Just given the
  same border/radius/hover/disabled treatment as every other field, plus
  `::-webkit-color-swatch`/`::-moz-color-swatch` tweaks so the swatch's own corners match
  `--radius` instead of sitting flush against the field's rounded border.
- **`.field input[type=range]` was missing a `:disabled` style entirely**, the same gap
  found and fixed for number inputs/selects earlier — a fully custom-styled range (track and
  thumb both rebuilt from scratch) gets no native disabled look for free. Adjust's three
  sliders are the first sliders on the site to actually use the `disabled` attribute (redact's
  Strength/Brush-size sliders never gated behind "has an image loaded"), which is what
  surfaced the gap.
- **Adjust's live preview uses the canvas 2D `filter` property**
  (`brightness()/contrast()/saturate()`), not hand-rolled per-pixel math — a deliberate
  departure from redact's manual pixel-loop approach, since brightness/contrast/saturation
  are exactly what `ctx.filter` already computes natively, correctly, and fast. The catch:
  `ctx.filter` only affects `drawImage`-style draw calls, not `putImageData` — so a hidden
  `sourceCanvas` always holds the last-committed pixels, and every slider tick clears the
  visible canvas and redraws `sourceCanvas` through the current filter string, rather than
  compounding the filter on top of an already-filtered canvas. Sliders are a signed
  -100..100 range (0 = no change, matching `100%` in filter terms) rather than 0-200%,
  since a centered "no change" value reads more like a normal photo-editing slider. "Apply
  adjustments" bakes the current live preview into history as one discrete undo-able step
  (via the same `history`/`historyIndex`/`MAX_HISTORY` pattern as redact/Transform, not yet
  extracted to a shared helper — see below) and resets all three sliders back to 0, since 0
  is a true neutral baseline and a second adjustment should start fresh on top of the first,
  not continue stacking onto wherever the sliders happened to be left.
- **Watermark has two mode-groups (Text / Image-logo) sharing one "Placement" fieldset**
  (opacity + a 9-anchor position grid + the Apply button) that sits *outside* either mode's
  own fields — the established "a field lives inside the fieldset whose choice controls its
  visibility" rule only applies to fields that actually differ per mode (text/font-size/color
  for Text; the logo file/scale for Image). Opacity and position apply the same way
  regardless of which mode is active, so they don't belong nested inside either one.
  Live preview uses the same hidden-`sourceCanvas` + redraw-through-current-settings pattern
  as Adjust, but **does not** reset its fields after "Apply watermark" — unlike Adjust's
  sliders (a one-off delta that should snap back to neutral), Watermark's text/opacity/logo/
  position describe a reusable stamp the user likely wants to apply again elsewhere,
  so leaving them populated matches Resize's "Apply" button (stays usable indefinitely)
  rather than Crop's (clears its one-shot pending selection after use).
- **Watermark's text is drawn with `ctx.font` reading `--font-mono` directly**
  (`getComputedStyle(document.documentElement).getPropertyValue('--font-mono')`), the same
  "read the live CSS custom property once, don't hardcode the name" approach already used by
  redact's `strokeColor`/`blackoutColor` — canvas text respects a self-hosted `@font-face`
  as long as some element on the page already triggered the browser to load it (verified via
  `document.fonts.check()`), which every page here already does just by rendering its own
  headings in the same font.
- **`Loopback.createCanvasHistory(canvas, ctx, { backBtn, forwardBtn, maxHistory, onRestore })`**
  is the shared undo/redo helper now used by all four canvas tools (redact, transform, adjust,
  watermark) — extracted after the pattern had been copy-pasted independently four times (each
  with its own `history` array, `historyIndex`, `MAX_HISTORY`, commit/restore, and
  backBtn/forwardBtn wiring, differing only cosmetically). It owns `commit()` (snapshot the
  canvas as one new undo-able step), `init()` (seed history on file load), `back()`/`forward()`
  (wired to backBtn/forwardBtn itself — a tool page no longer attaches those listeners),
  `resetToFirst()` (collapse history to the first entry and restore it — what Transform/
  Adjust/Watermark's "Reset image" button does), `first()` (peek at the original entry), and
  `clear()` (wipe history for "Choose new image" — button-disabling only, no tool-specific
  state). Snapshots are always `{width, height, data}`, even for tools whose canvas never
  actually resizes (redact/adjust/watermark) — harmless there, required for transform.
  **`onRestore(entry)` is the escape hatch for whatever wasn't actually identical between
  tools**: transform re-syncs the overlay's size, clears `pendingCrop`, and re-runs
  `syncAspectRatio()`/`updateDims()`; adjust refreshes `sourceCanvas` and resets its sliders to
  neutral; watermark refreshes `sourceCanvas` only; redact needs no hook at all (a plain
  `putImageData` is the whole restore). **Redact's own "Reset" button deliberately does not
  use `resetToFirst()`** — it repaints the original image and calls `first()` + `commit()`
  directly instead, since redact's Reset commits a fresh entry *on top of* the existing chain
  (so Undo-after-Reset lands on the last edit, not immediately on "nothing to undo"), unlike
  the other three tools' Reset, which truly discards all history back to entry zero. Verified
  live after migrating all four tools: commit/undo/redo pixel values, dimension changes on
  undo/redo (transform's rotate), `sourceCanvas` re-sync correctness (adjust/watermark), and
  both reset behaviors, all matched pre-refactor behavior exactly.
- **`Loopback.baseName(filename)`** (strips the extension) moved to shell.js, used by
  compress/convert/redact/transform/adjust/watermark — was duplicated in compress's and
  convert's own scripts, and redact/transform/adjust/watermark's downloads used a fixed
  generic name (`'redacted.png'` etc.) instead of the original filename at all. **Every
  tool's download now follows the same `originalName + ' (verb).ext'` pattern** (e.g. "beach
  (transformed).png") — this was a real, cross-tool bug (four tools silently discarded the
  original filename on download), not just a missing-feature gap. Merge's `'merged.png'`
  stays a hardcoded name on purpose — merge has no single "original" filename since it
  combines multiple source files.
- **Watermark supports multiple images with independent state, switched via a file-list
  UI** (the "Images" fieldset, reusing `.file-list`/`.file-row` from Merge, plus a new
  `.file-row.active` shell.css style since Watermark's rows are clickable-to-select and
  Merge's aren't). Each loaded image gets its **own** `canvasHistory` and `sourceCanvas` —
  they all share the single visible `<canvas>` element, but `selectImage()` repaints
  whichever image's own latest snapshot is active, so undo/redo, and the current baked-in
  pixels, stay fully independent per image (switching away and back preserves each image's
  own edit history). **`createCanvasHistory` is deliberately called without `backBtn`/
  `forwardBtn` here** — passing them per-image would attach a separate click listener for
  every loaded image onto the same two buttons, so one click would fire undo/redo on every
  image at once. Instead `back()`/`forward()` are wired once, centrally, delegating to
  `images[activeIndex].canvasHistory`, with button disabled-state synced manually via the
  new `canUndo()`/`canRedo()` accessors on the shared helper (added specifically for this).
  Watermark **text/opacity/logo/position/layout settings are shared across all images**, not
  per-image — switching to a different image re-renders a **live preview** of the same
  configured watermark on it (not yet committed, matching the "reusable stamp" reasoning
  above), so the workflow is: configure once, Apply, switch image, Apply again. "Remove all
  images" replaced the old single-image "Choose new image" button (renamed since there's now
  a batch to clear, distinct from each row's own × remove button).
- **Watermark's "repeating pattern" layout** (`Placement`'s Single-position/Repeating-pattern
  mode-group) tiles the text or logo across the *entire* canvas at an adjustable angle,
  instead of one stamp at a fixed anchor — modeled on classic diagonal "CONFIDENTIAL"-style
  repeating watermarks. `drawTiledStamp()` translates to the canvas center, rotates by the
  angle slider's value, then draws a grid of copies sized off the canvas's own **diagonal**
  (not width/height) so a rotated tile grid still fully covers every corner without gaps.
  Angle (-90° to 90°) and Spacing are their own fields, shown only in Repeating mode; Opacity
  and the mode-group itself stay always visible since they apply to both layouts.
  Single-position's position-grid and hint text are hidden in Repeating mode instead of
  removed, so switching back restores the prior anchor choice.
  **Spacing is a flat pixel gap (0-400px, added to the stamp's own size), not a percentage
  multiplier** — the first version used a 50%-300% multiplier of the stamp's own size, which
  the user found confusing; a flat px gap is more intuitive and, as a side benefit, keeps the
  gap's physical width consistent regardless of font size/logo scale, rather than scaling
  with it.
- **"Apply to all images"** sits next to the per-image "Apply watermark" button — stamps the
  same configured watermark onto *every* loaded image in one click, not just the active one.
  `stampWatermark()` was extracted out of `renderPreview()` specifically to make this
  possible: it only reads `canvas`/`ctx` and the shared field values, with zero dependency on
  `activeIndex`, so the same function draws correctly regardless of which image's pixels are
  currently loaded onto the shared canvas. The button's handler loops every entry, repaints
  it from its own `sourceCanvas`, calls `stampWatermark()`, commits that entry's own
  `canvasHistory`, and re-syncs its `sourceCanvas` — then restores the visible canvas to the
  active image's own just-updated state **without** calling `renderPreview()` again
  afterward, since that would draw a second copy of the watermark on top of the one just
  committed (a real bug caught and fixed during testing, not a hypothetical).
- **`#canvasWrap.active.wide`** (shell.css) replaces what was a redact-only local override —
  a plain 600px cap on the canvas's max-width (meant to leave room for a side result/stats
  panel in compress/convert/transform) left a large, pointless empty gap around a big source
  image in the tools that have **no** side panel at all (redact, adjust, watermark). Adjust
  and Watermark had the exact same gap bug redact had already fixed locally; rather than
  copy-paste the same one-off override into two more tool pages, it was promoted to a shared
  opt-in class, and all three tools' `#canvasWrap` markup now carries `class="wide"`.
  Compress/convert/transform deliberately don't, since their side panel still needs the
  600px cap to have room.
- **Watermark's Placement fieldset (layout mode, opacity, angle, spacing, position grid) and
  the mode-specific styling fields (font size, text color, image size) all grey out until
  there's actual watermark content** — non-empty text, or a chosen watermark image — not just
  the Apply buttons, which already worked this way. `updatePlacementControls(hasContent)`
  runs every time `renderPreview()` does, toggling `placementControls` (the shared sliders)
  plus every `wmLayoutModes`/`wmPositionGrid` button. `wmTextInput` and `chooseLogoBtn`
  deliberately stay outside this gating (and outside `placementControls`) since they're the
  entry points — you need them enabled precisely when there's *no* content yet, so you can
  create some. **`.mode-btn:disabled` didn't exist before this** — no mode-btn group
  (redact's Effect/Shape, Watermark's own Text/Image) had ever actually been disabled, since
  mode selection elsewhere stays choosable pre-content; Placement's layout toggle was the
  first, which surfaced the gap the same way Adjust's sliders surfaced the range-input one.
- **Watermark's "Image / logo" mode, "Logo image" field, and "Logo size" slider were
  reworded to "Image", "Watermark image", and "Image size"** — purely a copy fix, matching
  the Text mode's own wording pattern ("Watermark text", not some inconsistent "Text
  content"). No internal ids/variables were renamed (`wmLogoField`, `chooseLogoBtn`,
  `wmScaleSlider`, `logoImg`, etc. all stayed put) — only the user-facing label strings
  changed, since the ask was specifically about wording consistency, not a naming cleanup
  pass.
- **Transform's crop quick-position grid was missing `disabled` entirely** — a real,
  pre-existing bug (not something the Watermark placement-gating pass introduced), caught
  only because the user asked to cross-check every tool once Watermark's equivalent controls
  got the same treatment. The 9 position buttons act immediately on canvas pixels (same
  category as Watermark's Placement controls), unlike Transform's own ratio-preset buttons
  (Free/Square/Wide/Standard) or the orientation-toggle buttons, which just set a pending
  variable and are deliberately left ungated — same reasoning as redact's Effect/Shape and
  Watermark's own Text/Image mode buttons. **When a "grey out until X" fix is requested for
  one tool, check every other tool for the same category of gap** (an always-visible button
  that acts immediately on image data without checking whether an image is loaded) before
  calling it done — don't rely on the user finding each sibling instance separately.
- **The custom checkbox has a `@media (forced-colors: active)` override** for its `:checked`
  state — Windows Forced Colors Mode flattens author `background`/`border-color` to system
  colors, which would otherwise make checked and unchecked collapse to the same box (the pink
  background/border pair above stops rendering, invisibly, under that mode). This is *not*
  the `forced-color-adjust:none` anti-pattern (opting an element out of forced-colors
  entirely, fighting the user's own accessibility preference) — it *adapts within*
  forced-colors using the standard `Highlight`/`HighlightText` system-color keywords, the
  same pair native checkboxes themselves use to mark a selected state under this mode. No
  other custom control on the site needed this: the stepper +/- buttons are real `<button>`s
  (forced-colors already styles buttons correctly on its own), and hiding the native number
  spin arrows doesn't touch color at all.

## How this person likes to work

- Wants root causes explained, not just patches — when something's broken (e.g. the PNG
  compression bug), dig into *why* before proposing a fix, and say so.
- Iterates a lot on visual/taste details (color, contrast, fonts, spacing) — expect several
  rounds of small adjustments rather than getting it exactly right in one pass. Check in on
  whether a change landed rather than assuming and moving on.
- Cares about consistency across every tool page — a wording/styling change on one tool
  usually needs to be checked against the others, and against the homepage.
- Plans to eventually add ads and wants organic search traffic — don't casually undo SEO
  fundamentals (meta tags, single-h1 rule, crawlable description text) in future edits.
- Wants genuinely duplicated values pulled into shared tokens (colors, shadows, sizes,
  line-height) — but explicitly does NOT want coincidentally-equal numbers in unrelated
  components forced into a token just because they match (e.g. rejected building a full
  spacing/gap scale when several unrelated `gap`/`padding` values happened to share a pixel
  number). Consolidate what represents one real design decision; leave the rest alone.
- Values precise, measured evidence over visual assumption for anything spacing/color/
  contrast-related — `getBoundingClientRect()` gaps, computed-style checks, canvas pixel
  sampling for things like true SVG stroke position. Show the numbers, not just "looks right."
- May edit files directly in a different editor between sessions (e.g. Phoenix Code, which
  has its own Claude integration) — always treat file contents as possibly changed since the
  last read, and don't assume a prior in-session edit is still exactly as left.

## To do

- [ ] Replace `your-domain-here.com` in `robots.txt`, `sitemap.xml`, and index.html's
      JSON-LD once a real domain is picked.
- [ ] Add a Web Worker for compress/redact only if real-world use shows it's needed.
