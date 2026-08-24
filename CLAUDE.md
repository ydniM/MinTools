# haven toolbox — project context

A small static site of free, client-side-only **image**, **audio**, and **video** tools. Image:
**redact** (blur/pixelate/blackout), **compress**, **convert**, **merge**, **transform**
(crop/resize/rotate/flip), **adjust** (brightness/contrast/saturation), and **watermark**
(text/logo overlay) -- image tool names all carry an "Image " prefix (Image Adjust, Image
Compress, etc.) to match audio/video's own naming. Audio: **Audio Edit** (trim/fade/volume),
**Audio Convert** (WAV/MP3), **Audio Merge**. Video: **Video Extract** (grab a still frame),
**Video Trim**, **Video Transform** (crop/rotate/flip/scale), **Video Adjust**,
**Video Watermark**, **Video GIF**, **Video Merge**. The core promise is that nothing is ever uploaded to a server — everything runs in
the browser. That promise should stay true through any future changes.

## Haven is now a local, single-user tool (2026-08-24)

Haven was previously live at `haven.ydnim.com`. That hosting is over: ydnim.com and
ChompTool (a sibling site) were both deleted, and the user is no longer hosting anything
online. Haven is now viewed by opening its files directly off disk (`file://`), no server or
app wrapper involved. It's a single-user local tool now, not a public site.

**An Electron desktop-app wrapper (`package.json`, `electron/main.js`) was built the same
day, then explicitly reversed** ("i'm not doing the electron app anymore. forget about it.")
and fully deleted: `package.json`, `package-lock.json`, `electron/`, `node_modules/`. Don't
reintroduce Electron, `npm start`/`npm run dist`, or any packaging step without a fresh,
explicit ask. Plain `file://` viewing is the whole story now.

Because of this, everything that only made sense for a public, search-indexed, ad-supported
site was **removed entirely**, not just left unused:

- **Every page's per-tool "About this tool" section and "Frequently asked questions" section
  are gone**, along with their matching `FAQPage`/`WebApplication` JSON-LD `<script>` blocks
  and all `<meta name="description">`/`og:*`/`twitter:card`/`<link rel="canonical">` tags.
  `<title>` tags were left alone (still useful as the window/tab title), everything else
  SEO-facing was stripped.
- **The About, Privacy, Terms, and Updates pages are deleted**, along with the footer that
  linked to them (`Haven.renderSiteFooter`/`renderContactEmail` removed from shell.js, the
  `<footer>`/`.wavy-rule` markup removed from every page). A single local user has no one to
  show a privacy policy or terms of use to, and no visitors to credit.
- **`sitemap.xml`, `robots.txt`, `.htaccess`, `400.html`, `403.html`, `404.html`, and every
  `og-image.jpg` are deleted.** These only ever served a real web server (search engine
  discovery, Apache error documents, social share cards) that no longer exists.
- **shell.css lost the CSS that only styled the removed markup**: `.about-section`,
  `.faq-item`, `.wavy-rule`, `footer.site-footer`, `.footer-links`, `.copyright`. The
  wavy-underline mask recipe those shared with `.wordmark a` was kept, just trimmed down to
  only the wordmark's own selectors. `section.other-tools` (the "other tools you might want
  to try" nav, kept: it's genuinely useful in-app navigation) picked up the bottom padding
  the footer used to provide, since it's now the last thing on every tool page; the
  homepage's bare `<main>` got its own `padding-bottom` for the same reason, since nothing
  follows it anymore either.
- **What was deliberately kept**: the "other tools" nav sections (in-app navigation between
  tools is still useful), the skip link and other accessibility affordances, all `?v=`
  cache-busting query strings (harmless, not worth a churn pass), and
  `Haven.initLocalFileLinks()` (still does real work: it's what makes internal links resolve
  correctly when the site is opened straight off disk under `file://`, since clean folder
  URLs don't resolve without a server).

If a "why is X gone" question comes up about About/Privacy/Terms/Updates/FAQs/SEO tags/
sitemap/robots/error pages/og-images, this is why: they were removed on purpose, not an
oversight. Don't recreate them without the user explicitly asking. If Haven is ever made
public again, that's a fresh decision, not a reason to assume any of this should come back
as it was.

**The site was called "loopback" until 2026-07-22, then renamed to "haven"** — the user liked
loopback but found two existing, unrelated products already using the name (see the old
`project_loopback_name_conflict` memory note). Haven was picked over more literal options
("Quiet Toolbox," "Local Toolbox," etc., which the user felt read as generic/techbro) for
matching the site's actual function — a safe place things come to rest, nothing that arrives
ever leaves — rather than just describing it. The rename touched every `<title>`/`og:title`/
JSON-LD `"name"`, the `window.Loopback` → `window.Haven` JS namespace (so every
`Loopback.render*`/`.baseName`/etc. call site-wide became `Haven.*`), the wordmark markup, and
all body copy. The wordmark lost its old two-color "loop"/"back" span split in the process
(nothing in "haven" splits the same way) — it's solid `--accent` color with the standard
heading text-shadow now, matching every other heading on the site instead of being its own
two-tone exception. If the site is renamed again later, grep for `Haven`/`haven` the same way
this rename grepped for `Loopback`/`loopback` — nothing case-sensitive should be missed if
both cases are swept separately.

**"haven" alone was then extended to "haven toolbox"** — plain "haven" tested too vague on its
own as a product name once actually in use. Notably, "Toolbox" as a standalone name was
explicitly rejected during the loopback→haven rename (see above — "Quiet Toolbox"/"Local
Toolbox" read as generic/techbro on their own); appending it to "haven" rather than using it
alone sidesteps that problem, since "haven toolbox" still leads with the distinctive part.
**This was an extension, not a full rename**: the domain (`haven.ydnim.com`), the
`window.Haven` JS namespace and every `Haven.*` call site, and every internal id/file path
(`tools/image-adjust/`, `id: 'image-adjust'`, etc.) all stayed exactly as they were — none of
those are user-facing brand text, so none of them needed to change just because the displayed
name grew a second word. What DID change: every `<title>`/`og:title`/JSON-LD `"name"` (the
`| haven` suffix became `| haven toolbox`; JSON-LD names like `"haven image adjust"` became
`"haven toolbox image adjust"`), the wordmark markup (still solid `--accent` color, same
treatment as the loopback→haven rename settled on, just longer text now), the footer
copyright line, and every body-copy sentence that names the site directly on the homepage and
the three legal pages. A few of those sentences needed rewording rather than a literal
find-replace, since "haven" + "toolbox" appearing back-to-back with "toolbox" or "tools"
already in the sentence read redundant (homepage's "haven is a small toolbox of..." → "haven
toolbox is a small collection of..."; terms' "All of haven's tools are free to use." → "haven
toolbox's tools" read wrong, rewritten as "Everything in haven toolbox is free to use.").
Casual references to "haven" as informal shorthand elsewhere in this file (e.g. "the same
checklist applies to any project" a few lines below) were deliberately left alone — this
document tracking exact brand text precisely doesn't mean every mention of the project by
name here has to spell out the full display name every time.

## Structure

```
index.html          homepage (renders a categorized Image/Audio/Video grid, see below)
shell.css            shared design tokens + shared component styles
shell.js              shared header/footer rendering + the TOOLS list
vendor/               shared third-party libraries used by 2+ tools (lame.min.js)
tools/
  image-redact/index.html
  image-compress/index.html
  image-convert/index.html
  image-merge/index.html
  image-transform/index.html
  image-adjust/index.html
  image-watermark/index.html
  audio-editor/index.html
  audio-convert/index.html
  audio-merge/index.html
  extract-frame/index.html
  video-trim/index.html
  video-transform/index.html
  video-adjust/index.html
  video-compress/index.html
  video-watermark/index.html
  video-to-gif/index.html
    vendor/       self-hosted gif.js + its worker script (not shared -- see Open items)
  video-merge/index.html
```

(This list is a snapshot from early in the project and is missing tools added since, e.g.
the whole `document-*` family. Treat it as illustrative of the layout, not exhaustive: check
the actual `tools/` folder for the current list.)

**privacy/, terms/, about/, updates/, robots.txt, sitemap.xml, .htaccess, and 400/403/404.html
no longer exist**, removed 2026-08-24 when Haven became a local-only desktop app. See "Haven
is now a local, single-user desktop app" above.

No build step, no framework, on purpose — plain HTML/CSS/JS, kept simple since this is a
solo project that may eventually carry ads.

**Every non-homepage page lives at `<name>/index.html`, not `<name>.html`** — a folder +
`index.html` pattern (was flat `tools/redact.html`, `privacy.html`, etc. before). Every
static host (Netlify, Vercel, Cloudflare Pages, GitHub Pages, plain Apache/nginx) serves the
`index.html` inside a folder automatically when you visit that folder's path, no rewrite
rules or host-specific config needed — that's what makes `/tools/image-redact` and `/privacy` work
as clean URLs with no `.html` in the address bar (matching sites like cobalt.tools). This
means every internal link site-wide (shell.js's `TOOLS` array, the wordmark href, the footer
privacy/terms/credits links, `sitemap.xml`) points at the extensionless folder path, not a
`.html` file. It also means every page's relative path back to the shared `shell.css`/
`shell.js` is one level deeper than the page's apparent URL depth suggests — e.g.
`tools/image-redact/index.html` is two directories below the site root, so it loads
`../../shell.css`, not `../shell.css`; `privacy/index.html` is one level down, so it's
`../shell.css`, not the homepage's bare `shell.css`. If you add a new page, follow this
pattern (`newpage/index.html`, not `newpage.html`) and count directory depth carefully when
wiring up its `<link>`/`<script>` tags and its `root` param in the `Haven.render*` calls.

**The site is live on DreamHost (Apache) at `haven.ydnim.com`, a subdomain of the user's
existing `ydnim.com`.** A folder request being served as clean, extensionless is automatic on
every static host with no config, as noted above — but Apache's own default behavior is to
301-redirect a bare folder request (`/tools/image-adjust`) to add a trailing slash
(`/tools/image-adjust/`) *before* serving it, so the address bar shows the slash unless told
otherwise. The project's root `.htaccess` suppresses that:
- `DirectorySlash Off` stops the redirect — **but this alone does not serve the folder's
  `index.html`**. Shipped once without realizing that, and it broke the live site: every tool
  link fell through to Apache's `mod_autoindex` (a raw directory listing) instead of the page,
  since nothing was left telling Apache what to actually serve for the slash-less request.
- The fix is an explicit `RewriteRule` that internally rewrites the bare folder request to
  that folder's own `index.html` (no visible redirect, URL stays clean) — that's the part that
  actually serves content; `DirectorySlash Off` on its own only removes the redirect.
- A second rule 301-redirects the trailing-slash form *to* the clean version, so the same page
  doesn't live at two URLs (a minor duplicate-content SEO issue otherwise).
- This can't be tested against the local dev server (`python -m http.server`, no Apache), so
  any future `.htaccess` change needs verification on the real DreamHost deploy, not just
  reasoning about what Apache directives are supposed to do.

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
  happens that pages are the unit haven adds.
- **"Clean up" / "consolidate" is a standing request covering CSS, HTML, *and* JavaScript** —
  a short ask like "clean up the CSS" or "consolidate things" should trigger all of the below
  across all three, the same way earlier passes this project went through each one in turn.
  This isn't unique to haven — the same checklist applies to any project; "tool pages"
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
    `Haven.wireDropzone()` helper in shell.js), extract it. A tool-specific algorithm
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
- **`TOOLS` entries also carry a `category` field (`'image'` / `'audio'` / `'video'`), added
  when audio/video tools shipped.** Each entry is ordered alphabetically by name *within its
  own category* (not globally), with tint assigned by a fixed 6-color cycle **that restarts at
  pink for each category** — pink(~319°) → peach(~33°) → lemon(~48°) → mint(~155°) → sky(~200°)
  → purple(~285°), cycling back to pink once a category's 7th+ tool is added. Pink leads the
  cycle by explicit user choice (judged to simply look best going first), not because it's the
  "natural" hue-order start. `Haven.CATEGORIES` (an ordered `{id, label}` list: image, audio,
  video) drives the homepage's grouped sections — index.html's own script filters `TOOLS` by
  category and renders each as its own `<section>` with an `.other-tools-label`-styled `<h2>`
  heading above a `.nav-grid`, skipping any category with zero tools (so audio/video sections
  simply didn't render at all before their first tool existed). This categorized-grid rendering
  lives in index.html's own script, not shell.js, since only the homepage needs it (same
  "genuinely shared vs. tool-local" reuse threshold as everywhere else) — `renderOtherTools`
  (the per-tool-page footer) deliberately still shows every OTHER tool uncategorized, unchanged,
  since narrowing it by category wasn't the actual problem being solved (the homepage getting
  crowded was) and it's a much smaller, simpler list already.
  **When adding a future tool**: re-sort just that tool's *own category* alphabetically first,
  THEN reassign every entry's `tint` = the 6-color cycle (pink first) by position **within that
  category** — this means tools already in the array can and will change color when a new one
  is inserted earlier in its category's alphabet; that's expected, not a bug to avoid. Tint
  cycles do not carry across categories (image, audio, and video each restart at pink
  independently). Don't just append a new entry with a guessed tint at the end.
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
- **`--content-width`** (1200px) — the one column-width shared by `main`,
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
  `tools/image-compress/index.html`. If you touch PNG compression again, re-verify with a similar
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
- **Native `text-decoration:wavy` for multi-colored links** (e.g. the wordmark back when the
  site was still called "loopback," split into a plain-color "loop" + accent-color "back"
  span — see the rename note below; the wordmark is single-color "haven toolbox" now, but the
  underline mechanism this drove is still in use). `text-decoration-color` isn't
  inherited by descendants, so each differently-colored span painted its own portion of the
  underline in its own color no matter how the color was forced to match — a real
  cross-browser rendering limitation, not a value that was just set wrong. Replaced with a
  `::before`/`::after` mask + `background-color` pair (same masking technique as the header's
  wavy edge) — a flat shape painted on the link's own box, independent of the text/colors
  inside it. This is now the one link-underline mechanism site-wide (`.footer-links a`, the
  wordmark) — don't reintroduce `text-decoration` for it.

## SEO work already in place (OBSOLETE 2026-08-24)

This section described a public, search-indexed site. All of it (meta tags, JSON-LD,
sitemap, canonical links, the lowercase/title-case conventions) was removed when Haven became
a local desktop app: see "Haven is now a local, single-user desktop app" near the top of this
file. Kept below only as history; don't reintroduce any of it without being asked. (The
"Title/meta description length audit" and "Expanded About this tool + FAQ" sections further
down are the same story, marked separately where they appear.)

- Unique `<title>` / `<meta description>` / Open Graph tags per page.
- Exactly **one** true `<h1>` per page — the tool title (or hero heading on the homepage).
  The wordmark/logo is intentionally *not* an h1 (it's a styled `<span>` from
  `Haven.renderHeader` in shell.js). Don't reintroduce a second h1.
- JSON-LD `WebApplication`/`WebSite` structured data on each page.
- `robots.txt`, `sitemap.xml`, and the homepage's JSON-LD `url` field all point at the real
  live domain, `https://haven.ydnim.com/`.
- **The lowercase `<title>`/`og:title`/JSON-LD `"name"` convention was retired 2026-08-02**,
  along with the lowercase wordmark in body prose (`haven toolbox` → `Haven Toolbox`,
  27 instances) — Mindy: "i want to stop doing the stylistic lowercase... let's capitalize
  everything." All 68 title/og/twitter/JSON-LD-name strings across 25 pages were converted
  to standard title case (`Compress Images Online Free (JPG, PNG, WebP), No Upload | Haven
  Toolbox`, `"name": "Haven Toolbox Image Compress"`), preserving acronyms/format names
  (JPG, PNG, WebP, GIF, MP3, WAV) rather than naively title-casing them. `<meta
  name="description">`, on-page `<h1>`s, and nav-card names were already normal case and
  didn't need touching. If lowercase branding is ever wanted again, that's a fresh decision
  to ask for, not something to reintroduce from memory of the old convention.
- **The header wordmark and footer copyright were missed by that first pass** — both live in
  `shell.js` as string literals (`renderHeader`/`renderSiteFooter`), not static HTML, so the
  HTML-only sweep above never touched them. Mindy caught it: "haven toolbox and calgugator
  wordmarks are still uncapitalized." Fixed to `Haven Toolbox` in both spots. **Any future
  text-casing pass on this site needs to check `shell.js` too, not just `*.html`** — the
  wordmark, footer, and any other JS-rendered copy live there.
- **Site copy avoids clipped, bullet-fragment phrasing** (e.g. "No accounts, no upload
  limits." or "images, free, right in your browser.") in favor of full sentences that address
  the reader directly ("You don't need to make an account, and there's no upload limit.") —
  the user flagged the terse version as reading like ad copy, not like it was written by a
  person. Applies sitewide: hero/about-section paragraphs, privacy/terms/credits body text.
  Meta descriptions were left alone (character-limited, search-result-facing, not really
  "read" as prose the way on-page text is).

## Contact email is never printed as plain text (bot-scraping defense) (OBSOLETE 2026-08-24)

The Privacy/Terms pages this protected, and `Haven.renderContactEmail`, are deleted along
with the rest of the public-site content: see "Haven is now a local, single-user desktop app"
near the top of this file. Kept below only as history.

- Privacy/terms' "Questions" section used to print the site owner's real address
  (`ydnimcom@proton.me`) as a literal string in the page's own HTML — trivial prey for the
  simple regex-over-static-HTML bots that make up most email harvesting (they don't execute
  JS, they just grep the page source for an `@`-shaped pattern).
- **Fix: `Haven.renderContactEmail(el)` (shell.js) builds the address at runtime and injects
  a real `<a href="mailto:...">`, so the raw HTML delivered by the server never contains it.**
  The address is stored as a reversed string (`'em.notorp@mocmindy'.split('').reverse()...`)
  so it doesn't appear as a contiguous, greppable string in shell.js either. Both privacy and
  terms pages have `<span id="contactEmail"></span>` in place of a literal link, filled in by
  `Haven.renderContactEmail(document.getElementById('contactEmail'))`.
- **This can't stop a bot that runs a real browser and reads the rendered DOM** — nothing
  client-side can, since a human visitor still needs to see and click the real address. It
  does stop the much larger, much cheaper class of scraper that never executes JavaScript,
  which is what actually put the address at risk. Verified by fetching the raw page HTML and
  `shell.js` directly (bypassing JS execution): `proton.me` never appears in either response;
  the rendered link's `href`/text are correct once the script actually runs.
- **Calcugator (a sibling site) got the identical fix**, adapted to build the address from
  character codes instead of a reversed string — same reasoning, different obfuscation
  mechanic, so neither site's source contains the other's literal technique verbatim.

## Page speed / Core Web Vitals audit

- **Every one of the 21 HTML pages now preloads both self-hosted font
  files** (`<link rel="preload" href=".../fonts/ibmplexmono-400.woff2"
  as="font" type="font/woff2" crossorigin>`, same for the 600 weight) right
  before its own `shell.css` `<link>` — lets the font request start
  alongside CSS parsing instead of only after shell.css has been parsed and
  matched against an element, shortening the fallback-face flash before
  swapping to the real one. Applied via a scripted pass across all 21 files
  (root / `../` / `../../` depth variants), not 21 individual edits, since
  the insertion is identical each time. Calcugator (a sibling site) got the
  identical fix.
- **`.thumb`-style dynamic images (image-merge, video-merge thumbnails) and
  Video GIF's `#resultImg` were checked for missing `width`/`height`
  attributes and found not to be a real problem**: `.thumb` already has a
  fixed 28x28px CSS box (`object-fit:cover`), so the natural image
  dimensions never affect layout regardless of the attribute being present;
  `#resultImg` only appears after a user-triggered export completes, well
  after initial page load has settled, so it isn't a meaningful
  Cumulative-Layout-Shift contributor in practice even without a fixed
  height. Left both alone rather than adding attributes that wouldn't
  change any actual behavior.

## Title/meta description length audit (OBSOLETE 2026-08-24, see SEO section above)

- **Reviewed all 21 pages against real search-intent keywords and SERP
  truncation risk** — titles already front-load their primary keyword
  consistently ("compress images online free...", "trim video online
  free...", etc.), no duplicates found. **13 tool pages shared one
  identical, over-long meta-description tail** ("Runs entirely in your
  browser: nothing is ever uploaded, no size limits, no signup." — 85
  chars) — shortened to "Runs entirely in your browser: nothing is ever
  uploaded, no signup." (67 chars) in one pass across all 13, rather than
  13 separate edits, since it was one shared phrase. Four pages
  (image-merge, image-redact, image-watermark, video-merge) still ran over
  ~155 chars even after that trim (their own lead sentences were long too)
  and got individually tightened. Two titles (image-adjust, video-adjust,
  85 real chars) were trimmed by dropping the redundant "online" from
  "...saturation online free..." Homepage description trimmed from 206 to
  151 chars for the same reason. All changes are wording-only — no claim
  changed, just shorter phrasing of the same claim.

## Expanded "About this tool" content + FAQ sections (all 17 tool pages) (OBSOLETE 2026-08-24)

Every About-section and FAQ block this describes was deleted from every tool page when Haven
became a local desktop app: see "Haven is now a local, single-user desktop app" near the top
of this file. Kept below only as history.

- **Every tool page's `.about-section` got a second paragraph of genuinely
  new, technically-accurate content** (not padding — each one explains a
  real mechanic specific to that tool's own code, e.g. image-merge's
  narrowest-width/shortest-height scaling behavior, image-adjust's auto-levels
  histogram method, the video tools' real-time re-render tradeoff and audio
  passthrough), plus **a second `.about-section` titled "Frequently asked
  questions" with exactly 4 `<details class="faq-item">` entries** (first one
  `open`), plus **a second `<script type="application/ld+json">` block per
  page with `"@type":"FAQPage"` and 4 matching Q&As**. Same treatment already
  applied to all 46 Calcugator pages this session — this extends it to
  Haven's 17: image-redact, image-compress, image-convert, image-merge,
  image-transform, image-adjust, image-watermark, audio-editor, audio-convert,
  audio-merge, extract-frame, video-trim, video-transform, video-adjust,
  video-watermark, video-to-gif, video-merge.
- **Haven's JSON-LD placement differs from Calcugator's**: Haven's existing
  WebApplication JSON-LD `<script>` sits right before the tool's own inline
  logic `<script>`, not at the very end of the file near `</body>` — so the
  new FAQPage block was inserted between those two, not appended at the end.
  Get this insertion point wrong and the FAQPage script silently lands inside
  or after the wrong `<script>` tag.
- **Every fact came from reading each tool's own actual JS logic first**, not
  from generic knowledge about what an image/audio/video tool "usually" does —
  e.g. image-merge's FAQ about resizing only exists because the code's own
  comment confirmed it scales to the narrowest width/shortest height
  preserving aspect ratio; the video tools' "why does export take as long as
  the clip" answers only exist because `Haven.recordCanvasFromVideo` really
  does re-render in real time rather than transcode faster than playback.
  Almost every fact was derivable directly from Haven's own source and
  needed no external citation at all.
- **Shared writing style/tone constraints carried over from the Calcugator
  pass**: personable, not ad-copy (per [[feedback_personable_seo_copy]]),
  stop-slop applied throughout, no forced citations where a fact is just the
  tool's own documented behavior.
- **Verified with the same Python file-parsing script developed during the
  Calcugator pass** (not a live browser check — this project's browser
  tooling had broken mid-session during Calcugator's verification and was
  treated as a standing limitation for the rest of the session): confirmed
  exactly 4 FAQ items and 2 valid JSON-LD script blocks per page, that the
  second block is a well-formed `FAQPage` with exactly 4 Q&As, that visible
  `<summary>`/`<p>` FAQ text matches the FAQPage JSON-LD `name`/
  `acceptedAnswer.text` word-for-word after normalizing whitespace and HTML
  entities, and that every page's `<details>`/`<section>`/`<script>`/`<div>`/
  `<p>`/`<summary>` tags balance. **This caught one real bug**: image-merge's
  visible FAQ content had been added in an earlier pass, but its FAQPage
  JSON-LD block was never added at all (only 1 of the expected 2 JSON-LD
  scripts was present) — found and fixed before re-confirming all 17 pages
  passed clean.
- **Follow-up citation-completeness check** (the user had just found the
  same gap on Calcugator and asked whether Haven had it too) — a grep for
  actual `<a href="https...">` links across all 17 pages turned up zero.
  Unlike Calcugator, this genuinely wasn't a problem for almost every page:
  the added content is mostly Haven's own tool mechanics (how the crop
  overlay math works, why MP4 export can silently fail for one specific
  track combination, etc.), which doesn't need a citation because it's true
  by virtue of being a description of this site's own code, not an external
  claim someone could dispute. **Two pages were real exceptions, both
  missed the first time through**: Video GIF's about-section stated the GIF
  format has no audio support "going back to its original 1987
  specification" with nothing backing the date, and Audio Editor's
  about-section named LUFS loudness normalization (used by streaming
  platforms, contrasted with this tool's own peak normalization) with
  nothing backing that either. Both are specific, checkable external facts,
  not tool-mechanics — exactly the category that should have gotten a
  citation the first time. Fixed: Video GIF's 1987 date now links
  Wikipedia's GIF article (confirmed via WebFetch that it states CompuServe
  introduced GIF on June 15, 1987); Audio Editor's LUFS mention now links
  Wikipedia's LUFS article (confirmed it explains LUFS as the loudness
  standard broadcast and streaming services normalize against). Re-ran the
  same verification script afterward; all 17 pages still pass.

