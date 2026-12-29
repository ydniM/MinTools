# MinTools: project context

A static site of free, browser-only media tools: 31 tools in four categories. Nothing is
ever uploaded anywhere. Every tool runs entirely in the browser tab. Keep that promise true
through any change.

- **Image (8):** Adjust, Compress, Convert, Merge, Metadata, Redact, Transform, Watermark
- **Audio (4):** Convert, Edit (`audio-editor`), Merge, Speed
- **Video (12):** Adjust, Compress, Extract (`extract-frame`), GIF (`video-to-gif`), Merge,
  Speed, Strip (audio out), Subtitles, Transform, Trim, Volume, Watermark
- **Document (7):** Compress, Convert, Edit (`document-editor`), Merge, OCR, Organize, Watermark

The site was called "loopback," then "Haven" / "Haven Toolbox," then "Mindy's Media Tools"
(renamed MinTools on 2026-11-23; the repo is ydniM/MinTools). That is why the JS namespace
is `window.Haven`. The old name is internal only. Don't rename it.

This file was rewritten from scratch on 2026-10-19. The previous, much longer version (full
history of every design decision) is in git history if it's ever needed.

## How it's used

- **Hosted on GitHub Pages** at https://ydnim.github.io/MinTools/, straight from `main` (no build
  step, no server, `.nojekyll`). Moved there on 2026-12-26 so Mindy could install it in Chrome: only an
  installed app's title bar uses the page's `theme-color`. The repo is public for that reason. A push to
  `main` is live about a minute later, so test first.
- `Manifest.json`, `Service Worker.js` and `allowInstalling` (shell.js) make it installable. The service
  worker always asks for the newest files and falls back to its own copies when offline. It keeps one copy of each file,
  so older `?v=` copies don't pile up.
- It shares its web origin with MinReader, whose access key is in localStorage. So no outside scripts, and
  put file names and file contents into the page only through `escapeHtml` or `textContent`.
- It was previously live at haven.ydnim.com. The SEO/ads work, About/Privacy/Terms/Updates pages, sitemap,
  robots, .htaccess and og-images were removed on purpose. Don't bring them back unless asked. Electron was
  tried and reversed, and a pywebview .exe like MinTorrent was considered and skipped.
- shell.js's `sizeAppWindow` centers the window at 1200 x 960 the first time (the same as MinKitchen), then opens it
  where it was left. It only runs when `display-mode: standalone`, so normal tabs are untouched.
  A freshly installed window copies the Chrome window it came from, maximized or not, and the page isn't
  reloaded, so it waits for `display-mode` to change. It never saves while closing: Chrome then reports the
  window smaller than it was.
- **Everything also works under `file://`** (double-clicking `index.html`), which is handy for testing:
  - Use **relative paths only** (`../../vendor/x.js`), never root-absolute (`/vendor/x.js`),
    which resolves to the drive root under `file://`.
  - Browsers **block workers and `fetch()` of local files** from `file://` pages. Classic
    `<script src>` tags, `<img>`, and CSS `@font-face` do work. So any library that needs a
    worker or data file must load it as a plain script holding the code/data as a string,
    then start the worker from an in-memory `Blob` URL. See Document OCR and Video GIF.
  - `Haven.initLocalFileLinks()` (shell.js) rewrites internal folder links to point at
    `index.html` under `file://`, since folder URLs don't resolve without a server.
  - **Test both ways,** from a server under `/MinTools/` and from `file://`. Bugs once hid for weeks because
    every test ran on a server, where these restrictions don't apply.

## Structure

```
index.html            homepage: categorized grid of every tool
Manifest.json, Service Worker.js, Icon-*.png   installing it in Chrome
shell.css             shared design tokens + shared component styles
shell.js              window.Haven: TOOLS list, header, shared helpers
fonts/                IBM Plex Mono 400 + 600 (self-hosted)
vendor/               libraries used by 2+ tools
  pdf.min.js, pdf.worker.min.js   pdf.js (Apache 2.0): read/render PDFs
  pdf-lib.min.js                  pdf-lib (MIT): create/edit PDFs
  lame.min.js                     lamejs (LGPL 3.0): MP3 encoding
tools/<id>/index.html one folder per tool
tools/document-ocr/vendor/        tesseract.js 5.1.1 (Apache 2.0), single consumer
  tesseract.min.js                main-thread API
  tesseract-worker-bundle.js      core + worker as one string (see below)
  eng-traineddata.js              English data (fast variant), gzipped, base64
tools/video-to-gif/vendor/        gif.js 0.2.0 (MIT), single consumer
  gif.js, gif-worker-source.js    worker code as a string
```

