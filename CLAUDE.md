# loopback — project context

A small static site of free, client-side-only image tools: **redact** (blur/pixelate/blackout),
**compress**, **convert**, and **merge**. The core promise is that nothing is ever uploaded to
a server — everything runs in the browser. That promise should stay true through any future
changes.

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
  `tint-peach`) driven by a `tint` field on each entry in `shell.js`'s `TOOLS` array.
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
- **The header's wavy edge and `.wavy-rule` don't visually fill their own box.** Both are a
  repeating SVG stroke inside a taller mask/box than the stroke itself — the true visible
  peak/trough sits a few px inset from the box's own top/bottom edge, not flush with it.
  Measuring spacing near them with plain `getBoundingClientRect()` box edges will be off by
  that inset. To get it right, reconstruct the same SVG on a `<canvas>` and read real pixel
  alpha data for the true stroke position — don't assume the box edge is the visible line.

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

## Open items / likely next asks

- **No Web Worker yet**, for the PNG encoder or redact's pixel operations, on purpose —
  only worth adding if a real user hits noticeable slowness on a large image. The encoder
  is already a standalone function so this is a contained change later.
- **Document conversion (.doc/.docx → .pdf) was discussed and explicitly scoped out.** Real
  document conversion needs much heavier tooling (e.g. mammoth.js + HTML rasterization, or
  a full WASM office suite at 100MB+) — treat as a separate, bigger project if it comes up.

## How this person likes to work

- Wants root causes explained, not just patches — when something's broken (e.g. the PNG
  compression bug), dig into *why* before proposing a fix, and say so.
- Iterates a lot on visual/taste details (color, contrast, fonts, spacing) — expect several
  rounds of small adjustments rather than getting it exactly right in one pass. Check in on
  whether a change landed rather than assuming and moving on.
- Cares about consistency across all four tool pages — a wording/styling change on one tool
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