## Monetization / AdSense (OBSOLETE 2026-08-24)

Off the table entirely, not deferred: Haven is a local desktop app with no live domain, so
there's no site for AdSense to run on. See "Haven is now a local, single-user desktop app"
near the top of this file. Kept below only as history.

- **haven shares ydnim.com's AdSense account** (see hosting note above) — no separate
  `ads.txt` needed on haven itself; the root `ydnim.com/ads.txt` already authorizes the
  shared publisher ID, and Google's crawler falls back to it when a subdomain has none of
  its own.
- **Privacy Policy already carries the AdSense-required disclosures**: Google/partner cookies
  for ad serving and measurement, a link to Google's Ad Settings, and a link to Google's
  partner sites policy. Written for when ads go live, not hypothetically — update if the ad
  setup materially changes (e.g. adding a different ad network alongside AdSense).
- **EU/UK/Switzerland consent is handled via Google's own "Privacy & messaging" CMP**
  (AdSense account settings → Privacy & messaging → European regulations, shown active). This
  is Google's first-party CMP, not a third-party one (Cookiebot etc.) — it does **not** need
  a separate script pasted into the site. The consent dialog shows automatically as part of
  the AdSense ad-serving script itself once real ad unit code is added to the pages, because
  the account already has European regulations configured. Don't go looking for a CMP script
  to integrate — there isn't one for this setup.
- **US state regulations** (the CCPA-style card in the same dashboard) was left unconfigured
  by choice, not an oversight — not as strict a requirement as the EU one. Revisit only if
  the user wants that coverage later.
- **Not yet done**: the actual AdSense ad unit code (`<script>`/`<ins class="adsbygoogle">`
  tags) hasn't been added to any page yet. That's the remaining integration step once the
  user has real ad unit code to hand over.

## Open items / likely next asks

- **No Web Worker yet**, for the PNG encoder or redact's pixel operations, on purpose —
  only worth adding if a real user hits noticeable slowness on a large image. The encoder
  is already a standalone function so this is a contained change later.
- **Document conversion (.doc/.docx → .pdf) was discussed and explicitly scoped out.** Real
  document conversion needs much heavier tooling (e.g. mammoth.js + HTML rasterization, or
  a full WASM office suite at 100MB+) — treat as a separate, bigger project if it comes up.
- **Tool roadmap (consolidated, see the Architecture principle above)**: **Transform** (crop +
  resize + rotate + flip), **Adjust** (brightness + contrast + saturation), and **Watermark**
  (text + logo/image overlay) have all shipped for images — 7 image tools total. **Background
  removal** was tried (ONNX Runtime Web + a segmentation model) and later pulled back out at
  the user's request — quality didn't meet the bar and the size/complexity tradeoff wasn't
  worth it for where the site's scope is right now; it may come back later with a different
  approach. **Filters** (grayscale/sepia/invert) were discussed, left undecided for a while,
  then resolved: shipped as a fourth mode inside both Image Adjust and Video Adjust rather than
  a separate tool — see the dedicated bullet below for the implementation.
  **Audio and video tools have since shipped** (see the dedicated bullets below) — 3 audio
  tools and 7 video tools, organized into their own homepage sections via the `category` field
  documented above. `video convert` (arbitrary codec/format conversion, e.g. to MP4 from
  something else) was explicitly scoped OUT of this round, same reasoning as background
  removal: real transcoding needs an ffmpeg.wasm-scale dependency (25MB+), a much bigger
  size/complexity tradeoff than the rest of this batch, and was deliberately left as a
  separate, later decision rather than bundled in.