- Each page lives at `<name>/index.html`. A tool page is two folders deep, so it loads
  `../../shell.css` and passes `root: '../../'` to `Haven.render*`.
- A library moves to the root `vendor/` once a second tool needs it.
- **OCR bundle note:** `tesseract-worker-bundle.js` contains one deliberate patch. In 5.1.1
  the worker builds the language name from `t.data` instead of `t.code` when language data is
  passed in directly. It is patched to `t.code`. If tesseract.js is ever upgraded, regenerate
  the bundle (core + `\n;\n` + worker, JSON-encoded into `window.MMT_OCR_WORKER_SOURCE`) and
  check whether the patch is still needed.
- `Tests/` holds the tests (see Testing).

## Testing

- `node "Tests/Run Tests.js"` runs every tool in Chromium with made-up files, from a server and from `file://`, and
  checks the saved files. It takes about a minute. Add part of a test's name to run only those, or `fixed` for only the
  old bugs. `SITE=<folder>` tests another copy, which shows whether a new check fails before its fix.
- It needs Playwright, ffmpeg, and python3 with pypdf. `Make Files.js` makes the files, `Every Tool.js` has each tool's main
  job, and `Fixed Bugs.js` has one check for each bug. Add a check there for every fix.
- During a save, settings and files can still change. Read the format, quality, and name once when it starts, never after an `await`.

## Shared helpers (shell.js, `window.Haven`)