- **Audio tools use the native Web Audio API only, no library** — audio is genuinely easy to
  do client-side by hand, same hand-rolled spirit as every image tool.
  - **`Haven.encodeWav(audioBuffer)`** (shell.js) is a hand-rolled 16-bit PCM WAV encoder --
    was duplicated identically between Audio Editor and Audio Convert before being promoted
    (same "2+ usages" reuse threshold as everywhere else). WAV's format is simple enough to
    write directly (RIFF/WAVE header + raw PCM), no library needed, matching the site's
    existing PNG-encoder precedent.
  - **Audio Edit** (trim/fade/volume) renders every preview and export from the same
    `buildGraph(ctx)` function — a `createBufferSource` → `GainNode` chain with the fade
    ramps and volume baked into the SAME gain automation regardless of whether `ctx` is a
    live `AudioContext` (preview playback) or an `OfflineAudioContext` (export render). This
    is what guarantees "preview sounds like the download," the same reasoning as Watermark's
    `stampWatermark()` being shared between live preview and export. The waveform is drawn
    once from `audioBuffer.getChannelData(0)` (min/max per pixel column); its trim handles are
    a plain drag-to-set-time interaction, not deriving from any existing shared helper.
  - **Audio Convert** added the site's second third-party library: **lamejs** (an LGPL-3.0
    JS port of LAME) for MP3 encoding, self-hosted at `vendor/lame.min.js`
    (~156KB, confirmed via the package's own LICENSE file, following its own suggested LGPL
    compliance method of linking the file unmodified). Originally lived at
    `tools/audio-convert/vendor/` since it was single-consumer at the time; promoted to the
    root-level `vendor/` folder once Audio Merge also needed MP3 export (the same "genuinely
    reused 2+ times" threshold as every other shared-vs-local call on this site), loaded via
    the root-absolute `/vendor/lame.min.js` path both tools now share. WAV export reuses
    `Haven.encodeWav`. MP3 encoding follows lamejs's own documented usage: 16-bit PCM fed
    through `Mp3Encoder.encodeBuffer()` in 1152-sample chunks (one MP3 frame's worth), not an
    arbitrary chunk size.
  - **Audio Merge** reuses image Merge's `.file-list`/drag-reorder pattern (up/down/remove
    buttons) and concatenates via `OfflineAudioContext`, scheduling each clip's decoded
    `AudioBuffer` to `source.start(cumulativeOffset)` in sequence -- letting Web Audio's own
    automatic resampling/channel up-mixing handle any clips with mismatched sample
    rates/channel counts, rather than hand-rolling that.
- **Video tools that only need to re-render frames (not decode/re-encode arbitrary codecs)
  don't need ffmpeg.wasm at all** -- `canvas.captureStream()` + `MediaRecorder` covers Extract
  Frame, Video Trim, Video Transform, Video Adjust, and Video Watermark, all with zero added
  dependency weight. Only genuine format/codec conversion (`Video Convert`, scoped out, see
  above) would need that.
  - **`Haven.pickVideoMimeType()`** (shell.js) tries `video/mp4;codecs=avc1,mp4a` /
    plain `video/mp4` first (some browsers, e.g. Safari, can record MP4 directly via
    MediaRecorder), then falls back through WebM variants -- whichever the visitor's browser
    actually supports, not a hardcoded format.
  - **`Haven.recordCanvasFromVideo(video, canvas, ctx, {drawFrame, startTime, endTime, fps})`**
    (shell.js) is the shared "re-render a video frame-by-frame through a canvas, record the
    result" pipeline -- extracted from Video Trim (built first) once Transform/Adjust/Watermark
    needed the identical thing with only their own per-frame drawing differing. It combines
    `canvas.captureStream()`'s video track with the SOURCE video element's own
    `captureStream()` audio track into one output stream, so the original audio passes through
    untouched -- confirmed end-to-end with a real audio track (nonzero decoded byte count) in
    Video Trim's own testing, not assumed to work. The real tradeoff: rendering is tied to
    actual playback speed (no way to decode faster than realtime this way), so export always
    takes about as long as the rendered range does -- disclosed in each tool's own copy.
  - **Video Transform's crop UI shipped with a real bug, caught in testing**: a leftover
    `sourceVideo` `'seeked'` listener (used for the live scrubbing preview) also fired during
    `recordCanvasFromVideo`'s own internal seek, resetting the export canvas back to full
    (uncropped) size mid-export -- exported files came out silently full-frame instead of
    cropped. Fixed by detaching that listener for the duration of export and reattaching
    it afterward. Also worth remembering: crop is drawn as an overlay on the always-visible
    FULL (post-rotate/flip/scale, pre-crop) frame, never shrinking the live preview itself --
    cropping only narrows the final export's canvas size (drawn from a same-sized scratch
    canvas holding the full transform, then copied down to the crop rect) -- so a crop can
    always be readjusted without losing sight of what's outside it, same reasoning as Audio
    Editor dimming (not hiding) the trimmed-away part of its waveform.
  - **Video GIF** doesn't use `recordCanvasFromVideo` at all -- GIF frames don't need
    realtime playback, so each frame is grabbed by seeking directly to its own timestamp and
    reading the paused frame, which runs faster than realtime. Uses **gif.js** (MIT), the
    site's third third-party library, self-hosted at `tools/video-to-gif/vendor/` (`gif.js` +
    `gif.worker.js`, ~30KB total) -- it offloads the actual LZW encoding to a Web Worker,
    configured via the `workerScript` option pointed at the root-absolute vendor path (same
    root-absolute-path lesson as Background Remover's own vendor files).
  - **Video Merge required a genuinely different approach from the other video tools**, and
    hit two more real bugs before working correctly:
    - Swapping which `MediaStream` feeds a single `MediaRecorder` mid-recording isn't reliable,
      so audio isn't captured from each clip's own `captureStream()` the way the other video
      tools do it. Instead every clip's audio is decoded up front and scheduled onto one
      persistent `MediaStreamAudioDestinationNode`, at each clip's own cumulative time offset
      -- a real-time (not offline) version of the same "decode once, schedule with start-time
      offsets" approach Audio Merge already uses, so it can run live alongside the canvas's
      video track. Visually, clips play back-to-back into one shared canvas (scaled to the
      first clip's own dimensions), muted (since audio comes from the scheduled buffers, not
      this element).
    - **MP4 output silently dropped the video track entirely** for this specific track
      combination (canvas video + a synthetic `AudioContext` destination's audio, as opposed
      to the other video tools' canvas + a real `<video>` element's own captureStream) --
      confirmed directly (a minimal repro produced a "playable," correct-duration, correct-audio
      file with `videoWidth`/`videoHeight` of 0). WebM handled the identical stream correctly
      in the same test. Video Merge therefore always forces WebM, deliberately not calling
      `Haven.pickVideoMimeType()` (which prefers MP4) -- this is specific to this tool's
      unusual track combination, not a reason to doubt MP4 for the other four video tools.
    - **Some WebM clips never fire `.ended` at the point their real content actually stops**
      (confirmed with MediaRecorder-produced test clips; a real risk for user-uploaded
      screen-recordings too) even though they decode and seek correctly -- left uncapped, a
      clip could keep "playing" for several extra seconds before Merge ever advanced to the
      next one. Fixed by also bounding each clip's playback loop with
      `sourceVideo.currentTime >= clip.duration`, using the SAME duration already shown to the
      user in the file list (from a clean separate metadata probe when the file was added),
      not just `.paused`/`.ended`.
- **A cleanup pass after the audio/video batch shipped fixed three more things**, all from
  direct user feedback on the finished result:
  - **Image tools got the "Image" prefix** (Adjust → Image Adjust, Compress → Image Compress,
    etc.) to match the "Audio X"/"Video X" naming pattern the new categories established —
    nav card name, page `<h1>`, and JSON-LD `"name"` all updated together per tool. This
    first shipped as a display-name-only change (URLs/ids deliberately left at `tools/adjust/`,
    `id: 'adjust'`), but the user later asked for the URL migration too, since the "Image "
    prefix existing everywhere EXCEPT the URL read as an inconsistency once the site had
    grown past image-only scope. Folders were renamed with `git mv` to preserve history
    (`tools/adjust/` → `tools/image-adjust/`, and so on for compress/convert/merge/redact/
    transform/watermark), and each entry's `id` in `TOOLS` was renamed to match its new folder
    (`'adjust'` → `'image-adjust'`) so `activeId` and the URL stay in sync, the same as every
    audio/video tool's id already matches its own folder. `sitemap.xml` was updated to the new
    paths too. Since "Image " is a common prefix added to every entry in that category,
    alphabetical order (and therefore the tint cycle) was unaffected.
  - **Three tool names broke the "[Category] [Verb]" pattern the rest of the site
    established** and were renamed for consistency: `Audio Editor` → `Audio Edit`,
    `Extract Frame` → `Video Extract`, `Video to GIF` → `Video GIF`. Unlike the "Image "
    prefix above, these DID shift alphabetical position within their category (`Audio Edit`
    happens to sort identically to where `Audio Editor` did, but `Video Extract`/`Video GIF`
    landed at different points than `Extract Frame`/`Video to GIF` did), so the whole video
    category's tint cycle was recomputed: Video Adjust=pink, Video Extract=peach,
    Video GIF=lemon, Video Merge=mint, Video Transform=sky, Video Trim=purple,
    Video Watermark=pink (cycled). Audio's tint cycle didn't change (Convert=pink,
    Edit=peach, Merge=lemon) since "Edit" sorts to the same position "Editor" did.
  - **The mobile stacked layout buried the dropzone below a wall of disabled controls** --
    `main.tool-main`'s toolbar (controls) is first in the HTML (needed for the desktop
    grid's `240px 1fr` column order), which is fine side-by-side but meant it also landed
    first when the `@media (max-width:800px)` breakpoint collapsed to a single column.
    Fixed with `order` on `.toolbar`/`.preview-area`, scoped inside that same media query
    only -- flips the stacked order without touching the DOM or desktop's grid layout at all.
  - **`Haven.renderOtherTools` (flat, single "Other tools" list) was replaced by
    `Haven.renderToolSections(el, {root, activeId})`**, which groups by category the same way
    the homepage already did -- because a 17-tool flat grid read as "a jumbled mess" once
    the audio/video tools existed (direct user feedback). One function now serves both
    the homepage (call with no `activeId` -- shows every tool, plain "Image tools"/"Audio
    tools"/"Video tools" labels) and every tool page's footer (`activeId` given -- excludes
    that tool and labels its OWN category "Other image tools"/"Other audio tools"/"Other
    video tools", since that section no longer holds the complete set). index.html's own
    inline category-rendering script (written when the homepage was first categorized) was
    deleted in favor of calling this shared function too, once a second caller made the
    duplication real rather than coincidental -- same reuse threshold as everywhere else.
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
- **`Haven.strokeHalo()`** in shell.js is the marching-ants dashed-stroke helper shared by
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
  since a centered "no change" value reads more like a normal photo-editing slider.
  **There's no separate "Apply" button** — each slider commits its own adjustment
  automatically via the native `change` event (fires once on mouse release or after a
  keyboard nudge), while `input` (fires on every drag tick) only drives the live preview.
  `change` bakes the current live preview into history as one discrete undo-able step (via
  the same `history`/`historyIndex`/`MAX_HISTORY` pattern as redact/Transform, not yet
  extracted to a shared helper — see below) and resets all three sliders back to 0, since 0
  is a true neutral baseline and the next adjustment should start fresh on top of the last,
  not continue stacking onto wherever the sliders happened to be left. Undo/redo/reset are
  the only way to walk back a change — this was a deliberate simplification the user asked
  for after trying the original separate-Apply-button version.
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
- **`Haven.createCanvasHistory(canvas, ctx, { backBtn, forwardBtn, maxHistory, onRestore })`**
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
- **`Haven.baseName(filename)`** (strips the extension) moved to shell.js, used by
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
- **A round of direct user feedback on Merge and the video-edit tools fixed five more things**:
  - **Every image tool's file loading was missing `img.onerror` entirely**, root-caused from
    a genuine bug report ("image merge is broken, nothing happens when I try to upload an
    image"). An undecodable file (confirmed with a synthetic file reporting an `image/*` MIME
    type but bytes the browser can't actually decode — the same failure mode a real HEIC photo
    from an iPhone would hit on a desktop browser) left `img.onload` never firing and, since
    Merge's UI update was gated on an entire batch finishing (`remaining === 0`), the whole
    upload silently did nothing with zero feedback — not just for the bad file, for the ENTIRE
    batch, since one bad file blocked the UI update for every good file alongside it. Fixed in
    all seven image tools (`redact`, `compress`, `convert`, `transform`, `adjust`, `watermark`,
    `merge`) with an `img.onerror` handler that logs to console and `alert()`s a friendly
    message — the same established pattern Audio Editor/Convert already use for
    `decodeAudioData` failures, just applied to the one place it was missing. Merge's batch
    logic also now settles (and drops just the failed item) instead of hanging forever on one
    bad file in a multi-file batch.
  - **Video Merge got real thumbnails (grabbed via a metadata-probe video, seeked to a
    representative frame rather than the first, which is sometimes blank), and a Format choice
    (WebM/MP4)** — the user had uploaded MP4s and been surprised the tool silently produced
    WebM. MP4 muxing for THIS tool's specific track combination (canvas video + a synthetic
    `AudioContext` destination's audio) was previously confirmed broken via a quick synthetic
    preflight test, but that same preflight turned out to be an unreliable predictor: a short,
    trivial test recording could report success even when the real, longer render still
    produced an unplayable file (confirmed directly — a preflight-passed export still came
    back with `videoWidth`/`videoHeight` of 0 when actually checked). The fix validates the
    ACTUAL rendered output instead of a stand-in for it: attempt the requested format for
    real, check the real blob's `videoWidth`/`height` are nonzero, and if not, re-render (the
    full render, not just a retry) as WebM automatically with a status message explaining why.
    This costs a second full render only in the failure case, which is the honest tradeoff for
    giving the user a real MP4 attempt instead of a silent hardcoded WebM-always choice.
    Thumbnails live on the same clip objects that already get reordered via array splice, so
    drag-reordering moves them for free with no extra code.
  - **Audio Merge got a generic waveform-glyph icon per clip** (the same "something to look
    at" affordance video Merge's real thumbnails give, since audio has no visual frame to grab)
    and **a WAV/MP3 format choice**, matching Audio Convert's own Format fieldset. This made
    **lamejs** (previously single-consumer, `tools/audio-convert/vendor/lame.min.js`) a
    genuinely shared dependency, so it was promoted to a root-level `vendor/lame.min.js` and
    both tools now load it from `/vendor/lame.min.js` — the same "2+ real consumers" reuse
    threshold as every other shared-vs-local call on this site.
  - **`.thumb-btn` and `.thumb` (image/video Merge's up/down/remove icon buttons and preview
    thumbnail) were promoted from three tools' near-identical local `<style>` blocks into
    shell.css** once Video Merge's new thumbnails made `.thumb` a second consumer alongside
    Image Merge (same reuse threshold again). This also fixed two real bugs caught in the same
    pass: **`.file-row` had no `gap`**, so a row's trailing content (a clip's duration text)
    could end up visually flush against the reorder buttons with zero space between them —
    `justify-content:space-between` alone doesn't guarantee a gap when the leading flex child
    already grows to fill all remaining room. And **`.thumb-btn`'s hover/focus rule was
    missing the `:not(:disabled)` guard** every other disabled-aware control on the site
    already has (`.btn`, `.field select`, etc.), so a disabled reorder button (e.g. "move up"
    on the first row) still showed the active-looking hover treatment.
  - **Video Adjust, Transform, and Watermark's plain `<input type=range>` scrubber was
    replaced with a shared custom playback bar** (`Haven.wireVideoControls`, shell.js) after
    the user compared it unfavorably to a real native video player. A true native
    `<video controls>` element was considered and ruled out for Transform and Watermark
    specifically: Transform's crop-drag needs a paused frame to drag a selection box on, and
    both Transform's rotate/flip and Watermark's stamp preview are canvas-drawn specifically
    so the live preview is GUARANTEED to match the exported file pixel-for-pixel (the same
    principle that gave Watermark's `stampWatermark()` and Audio Editor's `buildGraph()` this
    guarantee) — a real `<video controls>` element can't have its frames intercepted and
    redrawn with an overlay/transform without either breaking the drag interaction or
    reintroducing exactly the preview/export mismatch risk this site has deliberately avoided
    elsewhere. Video Adjust alone has no such conflict (a CSS filter could apply directly to
    a real video element), but the same custom bar was used there too for consistency across
    all three tools, per explicit user choice when offered the tradeoff. The bar drives the
    existing hidden `sourceVideo` (play/pause/seek/volume/mute) and calls the tool's own
    `onFrame` callback on every seek AND on every animation frame during real playback (not
    just discrete paused-frame scrubbing as before), so canvas-based live preview — including
    Transform's crop overlay and Watermark's stamp — now updates continuously while the clip
    actually plays. **Every tool using it needs its own `exporting` guard flag**, checked at
    the top of its `onFrame`/render callback: `Haven.recordCanvasFromVideo` drives the same
    `sourceVideo` internally during export (seeking and playing it for real), which would
    otherwise also fire the live-preview callback mid-export — harmless wasted redraws for
    Adjust/Watermark, but a real bug for Transform specifically (reintroducing the exact
    "canvas silently resizes back to full frame, dropping the crop" bug already fixed once
    before, now via a different trigger). `.video-controls`'s range inputs reuse the same
    custom track/thumb recipe as `.field input[type=range]` (selector broadened to cover both)
    rather than duplicating the recipe a second time. **This shipped with a real specificity
    bug the first time**: `.video-controls .volume-slider{width:70px}` looks more specific
    than the shared `.field input[type=range], .video-controls input[type=range]{width:100%}`
    rule, but isn't — `[type=range]` counts as a specificity point the same as a class, so the
    shared rule (`0,2,1`) actually beats a plain two-class selector (`0,2,0`). The volume
    slider silently inherited `width:100%` and overflowed the whole bar; the scrubber (whose
    sizing depends on the same shared rule) got squeezed instead. Fixed by sizing both range
    inputs with the `flex` shorthand instead of `width` (`.video-controls
    input[type=range]:not(.volume-slider){flex:1 1 0%}`, `.video-controls
    .volume-slider{flex:0 0 70px}`) — flex-basis wins over `width` for sizing a flex item
    regardless of which one the cascade picks, so this can't regress the same way again.
- **The shared playback bar was rolled out to Extract Frame, Video Trim, and Video GIF too**,
  replacing their real native `<video controls>` — after direct feedback that Adjust/
  Transform/Watermark's new bar and these three tools' native browser chrome looked
  inconsistent side by side. These three don't have Transform/Watermark's canvas-preview
  constraint (no crop-drag, no live pixel overlay to keep in sync), so native controls would
  have worked fine here technically — but visual consistency across every video tool won out
  over "use native where you technically can." No `onFrame` callback needed for any of the
  three (Extract Frame/Trim/GIF all just read `sourceVideo.currentTime` on demand from a
  button click, they don't redraw a canvas continuously), so `Haven.wireVideoControls` is
  called without one. Also fixed in the same pass: all three (plus Video Adjust/Watermark
  already had it) were missing an actual `border` on their video/canvas box — only
  `border-radius` was set, so the rounded corners showed but no visible frame line, an easy
  gap to miss since `border-radius` alone still looks *slightly* different from a square box
  and reads as "probably fine" at a glance.
- **Video Transform was still missing that same border** even after the above pass, for a
  different reason: its preview is a stacked `#canvasStack` (previewCanvas + overlay, the
  overlay positioned absolutely on top for the crop selection), and the border had been left
  off `#canvasStack` entirely rather than just misplaced on the wrong element. Putting the
  border on `previewCanvas` alone would sit a layer beneath the overlay instead of framing
  both, so it's on `#canvasStack.active` instead — one box around the whole stack.
- **Video Merge (and Audio Merge, matching it) had a real "big empty space" problem**: the
  right-hand preview area showed nothing at all once clips were added — the dropzone hides,
  and the export canvas/video stay invisible until export actually runs, so there was
  genuinely nothing to look at. Fixed by making each file-row clickable (reusing the
  `.file-row.active` pattern Watermark's image list already established) to preview that clip
  through the same shared playback bar, auto-selecting the first clip on load and
  auto-reselecting a remaining clip if the previewed one gets removed or fails to decode. This
  preview is a SEPARATE `<video>`/`<audio>` element from the one export uses internally
  (`previewVideo`/`previewAudio` vs. the existing hidden `sourceVideo`), specifically so
  clicking around to preview clips can never interfere with an in-progress export the way
  sharing one element would risk. Audio Merge's clips only ever stored a decoded `AudioBuffer`
  before (needed for the actual merge render) with no separate object URL kept for playback —
  added one purely for the `<audio>` preview, since `decodeAudioData` doesn't give you
  something an `<audio>` element can play directly. `Haven.wireVideoControls` needed no
  changes to work here despite its name: it's built entirely on the standard
  `HTMLMediaElement` API (`play`/`pause`/`currentTime`/`duration`/`volume`/`muted`), which
  `<audio>` and `<video>` both implement identically, so the same helper drives both. The
  class is still named `.video-controls` / the function `wireVideoControls` even though it
  now also serves an audio-only tool — a `.media-controls` rename would be the more accurate
  name but wasn't done as part of this fix, to avoid an unrelated rename touching every file
  that already uses it; worth doing in a future cleanup pass if asked.
- **Image tool URLs were migrated to match their already-"Image "-prefixed display names**
  (`tools/adjust/` → `tools/image-adjust/`, and the same for compress/convert/merge/redact/
  transform/watermark), reversing the earlier deliberate "display-name only, not a URL
  migration" call — the user asked for the follow-through once the mismatch between the
  prefixed name and the un-prefixed URL read as inconsistent. Folders were renamed with
  `git mv` to preserve history; each entry's `id` in `TOOLS` (shell.js) was renamed to match
  its new folder so `activeId` and the URL stay in sync, same as every audio/video tool's id
  already matches its own folder; `sitemap.xml` was updated to the new paths. Since the last
  deployed commit at the time of this rename still serves the OLD paths live, `.htaccess`
  also got seven `RewriteRule ... [R=301,L]` redirects (old path → new path, matching with or
  without a trailing slash) so existing links, bookmarks, and any search index entries for
  `/tools/adjust` etc. keep working instead of 404ing once this is deployed. **Not verifiable
  locally** (same as every other `.htaccess` change — the local dev server isn't Apache) —
  confirm the redirects actually fire on the real DreamHost deploy, not just by reasoning
  about the rules.
- **Contact email is no longer printed as plain text on privacy/terms** — `Haven.renderContactEmail(el)`
  (shell.js) builds the `mailto:` link at runtime from a reversed string, so a bot scraping raw
  page source won't find a bare `user@domain` to harvest. Real visitors still get a normal
  clickable link; this doesn't defend against a scraper that actually executes JS, but that
  covers the common case (regex/text scrapers) with zero server-side involvement, matching the
  site's "everything client-side" approach.
- **Ran the Vercel Web Interface Guidelines checklist against the site and fixed what applied**:
  `color-scheme:light` added to `:root` (site has no dark theme, so this stops the browser from
  guessing and mismatching native control chrome under a dark OS preference — not a first step
  toward an actual dark theme); `<meta name="theme-color" content="#FBF8FF">` added to every
  page; `font-variant-numeric:tabular-nums` added to the stat readouts (`--sent`/`--local`/
  `.stat-value`) and every video/audio time display (`.video-time`, both tool pages' own local
  `.time-readout`) so digits don't jiggle width as they change; `text-wrap:balance` added to
  `.hero h1` and `.tool-title`. Image/Video/Audio Merge's "Clear all" now confirms first
  (`Remove all N clips/images from this list?`) since it was a destructive action with no
  confirmation — mirrors real file count and singular/plural correctly. Guideline items that
  didn't apply here: no real forms (login/email/codes) exist to check autocomplete/spellcheck
  against; no list on the site gets anywhere near the 50+ items virtualization threshold; fonts
  are already self-hosted so there's no CDN to preconnect to.
- **Basic backlink/share prep**: every page got a self-referencing `<link rel="canonical">`
  (no duplicate-URL issue exists today, but it's standard practice and cheap insurance if one
  ever does) and a shared `og-image.jpg` (1200×630, root of the site) plus
  `og:image`/`og:image:width`/`og:image:height`/`twitter:card` meta tags, so a link shared to
  Reddit/HN/Twitter/Slack shows a real branded preview card instead of nothing. The card is
  ONE shared image for the whole site, not per-tool — a reasonable v1, per-tool cards would be
  a nicer but bigger follow-up. **How the card was made**: drawn programmatically on an
  HTML5 canvas (same `--accent`/`--pink-soft`/`--sky-soft` tokens and Plex Mono as the rest of
  the site) and exported as JPEG, not a literal screenshot — the Browser pane wasn't visible in
  this session, so `computer{screenshot}` couldn't be used; canvas `toDataURL()` sidesteps that
  by returning pixel data directly through JS, no compositing/pane-visibility needed. PNG
  export was ~890KB (too large to move through a single tool response); JPEG at quality 0.85
  compressed the same flat-color/gradient image down to ~40KB, which is what shipped.
- **`og-image.jpg` was redrawn once already**, after direct user feedback on the first version:
  the three category chips (image/audio/video) originally used the same pink/peach/sky colors
  as the homepage's own tint cycle, but read as a flat purple-outlined box rather than matching
  the site's actual nav-card/sticker look -- redrawn to reuse the real `tint-pink`/`tint-mint`/
  `tint-sky` recipe (tinted gradient fill, colored border, colored text, hard offset shadow) and
  reordered to pink → mint → blue specifically, not the homepage's own pink → peach → sky
  category-tint order. The wordmark's `>` prompt also rendered visibly darker than the rest of
  "haven toolbox" in the first version -- a bug in the canvas draw code (not a real style
  difference; both are `--accent` with the same `--shadow-color` text-shadow in the live site),
  fixed by drawing the whole wordmark through one shared helper instead of drawing the prompt
  separately.
- **Credits was folded into a new, fuller About page** (`about/index.html`, replacing
  `credits/index.html`) -- the user felt a page that was just three short paragraphs of credits
  didn't earn being its own destination. About keeps all of Credits' original content (Fonts,
  Outside code, Why so few dependencies) and adds a new opening section ("Why it's built this
  way") explaining the actual client-side mechanism (Canvas API / Web Audio API / MediaRecorder)
  behind the site's core promise, something the homepage's own about-section only asserts in
  one sentence without elaborating. The footer's "Credits" link is now "About"
  (`Haven.renderSiteFooter` in shell.js); `sitemap.xml` points at `/about`; a `RewriteRule` in
  `.htaccess` 301s the old `/credits` path to `/about` so existing links/bookmarks/search index
  entries don't 404 (same pattern as the earlier image-tool URL migration) -- **not verifiable
  locally**, same caveat as every other `.htaccess` change in this file.
- **About's layout was adjusted twice more after direct feedback**: its separate "Fonts" and
  "Outside code" sections read as arbitrarily split, so they're now one merged "Credits"
  section covering the font, the framework-free approach, and both third-party libraries in one
  paragraph. The footer link order also changed to About/Privacy/Terms (was Privacy/Terms/
  About) -- About leads now since it's the more general, more likely first stop of the three.
  Both changes are in `renderSiteFooter` (shell.js) and `about/index.html` only.
- **`.hero h1` and `.tool-title` were both sized up** (1.125rem → 2rem for `.hero h1`; the old
  15px `--font-size-base` → 1.25rem for `.tool-title`) after the user flagged every page's main
  heading as reading too small -- `.hero h1` was previously smaller than the wordmark's own
  1.25rem, so a page's actual h1 read as less prominent than the logo above it, and
  `.tool-title` was the same size as ordinary body text, giving tool pages no real heading
  hierarchy at all. Verified `.tool-title` still fits on one line at the new size inside the
  240px toolbar column for the longest tool names (Image Watermark, Video Watermark, Video
  Transform) before shipping -- a font-size bump on a fixed-width column risks wrapping ugly,
  so this was checked, not assumed.
- **About's "Why it's built this way" section got a real rewrite**, after the user pointed out
  the original just asserted the "Sent to server" counter stays at 0 B with no way for a
  visitor to tell that from a hardcoded "0" someone typed in. It's true, though, and
  checkable: grepping this whole codebase confirms nothing ever writes to `.stat-sent` --
  there's no code path anywhere that could move it off 0 B, since no tool ever makes a network
  request with file data. The rewrite explains this mechanism instead of just asserting the
  number (no code path exists that could send a file, unlike the "Processed locally" counter,
  which DOES move -- `Haven.setLocalBytes()` reads the real loaded file's own `.size` from the
  browser's File API) and gives a stronger, visitor-runnable check than watching a static
  number: open dev tools' Network tab and use any tool, no request fires.
- **Credits' wording was also trimmed** -- it repeated "hosted right here" once per item (font,
  then each of the two libraries), which read as padding once pointed out. Now states once,
  up front, that everything on the site is self-hosted, then just lists the three dependencies
  and their licenses without repeating the same justification three times.
- **`.hero h1`'s 2rem size (from the sizing-up pass above) was one step too far** -- the user
  asked to bring it back down closer to Calcugator's own hero h1 (a sibling site, local at
  `../Calcugator/`), which uses `1.4rem`. Haven's `.hero h1` now matches that exact value;
  `.tool-title` (1.25rem, sized up in the same earlier pass) wasn't touched, since only the
  hero was called out as too big. **Verifying this locally hit a real caching trap**: Python's
  `http.server` sends no `Cache-Control` header, so the Browser pane's own HTTP cache served a
  stale `shell.css` across multiple reloads and even a fresh tab, silently showing the OLD
  font-size no matter how the page was reloaded -- `curl` against the same URL correctly showed
  the new value the whole time, which is what exposed the mismatch as a caching artifact rather
  than a real bug. Confirmed by fetching the stylesheet from within the page with
  `{cache:'no-store'}` (returned the new value) versus a plain `fetch()` (returned the old one).
  If a future local-preview check ever shows a CSS/JS edit "not taking effect" against this
  same `python -m http.server` setup, suspect this caching behavior before suspecting the edit
  itself -- swap in a cache-busted `<link>`/`<script src>` (or just append `?v=` to the URL) to
  get a real read.
- **`shell.css`, `shell.js`, and every icon/OG asset (`favicon.svg`, `favicon-32x32.png`,
  `favicon-16x16.png`, `favicon.ico`, `apple-touch-icon.png`, `og-image.jpg`) now carry
  `?v=1` on every reference, across all 25 pages.** None of these had any cache-busting
  before this was added (2026-08-02) -- unlike ydnim.com, which already versioned its CSS/JS
  the whole time. That gap meant an edit to `shell.css`/`shell.js` was invisible to a
  returning visitor's browser for up to 30 days (DreamHost's default asset `Cache-Control`),
  with no way to force a refresh short of the visitor clearing their browser cache entirely --
  the likely explanation for a real report of a mobile Chrome session showing days-old
  content across several fresh reopens. **Bump the `?v=` number on whichever specific file(s)
  actually changed whenever editing any of these** (same convention ydnim.com already used
  for its own CSS/JS) -- fonts are deliberately left unversioned, since this site already
  gives fonts a new filename whenever the font itself changes, so they don't have this
  staleness risk the same way.
- **A second full web-design-guidelines audit (post-About-page) found one real, fixable gap**:
  all 6 video tools' `#exportStatus` text (goes "Preparing…" → "Rendering…" → "Done."/an error,
  during a real multi-second export) had no `aria-live`, so a screen reader user got zero
  announcement as it changed -- confirmed via a sitewide grep that `aria-live` didn't appear
  anywhere at all before this. Fixed with `aria-live="polite"` on all 6
  (video-adjust/merge/to-gif/transform/trim/watermark). **A second gap was found but NOT
  auto-fixed, left as a suggestion instead**: no tool anywhere warns before navigating away
  with unsaved work (`beforeunload` is unused sitewide), even though several tools hold real
  in-progress state that'd be silently lost (redact/transform/adjust/watermark's undo history,
  merge's whole clip list). Unlike the `aria-live` fix, this changes real, visible browser
  behavior (a native "leave site?" confirmation) on every affected page, and arguably isn't
  worth it for a trivial tool like Extract Frame -- a judgment call left for the user rather
  than applied unprompted.
- **A skip link was added site-wide**, another explicit guideline item ("include skip link for
  main content") that was missing everywhere -- confirmed via grep, zero hits for `skip-link`
  or `#main` before this. Implemented once, centrally, in `Haven.renderHeader` (shell.js)
  rather than touching all 21 pages' markup: it finds the page's own `<main>`, gives it
  `id="main-content"` if it doesn't already have one, and inserts a real `<a href="#main-
  content" class="skip-link">` immediately before the header element (the first thing in
  `<body>` on every page already). `.skip-link` in shell.css sits `position:fixed` off-screen
  via `transform:translateY(-80px)` and slides to `translateY(0)` on `:focus` -- transform
  only, not `top`/`left`, matching the animation guideline this same audit pass was checking
  against. Verified live: Tab from a fresh page load focuses it first, confirmed by checking
  `document.activeElement` directly (not just visually) since the Browser pane wasn't
  compositing screenshots in this session; checked on both a plain `<main>` page (homepage)
  and a `<main class="tool-main">` tool page to confirm the id-assignment logic doesn't
  clobber the existing class either way.
- **The footer's About/Privacy/Terms links now mark the current page** with
  `aria-current="page"`, set in `renderSiteFooter` (shell.js) by comparing the last segment of
  `location.pathname` against each link's own id -- works identically whether the path has a
  trailing slash or not (local `python -m http.server` and the live Apache `.htaccess` rewrite
  serve it differently), verified on both. `.footer-links a[aria-current="page"]` in shell.css
  gives it the same accent-color/pink-vivid-underline treatment `:hover`/`:focus-visible`
  already use, permanently, so it's visible at a glance which of the three you're already on,
  not just exposed to assistive tech. This wasn't a guideline-checklist item specifically, it
  came out of the same "how's site navigation" pass -- three identical links with zero
  indication of which one you're currently reading was a real, if minor, gap.
- **The previously-flagged `beforeunload` suggestion was implemented, once confirmed** --
  `Haven.warnBeforeUnload(isDirty)` (shell.js) attaches one `beforeunload` listener that calls
  `isDirty()` live on every unload attempt, so a tool's dirty state can flip clean right after a
  download without re-registering anything. Wired into the 7 tools that actually hold real,
  non-trivial state a visitor would be upset to lose: the 4 canvas-history tools (redact,
  transform, adjust, watermark) and the 3 list-based merge tools (image/audio/video-merge) --
  deliberately NOT the other 10 (compress/convert have no undo history, a single loaded file is
  trivial to re-pick; the trim/GIF/extract video tools just re-scrub a still-present source
  file), matching the exact scope already described when this was first flagged as a
  suggestion rather than auto-applied.
  - **Canvas-history tools**: `canvasHistory.commit` is monkey-patched once, right where each
    tool creates its `canvasHistory`, to flip a local `downloaded` flag back to `false` --
    every existing `commit()` call site across the file (stroke commits, slider `change`
    commits, Apply-watermark, etc.) gets this dirty-tracking for free with zero changes to
    those call sites themselves. `downloaded` flips back to `true` in the download handler.
    Dirty = `canvasHistory.canUndo() && !downloaded`. Watermark is the one exception -- it
    holds one `canvasHistory` PER loaded image, so `downloaded` lives on each image's own
    entry object instead of one shared variable, and the dirty check is
    `images.some(entry => entry.canvasHistory.canUndo() && !entry.downloaded)` -- any one
    image with an undownloaded edit is enough to warn, not just the currently active one.
  - **Merge tools**: no undo history exists here, so dirty tracking is simpler -- a plain
    `downloaded` flag reset to `false` at each list-mutation site (add/reorder/remove) and set
    to `true` right after the actual download/export fires. Image Merge already had a
    `currentBlob` cache (the live merged preview) to piggyback on; Audio/Video Merge merge
    fresh on click with no such cache, so their flag is wired directly at each mutation call
    site instead. Dirty = `clips.length >= 2 && !downloaded` (Image Merge additionally checks
    `currentBlob` is non-null, since a merge can still be mid-encode).
  - **Verified live, not just by reading the code**: loaded a synthetic canvas-generated image
    via a real `DataTransfer`-backed file input change event (the Browser pane couldn't
    composite screenshots this session, so `computer{left_click_drag}` wasn't available --
    dispatched real `mousedown`/`mousemove`/`mouseup` MouseEvents at the canvas's own
    `getBoundingClientRect()` coordinates instead, which the tools' own listeners can't tell
    apart from real input). Confirmed, per tool tested (redact via mouse-drag, adjust via a
    slider's `change` event, image-merge via a 2-file batch): dispatching a synthetic
    `beforeunload` event is NOT prevented on fresh load, IS prevented after the edit/merge,
    and goes back to NOT prevented immediately after clicking Download -- the full dirty →
    clean lifecycle, not just "the listener exists."
- **Video Transform's crop-drag had a real, user-reported bug**: dragging out a crop area
  left a smeared trail of every previous frame's rectangle instead of showing just the current
  one, worse the longer the drag went. Root cause: `Haven.strokeHalo()`'s contract requires the
  caller's `pathFn` callback to call `octx.beginPath()` itself before adding a shape (`ctx.rect()`
  appends to the canvas's current path rather than replacing it, and `beginPath()` is the only
  thing that resets that path -- `clearRect()` only clears pixels, it does NOT touch the current
  path). Image Transform's and Redact's own `pathFn` callbacks already call `beginPath()`
  correctly; Video Transform's two call sites (the settled-crop overlay and the live drag
  preview) never did, so every `strokeHalo()` call kept re-stroking the ENTIRE accumulated path
  -- all its own rects, from every prior call since page load -- immediately after each
  `clearRect()`, which is what made the trail visible despite clearing genuinely happening
  every time. Fixed by adding `octx.beginPath()` to both call sites. **Root-caused and verified
  with real instrumentation, not just code reading**: monkey-patched `clearRect`/`stroke` to
  count calls (confirmed clears were firing correctly, ruling out that theory), then sampled
  actual overlay pixel alpha at a point that should be transparent mid-drag but wasn't --
  confirmed 0 leftover pixels there after the fix, across a 40-step rapid-fire drag sequence
  that reliably reproduced the bug before it.
- **Video Transform was then brought to full control parity with Image Transform**, per direct
  user request ("they're the same exact tool just with different media"): the Crop fieldset
  gained the same ratio presets (Free/Square/Wide+portrait-toggle/Standard+portrait-toggle),
  custom width/height fields with steppers + "Set crop size" button, and the 9-button quick
  position grid -- all ported near-verbatim from Image Transform, since `.modes`/`.position-grid`/
  `.field-unit`/`.stepper` were already generic shell.css classes. A new Resize fieldset
  (exact width/height + lock-aspect-ratio + steppers) replaced the old "Scale" percentage
  slider entirely, matching Image Transform's exact-pixel resize instead of a vague %.
  - **The underlying architecture is genuinely different and that difference was preserved,
    not papered over**: Image Transform commits each edit destructively with full undo/redo
    history; Video Transform has no history at all -- crop/rotate/flip/resize stay live,
    non-destructive settings applied only at export time (`transformedDims()`/`outputDims()`).
    So there's no "Apply crop"/"Apply resize" step here (unlike Image Transform) -- setting a
    crop (drag, position button, or custom size) updates `crop` immediately, and Rotate/flip/
    Resize already applied immediately before this pass too. "Same options," not "same commit
    model."
  - **Crop coordinates live in `transformedDims()` space (post rotate/flip/resize, pre-crop)**,
    which changes whenever rotation or resize changes -- unlike Image Transform, where crop
    coordinates are just canvas pixels that don't move under later edits. This means an existing
    crop becomes stale (measured against a frame size that no longer exists) if rotation or
    resize changes after it's set. Handled by clearing `crop` in both the rotate-button handler
    and the resize width/height `input` handlers, and resetting the crop width/height fields
    back to the new full-frame size (`resetCropSizeFieldsToFull()`) so the fields don't keep
    showing a stale size after the crop itself silently cleared -- this second half was a real
    bug caught only by directly sampling overlay pixel alpha after a resize (the fields still
    showed the old crop's dimensions even though the crop variable itself was correctly `null`
    and the overlay was genuinely empty). Flip does NOT clear crop, since flipping doesn't
    change frame dimensions -- only rotation and resize invalidate crop coordinates.
  - **Rotation resets the Resize fields to the new (rotation-swapped) native size**, discarding
    any custom resize typed for the old orientation -- a 90°/270° rotation swaps which side is
    longer, so old width/height numbers wouldn't make sense in the new orientation anyway.
  - **`previewCanvas` gained `tabindex="0"` and the same arrow-key nudge behavior** (5px, 1px
    with Shift) as Image Transform's canvas, focusing itself after a drag, position click, or
    "Set crop size" so nudging works immediately with no extra click -- previously Video
    Transform's canvas wasn't keyboard-focusable at all.
  - **The about-section and FAQ copy were updated to say "resize" instead of "scale"**
    throughout (visible text AND the matching FAQPage JSON-LD), plus a new sentence/FAQ note
    that rotating or resizing after setting a crop clears it, so this behavior is documented
    rather than left as a silent surprise.
  - **Verified live end-to-end**, not just read: loaded a synthetic video via a real
    `DataTransfer`-backed file input change event, then for each feature confirmed by direct
    state/pixel inspection (not assumed from code reading) -- Square ratio correctly constrained
    a 140×50 drag down to 50×50; the position grid reused that same 50×50 size when repositioning;
    custom-size fields + stepper produced the expected 101×80; resize-with-lock-aspect produced
    an exact 160×120 from a 160-width input; rotating 90° correctly swapped 320×240 to 240×320
    and reset both the crop and resize fields to match; resizing after setting a crop left the
    overlay canvas with zero non-transparent pixels (crop genuinely cleared, not just visually);
    arrow-key nudge moved a crop's left edge by exactly 5px (confirmed via alpha sampling at the
    boundary, before/after). **The export hang seen while testing was ruled out as a pre-existing
    environment artifact, not a regression**: the identical hang was reproduced on Video Trim (a
    tool untouched by this change) with the same synthetic ffmpeg-generated test clip and the
    same automated-event testing approach, confirming it's specific to this testing environment
    (likely background-tab throttling of the `requestAnimationFrame`-driven recording loop
    during automated, non-genuinely-focused interaction) rather than anything this change broke.
- **Per-tool OG share images replaced the single shared card**, per direct user request after
  it was flagged as an optional polish item. Each of the 17 tool pages now has its own
  `og-image.jpg` (1200×630, saved alongside that tool's own `index.html`, e.g.
  `tools/image-adjust/og-image.jpg`), reusing that tool's own nav-card tint (pink/peach/lemon/
  mint/sky/purple, same values as `TOOLS` in shell.js) so a shared link visually matches the
  card you'd click on the homepage. Layout: the small sitewide wordmark up top (unchanged from
  the shared card), then one big nav-card-style rounded panel below holding a
  "image/audio/video tool" eyebrow label, the tool's own name, its one-line description, and
  the standard "nothing you use here ever leaves your browser" line -- all drawn the same
  programmatic-canvas way as the original shared card (see the earlier "Basic backlink/share
  prep" entry above for why canvas instead of a real screenshot). The homepage, About, Privacy,
  and Terms pages deliberately kept the original shared `og-image.jpg` at the site root --
  they aren't tools, so a per-tool card doesn't apply to them.
  - **Generated all 17 in one browser session**: one `TOOLS`-driven loop drew all 17 canvases
    and stashed each as a data URL on `window`, then each was extracted and decoded to its own
    file via the same base64-JSON-then-Python-decode path as the original shared card. A mid-
    task tool failure reset the Browser pane entirely (lost the in-memory canvases), but 15 of
    17 extractions had already round-tripped through auto-saved tool-result files on disk by
    that point, so only 2 needed regenerating after the reset -- nothing already-extracted was
    lost.
  - **Meta tag update was a single scripted sed pass** across all 17 `tools/*/index.html` files,
    rewriting `og:image` from the shared root path to each tool's own `tools/<id>/og-image.jpg`
    path -- verified after with a grep count (17 pages on their own image, 0 remaining on the
    shared one).
- **A cleanup pass over shell.css/shell.js and every tool page's local `<style>`/inline
  `<script>` found five real, genuine (not coincidental) duplicates, all promoted to the
  shared files**:
  - `.lock-row` (Resize's lock-aspect-ratio row) and `.ratio-row`/`.ratio-row .mode-btn`/
    `.ratio-row .orientation-btn` (the Crop ratio-preset + portrait-toggle pairing) were
    declared identically in both Image Transform's and Video Transform's own local `<style>`
    blocks -- Video Transform's own comment even said "Same recipe as image-transform's own,"
    confirming it was a known, deliberate copy rather than an accident. Moved to shell.css
    next to `.position-grid`; each tool's local block keeps only what's still genuinely its
    own (`#canvas`/`#previewCanvas` cursor rules, image-transform's still-single-use
    `.rotate-row`).
  - `#sourceVideo{display:none;}` (hides the raw decode-only source video for tools whose
    live preview draws through a canvas instead) was identical across Video Adjust,
    Transform, Watermark, and Merge -- 4 copies. The different, more complete
    `#sourceVideo`/`#sourceVideo.active` recipe used by Extract Frame/Video Trim/Video GIF
    (where the source video itself IS the visible preview) is a genuinely different rule and
    was left local to those three.
  - `#previewCanvas`/`#previewCanvas.active` (the toggleable bordered preview box) was
    identical across Video Adjust, Watermark, and Merge; Merge's own `#previewVideo` used the
    exact same recipe a second time on its `<video>` preview element. Both ids now share one
    rule in shell.css (`#previewCanvas, #previewVideo{...}`). Video Transform's own
    `#previewCanvas{max-width:100%;}` is deliberately simpler (sits inside `#canvasStack`,
    which owns the show/hide) and was left alone.
  - `.time-readout` was declared in Audio Edit, Video Trim, and Video GIF's own local
    `<style>` blocks -- Video Trim's and Video GIF's copies were byte-identical (including
    `font-variant-numeric:tabular-nums`), but Audio Edit's copy was missing that property, a
    real, if minor, inconsistency (its own digits could jiggle width where the other two
    tools' didn't). Consolidating on the complete version and promoting it to shell.css fixed
    that gap as a side effect of removing the duplication, not a separate fix.
  - Two JS time-formatting helpers, each duplicated verbatim across multiple tool pages'
    inline `<script>` blocks, were promoted to shell.js as `Haven.formatClipTime` (one
    decimal place -- Audio Edit, Video Trim, Video GIF's trim/scrub readouts) and
    `Haven.formatDuration` (rounded to the second -- Audio Merge, Video Merge's clip-list
    summaries). Each tool page now does `const formatTime = Haven.formatClipTime;` (or
    `formatDuration`) instead of redefining the function locally, so every existing call site
    (`formatTime(...)`) needed no other changes.
  - Verified live in the browser after each change: computed-style checks confirming the
    promoted CSS rules still apply (`.ratio-row`/`.lock-row` display/gap, `#sourceVideo`/
    `#previewCanvas`/`#previewVideo` display states, `.time-readout`'s tabular-nums), zero
    console errors across all 9 touched tool pages, and a direct call to both
    `Haven.formatDuration`/`Haven.formatClipTime` confirming correct output
    (`formatDuration(125.7) → "2:06"`, `formatClipTime(125.7) → "2:05.7"`). That last check
    hit the same local-server disk-cache quirk noted elsewhere in this file (a stale cached
    `shell.js` briefly made the new functions look missing); confirmed it was purely a test-
    environment artifact, not a real defect, via the same `fetch(..., {cache:'no-store'})`
    workaround already documented for this issue.
  - Everything else checked and found already clean: no dead CSS selectors or JS functions
    (`Haven.TOOLS`/`Haven.CATEGORIES`/`Haven.pickVideoMimeType` are exposed but only used
    internally within shell.js itself -- not literally dead, just not called directly from
    any page, which matches their documented intent), no stale comments referencing removed
    code, no broken markup/selectors from any prior pass.
- **Added an Updates page** (`updates/index.html`) -- a fourth standing footer link alongside
  About/Privacy/Terms (`Haven.renderSiteFooter` in shell.js, ordered About/Updates/Privacy/
  Terms). Content is a hand-curated changelog, newest first, one `.about-section` per dated
  entry (reusing the same panel styling as About's own sections rather than inventing new
  CSS) -- real milestones only (new tools, renames, going live), not every commit or wording
  tweak. Every date was pulled from real project history, not guessed: `git log` for the
  initial 2026-07-17 launch and the 2026-07-22 image-tool addition (both their own commits),
  and this project's own memory files for 2026-07-25 (audio/video tools) and 2026-07-29
  ("haven toolbox" rename) -- both of which shipped and were documented mid-session but only
  got committed later, in the single 2026-07-31 catch-up commit, so `git log` alone would have
  dated them wrong. Deliberately doesn't mention the original "loopback" name the site
  launched under (see the rename history above) -- that's internal history, not something a
  visitor reading a changelog needs. `sitemap.xml` got a matching `/updates` entry at the
  same 0.3 priority as the other three info pages.
- **A follow-up accessibility/responsiveness/SEO audit found and fixed one real bug**: on a
  375px phone, `.video-controls`' scrubber (the seek bar every video tool and Audio Merge
  share) collapsed to 0px width and became completely undraggable -- the two 32px buttons,
  the time label, and the 70px volume slider left no room for it, confirmed by direct
  measurement, not just code reading. Fixed with a `@media (max-width:480px)` rule that hides
  the volume slider under that width (mute stays reachable via the mute button; phones have
  hardware volume anyway), verified afterward to restore a real, nonzero scrubber width.
  Also bumped `.thumb-btn` (Merge's reorder/remove icons) from 22px to 24px to clear WCAG
  2.5.8's touch-target minimum, which the same audit flagged. A base font-size bump (+1px) was
  tried and then reverted per direct request -- `--font-size-base`/`--font-size-small` are
  back to their original 15px/14px, and `--line-height` went from 1.5 to 1.6 instead.
  **Re-verified this didn't disturb the header's precisely-calibrated 28px wavy-edge gap**
  (see Layout rhythm above): that gap is anchored to the header's own border-box bottom edge
  via fixed px margin/padding values, not to the header's rendered height, so it's invariant
  to line-height changes -- confirmed by direct measurement (38.44px on the homepage, 6.44px
  on tool pages, both matching the original design values) rather than just trusting the
  reasoning.
- **A follow-up "run code cleanup" pass over the new Updates page and everything touched by
  that audit found one more real bug**: `<code>/tools/image-adjust</code>` on the Updates page
  rendered in the browser's generic monospace font, not the site's IBM Plex Mono -- confirmed
  via computed style (`code` showed plain `"monospace"` while its parent `<p>` correctly
  showed `"IBM Plex Mono", monospace`). Browsers default `<code>`/`<kbd>`/`<samp>`/`<pre>` to
  their own generic monospace at the user-agent stylesheet level, which wins over an inherited
  `font-family` since it targets the element directly. Fixed with a sitewide `code{font-family:
  inherit;}` rule (this was the first `<code>` element used anywhere on the site) -- verified
  the fix live. Also re-swept for dead CSS selectors (every class in shell.css still has at
  least one real usage) and dead JS functions -- both clean, nothing new to remove.
- **Filters (grayscale/sepia/invert) shipped as a fourth mode inside both Image Adjust and
  Video Adjust**, resolving the long-undecided item above -- same "family of operation"
  consolidation reasoning as Transform/Watermark, not a separate tool. Both use the same
  `ctx.filter` mechanism the sliders already relied on, just appending `grayscale(1)`/
  `sepia(1)`/`invert(1)` to the existing `brightness()/contrast()/saturate()` string, so no new
  rendering approach was introduced.
  - **The two tools' filter buttons behave differently on purpose, matching each tool's own
    existing architecture, not a copy-paste of one into the other.** Image Adjust has real
    undo/redo history (`Haven.createCanvasHistory`), so a filter click there both previews AND
    commits immediately as its own discrete undo-able step -- clicking Grayscale then adjusting
    a slider afterward creates two separate history entries, each independently undoable.
    Video Adjust has no history at all (settings just describe the current live/exported
    state, reset only by the Reset button or a new video loading), so its filter click just
    sets state and re-renders -- no separate "commit" concept needed.
  - **A real design assumption got corrected mid-implementation, caught by live testing rather
    than just reading the code**: the first version's comment claimed a committed filter click
    "resets back to None," modeled on a misremembered version of how the sliders behave. Direct
    pixel-level testing (grayscale a synthetic red pixel, click, undo, redo, combine with a
    slider) showed the filter button actually **stays active** after commit, and this turned
    out to be correct, consistent behavior -- Image Adjust's sliders never reset to 0 after a
    normal commit either (only `onRestore`, fired by undo/redo/reset-image/a new file loading,
    resets everything to neutral). Both sliders and filter selection are absolute state
    measured against the same fixed `sourceCanvas` baseline, which is exactly what lets a later
    slider tweak combine with an already-committed filter instead of silently overwriting it.
    Fixed the stale comment to describe the real behavior instead of chasing the code to match
    a wrong assumption.
  - **Verified live with real pixel checks, not just visual inspection**: a synthetic
    canvas-drawn image (solid color quadrants) loaded via a real `DataTransfer`-backed file
    input event for Image Adjust; a synthetic video recorded via `canvas.captureStream()` +
    `MediaRecorder` for Video Adjust (this project's browser tooling can't screenshot in this
    environment, so pixel sampling via `getImageData` stood in for visual confirmation
    throughout). Confirmed per tool: Grayscale/Sepia/Invert each produce the expected pixel
    transform, undo restores the untouched original, redo restores the filtered result, a
    filter and a slider combine correctly in one rendered frame (grayscale + brightness stayed
    gray but got lighter), and "Choose new image"/Reset both correctly clear the filter
    selection back to "None." Also re-ran the FAQPage JSON-LD verification script from the
    earlier FAQ-expansion pass on both files: visible summary/answer text still matches the
    JSON-LD word-for-word, tag balance holds.
  - **SEO updated across every surface that names the tool's capabilities**, not just the page
    body: both tools' `<title>` was left alone on purpose (already 78 chars, and this project's
    own earlier title-length audit specifically trimmed these same two pages down from 85 chars
    -- adding "& filters" would have undone that). Meta description, `og:description`, and the
    JSON-LD `WebApplication` description all got a filters mention instead (each landed at
    158-159 chars, matching the ~155-160 ceiling used elsewhere on the site); a 5th FAQ entry
    ("Can I combine a filter with the sliders?") was added to each page's visible FAQ and its
    matching `FAQPage` JSON-LD (the earlier "exactly 4" convention was the count at the time
    that pass shipped, not a permanent cap -- a genuinely new capability justifies a 5th).
    `shell.js`'s `TOOLS` entries for `image-adjust`/`video-adjust` also had their nav-card
    `desc` updated to "Brightness, contrast, saturation, and filters" (shown on the homepage
    grid, the "other tools" footer, and as each page's own header tagline) -- checked live that
    the longer text doesn't overflow the nav-card at any width.
- **A full-coverage re-audit of responsiveness, applying a methodology fix from a Calcugator
  (sibling site) session**: that session's own audit had claimed "no new gaps found" and been
  wrong -- it sampled 3 "top of mind" pages and missed that guide pages (a template none of
  the 3 samples used) overflowed at 375px. The fix: a responsiveness pass needs one page from
  every distinct template/layout, not a handful of familiar pages, since a bug can hide
  entirely in the one template that didn't get picked. Applied here as a full sweep across all
  25 Haven pages (every tool, About/Privacy/Terms/Updates, all 3 error pages) at 375px, plus
  loading real content into the templates whose bugs would only show up with data present
  (Image Compress's result panel, Audio Edit's waveform, and the shared `.video-controls` bar
  re-checked on Video Trim specifically, not just Video Merge where the original bug was
  found) -- confirmed the earlier video-controls fix propagates correctly to every consumer,
  not just the one it was fixed on. Also applied that session's second lesson -- tap-target
  size found by direct measurement, not by trusting the CSS -- as a sitewide sweep of every
  button/link/checkbox's real rendered box size, not just the one component (`.thumb-btn`)
  already fixed in an earlier pass.
  - **Two real, previously-uncaught WCAG 2.5.8 gaps found, both fixed**: the site-wide footer
    links (`.footer-links a` -- About/Updates/Privacy/Terms, present on every single page)
    measured 22px tall, and the crop/resize "Lock aspect ratio" `.lock-row` checkbox+label (on
    both Image Transform and Video Transform) measured 22px tall too -- both are the exact
    same root cause as Calcugator's own footer-link/breadcrumb finding: text sized purely by
    `font-size * line-height` with no padding to clear the 24px minimum.
  - **The footer-link fix needed more care than a flat padding bump**, since `.footer-links a`
    already carries the site's wavy-underline mask pseudo-elements (`::before`/`::after`,
    positioned `bottom:-4px` off the link's own padding-box edge -- shared with `.wordmark a`,
    which was NOT touched). Added `padding:2px 0; margin:-2px 0` scoped to `.footer-links a`
    only -- the negative margin cancels padding's contribution to the flex row's own height,
    so the footer's visual rhythm doesn't shift, while the link's own hit-box genuinely grows.
    Since the padding-box's bottom edge moved 2px further down, `.footer-links a::before,
    .footer-links a::after` got a `bottom:-2px` override (later in the cascade, same
    specificity as the shared rule, so source order decides) to keep the underline anchored
    under the text instead of drifting down with the taller box. Verified live, not just by
    the math: link height now 26px (was 22px), but `.footer-links`' own row height measured
    unchanged at 22.39px before and after, confirming the negative margin genuinely absorbed
    the layout impact rather than just looking right by coincidence.
  - **`.lock-row` needed no such compensation** -- it has no pseudo-element position math to
    preserve, so a plain `min-height:24px` was enough (verified: renders at exactly 24px now).
  - Verified clean afterward: a full re-sweep of every page's small-target list is empty except
    the 16px checkbox `<input>` itself, which is expected and correct -- its real WCAG target
    is the whole `.lock-row` label wrapping it (confirmed via `closest('label')`), not the
    checkbox glyph alone, matching how form checkbox+label pairs are conventionally exempted.
- **Prose audit (Vercel Writing Guidelines) found two sitewide style choices that conflict
  with the fetched guideline, plus one real banned-word slip, fixed all three since asked to
  "fix all"**: straight quotes/apostrophes everywhere (guideline wants curly), " -- " as the
  dominant clause-joiner in every tool's about-section/FAQ copy (guideline bans dashes as
  punctuation), and terms' meta description said "simple, short, and easy to understand"
  (banned marketing words -- fixed to "written in plain language instead of legalese").
  - **Dashes**: ~60 visible-prose instances (about-sections, FAQ, meta descriptions, one
    exportStatus message) rewritten to periods/colons/commas/rephrasing, each judged per
    sentence -- code comments deliberately left untouched (internal, not user-facing). ~29
    of these were the mechanical "Yes -- X"/"No -- X" FAQ-answer-opener pattern, handled with
    a scripted regex pass; the rest needed individual rewriting. Every rewrite was mirrored
    into the matching FAQPage JSON-LD text so the word-for-word match this project already
    verifies didn't break.
  - **Curly quotes**: converted sitewide via a PowerShell script (this session's Python
    install turned out broken mid-task -- switched tools rather than fight it) that only
    smart-quotes text NODES, splitting on `<[^>]+>` first so nested tag markup (`<a href="...">`,
    `<time datetime="...">`) is never touched -- an earlier draft of this script naively ran
    quote-conversion across raw HTML including attribute delimiters, which would have broken
    every link's `href`; caught and fixed before running it for real. JSON-LD text was
    converted the same text-level way (not via parse/reserialize, to avoid reformatting the
    file) and re-validated as parseable JSON afterward.
  - **Verified, not assumed**: every JSON-LD block still parses as valid JSON post-conversion,
    every FAQPage Q&A still matches its visible `<summary>`/`<p>` text word-for-word (script
    re-run after the fact, zero mismatches across all 17 tool pages), tag balance holds
    sitewide, and live-browser spot checks on the two pages with in-prose links (Audio Edit's
    LUFS link, Video GIF's 1987-GIF link) confirmed both `href`s survived intact.
- **A new "Documents" category shipped (2026-08-07), plus 4 more video tools** — prompted by
  Mindy pointing at two competitor sites (toolsbox.lovable.app, freetoolbox.site) whose
  "Documents"/"Text & OCR" categories were closer to what she'd originally meant by the
  earlier "text tools" idea (see the `project_loopback_name_conflict`-adjacent PDF-editor
  conversation from the same session — that idea was explicitly spun off as a SEPARATE app in
  a different chat; this Documents category is deliberately just simple one-shot PDF/OCR
  utilities in Haven itself, not a competing full editor). Scoped down through explicit
  back-and-forth to: skip document-conversion-to-Word/Excel/PPT (still too heavy, matches the
  original scoped-out call), skip PDF Compress for this round (real compression means
  re-encoding embedded images, comparable effort to the hand-rolled PNG encoder), and land on
  4 tools: **Document Merge** (combine PDFs), **Document Organize** (reorder/rotate/delete/
  extract pages), **Document Convert** (PDF↔JPG/PNG), **Document OCR** (extract text from an
  image or scanned PDF). Video got 4 more: **Video Speed**, **Video Volume**, **Video
  Subtitles** (burn in plain-text captions, evenly spaced across the clip -- no .srt/.vtt
  parsing), **Video Strip** (pull just the audio track out).
  - **Three new vendored libraries**, researched and size/license-checked before adopting
    (same discipline as the UPNG.js lesson): **pdf-lib** (MIT, ~525KB) for creating/merging/
    rotating/embedding into PDFs, **pdf.js** (Apache 2.0, ~320KB + a ~1.1MB worker) for
    rendering PDF pages to canvas, both promoted straight to the root `vendor/` folder since
    3+ document tools need them from the start. **tesseract.js** (Apache 2.0) is Document
    OCR's alone so far (single consumer), vendored at `tools/document-ocr/vendor/`: the JS
    wrapper (~67KB), its worker (~124KB), the core WASM build (~3.9MB, wasm binary inlined as
    base64 -- confirmed via grep that the file is genuinely self-contained, no separate
    `.wasm` fetch needed), and the English language data (`eng.traineddata.gz`, the "fast"
    variant at ~2MB rather than the ~12.8MB "best" variant -- a real accuracy/size tradeoff,
    fine for the kind of clean screenshots/scans this tool mostly sees). None of these load on
    every page -- each is scoped to just the tool(s) that need it, same reuse-threshold
    principle as lamejs/gif.js.
  - **Tesseract's worker hit the exact root-absolute-path lesson this file already documents
    for gif.js's worker, but worse**: a plain root-relative path (`/tools/document-ocr/vendor/
    tesseract-worker.min.js`) still failed with `Failed to execute 'importScripts' ... URL is
    invalid`, because tesseract.js's worker is spun up from a `blob:` URL wrapper, and
    `importScripts` inside that blob context can't resolve a root-relative path against any
    sensible base. The fix that actually worked: build a fully-qualified absolute URL with
    `new URL('vendor/tesseract-worker.min.js', location.href).href` (same for `corePath`/
    `langPath`) before passing it to `Tesseract.createWorker()`. Verified live end-to-end
    after the fix: a synthetic canvas-drawn "HELLO WORLD" image OCR'd back to the exact string
    `HELLO WORLD`, and a synthetic PDF page OCR'd back to `PDF PAGE TEXT`.
  - **pdf.js's `page.render()` could not be pixel-verified live in this session** -- this
    testing environment's Browser pane reports `document.hidden === true` (confirmed
    directly), and `page.render()` never resolved even after several seconds, the same class
    of background-tab rAF-throttling artifact already documented above for MediaRecorder-
    driven video export. Worked around for testing purposes by monkey-patching the
    `PDFPageProxy` prototype's `render()` method to paint a flat color synchronously instead,
    which let every SURROUNDING piece of logic (page counting, thumbnail grid wiring,
    export-button click handling, the resulting PDF/image byte output) get verified for real.
    Trusted pdf.js's own `render()` correctness on reputation (it's Mozilla's own PDF-viewer
    rendering code) rather than as something proven in this specific session -- flag this
    explicitly if a real visitor ever reports a blank thumbnail or blank exported page image.
  - **Document Organize's page grid and Document Convert's page grid share one `#pageGrid`/
    `.page-card`/`.page-thumb-wrap`/`.page-num` recipe in shell.css** -- both tools render one
    card per PDF page, so this was promoted immediately (2nd consumer) rather than starting
    local, same pattern as `.clip-icon` (Audio Merge → also Document Merge, promoted the same
    way once it had a second consumer). Organize's own extras (`.removed`/`.selected` state,
    the multi-button action row) stay in its own local `<style>` block.
  - **Document Organize's "Download PDF" vs. "Extract selected pages" split was a deliberate
    design choice**, not just two buttons for the sake of it: Download exports the WHOLE
    working document (current order, rotations applied, removed pages excluded), while Extract
    builds an entirely separate new file from just the checked pages -- covers the "split a
    PDF" use case (pull a few pages out without disturbing the rest) without needing a second,
    more complex UI mode. Verified live: a synthetic 4-page PDF, after one page rotated 90°,
    one page removed, and a reorder, produced a correct 3-page Download (`rotations=0,90,0`)
    and a correct 2-page Extract matching exactly the two checked pages.
  - **Video Volume could NOT reuse `Haven.recordCanvasFromVideo` as-is**, since that helper
    passes the source video's audio track straight through with no gain step. A real bug was
    caught and fixed BEFORE shipping, not after: the first draft routed audio through
    `audioCtx.createMediaElementSource(video)`, which permanently claims an
    `HTMLMediaElement`'s own audio output the first time it's called -- meaning the live
    preview player would go silently mute forever after the very first export, since there's
    no way to release that claim short of replacing the whole `<video>` element. Fixed by
    tapping a COPY of the audio via `video.captureStream().getAudioTracks()` fed into
    `audioCtx.createMediaStreamSource()` instead (the same "copy, don't claim" principle
    `recordCanvasFromVideo` already uses for its own passthrough elsewhere) -- this keeps the
    element's native audio routing untouched. This custom recording function stays local to
    Video Volume's own script rather than folded into the shared helper, since it's the only
    tool that needs a gain step in the export chain right now.
  - **Video Strip deliberately skips the canvas/MediaRecorder pipeline entirely** -- since it
    only needs the audio, it reads the uploaded file directly with
    `audioCtx.decodeAudioData()` (the same technique Audio Edit/Convert already use for pure
    audio files, which also works on a video container's audio track), then reuses
    `Haven.encodeWav`/the same lamejs MP3 recipe as Audio Convert/Merge. This sidesteps the
    real-time-only constraint every OTHER video tool has (export takes as long as the clip) --
    confirmed live with a synthetic video (an oscillator tone combined with a canvas video
    track via MediaRecorder): a 1.3-second synthetic clip extracted to both a 229KB WAV and a
    21KB MP3 in well under a second, correct on the first try since `decodeAudioData` doesn't
    depend on the same rAF/hidden-tab-throttled paint pipeline as canvas-based export.
  - **Video Speed sets `sourceVideo.playbackRate` only right before calling the existing
    shared `recordCanvasFromVideo` helper**, then resets it to 1 afterward -- no changes
    needed to the shared helper itself, since `captureStream()`'s audio track already reflects
    whatever the element is actually outputting (post-rate-adjustment, pitch-preserved by the
    browser's own `preservesPitch` default), and the loop's `video.currentTime >= end` exit
    condition works the same regardless of how fast wall-clock time is passing relative to
    content time.
  - **Video Subtitles' font-size scaling had a bug caught before shipping**: an early draft
    tried to compensate the canvas-pixel font size by the ratio of the canvas's native width to
    its CSS-scaled display width, reasoning backwards -- since `previewCanvas` and
    `renderCanvas` are both already sized to the video's NATIVE resolution (not its shrunk
    on-screen CSS size), the slider's value works correctly as a plain canvas-pixel font size
    with no scaling needed at all; the "fix" would have made captions balloon disproportionately
    large specifically on smaller on-screen displays. Removed before it ever ran against a real
    video. Verified the actual text-drawing logic (`lineForTime`/`drawSubtitleFrame`) with a
    direct pixel-count check on the preview canvas after loading a synthetic clip and typing
    3 caption lines -- 472 genuinely white-filled pixels appeared, confirming `fillText`/
    `strokeText` painted real glyph pixels, not just that the function ran without throwing.
  - **Tint cycle recomputed for both the new `document` category (restarts at pink, same as
    every category) and the whole `video` category** (Speed/Strip/Subtitles/Volume inserted
    alphabetically shifted Transform/Trim/Watermark's own tints -- expected, not a bug, same
    as every prior tool-insertion reshuffle documented above).
  - **A session-local browser-caching trap, worse than the one already documented for
    `shell.css`**: bumping `shell.js`'s and `shell.css`'s own `?v=` query strings (from `v=2`
    to `v=3`, sitewide, since both files' actual CONTENT changed -- new TOOLS entries, new
    shared CSS) is what the site's own convention already calls for, but even after that, this
    session's preview server kept serving a stale cached copy of the bare `/` URL itself (which
    has no version query of its own) across a full server restart AND a brand-new browser tab
    -- worse than the previously-documented `shell.css` staleness, which at least resolved with
    a cache-busted fetch. Worked around, for verification purposes only, by fetching the live
    `shell.js` with `{cache:'no-store'}` and `new Function()`-evaluating it directly against the
    existing `#tool-grid` element rather than trusting a fresh navigation -- confirmed all 4
    categories and all 25 tool cards (17 original + 8 new) render with the correct names and
    order this way. **Re-verify on the real DreamHost deploy** rather than trusting this
    session's local preview once it's live, same caveat as every `.htaccess`-adjacent finding
    in this file.
  - **Not yet done**: per-tool `og-image.jpg` share cards for all 8 new tools (every existing
    tool has its own; these 8 still fall back to nothing/a broken image reference). Flagged
    here rather than silently skipped -- follow the same programmatic-canvas process already
    used for the other 17 tools' cards, matching each new tool's own nav-card tint.
- **Category section labels were stylistically lowercase ("Image tools", "Audio tools", etc.)
  and Mindy caught it as a leftover the 2026-08-02 capitalization retirement missed** (same
  class of gap as the wordmark/footer catch documented above) -- fixed to Title Case ("Image
  Tools") in `Haven.CATEGORIES` (shell.js). The tool-page footer's "Other X tools" variant had
  a second, independent bug on top of that: `renderToolSections` explicitly forced
  `cat.label.toLowerCase()` for that variant, so simply capitalizing `CATEGORIES` alone
  wouldn't have fixed it (`.toLowerCase()` would've silently re-lowered it right back).
  Removed the forced lowercase entirely so it now reads "Other Video Tools" etc., matching the
  homepage's own casing. Verified with the same fresh-`shell.js`-eval technique documented
  above (this session's browser cache issue was still active), confirming both the homepage's
  4 labels and a tool page's "Other Video Tools" variant render correctly capitalized.
- **All 26 `og-image.jpg` files (17 pre-existing tools + the 4 new Documents tools + the 4 new
  video tools + the one shared root/homepage card) were regenerated in one pass**, prompted by
  noticing the existing cards still baked in the pre-2026-08-02 lowercase wordmark/copy into
  their pixels (a static image, so the earlier find-replace passes could never have touched
  it) -- and separately, 3 tools' cards (Transform/Trim/Watermark) had gone stale against this
  session's own video-category tint reshuffle. Confirmed with Mindy before doing all 26 rather
  than just the 8 new ones, given it meant replacing already-shipped, already-deployed assets.
  Same programmatic-canvas approach as the original cards (see "Basic backlink/share prep"
  above): one HTML harness drives `Haven.TOOLS`/`Haven.CATEGORIES` directly so every card's
  text and tint colors are pulled from the live site data, not retyped by hand. The per-tool
  layout (wordmark, eyebrow "[Category] Tool" label, big tool name, description, "Nothing you
  use here ever leaves your browser" line, tinted rounded panel) and the root card's layout
  (tagline + 4 category chips, now including Document) were both reverse-engineered by reading
  the shipped JPEGs' actual pixel layout, then reproduced -- there was no surviving generation
  script from the original session to reuse.
  - **Extracting the generated images hit a real, non-obvious limitation of this session's
    tooling, worth remembering for any future image-generation task here**: a `javascript_exec`
    return value under a certain size threshold (~45-60KB of text, the exact boundary wasn't
    pinned down) can come back silently short by a few hundred characters -- no error, no
    truncation notice, just a base64 string that LOOKS complete (ends in a plausible `...=`
    padding pattern) but decodes to a corrupt file. This cost real time misdiagnosing it as a
    `base64 -d` / CRLF encoding bug before the actual cause was found: comparing two fetches of
    the identical data URL byte-for-byte-length showed the "short" version was missing exactly
    enough characters to break base64's required length-is-a-multiple-of-4 rule, while a
    request big enough to trigger the tool's own "exceeds maximum ... output saved to
    `<file>`" behavior returned the FULL, correct-length string every time. **The reliable
    fix: deliberately request something guaranteed to exceed that save-to-file threshold**
    (here, all 26 images' data URLs in one `JSON.stringify(...)` call at once) and read the
    auto-saved file directly with PowerShell's `ConvertFrom-Json` -- never trust a large
    inline return value that didn't trigger that save. The saved file itself needed **three**
    nested `ConvertFrom-Json` passes to reach the real object (the harness's own
    `[{type,text}]` wrapper, then the fact that a JS string return value is itself JSON-encoded
    once more inside `.text`) -- each pass was verified by checking the resulting object's
    `.GetType().Name` before assuming the next pass was needed, rather than guessing the
    nesting depth.
  - Every decoded file was verified structurally (`0xFFD8` JPEG start marker, `0xFFD9` end
    marker) for all 26 before considering the batch done, not just spot-checked -- this is
    what would have caught the truncation bug above immediately if it had still been present
    at that point. Two cards were also visually confirmed via the Read tool afterward (Video
    Trim, showing its new lemon tint correctly; Document OCR; the root card with all 4 chips).
  - **`og-image.jpg` itself was bumped from `?v=1` to `?v=2` sitewide** (30 references across
    all pages that reference either their own or the shared root card) -- same cache-busting
    convention as the `shell.css`/`shell.js` version bumps, since the filenames stayed
    identical but every file's actual bytes changed.
- **Four more tools shipped (2026-08-08)**: **Audio Speed** (speed change + reverse, folded into
  one tool rather than two per the consolidation principle), **Document Watermark**, **Document
  Compress**, **Image Metadata** (EXIF viewer/stripper). Spec'd out in conversation first
  (scope, technical approach, and real risk per tool) before any code -- a fifth candidate,
  Text-to-Speech, was dropped at that stage once the real blocker surfaced: `speechSynthesis`
  has no standard way to route its output into a capturable `MediaStream`, so it can't produce
  a downloadable file the way every other tool here does.
  - **Audio Speed resamples directly (`AudioBufferSourceNode.playbackRate` in an
    `OfflineAudioContext`), which changes pitch along with speed** -- unlike Video Speed, whose
    audio track rides the browser's own pitch-preserving `<video>` playback for free. True
    pitch-preserving time-stretch needs real DSP (phase vocoder/WSOLA), scoped out as a
    possible future enhancement rather than attempted here. Follows Audio Edit's
    `buildGraph(ctx)` pattern (one graph shape, live `AudioContext` for preview / offline for
    export) so preview always matches the download. Reverse is a simple pre-reversed
    `AudioBuffer` copy, cached until a new file loads. Verified live: 2x-speed export produced
    exactly half the sample count with the correct forward ramp direction; reverse-export
    samples came back exactly flipped (`first=29999,last=0` against the original's
    `first=0,last=29999`); MP3 export succeeded too. **The 7-preset button group was replaced
    with a continuous slider** (0.25×-4×, step 0.05) right after shipping, per direct feedback
    that picking from presets was more friction than just dragging to a speed -- resets to
    1.00× on "Choose new audio" the same way the old default-active button did. Re-verified
    after the swap: a slider-set 2.5× export produced exactly 17,640 samples (1s at 44.1kHz
    ÷ 2.5), matching the same "duration math checks out exactly" bar the button version was
    held to.
  - **Document Watermark reuses Image Watermark's exact anchor/tiling math for its live
    preview** (rendering page 1 via pdf.js, same `anchorBox`/`drawTiledStamp` canvas functions),
    but needed a **parallel, independently-verified implementation for the actual PDF export**,
    since pdf-lib draws in PDF point-space (origin bottom-left, Y increasing upward) rather
    than canvas space (origin top-left, Y down) -- top/bottom anchoring is inverted between the
    two. Tiling in PDF-space also works differently: pdf-lib rotates each `drawText`/`drawImage`
    call around its own `x,y` point rather than a shared transformed origin the way
    `ctx.rotate()` does, so `drawTiledPdf` rotates each tile's grid POSITION around the page
    center by the angle, then draws each tile with that same rotation applied to itself --
    mathematically equivalent to canvas's translate+rotate, just decomposed per-tile. Both
    functions were unit-verified directly (not just exercised via the UI): `anchorPdf` against
    all 9 anchors confirmed correct bottom-left-origin coordinates and bounds; `drawTiledPdf`
    confirmed 221 tiles generated with center coverage and zero NaN for a sample angle/spacing.
    Single PDF at a time (not Image Watermark's multi-file batch) -- matches Document Organize/
    Convert's simpler one-shot model instead. Text uses a PDF standard font (Courier Bold) so
    the output doesn't need to embed a separate font file just for a watermark.
  - **Document Compress deliberately does NOT attempt in-place recompression** of a PDF's
    existing embedded images (parsing and safely re-encoding XObject streams inside an
    existing object graph is real PDF-processing-library territory, far past this site's
    usual scope). Instead it flattens every page to a JPEG via pdf.js at a chosen scale, then
    rebuilds a new PDF from those page-images via pdf-lib -- 100% reuse of Document Convert's
    already-proven PDF→image and image→PDF code paths, just with a quality slider added. One
    slider drives both the render scale (1x-2.5x) and the JPEG quality (35%-95%) rather than
    exposing two separate knobs. **The real tradeoff is disclosed prominently, not buried**:
    output text is no longer selectable/searchable, matching this project's standing "verify,
    don't assume" attitude toward tradeoffs (same spirit as Video Subtitles' "not a real
    subtitle file" disclosure). Verified live: a real 3-page synthetic PDF compressed
    correctly (output page count matched, page dimensions preserved exactly), and the
    "larger than original" fallback message was confirmed to fire correctly for that trivial
    test case (expected, since a near-empty vector PDF is naturally smaller than any
    rendered-image version of itself -- not a bug, just not a representative test file).
  - **Image Metadata's hand-rolled EXIF parser needed a hand-rolled encoder to test against**,
    same "build a round-trip harness" discipline as the PNG encoder. The first test run
    surfaced two wrong values (`Camera model` decoded as a single garbage character; GPS
    longitude came back positive instead of negated for West) -- both traced to the TEST
    ENCODER, not the parser: TIFF/EXIF requires any value that fits in 4 bytes to be stored
    INLINE in the directory entry itself, not as an offset pointer, and the first draft of the
    test encoder wrote offset pointers for a 3-byte string and 2-byte GPS ref that should have
    been inline. Fixing the encoder to be spec-compliant (not the parser) resolved both --
    confirms the parser's inline-vs-offset branch (`size > 4 ? offset : eOff+8`) was correct
    from the start, and this was a test-harness bug, not a shipped-code bug. Re-verified after
    the fix: Make/Model/DateTimeOriginal all decoded exactly, and GPS came back as
    `40.446111, -79.966667` (correctly negated for the ’W’ hemisphere ref). Separately verified
    the true empty-metadata state (a real canvas-encoded JPEG with no EXIF at all) shows the
    "no metadata" message rather than an empty table, and that "Download without metadata"
    produces a real re-encoded JPEG. **Scoped to JPEG only** -- PNG/WebP metadata formats exist
    but are rarely populated by consumer cameras/phones, so parsing them wasn't worth the
    added complexity for this pass.
  - **Both tint-cycle recomputes landed as expected, if larger than usual**: Document
    Compress sorts first alphabetically among document tools, so its insertion shifted every
    other document tool's tint (Convert/Merge/OCR/Organize/Watermark all moved one step in the
    cycle); Image Metadata's insertion between Merge and Redact shifted Redact/Transform/
    Watermark. Confirmed via the same fresh-`shell.js`-eval technique as before: all 29 tools,
    correct category grouping, correct tint-per-tool.
  - **All 30 `og-image.jpg` files were regenerated a second time** in the same pass, since 7 of
    the pre-existing document/image cards had gone stale against these two tint reshuffles
    (same reasoning as the first refresh: an already-shipped share card showing the wrong
    color for its own tool is a real, visible defect, not a cosmetic nit worth leaving). Same
    generation harness, same auto-save-to-file extraction technique. All 30 verified
    structurally valid (`0xFFD8`/`0xFFD9`); two spot-checked visually via the Read tool
    (Image Redact's new purple tint, Image Metadata's new card).

## Image Merge: Grid (mosaic) layout added (2026-08-18)

- **A third Layout option, Grid, joins Vertical/Horizontal in Image Merge** (the fieldset's
  legend changed from "Direction" to "Layout" to fit) rather than becoming its own tool, per
  the standing family-of-operation consolidation principle. "Mosaic" is the informal name
  the user knew it by; "Grid" is what shipped as the on-page label since it's the more literal
  description of the actual layout.
- **Grid behaves differently from Vertical/Horizontal in a way that's disclosed, not hidden**:
  those two modes scale each image to a shared width/height with no cropping, so nothing is
  ever cut off. Grid instead center-crops each image to fill its cell (`cellW` = the smallest
  natural width among the loaded images, `cellH` = the smallest natural height), since every
  cell in a grid has to be the same size, the same way a photo grid or contact sheet works.
  This is called out in the about-section, and in both the pre-existing "why did my images get
  resized" FAQ and a new dedicated FAQ.
- **A Columns field (stepper, same recipe as Transform's width/height steppers) appears only
  in Grid mode**, nested inside the Layout fieldset per the established
  field-lives-inside-its-own-fieldset rule. It defaults to a roughly-square arrangement
  (`ceil(sqrt(imageCount))`), recomputed automatically whenever the image count changes, until
  the user manually edits it (`gridColsManual`), same "don't move what doesn't need to move"
  posture as Transform's crop-size fields. Resets on "Clear all."
  `stepValue`/`wireStepperHold` are a third local copy of the same small helper pair already
  duplicated in Image Transform and Video Transform (not promoted to shell.js, matching the
  existing precedent of leaving that particular pair local rather than promoting it
  proactively).
  - **Verified with a Node math simulation before touching the browser** (cover-fit crop
    bounds, cell placement, empty-cell handling for a non-square image count) since this
    session's Browser pane has the same rAF/compositing limitations documented elsewhere in
    this file, then re-verified live: 5 synthetic solid-color PNGs (red/green/blue/yellow/
    purple, different sizes/aspect ratios) loaded via a real `DataTransfer`-backed file input
    event, default 3-column grid produced the exact expected canvas size and each cell's
    center pixel sampled back the correct solid color, including a genuinely empty
    (transparent) trailing cell for the 5-into-3-columns case. Also confirmed the Columns
    stepper, a 10px border/gap in Grid mode, and switching back to Vertical afterward all
    produced the exact expected canvas dimensions with no regression to the pre-existing modes.

## `.file-list` scrollbar was unstyled (2026-08-18)

Real gap in the "style every browser-chrome surface" convention (see
[[feedback_style_browser_chrome]]): the page's own scroll is hidden and
replaced with a custom `.scroll-indicator`, but `.file-list` (Image/Audio/
Video/Document Merge, Watermark's image list) is a genuine separate
`overflow-y:auto` box with its own real native scrollbar, never given the
same treatment, so it showed the plain OS-default grey scrollbar once
enough rows pushed it past its 280px `max-height`. Caught by the user from
a screenshot of Image Merge with 6+ images loaded. Fixed with
`scrollbar-width:thin`/`scrollbar-color` (Firefox) and
`::-webkit-scrollbar`/`-track`/`-thumb` (Chrome/Edge/Safari) on
`.file-list` itself, using `--border-color` for the thumb (matching
`.scroll-indicator`'s own color) and `--accent` on hover. `shell.css`
bumped to `?v=7` sitewide (versions had drifted: most pages were still on
`?v=4`, two tools had been bumped to `?v=5`, one to `?v=6` from earlier
piecemeal changes, one uniform pass consolidated all 37 pages onto `?v=7`).

## Header simplified, hero removed, tool-picker dropdown added (2026-08-24)

Follow-up to the desktop-app pivot above: the user first asked to remove the header and the
"Sent to server / Processed locally" stat readout entirely, then corrected mid-turn to keep
the header but strip it down, and asked for a tool-picker dropdown in place of the readout.
Net result:

- **The header stays, but its per-page tagline is gone.** `Haven.renderHeader(el, {root,
  activeId})` no longer takes a `tagline` param at all (every call site across all 30 pages
  only ever passed `root`/`activeId` already, except the homepage, which was passing `{root:
  './', tagline: 'Local-only media tools'}` and now just passes `{root: './'}`). The wordmark
  is just the `> Haven Toolbox_` title now, nothing else.
- **The "Sent to server 0 B" / "Processed locally" stat chips are gone**, along with
  `Haven.setLocalBytes()` (deleted from shell.js) and its 29 call sites across every
  file-loading tool page (one per tool, mechanically stripped). This was a real, if small,
  reassurance feature explaining the core promise, but with no visitors to reassure it was
  just chrome. `.stat-row .stat-value` (the *tool-local* result-panel stat chips, e.g. Image
  Merge's own "Output size"/"File size") is a different, still-alive class that used to share
  a CSS rule with the header's stat chips: split apart so removing the header chips didn't
  take the tool-panel ones down with it.
- **A new `.tools-menu` dropdown replaces the readout**, on the header's right side. It's a
  native `<details>/<summary>`, built from live `TOOLS`/`CATEGORIES` data the same way
  `renderToolSections` groups the "other tools" footer nav, just formatted for a compact
  dropdown (a small colored dot per tool, reusing each tool's own tint color, instead of a
  full nav-card). Unlike the footer nav (which excludes the current page as "other"), the
  dropdown lists every tool including the current one, marked `aria-current="page"` and
  highlighted, since it's meant to read like a real top-level nav menu, not a "see also" list.
  `<details>` doesn't close on outside click or Escape by itself: shell.js adds both (a
  document-level click listener and a keydown handler that also returns focus to the summary
  button on Escape, so keyboard users don't lose their place).
- **The homepage's hero (`<h1>` + intro paragraph) is deleted outright**, per the original
  ask, not folded into anything else. The homepage's `<main>` is now just the tool grid.
  This does mean the homepage has no `<h1>` at all anymore: a deliberate call given the SEO
  rule that motivated "exactly one real h1 per page" is itself obsolete (see the desktop-app
  pivot section above), not an oversight.
- **The precise 6.45px header-clearance margin (see "Layout rhythm" in this file) had to be
  re-homed, not just left alone**: it used to live on `.hero` itself (the homepage's only
  child of `<main>`) and separately on `main.tool-main`. With `.hero` gone, the homepage's
  first child of `<main>` is now the plain `#tool-grid` div, so the same value moved to a
  generic `main:not(.tool-main) > *:first-child` rule instead of a class that no longer
  exists. `main.tool-main`'s own copy of the value and comment were left in place, just
  reworded since they used to cross-reference `.hero`'s own comment for the measurement
  methodology, which no longer exists to point to.
- **`shell.css` bumped to `?v=8`, `shell.js` to `?v=9`, sitewide.**
- **Verified live**, not just by reading the code: hero/tagline/readout genuinely absent from
  the DOM on both the homepage and a tool page, header and its dropdown both present, dropdown
  opens on click, closes on an outside click and on Escape (with focus correctly returned to
  the button), the current tool page's own entry in the dropdown carries `aria-current="page"`
  and no others do, `main.tool-main`'s computed `margin-top` is still exactly `6.45px`, and
  zero console errors on either page tested.

## The DreamHost auto-deploy GitHub Actions workflow is deleted (2026-08-24)

`.github/workflows/deploy.yml` (SFTP-deployed every push to main, see the now-obsolete
[[project_dreamhost_autodeploy_setup]] memory note) is gone: there's nothing left to deploy
to, per the desktop-app pivot above. The `DREAMHOST_SFTP_PASSWORD` secret still exists in the
GitHub repo's own settings (Settings → Secrets and variables → Actions) since that can't be
removed via git. It's harmless with the workflow gone, but the user may want to delete it
manually for tidiness.

## Renamed to Mindy's Media Tools; batch mode added to 12 tools (2026-08-24)

**Rename**: every "Haven Toolbox" occurrence (page `<title>`s, the header wordmark in
`Haven.renderHeader`) is now "Mindy's Media Tools". Same scope as the earlier loopback→haven
renames: internal identifiers (`window.Haven`, every `Haven.*` call, `tools/image-adjust/`,
`id: 'image-adjust'`) are deliberately untouched, since none of that is user-facing brand
text. If this site is renamed again, grep for the exact phrase the same way. (This originally
also touched `package.json`'s `productName` and the Electron `appId`, but `package.json` and
the whole Electron wrapper were deleted the same day: see "Haven is now a local, single-user
tool" near the top of this file.)

**Batch mode**: added to the 12 tools where a single set of current settings applies
uniformly to any number of files with no per-file interaction needed: Image Adjust,
Image Compress, Image Convert, Image Metadata, Audio Convert, Audio Speed, Video Adjust,
Video Speed, Video Strip, Video Volume, Document Compress, Document OCR. Deliberately left
alone: tools built around a per-file interactive action that can't be meaningfully shared
across files (Image/Video Transform's crop-drag, Image Redact's brush strokes, Image/Video/
Document Watermark's position picker, Video Subtitles' caption text, Video Extract/Trim/GIF's
timestamp scrubbing), and tools that are inherently many-files-to-one already (Image/Audio/
Video/Document Merge, Document Convert's image→PDF direction).

- **Shared helper**: `Haven.downloadSequentially(files)` in shell.js takes `[{name, blob},
  ...]` and triggers one `<a download>` click per entry, 400ms apart (Chrome/Edge silently
  blocks some downloads if several fire in the same tick, treating it like popup spam).
- **Per-tool shape**: each batched tool gained a file-list UI (add/remove/select, mirroring
  the `.file-list`/`.file-row`/`.thumb-btn` markup Image/Audio/Video/Document Merge already
  established) sitting above the tool's existing settings, plus a "Download all" button next
  to the existing single-file download button. The single-file flow is untouched: the file
  list's active selection just feeds whichever file is currently loaded into the existing
  preview/export machinery.
- **Per-file processing is independent, never reusing the live-preview canvas/element**:
  image tools build a fresh offscreen canvas per file; audio tools decode a fresh
  `AudioBuffer` per file (Audio Speed still reuses the module's shared `audioCtx`, which is
  normal `AudioContext` usage, but never the single active file's cached buffers); the video
  tools reuse the existing `sourceVideo` element sequentially, fully awaiting one file's
  entire real-time export (`Haven.recordCanvasFromVideo` or Video Volume's own
  `recordWithGain`) before loading the next file's `src`, since export time is inherently
  bound to each clip's own duration.
- **Document OCR needed a real structural change, not just a wrapping loop**: the single-file
  flow used to `Tesseract.createWorker()` fresh and `terminate()` it every run. Batch reuses
  ONE worker across every file in the list (creating/tearing down a WASM worker per file is
  multi-second overhead each time), terminating it once after the whole batch finishes.
- **Image Adjust was built by a subagent that (unintentionally, on this environment's own
  initiative) ran in an isolated git worktree** branched from the commit before the rename
  landed, so its own copy of the batch helper was a local duplicate (its worktree's shell.js
  didn't have `Haven.downloadSequentially` yet). Ported into the real tree by hand: copied the
  file over, deleted the local duplicate, pointed the batch handler at the real
  `Haven.downloadSequentially`, fixed the stale pre-rename `<title>`, and re-verified live
  against the actual shell.js. If a future subagent's summary mentions "this worktree's
  shell.js doesn't have X yet," that's the tell that its edits need this same manual merge
  rather than being trusted as already-live in the real tree.
- **Verified per tool**, not just read: synthetic files built directly in the browser (canvas
  images via `toBlob`, tones rendered through `OfflineAudioContext` + `Haven.encodeWav`, short
  video clips via `canvas.captureStream()` + `MediaRecorder`, tiny PDFs via `PDFLib`), loaded
  through a real `DataTransfer`-backed file input `change` event. Checked per tool: correct
  file-list count and the 2-file `downloadAllBtn` enable threshold, correct output filenames,
  that a non-default setting actually lands in every file's output (confirmed with pixel
  sampling or exact sample-count math where the math was checkable, not just filename
  inspection), remove-one-file and "Clear all" both behaving correctly, and a clean console.

## Full code cleanup pass (2026-08-24)

Ran the standing cleanup checklist (CSS/HTML/JS) against the whole site. Two real,
severe bugs turned up that outrank everything else found:

- **`audio-merge` and `video-merge` had a JS syntax error that killed their entire script.**
  Smart/curly quotes (`'`/`'`) were used as string delimiters inside a couple of template-
  literal expressions instead of straight quotes (`audio-merge`'s `formatTime(...) : 'loading…'`,
  `video-merge`'s empty-string fallback and its own `'loading…'`). A parse-time
  `SyntaxError` inside a `<script>` block kills the whole enclosing script, not just that
  line, so both pages had zero working JS: dropzone, buttons, everything, completely dead.
  Root cause: an earlier session's sitewide "convert straight quotes to curly" pass
  text-walked `<script>` content the same as visible prose, and these two JS string
  literals got caught in that sweep. Fixed by reverting just those delimiters to straight
  quotes; verified by parsing every one of the 30 pages' inline `<script>` blocks with
  Node's `Function()` constructor (a real syntax check, not just eyeballing) before and
  after, confirming zero errors sitewide.
- **Every vendored library was loaded via a root-absolute path** (`<script src="/vendor/
  lame.min.js">`, `pdfjsLib.GlobalWorkerOptions.workerSrc = '/vendor/pdf.worker.min.js'`,
  gif.js's `workerScript: '/tools/video-to-gif/vendor/gif.worker.js'`), 22 occurrences
  across 10 files (every audio/document tool that needs lamejs/pdf-lib/pdf.js/tesseract.js,
  plus Video Strip and Video GIF). A `/`-rooted path resolves against the filesystem root
  under `file://`, not the project root, so under Haven's now-exclusive `file://` viewing
  mode these tools' vendored dependencies couldn't load at all. This is why it was never
  caught before: every previous verification pass in this project's history ran against
  `python -m http.server`, where a root-relative path resolves correctly (the server's own
  root IS the project root) — the bug only manifests under real `file://` viewing, which
  wasn't how the project tested itself until this pivot. Fixed by converting every one to a
  relative path (`../../vendor/...` from a `tools/<name>/index.html`, or a same-folder
  relative path for document-ocr's/video-to-gif's own `vendor/` subfolders). `document-ocr`'s
  tesseract worker/core/lang paths were already using `new URL(..., location.href)`, which
  resolves correctly under both `file://` and `http://` regardless of a leading slash, so
  those were untouched.

Smaller findings, all verified and fixed:

- **`audio-speed` had a real, if minor, data-loss-risk bug**: its "Choose new audio" button
  was a leftover from the tool's pre-batch single-file era, repointed to the same full-wipe
  `showEmptyState()` the "Clear all" button calls, but WITHOUT the `confirm()` guard "Clear
  all" has. Clicking it silently discarded every loaded file with no warning. Removed the
  button entirely (its HTML, its JS refs, and the id) rather than adding a matching confirm,
  matching the other 10 of 12 batch tools, which never had this legacy control in the first
  place, only per-row remove + a confirmed "Clear all."
- **`image-adjust` kept the same leftover id/variable name** (`chooseAnotherBtn`) for a
  button whose behavior and label were already correctly migrated to per-file removal
  ("Remove this image"), just never renamed. Renamed to `removeActiveBtn` for clarity; no
  behavior change.
- **`header.shell-header{flex-direction:column;...}` was declared twice in shell.css**, in
  two separate `@media (max-width:800px)` blocks. Merged into one.
- **A dead `.wordmark{flex-direction:column;...}` mobile rule** (plus its now-stale comment
  about "stacking wordmark and readout," both gone since the header rework) had no visible
  effect: `.wordmark` has no base `display:flex` anywhere in shell.css, and its only child
  today is the single wordmark link. Removed both the rule and the comment.
- **`#sourceVideo`'s "toggleable bordered preview box" CSS was duplicated identically across
  6 local `<style>` blocks** (Extract Frame, Video GIF, Video Trim, Video Speed, Video Strip,
  Video Volume — the tools that show the raw `<video>` directly instead of drawing through a
  canvas), redundantly re-stating `display:none` that shell.css already sets globally.
  Folded into the existing shared `#previewCanvas, #previewVideo{...}` rule (now
  `#previewCanvas, #previewVideo, #sourceVideo{...}`) with an updated comment explaining why
  the canvas-preview tools (Adjust/Transform/Watermark/Merge) are unaffected: their
  `#sourceVideo` never gets the `.active` class, so it stays hidden either way. Four of the
  six tools' `<style>` blocks were left with nothing else in them afterward and were removed
  entirely.
- **10 of the 12 batch-mode tools' file-list rows were fully clickable-to-select but showed
  the default (non-pointer) cursor**, a real discoverability gap: only `audio-convert` and
  `audio-speed` had their own local `#fileList .file-row{cursor:pointer;}` override. Fixed
  by adding a shared `.file-row.selectable{cursor:pointer;}` to shell.css and adding the
  `.selectable` class to the row template in all 12 batch tools plus `audio-merge`,
  `video-merge`, and `image-watermark` (every file-list where a row is genuinely a "click to
  select this one" choice), removing the 5 now-redundant local declarations this replaced.
  **Deliberately not applied to Image/Document Merge**: their rows only respond to the
  up/down/remove buttons, not a row click, so adding the pointer cursor there would have
  been a false affordance, not a fix. Updated `.file-row.active`'s own stale comment (it used
  to claim only Watermark needed the concept; 13+ tools do now).
- **`image-metadata`'s section heading said "Images" while its dropzone/`accept` are
  JPEG-only** and its own dropzone copy already correctly says "Drop your JPEGs here."
  Changed the heading and "+ Add" button to match ("JPEGs" / "+ Add JPEGs").
- **shell.css bumped to `?v=10` sitewide** across all the CSS changes above.

**Investigated and deliberately left alone** (documented here so it isn't re-flagged as an
oversight next time):

- **The remove-button branch inside each batch tool's `fileList` click handler, and the
  `clearAllBtn` confirm-wipe handler, are near-verbatim duplicated across all 12 batch
  tools** (~15 lines each). A genuine extraction candidate in principle, but the 12 tools
  don't even agree on how a row resolves to an index yet (`Array.from(fileList.children)
  .indexOf(row)` in 9 of them, a `data-id` lookup in 2, a `data-idx` read in 1) — normalizing
  that first would be a bigger, riskier change than the dedup itself is worth right now.
  Left as-is; revisit if a 13th tool needs the same pattern and the drift starts costing
  real time.
- **`addFiles`/`renderFileList` themselves are NOT good extraction candidates**, despite
  looking similar: `image-adjust` decodes async per-file with two `renderFileList()` calls,
  most tools push synchronously and decode lazily at selection time, and `document-compress`
  uniquely pushes a stub item then loads page-count async because `downloadAllBtn` needs
  that count before the item is even selectable. Each is a genuinely different algorithm
  wearing a similar-looking wrapper, matching this file's own standing rule that a
  tool-specific algorithm stays local.
- **`Haven.warnBeforeUnload` is wired into only 1 of the 12 batch tools** (`image-adjust`,
  inherited from its `canvasHistory` commit-tracking) even though every batch tool produces
  work just as losable to an accidental navigation. Not rolled out here: none of the other
  11 track a `downloaded`-style flag yet, and adding one properly (reset on every list
  mutation, set on every download, per-tool since "download" means different things across
  them) is real design work, not a mechanical addition — doing it hastily risked shipping a
  tool that nags on every navigation even right after a successful download. Flagged for a
  deliberate follow-up, not applied unprompted, matching how this same tradeoff was already
  handled once before (`beforeunload` rollout across the canvas/merge tools, back when it was
  first proposed).
- **Button-label wording for the batch "download everything" action isn't consistent**
  (`"Download all"` on 7 tools vs. a more descriptive `"Adjust & download all"` / `"Change
  speed & download all"` / `"Compress all"` / `"Extract all"` on 5 others doing the identical
  kind of operation), and the file-list section heading says generic `"Files"` on 8 of the
  12 tools even though each one's dropzone copy right below it is already type-specific
  ("Drop your audio here," "Drop your videos here"). Cosmetic, not a bug: left for a future
  pass rather than bundled into this one.

## The two deferred batch-tool follow-ups from the cleanup pass, done (2026-08-24)

Both items flagged above as "deliberately deferred" were revisited the same day, once the
row-lookup-idiom prerequisite the first deferral was actually waiting on got fixed as part of
doing this properly.

**Row-lookup normalized + shared into `Haven.wireFileList()`.** All 12 batch tools' file-row
templates now carry `data-id="${item.id}"`, replacing the three different lookup idioms that
existed before (`Array.from(fileList.children).indexOf(row)` in 9 tools, a `data-idx`
attribute in `audio-convert`, a `data-id` attribute already in `audio-speed`/`video-strip`).
With that prerequisite in place, the near-identical ~20-line click delegate (remove-button
branch + row-select branch, with its activeIndex-shift-on-removal math) and ~5-line
confirm-then-wipe Clear All handler collapsed into one shared `Haven.wireFileList(fileList,
clearAllBtn, {...})` call per tool (shell.js). Callers keep full ownership of their own
`files` array and `activeIndex` variable: the helper only orchestrates calls into
caller-supplied `getFiles`/`getActiveIndex`/`setActiveIndex`/`selectFile`/`removeItem`/
`clearAll`/`onEmpty`/`renderFileList`, so each tool's own per-item cleanup (revoke a URL, or
don't, if it never created one) stayed exactly as it was rather than being forced into one
shape. `noun` ('image'/'video'/'file') drives the confirm-dialog wording, matching each
tool's existing phrasing exactly.
- **`removeItem`/`clearAll` intentionally do only data mutation** (splice, revoke), never
  activeIndex adjustment or re-rendering: the helper's own click-delegate does that part
  identically for every tool. This is why `onEmpty` (each tool's existing `showEmptyState`)
  still had to do the FULL wipe itself for some tools (`image-adjust`, `video-adjust`,
  `video-speed`, `video-volume`, `document-compress`, `document-ocr`: their `showEmptyState`
  never wiped `files` before this either) while others' `clearAll` callback does the wipe
  directly (`image-compress`/`image-convert`/`image-metadata`/`audio-convert`/`audio-speed`/
  `video-strip`: their `showEmptyState` only reset UI chrome, assuming the array was already
  emptied by the caller) — this mirrors the exact pre-existing asymmetry in each tool's own
  `showEmptyState`, not a new inconsistency introduced by the helper.
- **`image-adjust`'s `removeActiveBtn` ("Remove this image") couldn't call the old bespoke
  `removeFile(id)` anymore** (deleted along with the rest of the duplicated click-delegate
  logic), so it got its own short standalone version of the same activeIndex-shift math,
  simplified since removing the ACTIVE image only ever hits the "was active" branch.
- **`document-compress`'s `selectFile(idx)` had a real latent bug surfaced by this refactor**:
  it set `activeIndex = idx` BEFORE checking `item.pageCount == null`, so a click on a
  still-loading row (pageCount not yet resolved) would silently move `activeIndex` there with
  no visible change, and permanently break the `if (activeIndex === -1) selectFile(...)`
  auto-select-first-file path once that same item finished loading. Not previously reachable
  because the old click handler had its own separate `pageCount != null` guard before ever
  calling `selectFile` at all; `wireFileList`'s generic delegate has no such tool-specific
  guard, so the guard had to move inside `selectFile` itself, before the `activeIndex`
  assignment. This is a strictly more correct fix, not a workaround: the guard now lives where
  the invariant it protects actually is.
- **`image-metadata`'s `img.onerror` handler used to call the old `removeItem(item)`**, which
  did the full activeIndex-shift dance. That was never actually necessary: a file that fails
  to decode can't have been selected yet (`selectFile` only ever runs after a successful
  `img.onload`), so the other three image tools' onerror handlers already used the simpler
  `URL.revokeObjectURL` + `files.filter` + `renderFileList()` pattern. `image-metadata`'s
  onerror now matches that same simpler pattern instead of needing its own standalone
  replacement for the deleted function.
- **A second, independent bug found and fixed in the same pass**: `image-convert` still had a
  leftover single-file-era `"Choose new image"` button (`#resetBtn`) that silently wiped the
  ENTIRE file list with no `confirm()`, redundant with the already-`confirm()`-guarded Clear
  All button right next to it, the exact same failure shape as `audio-speed`'s
  `chooseAnotherBtn` bug found and fixed earlier in the cleanup pass. Not caught by that
  earlier pass because it only checked tools it happened to look closely at; found this time
  by grepping every batch tool for the same button-name pattern before touching any of them.
  Removed entirely (button, its `const`, its two `.disabled` toggles, its click handler),
  matching how `audio-speed`'s was already handled — no other batch tool has this leftover.

**`warnBeforeUnload` rolled out to all 11 tools that were missing it**, following through on
the second deferral. `image-adjust` already had it (built on its own `canvasHistory` commit
tracking, left untouched: that's a more precise per-edit signal than the simpler flag below,
and it's what the deferral note itself already called "smarter than what we'd add elsewhere").
Every other batch tool now follows the exact convention this file already documented for
Image/Audio/Video Merge: one `let downloaded = false;` module-level flag, reset to `false` at
every list-mutation site (`addFiles`, each tool's `removeItem`/`clearAll` callback passed to
`wireFileList`), set to `true` right after each successful export completes (both the
single-file download handler AND the batch "download all"/"compress all"/"extract all"/"extract
text" handler each tool has). Wired once per tool: `Haven.warnBeforeUnload(() => files.length >
0 && !downloaded)`. `document-ocr`'s flag counts "files loaded but not yet run through OCR" as
dirty too, matching how Merge tools already warn as soon as 2+ clips are added, before Merge is
ever clicked: a loaded-but-unprocessed file is work that could be lost either way, so no
special-casing was needed there. Copying extracted text to the clipboard does NOT set
`downloaded = true` (only an actual file download does), matching what "downloaded" means
everywhere else on the site.

**Verified, not assumed**: every one of the 12 touched files' inline `<script>` blocks
re-parsed clean with `new Function()` (the same technique that caught the smart-quote
`SyntaxError` bug earlier in the cleanup pass), then re-ran that same check across all 30
pages after the `shell.js?v=10` bump touched every page's `<script src>` tag. Live-browser
tested against the real static server (not just `file://`, matching this project's own
documented caveat that `file://`-only bugs can hide behind server-based testing, but this
change is plain JS/DOM logic with no `file://`-vs-`http://` path-resolution surface, unlike
the earlier vendor-path bug) with synthetic files built directly in the browser: `image-compress`
(3 canvas-drawn PNGs via a real `DataTransfer`-backed file input event: row-click select,
remove-button removal with correct activeIndex shift, Clear All with a stubbed `confirm()`, all
producing the exact expected `data-id` list at each step), `document-compress` (2 real
`PDFLib`-built PDFs: confirmed `pageCount` resolves asynchronously and the row becomes
selectable only once it does, confirming the `selectFile` guard-ordering fix), `video-adjust`
(2 undecodable fake video files, `window.alert` stubbed to avoid blocking: add/remove/Clear All
all produced the correct `data-id` sequence; the console's "Couldn't load a.webm" error is the
expected, pre-existing undecodable-file path, not a regression). `shell.js` bumped to `?v=10`
sitewide (30 pages) since its content genuinely changed (`wireFileList` added).

## Video Compress tool added (2026-08-24)

**A new Video Compress tool shrinks a video by re-encoding it at a lower bitrate and an
optional smaller resolution, fully client-side, with no new dependency.** This is not
codec/container transcoding: it stays scoped out for the same reason `Video Convert` already
does (see Open items above), needing an ffmpeg.wasm-scale dependency this project has
deliberately avoided.

- **Two control modes.** By quality: a compression-level slider mapped to a bits-per-pixel
  target bitrate, paired with a resolution dropdown (Original/1080p/720p/480p) that never
  upscales and always keeps the source's aspect ratio. By target size: a target-MB field that
  back-solves the needed video bitrate from the clip's own duration. Both modes show a live
  estimated-output readout, and the tool is upfront that the real exported size lands near the
  requested number, not exactly on it.
- **Reuses `Haven.recordCanvasFromVideo`**, which gained two new optional parameters,
  `videoBitsPerSecond`/`audioBitsPerSecond`. Both are backward compatible: leaving them
  undefined makes the recorder behave exactly as it did before, so every other video tool that
  calls this helper is unaffected. The resolution downscale is done by sizing the render canvas
  smaller and drawing the source scaled into it, which is the single biggest lever on output
  size. Audio passthrough is capped near 128kbps.
- **A larger-than-original guard**, mirroring Document Compress: if the re-encode doesn't come
  out smaller than the source, the tool keeps the original file and says so instead of shipping
  a pointless "compressed" file that's actually bigger. Batch mode ("Compress all") works like
  the other batch tools, built on the Video Volume skeleton (file list, `wireFileList`,
  `wireVideoControls`, `warnBeforeUnload`).
- **A real bug was found and fixed during live testing**: MediaRecorder and screen-recorder
  webm files can load with `duration === Infinity`, a known webm quirk this project already
  notes for Video Merge. Left unhandled, this showed "Infinity MB" in quality mode and
  silently clamped target-mode export to the 100kbps floor, discarding the user's requested
  target entirely. Fixed by resolving the true duration at load with the standard seek-to-end
  workaround (seek to a huge time, wait for the duration to resolve, seek back to 0) plus
  `isFinite` guards, and by clearing the seek's `ontimeupdate` handler on every reload so a
  rapid file switch can't misfire it against a later video.
- **The video-category tint cycle was recomputed on insertion**: Video Compress sorts second
  alphabetically among the video tools, so only Video Adjust kept its existing tint. Every
  other video tool shifted one step in the cycle, expected per the tint-cycling rule documented
  above.
- **No sitemap or `og-image.jpg` work was done for this tool.** That public-site
  infrastructure was removed entirely in the 2026-08-24 desktop-app pivot (see near the top of
  this file), so there's nothing to add it to.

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

## Cross-site privacy/terms unification (ydnim.com, Haven, Calcugator) (OBSOLETE 2026-08-24)

ydnim.com and Calcugator/ChompTool are both deleted, and Haven's own Privacy/Terms pages are
deleted too (it's a local desktop app now, no visitors to write a policy for). See "Haven is
now a local, single-user desktop app" near the top of this file. Kept below only as history.

Mindy noticed the three sites' privacy/terms pages read like six independently-written
pages instead of one policy. Brought them onto a shared template: same section order and
boilerplate wording (ads disclosure, "if this changes we'll update this page," a new
content-ownership clause) across all three, while keeping each site's own real facts (Haven's
file-type-specific privacy details) and its own voice ("we," same as Calcugator; ydnim.com is
the odd one out, staying first-person "I"). Full reasoning and the shared section order live
in ydnim.com's own CLAUDE.md — check there if this drifts again and needs re-syncing.

Haven-specific changes (2026-08-02):
- **"Terms of Use" needed no rename here** — Haven already used that title, unlike
  Calcugator and ydnim.com which both said "Terms of Service" before this pass. Haven's
  existing title is why "Terms of Use" was picked as the shared wording for all three.
- **Both `privacy/index.html` and `terms/index.html` got a real `Last updated
  <time datetime="2026-08-02">August 2, 2026</time>` line** in the hero, right under the
  intro paragraph — neither page had one before. New `.hero .updated` rule added to
  `shell.css` (small font-size, same `--text-color` already used everywhere else on this
  site — no muted/secondary color token exists here, so nothing was dimmed).
- **`terms/index.html` gained a new "Content" section** ("Everything on this site belongs to
  us unless stated otherwise. Don't copy or republish it without asking first."), matching a
  clause ydnim.com's terms already had but Haven's and Calcugator's didn't.
- **`shell.css` bumped to `?v=2`** across all 25 pages (sed-based sitewide replace, verified
  zero `?v=1` references to `shell.css` remain) per this repo's own cache-busting convention
  — `shell.js` and every icon/OG asset stayed at `?v=1` since only `shell.css` itself changed
  this pass.

## Writing convention: no dashes as punctuation (2026-08-12)

Adopted the `writing-guidelines` skill's rule across all of Mindy's sites (Haven, ChompTool,
ydnim.com): a dash is never used as sentence punctuation. That covers em dashes, en dashes,
and the `--` (double-hyphen) convention this project used to use as a clause joiner. Rephrase,
or use a colon, comma, or period instead.

The earlier "Prose audit (Vercel Writing Guidelines)" section above already de-dashed Haven's
visible prose but deliberately left code comments alone. This 2026-08-12 pass extends the
rule to be sitewide and complete: it (a) caught the `--` in the prose of tools added AFTER
that audit (Document Organize, Video Strip, Video Volume, and their FAQPage JSON-LD twins),
and (b) reversed the "leave comments" call and de-dashed every `--` in the site's own
`shell.css`/`shell.js` and per-page code comments too, so the codebase is now uniformly
dash-free. If Mindy would rather the code comments had been left as-is, that part is safe to
revert independently of the prose fixes.

Third-party files were left verbatim: the vendored libraries (`vendor/`, `.min.js`,
gif.js/gif.worker, tesseract, lame, pdf-lib, pdf.js) and any font-license text.

Deliberately NOT changed, and flagged for Mindy to decide on separately: Haven's UI-glyph
em/en dashes, which are UI affordances rather than prose. These are the empty-state
placeholder `—` in the stat rows (e.g. `<span class="stat-value">—</span>`, and the matching
`textContent = '—'`), the compact `filename — 3 pages` label separators in status strings,
and the `0:00 – 0:05` time-range readouts. Redesigning those (to `N/A`, a middle dot, "to",
or a blank) is a design call, not a prose fix, so it was left untouched. Also kept: hyphens
in ranges/compounds and CSS custom-property names (`--accent`).

When writing new prose, do not reach for any dash to join clauses. Rephrase, or use a colon,
comma, or period.

## To do

- [ ] Add a Web Worker for compress/redact only if real-world use shows it's needed.