`TOOLS`, `renderHeader`, `renderToolSections`, `wireDropzone` (takes files dropped or
pasted with Ctrl+V anywhere on the page, except during a video export; a pasted "image.png"
is renamed "Pasted image <date time>.png"; each page has exactly one wireDropzone; optional
`isBusy` makes a new file wait, and `hasChanges` asks before undownloaded work is replaced),
`confirmDiscard` (that same question, for a "Choose new" button),
`wireFileList` (batch file list: select, remove, confirmed Clear all), `downloadSequentially`
(400ms apart; repeated output names get " (2)" etc.), `escapeHtml` (use for every file name
put into an innerHTML template), `flattenOnWhite` (draw onto white before any JPEG
`toBlob`, or transparency saves as black), `drawWaveform` (Audio Convert/Speed
preview), `warnBeforeUnload`, `createCanvasHistory` (undo/redo; the
first entry is always the original, so Reset works after any number of edits, and the oldest
edits are dropped past 10 steps or 800 MB),
`strokeHalo`, `wireVideoControls`, `recordCanvasFromVideo` (re-render video through a canvas
with MediaRecorder; real time, optional bitrates; it seeks before capturing the source's
audio, because a just-loaded video swaps its audio track while seeking, which once made
batch exports silent and cut short; it draws per source frame with
`requestVideoFrameCallback` so 60 fps stays 60, and defaults to about 4 bits per pixel per
second because Chrome's own default was 1 to 2 Mbps; its audio always goes through Web Audio,
which brought it back in line with the picture: passed straight through it ran 36 to 75 ms
early, measured with a flash-and-beep clip; `gain` option for Volume; WebM output gets its
duration header patched from wall-clock time), `fixWebmDuration`, `finiteDuration` (works
out the length of a Chrome-made WebM that reports Infinity; returns Infinity if it can't),
`seekTo`, `waitForOpaqueFrame` (Chrome can hand over an empty frame right after a seek),
`MP4_TYPES` (asks for H.264 by name: a bare `video/mp4` got VP9 and Opus in an .mp4),
`defaultRecorderBitrates`, `encodeMp3` (lamejs, yields with progress, optional ID3 tag in
front; downmixes 5.1 and resamples above 48 kHz first), `decodeAudio` (use it for every audio decode: it
reads the file's own sample rate first, because an ordinary AudioContext converts everything
to the sound card's rate), `isLosslessAudio`,
`readId3Tag`, `sourceKbps` (cover art left out), `nearestBitrate`, `keepImageFormat`,
`canvasToBlob`, `saveCanvasKeepingFormat` (image output follows the input's format; pass
the source file to keep its EXIF), `copyJpegExif` (JPEG edits keep the date taken, camera,
lens and exposure from a short list; never GPS or thumbnails; Orientation set to 1),
`openPdf` (pdf.js with eval off: CVE-2024-4367), `pdfLockedMessage`, `copyPagesWithForm` (Document Merge and
Organize: keeps fillable fields; links to pages that weren't copied are dropped so they
don't drag hidden page copies along), `rememberSettings(toolId)` (saves controls marked `data-remember` to localStorage
and restores them by replaying input/change or a click; adds a "Reset to default settings"
button; don't mark controls whose default is worked out from the input, like auto output
format), `encodeWav`,
`formatBytes`, `formatClipTime`, `formatDuration`, `baseName`.
`wireVideoControls` returns `setEnabled`: every export locks the play button, scrubber, mute and volume,
the file list (`inert`) and the settings while it runs, because pausing cut the recording
short and picking another file swapped the source mid-recording.

**Keyboard shortcuts** (`initShortcuts`, shell.js) work by clicking the page's own buttons, found by id: Ctrl+Z
(`backBtn`, `undoBtn`), Ctrl+Y or Ctrl+Shift+Z (`forwardBtn`, `redoBtn`), Ctrl+S (`SAVE_BUTTONS`), and Space
(`playPauseBtn`, `playBtn`). A new tool that uses those ids gets them for free. Text boxes keep the browser's own
Ctrl+Z, and nothing is undone in the middle of a drag. Image Transform adds Enter and Escape for a crop, and Video Transform Escape.

shell.js also mirrors `.active` into `aria-pressed` (`.mode-btn`, `.position-grid .btn`) and
`aria-current` (`.file-row`), makes `.file-row.selectable` reachable with Tab and Enter, and
copies a slider's label `<span>` into `aria-valuetext`. So give every `.field` label a `for`,
and keep the shown value in a `<span>` inside it.

Only genuinely shared plumbing goes in shell.js/shell.css. A tool's own algorithm and
one-off CSS stay in that tool's file. Promote something to shared once a second tool needs
the identical thing, not before.

## Conventions

- **Adding a tool:** add a `TOOLS` entry, keep each category sorted alphabetically by name,
  and give it an `icon` from `ICONS` in shell.js (one icon per action, shared across
  categories). The page needs `data-category` on `<html>` and that category's `theme-color`.
- **Consolidate by family of operation.** Prefer adding a mode to an existing tool (Adjust
  gained filters, Merge gained a grid layout) over a new page per small feature.
- **Cache busting:** bump `?v=` on `shell.css` / `shell.js` sitewide whenever either file's
  content changes. Currently `shell.css?v=27`, `shell.js?v=33`.
- **Downloads** are named `original name (verb).ext`, e.g. `beach (compressed).jpg`. Merge
  tools use a fixed name like `merged.png`.
- **Output follows the input's format** unless she picks one. A lossless format for a lossy
  input is the "ballooning" bug (PNG for photos, WAV for MP3s): Image Merge, Adjust, Redact,
  Transform and Watermark keep JPEG/WebP; Audio Edit, Merge and Speed use MP3 unless every
  input is lossless; image-in-PDF uses JPEG for opaque photos. Image Metadata strips JPEG
  segments without re-encoding (keeps the ICC profile and Orientation). Merge and Organize
  keep fillable form fields. Image Merge's grid can crop to fill, show each
  image whole (cells take the median shape, never upscale; the space around images and any
  empty cells use the Background color, or the border color when a colored border is on), or fill rows (justified rows:
  whole images in list order, each row scaled to the full width, no empty space; the
  stepper then counts rows, defaulting to the most square result). Image Merge picks JPEG when any input is a JPEG
  (PNG of merged photos came out 5x bigger than the originals), and never turns PNG inputs
  into JPEG on its own. It offers JPEG, PNG and WebP. Its Size choice (Full size, Large = 12 MP, Medium = 4 MP; Large by
  default) caps the pixel count, because 27 phone photos merged at full size made a 22 MP
  file: 40 MB as PNG, 18 MB as JPEG. The layout is worked out first and drawn once at its
  final size: drawing at full size and shrinking after came out blank for 20 phone photos.
- **JPEG quality defaults to 100% everywhere** (Mindy's rule: no JPEG artifacts by
  default), except Image and Document Compress, whose whole job is trading quality for
  size. At 100% a pink border next to photos differed from PNG by at most 3 of 255 levels,
  at half the file size.
- **Batch buttons are all "Download all"**, and image formats are written "JPEG" in the UI
  (the file extension stays .jpg).
- **Defaults chosen on 2026-11-23:** Image Compress follows the input's format until she
  picks one (not remembered; File size mode uses WebP for PNGs); Image Convert targets
  JPEG; Video Strip saves MP3; Video Volume at 100% and Speed at 1x disable export;
  Images to PDF embeds a JPEG's own bytes when it needs no rotation, and gives a Letter or
  A4 page to a paper-shaped scan with no dpi. Re-rendered video caps its bitrate at 1.5x
  the source's own (tools set `sourceVideo.sourceFile`). Bad files are still reported with
  `alert()`: it's unmissable and the same in every tool. Owner-locked PDFs are refused by
  pdf-lib tools with a message pointing to Convert, Compress and OCR, which can read them.
- **Batch tools** (13 of them) share one pattern: a `.file-list` with `data-id` rows, a
  "Download all" button, `Haven.wireFileList`, `Haven.downloadSequentially`, and a
  `downloaded` flag driving `Haven.warnBeforeUnload`.
- **Compress tools keep the original** (Video and Document Compress): if the result isn't
  smaller, nothing is downloaded and the status says so.
- **Every control that does nothing yet must be disabled,** and every disabled control must
  be enabled again once it can act. A control that is never enabled is a dead tool (Document
  Watermark shipped like this).
- **No privacy or reassurance copy.** Mindy is the only user, so nothing says files stay
  local, never leave the tab, aren't uploaded, and so on, and nothing is aimed at search
  engines. Page titles are just `<Tool name> | MinTools`.
- **Writing:** full, friendly sentences addressed to the reader. No dashes as sentence
  punctuation (em, en, or `--`) in prose or code comments: use a colon, comma, or period.
  Hyphens in compounds and the UI glyphs `—` / `–` in stat readouts are fine. Third-party
  files stay verbatim.
- **Comments** explain a non-obvious why in a sentence or two. History goes in this file
  (briefly), not in code.
- **After loading a file, the preview area must show it** (image, page thumbnails, video
  frame, waveform, or file details). A blank preview reads as broken. The preview area
  top-aligns its items so long toolbars don't push content below the fold, and packs rows to
  the top only once the dropzone is hidden (`:has(> .dropzone[style*="none"])`), so the empty
  dropzone still stretches to fill the whole panel. On tools with a tall toolbar the dropzone is taller than the window, so
  its text uses sticky bottom insets to stay near the middle of the window. Any layout change to `.preview-area`
  must be checked in both states: empty (dropzone fills the panel) and loaded. Any other box
  in `.preview-area` must be `display:none` while it's empty, or it takes a share of the
  panel's height and leaves a gap under the dropzone.
- **Batch tools select the first file in list order** once it has loaded, not whichever file
  finished decoding first.
- **In file lists,** put a row's detail (size, pages, duration) under the name in a
  `.name-stack`, and give `.name` a `title` with the full file name. Rows with move buttons
  use `.reorderable`, `.file-main` and `.row-actions`, so the buttons drop below the name in
  the narrow toolbar.
- **Before calling a change done:** load every touched page from a server and under `file://` with zero console
  errors, run each touched tool end to end with a real file (load, main action, download,
  and "Download all" for batch tools), check the output file itself, and screenshot the page
  after loading a file to confirm the preview actually shows it.

## Design system

- Refreshed 2026-12-26. Y2K pop-art in flat color: dark violet 2px outlines on panels, a
  hard offset shadow in the category's color, pixel icons, and the wavy edge (header, and
  the side of each homepage drawer). No gradients, blurs, or soft shadows.
- **Color means category:** image pink, audio amber, video blue, document green, homepage
  lavender. `data-category` on `<html>` (or on a drawer or menu group) sets `--tint` (fills),
  `--tint-soft` (washes behind text) and `--accent` (text and icons on white). A page's
  `theme-color` repeats its `--tint`.
- **Button states:** a chosen option is filled with `--tint`; the button that saves the result
  (`.btn.primary`) is solid violet. Disabled controls go pale through `--border-color` and
  `--text-disabled`, not opacity.
- **Icons** are Pixelarticons 2.4.2 (MIT), pasted in as SVG with class `icon`. They sit on a
  24-unit grid with 2-unit pixels, so show them at 12, 24, 36, 48 or 72px only. A few (text,
  line, box, layouts, positions) are hand-drawn on the same grid.
- **App icon** (`favicon.*`): a pixel toolbox on a 16 by 16 grid, one drawer per category color.
  Bump its own `?v=` on every page when it changes.
- `.modes` and `.actions` wrap, so short choices share a row and Download stays near.
- IBM Plex Mono everywhere, weights 400 and 600 only.
- Form-control edges use `--control-border` (3.7:1 on white). The wordmark cursor blinks five
  times, then stays lit (WCAG 2.2.2).
- Colors, shadows, sizes and fonts are tokens at the top of `shell.css`. Tokenize values that
  represent one real shared decision. Don't force coincidentally equal numbers into tokens.
- Scrollbars are the browser's own, styled with `::-webkit-scrollbar` in shell.css: 8px wide to look at and 14px to grab, like in
  every Min app, in the page's own category color. Mindy needs
  to click and drag them, so never hide them or draw them with a script. The page's track is
  always there and continues the header, wave and all, so change its 56px and 66.5px if the header's height changes.
- All native chrome is restyled (range sliders, checkboxes, number steppers). Every
  custom control needs hover, focus, and `:disabled` states, plus `forced-colors` handling
  where colors carry meaning.
- Layout: 300px toolbar column plus preview area on desktop; under 800px the preview stacks
  first. The homepage and the bottom of every tool page share `renderToolSections`: one
  drawer per category, four columns because the categories hold 8, 4, 12 and 7 tools.
- Rejected, don't reintroduce: UPNG.js (made PNGs bigger; the hand-written encoder in Image
  Compress replaced it), a JSZip "any files" mode, native `text-decoration:wavy` for links,
  ffmpeg.wasm-scale dependencies (so no general video format conversion).

## How Mindy likes to work

- Explain root causes, not just patches.
- Expect several rounds of small visual tweaks. Check that a change landed.
- Keep every tool page consistent: a wording or styling change on one usually applies to
  the others and the homepage.
- Show measured evidence (computed styles, pixel samples, real output files) rather than
  "looks right."
- She may edit files in another editor between sessions. Re-read before editing.
- Very clear, literal instructions. For terminal commands, say which folder to be in first.

## Known limits

- Video tools that re-render (`recordCanvasFromVideo`) take about as long as the clip.
  Chrome stops drawing frames while the window is minimized or covered (the sound plays
  on), which froze 5 minutes of a 7-minute export left in the background. So the recorder,
  the video (and Merge's scheduled sound) pause while the page is hidden and resume when
  it's shown again: an export only progresses while the window is visible.
- pdf.js stays on 3.11.174: 4.x ships only as ES modules, which don't load from file://.
  Its eval is off (`openPdf`). Under file:// its worker runs on the page itself.
- Image Redact's strength and brush scale with the image (factor shorter side / 1000), so
  maximum strength hides 60 px text on a 4000 px photo. Blur uses the canvas blur filter.
- Audio Speed and Video Speed keep pitch by default ("Keep the original pitch"). Audio
  Speed's is a plain-JS WSOLA time stretch; its speed change resamples through a 32-bit
  float WAV decoded by the browser (filtered), because playbackRate aliased. Preview and
  download share one render. Video Speed uses `preservesPitch`.
- Video Speed reloads the video before each export: a second recording from the same
  element came out about 2 s long and silent. Real-time capture can't keep up with 1440p60
  at 2x on a slow machine (the clip comes out long).
- Document Compress turns pages into pictures, so text is no longer selectable.
- Image Metadata reads and strips JPEG only.
- Video Merge saves MP4 by default, like the other video tools, and falls back to WebM if an MP4 export comes out without a video track.
- MediaRecorder's bitrate is only a request: on her PC (Windows, hardware H.264) a 19.5 MB
  Video Compress target came out 38.3 MB, while headless software encoding lands close.
  File size mode re-records with the bitrate scaled by the overshoot (over 5%, up to three
  tries, smallest kept). It also lowers the resolution by itself when the target leaves too
  few bits for the full size (`dimsForBitrate`), and the file name then says so (`480p`).
- Document Edit writes text with the standard PDF fonts (Helvetica, Times, Courier), which
  only cover Western European characters; anything else saves as "?" and the status says
  so. Fillable fields work for normal (AcroForm) PDFs, not XFA forms.

## Document Edit notes

- Undo and redo cover the form fields too (one step per box filled in). While a signature is being drawn, Ctrl+Z takes back
  its last stroke.
- Fills form fields, and adds text, today's date, marks, freehand ink, highlights, lines,
  boxes, white out, and a signature (drawn, typed, or from an image). Everything stays
  movable and resizable until download.
- Added objects are stored in scale-1 pdf.js viewport points (y down). Export maps them
  with `viewport.convertToPdfPoint`, which handles page rotation and crop offsets; text and
  images get their rotation from the mapped direction of screen "right". Tested on a
  90-degree rotated page.
- Fields are real HTML inputs over the page (pdf.js renders with `ENABLE_FORMS`, so field
  appearances aren't painted underneath). On export pdf-lib sets only the fields she
  touched, and auto-sized text fields get the preview's size written in, because pdf-lib's
  own auto size made multi-line text huge.
- pdf-lib's field setters reject many real forms, so a typed value is never dropped:
  - Its `setFontSize` throws on a field with no `/DA` (her form's Date box). That once made
    the whole field be skipped. The size is now optional and the text saves regardless.
  - Check boxes and radio buttons are written directly (`/V` plus each widget's `/AS`),
    keyed by export value. A Yes / No / "Yes, with assistance" set is often one check box
    field with a widget per answer: `check()` would tick the wrong one, and the preview
    used to tick all three.
  - Dropdowns whose options have separate codes get the code written directly (pdf-lib
    would save the label). Anything else a setter rejects is written as a raw value with
    `NeedAppearances` on, so the reader app draws it.
  - Appearances are redrawn per field, and `save()` runs with `updateFieldAppearances:
    false`, because one character the standard font can't draw used to fail the whole save.
  - If locking (flatten) throws, the save restarts from the original and sets every field
    read-only instead, since a failed flatten can leave the fields half done.
- On-screen fonts are Arial, Times New Roman and Courier New (metric matches), and each has
  a measured baseline offset so saved text lands where the preview showed it.
- Signature and Initials are separate tools. Each is made (draw, type, or image), saved with
  an explicit Save button, and kept in localStorage until she deletes or replaces it, so she
  only makes it once. Saved images are capped at 800px wide to stay small in storage.
- The tool grid uses `minmax(0,1fr)` columns with the icon above the label. Plain `1fr`
  couldn't shrink below "Highlight", which made the toolbar scroll sideways and clip.
- Shows one page at a time with a page bar (arrows and "Page 3 of 10"), not a long
  scrolling stack, so the tools stay in view. At 100% zoom a page fits the panel's width
  and the window's height. Page Up/Down flip pages, and so do the left/right arrows when
  nothing is selected. Undo and redo jump to the page they changed. The shown page and
  its neighbors are rendered, so flipping is instant.
- Its toolbar was briefly sticky with its own scrollbar. Mindy rejected that: no tool's
  toolbar scrolls by itself, so it's a normal toolbar like every other tool's.
