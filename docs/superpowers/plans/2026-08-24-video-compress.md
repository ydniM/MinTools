# Video Compress Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a client-side Video Compress tool that shrinks a video by re-encoding it at a lower bitrate and optional smaller resolution, entirely in the browser.

**Architecture:** A new `tools/video-compress/` page built on Video Volume's skeleton (file list, shared playback bar, batch mode). It re-encodes through the existing canvas plus `MediaRecorder` pipeline, reusing `Haven.recordCanvasFromVideo` extended with an optional bitrate. Two control modes: by quality (level slider plus resolution dropdown) and by target size (MB field that back-solves a bitrate). No new dependency.

**Tech Stack:** Plain HTML/CSS/JS, no build step. `MediaRecorder`, `canvas.captureStream()`, the shared `window.Haven` helpers in `shell.js`. Verification via `node --check` for `shell.js`, `new Function()` for inline page scripts, and live browser testing with synthetic clips.

## Global Constraints

- **No new dependency, no ffmpeg.wasm.** Re-encode through the browser's own encoder only. Not codec/container transcoding.
- **Everything client-side.** Nothing is uploaded. No network request ever carries file data.
- **`file://` viewing is the target.** All asset paths in the new page are relative (`../../shell.css`, `../../shell.js`), never root-absolute (`/shell.js`).
- **Copy follows the writing guidelines:** no dashes as sentence punctuation (rephrase, or use a colon/comma/period), plain language, no marketing filler. Tool pages carry no About or FAQ sections anymore, so prose is limited to the title, labels, status lines, and disclosure hints.
- **Cache-busting:** `shell.js` content changes this plan, so bump every page's `shell.js?v=10` reference to `?v=11` sitewide. `shell.css` is not touched, so it stays `?v=10`.
- **Tint rule:** within a category, tints are recomputed from scratch in alphabetical order on every insertion, cycling `pink, peach, lemon, mint, sky, purple`, restarting at pink per category. Exact new video-category values are given in Task 2.
- **Render rate is 30fps** (matches `recordCanvasFromVideo`'s default), used in every bitrate and size calculation.
- **Verify, do not assume:** confirm output size, dimensions, and readout math by direct measurement in the browser, not by inspection.

---

### Task 1: Extend `recordCanvasFromVideo` with an optional bitrate

**Files:**
- Modify: `shell.js` (the `recordCanvasFromVideo` function, around line 374-382)

**Interfaces:**
- Produces: `Haven.recordCanvasFromVideo(video, canvas, ctx, { drawFrame, startTime, endTime, fps, videoBitsPerSecond, audioBitsPerSecond })` where the two new options are optional. When both are undefined, behavior is byte-for-byte the same as today.

- [ ] **Step 1: Read the current function**

Read `shell.js` lines 374-417 to confirm the current signature and `MediaRecorder` construction.

- [ ] **Step 2: Add the two options to the destructure and the recorder**

Change the signature line:

```js
async function recordCanvasFromVideo(video, canvas, ctx, { drawFrame, startTime = 0, endTime, fps = 30, videoBitsPerSecond, audioBitsPerSecond } = {}) {
```

Replace the `MediaRecorder` construction so the bitrate options are only included when supplied:

```js
    const recorderOpts = { mimeType };
    if (videoBitsPerSecond) recorderOpts.videoBitsPerSecond = videoBitsPerSecond;
    if (audioBitsPerSecond) recorderOpts.audioBitsPerSecond = audioBitsPerSecond;
    const recorder = new MediaRecorder(outStream, recorderOpts);
```

Update the function's lead comment to note that a caller may pass a target `videoBitsPerSecond`/`audioBitsPerSecond` to re-encode at a chosen quality (this is what Video Compress uses), and that omitting them keeps the recorder at the browser's default bitrate as before.

- [ ] **Step 3: Syntax-check `shell.js`**

Run: `node --check shell.js`
Expected: no output, exit 0 (file parses).

- [ ] **Step 4: Confirm existing callers are unaffected**

Run: `grep -n "recordCanvasFromVideo" shell.js tools/video-trim/index.html tools/video-transform/index.html tools/video-adjust/index.html tools/video-watermark/index.html`
Expected: every existing call passes an options object without the new keys, so each still runs at default bitrate. No code change needed in those callers. Confirm by reading each call site.

- [ ] **Step 5: Commit**

```bash
git add shell.js
git commit -m "Add optional bitrate options to recordCanvasFromVideo"
```

---

### Task 2: Register the tool in `TOOLS` and restain the video category

**Files:**
- Modify: `shell.js` (the `TOOLS` array, video-category block, lines 109-119)

**Interfaces:**
- Produces: a `TOOLS` entry `{ id: 'video-compress', name: 'Video Compress', desc: 'Shrink a video', href: 'tools/video-compress', tint: 'peach', category: 'video' }`, and the full video category re-tinted as below. `id: 'video-compress'` is what the new page passes as `activeId`.

- [ ] **Step 1: Insert the new entry and rewrite all video tints**

The video category, re-sorted alphabetically by name with the new tool, and tints reassigned by position (`pink, peach, lemon, mint, sky, purple`, cycling). Replace the entire video block (lines 109-119) with exactly these 12 entries in this order:

```js
    { id: 'video-adjust',  name: 'Video Adjust',  desc: 'Brightness, contrast, saturation, and filters', href: 'tools/video-adjust', tint: 'pink', category: 'video' },
    { id: 'video-compress', name: 'Video Compress', desc: 'Shrink a video', href: 'tools/video-compress', tint: 'peach', category: 'video' },
    { id: 'extract-frame', name: 'Video Extract', desc: 'Grab a still image from a video', href: 'tools/extract-frame', tint: 'lemon', category: 'video' },
    { id: 'video-to-gif',  name: 'Video GIF',     desc: 'Turn a clip into an animated GIF', href: 'tools/video-to-gif', tint: 'mint', category: 'video' },
    { id: 'video-merge',   name: 'Video Merge',   desc: 'Combine video clips into one',   href: 'tools/video-merge', tint: 'sky', category: 'video' },
    { id: 'video-speed',   name: 'Video Speed',   desc: 'Speed up or slow down a clip',   href: 'tools/video-speed', tint: 'purple', category: 'video' },
    { id: 'video-strip',   name: 'Video Strip',   desc: 'Pull the audio track out of a video', href: 'tools/video-strip', tint: 'pink', category: 'video' },
    { id: 'video-subtitles', name: 'Video Subtitles', desc: 'Burn text captions into a video', href: 'tools/video-subtitles', tint: 'peach', category: 'video' },
    { id: 'video-transform', name: 'Video Transform', desc: 'Crop, resize, rotate, or flip', href: 'tools/video-transform', tint: 'lemon', category: 'video' },
    { id: 'video-trim',    name: 'Video Trim',    desc: "Cut a clip down to size",       href: 'tools/video-trim', tint: 'mint', category: 'video' },
    { id: 'video-volume',  name: 'Video Volume',  desc: 'Turn a video’s volume up or down', href: 'tools/video-volume', tint: 'sky', category: 'video' },
    { id: 'video-watermark', name: 'Video Watermark', desc: 'Stamp a text or image watermark', href: 'tools/video-watermark', tint: 'purple', category: 'video' },
```

Note: only Video Adjust keeps its old tint (pink). Every other video tool changes. That is expected per the tint rule, not a mistake. Do not touch the image, audio, or document blocks.

- [ ] **Step 2: Syntax-check**

Run: `node --check shell.js`
Expected: exit 0.

- [ ] **Step 3: Verify the tint sequence**

Run: `grep -n "category: 'video'" shell.js`
Expected: 12 lines, tints reading in order pink, peach, lemon, mint, sky, purple, pink, peach, lemon, mint, sky, purple.

- [ ] **Step 4: Commit**

```bash
git add shell.js
git commit -m "Register Video Compress in TOOLS and restain the video category"
```

---

### Task 3: Scaffold the Video Compress page (file list, preview, no controls yet)

**Files:**
- Create: `tools/video-compress/index.html`

**Interfaces:**
- Consumes: `Haven.renderHeader`, `Haven.renderToolSections`, `Haven.wireDropzone`, `Haven.wireFileList`, `Haven.wireVideoControls`, `Haven.warnBeforeUnload`, `Haven.baseName`.
- Produces: a working page shell whose file list add/select/remove and video preview function, ready for compression controls in Task 4.

- [ ] **Step 1: Copy Video Volume as the starting point**

```bash
cp tools/video-volume/index.html tools/video-compress/index.html
```

- [ ] **Step 2: Update the head, title, and shell references**

In `tools/video-compress/index.html`:
- Set `<title>Compress Video Online Free, No Upload | Mindy’s Media Tools</title>`.
- Change the `shell.js` reference from `?v=10` to `?v=11`. Leave `shell.css?v=10` as is.

- [ ] **Step 3: Update the tool identity and title**

- Change `<h1 class="tool-title">Video Volume</h1>` to `<h1 class="tool-title">Video Compress</h1>`.
- In both bottom `<script>` calls, change `activeId: 'video-volume'` to `activeId: 'video-compress'`.
- In the JS IIFE, change `originalName = 'video'` default if present; it is reset per file anyway.

- [ ] **Step 4: Replace the Volume fieldset with a placeholder**

Delete the `<fieldset id="volumeFieldset">...</fieldset>` block (lines around 34-40 in the copy). Leave a single empty placeholder comment `<!-- compression controls: Task 4 -->` where it was. Remove the `gainSlider`/`gainOut`/`volumeFieldset` references from the JS for now (the `input` listener on `gainSlider`, the `volumeFieldset.disabled` lines in `selectFile`/`showEmptyState`), so the page runs without them. The export button can stay disabled until Task 5 rewrites export.

- [ ] **Step 5: Syntax-check the inline script**

Run:
```bash
node -e "const fs=require('fs'),h=fs.readFileSync('tools/video-compress/index.html','utf8');const m=[...h.matchAll(/<script>([\s\S]*?)<\/script>/g)];m.forEach((s,i)=>{try{new Function(s[1]);}catch(e){console.log('script',i,'FAIL',e.message);process.exit(1);}});console.log('ok',m.length,'scripts');"
```
Expected: `ok N scripts`, no FAIL.

- [ ] **Step 6: Live test the shell**

Start the static server and open the page:
```bash
python -m http.server 8000
```
In the browser, load `http://localhost:8000/tools/video-compress/`. Build a synthetic clip in the console (a `canvas.captureStream()` plus `MediaRecorder` recording), wrap it in a `File`, and dispatch a real `change` event with a `DataTransfer` on `#fileInput`. Confirm: the file appears in the list, selecting it shows the preview and the playback bar works, remove and Clear all behave, and the console is clean.

- [ ] **Step 7: Commit**

```bash
git add tools/video-compress/index.html
git commit -m "Scaffold the Video Compress page shell"
```

---

### Task 4: Compression controls (mode toggle, quality, resolution, target size, live readout)

**Files:**
- Modify: `tools/video-compress/index.html`

**Interfaces:**
- Consumes: the loaded `sourceVideo` (`videoWidth`, `videoHeight`, `duration`).
- Produces: module-scope helpers `computeOutputDims()` returning `{ w, h }`, and `computeBitrate()` returning `{ videoBitsPerSecond, audioBitsPerSecond }`, both used by Task 5's export. A `settingsSummary()` used in download filenames.

- [ ] **Step 1: Add the controls markup**

In place of the Task 3 placeholder, add:

```html
<fieldset id="compressFieldset" disabled>
  <legend>Compression</legend>
  <div class="modes" role="group" aria-label="Compression mode">
    <button type="button" class="mode-btn active" data-mode="quality">By quality</button>
    <button type="button" class="mode-btn" data-mode="target">By target size</button>
  </div>

  <div id="qualityFields">
    <div class="field">
      <label>Compression level <span id="qualityOut">Balanced</span></label>
      <input type="range" id="qualitySlider" min="1" max="5" step="1" value="3">
    </div>
    <div class="field">
      <label for="resolutionSelect">Resolution</label>
      <select id="resolutionSelect">
        <option value="0">Original</option>
        <option value="1080">1080p</option>
        <option value="720">720p</option>
        <option value="480">480p</option>
      </select>
    </div>
  </div>

  <div id="targetFields" hidden>
    <div class="field">
      <label for="targetSize">Target size (MB)</label>
      <input type="number" id="targetSize" min="1" step="1" value="10">
    </div>
  </div>

  <p class="hint-text" id="estimateOut" aria-live="polite"></p>
  <p class="hint-text">Result lands near this size, not exactly. Output is MP4 where your browser supports it, otherwise WebM.</p>
</fieldset>
```

- [ ] **Step 2: Add the calculation helpers to the IIFE**

```js
const FPS = 30;
const AUDIO_BPS = 128000;
const BPP = { 1: 0.03, 2: 0.06, 3: 0.10, 4: 0.15, 5: 0.22 }; // level -> bits per pixel per frame
const LEVEL_LABEL = { 1: 'Smallest file', 2: 'Smaller file', 3: 'Balanced', 4: 'Higher quality', 5: 'Highest quality' };

let mode = 'quality';

function even(n) { return Math.max(2, Math.round(n / 2) * 2); }

// Output dimensions: never upscale; scale to the chosen target height, width follows aspect.
function computeOutputDims() {
  const sw = sourceVideo.videoWidth, sh = sourceVideo.videoHeight;
  const targetH = parseInt(resolutionSelect.value, 10);
  if (mode === 'target' || !targetH || targetH >= sh) return { w: even(sw), h: even(sh) };
  return { w: even(sw * targetH / sh), h: even(targetH) };
}

function computeBitrate() {
  const dur = sourceVideo.duration || 1;
  if (mode === 'quality') {
    const { w, h } = computeOutputDims();
    const level = parseInt(qualitySlider.value, 10);
    const videoBitsPerSecond = Math.round(w * h * FPS * BPP[level]);
    return { videoBitsPerSecond, audioBitsPerSecond: AUDIO_BPS };
  }
  // target mode: back-solve from target MB over the clip duration
  const targetBytes = Math.max(1, parseFloat(targetSize.value || '0')) * 1024 * 1024;
  const totalBps = targetBytes * 8 / dur;
  const videoBitsPerSecond = Math.max(100000, Math.round(totalBps - AUDIO_BPS));
  return { videoBitsPerSecond, audioBitsPerSecond: AUDIO_BPS };
}

function estimatedBytes() {
  const { videoBitsPerSecond, audioBitsPerSecond } = computeBitrate();
  return (videoBitsPerSecond + audioBitsPerSecond) * (sourceVideo.duration || 0) / 8;
}

function settingsSummary() {
  if (mode === 'quality') {
    const r = parseInt(resolutionSelect.value, 10);
    return 'compressed' + (r ? ' ' + r + 'p' : '');
  }
  return 'compressed';
}

function refreshReadout() {
  if (!hasVideo) { estimateOut.textContent = ''; return; }
  if (mode === 'quality') qualityOut.textContent = LEVEL_LABEL[qualitySlider.value];
  const est = estimatedBytes();
  const orig = activeIndex >= 0 ? files[activeIndex].size : 0;
  let msg = 'Estimated output about ' + Haven.formatBytes(est) + '.';
  if (mode === 'target') {
    const { videoBitsPerSecond } = computeBitrate();
    msg += ' Video bitrate ' + Math.round(videoBitsPerSecond / 1000) + ' kbps.';
    if (orig && parseFloat(targetSize.value) * 1024 * 1024 >= orig) msg += ' That is already larger than this file.';
    if (videoBitsPerSecond <= 100000) msg += ' Very low bitrate: the result may look blocky.';
  }
  estimateOut.textContent = msg;
}
```

Wire the element refs (`compressFieldset`, `qualitySlider`, `qualityOut`, `resolutionSelect`, `targetSize`, `estimateOut`, `qualityFields`, `targetFields`, the two `.mode-btn`s) with `document.getElementById`/`querySelectorAll` at the top of the IIFE next to the existing refs.

- [ ] **Step 3: Wire the mode toggle and input listeners**

```js
document.querySelectorAll('#compressFieldset .mode-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('#compressFieldset .mode-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    mode = btn.dataset.mode;
    qualityFields.hidden = mode !== 'quality';
    targetFields.hidden = mode !== 'target';
    refreshReadout();
  });
});
[qualitySlider, resolutionSelect, targetSize].forEach(el => el.addEventListener('input', refreshReadout));
```

- [ ] **Step 4: Enable/disable and refresh the controls with file state**

In `selectFile`, after the preview loads, add `compressFieldset.disabled = false; refreshReadout();`. In `showEmptyState`, add `compressFieldset.disabled = true; estimateOut.textContent = '';`.

- [ ] **Step 5: Syntax-check**

Run the same `new Function()` extraction command from Task 3 Step 5.
Expected: `ok N scripts`.

- [ ] **Step 6: Live test the readout math**

Load a synthetic clip of known duration and dimensions. In the console, read `estimateOut.textContent` and independently compute the expected estimate from the formulas. Confirm: switching modes hides/shows the right fields; changing the level, resolution, or target updates the readout; the target-larger-than-file and very-low-bitrate warnings appear when expected.

- [ ] **Step 7: Commit**

```bash
git add tools/video-compress/index.html
git commit -m "Add Video Compress controls: modes, bitrate math, live estimate"
```

---

### Task 5: Single-file export (downscale, extended helper, guard, download)

**Files:**
- Modify: `tools/video-compress/index.html`

**Interfaces:**
- Consumes: `computeOutputDims()`, `computeBitrate()`, `settingsSummary()` from Task 4; `Haven.recordCanvasFromVideo` (extended in Task 1); `Haven.baseName`.
- Produces: `exportCurrent()` returning `{ blob, ext, tooBig }`, used by Task 6's batch.

- [ ] **Step 1: Rewrite the export function**

Replace Volume's `recordWithGain`/`exportCurrent` with:

```js
async function exportCurrent() {
  const { w, h } = computeOutputDims();
  renderCanvas.width = w;
  renderCanvas.height = h;
  const { videoBitsPerSecond, audioBitsPerSecond } = computeBitrate();
  const { blob, ext } = await Haven.recordCanvasFromVideo(sourceVideo, renderCanvas, rctx, {
    drawFrame: (v, c, cx) => cx.drawImage(v, 0, 0, c.width, c.height),
    videoBitsPerSecond,
    audioBitsPerSecond
  });
  const originalSize = activeIndex >= 0 ? files[activeIndex].size : Infinity;
  return { blob, ext, tooBig: blob.size >= originalSize };
}
```

- [ ] **Step 2: Rewrite the single-file export button handler**

```js
exportBtn.addEventListener('click', async () => {
  if (!hasVideo) return;
  exportBtn.disabled = true;
  exportStatus.textContent = 'Compressing… this takes about as long as the clip.';
  try {
    const { blob, ext, tooBig } = await exportCurrent();
    if (tooBig) {
      exportStatus.textContent = 'This came out the same size or larger, so we kept your original. The source was already efficiently compressed.';
      return;
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = originalName + ' (' + settingsSummary() + ').' + ext;
    a.click();
    URL.revokeObjectURL(url);
    downloaded = true;
    exportStatus.textContent = 'Done. ' + Haven.formatBytes(blob.size) + '.';
  } catch (err) {
    console.error(err);
    exportStatus.textContent = "Couldn't compress that video. Try a different file.";
  } finally {
    exportBtn.disabled = false;
  }
});
```

- [ ] **Step 3: Update the button label**

Change the primary export button text to `Compress &amp; download`.

- [ ] **Step 4: Syntax-check**

Run the `new Function()` extraction command.
Expected: `ok N scripts`.

- [ ] **Step 5: Live test export by measurement**

With a synthetic clip loaded:
- Export at level 1 (Smallest) and level 5 (Highest), Original resolution. Confirm the level-1 blob is smaller than the level-5 blob (`blob.size`).
- Export at 480p. Load the resulting blob into an offscreen `<video>` and confirm `videoWidth`/`videoHeight` match the computed 480p dimensions, not the source.
- Feed an already-tiny clip at Original + level 5 and confirm the `tooBig` guard fires (status shows the kept-original message, no download).
- Compare the "Done. N." size against the earlier estimate readout and confirm they are within a reasonable estimate margin.

Note the standing environment caveat: if the export hangs under automated testing, reproduce on an untouched video tool (e.g. Video Trim) with the same synthetic clip before treating it as a regression. It is a background-tab `requestAnimationFrame` throttle, not this code.

- [ ] **Step 6: Commit**

```bash
git add tools/video-compress/index.html
git commit -m "Add Video Compress single-file export with downscale and guard"
```

---

### Task 6: Batch "Compress all"

**Files:**
- Modify: `tools/video-compress/index.html`

**Interfaces:**
- Consumes: `exportCurrent()`, `loadIntoPreview()`, `selectFile()`, `Haven.downloadSequentially`.

- [ ] **Step 1: Rewrite the batch handler**

Adapt Volume's `downloadAllBtn` handler to skip both failed files and `tooBig` results:

```js
downloadAllBtn.addEventListener('click', async () => {
  if (files.length < 2) return;
  downloadAllBtn.disabled = true;
  exportBtn.disabled = true;
  const startIndex = activeIndex;
  const results = [];
  let skipped = 0;
  for (let i = 0; i < files.length; i++) {
    const item = files[i];
    exportStatus.textContent = `File ${i + 1} of ${files.length}: loading…`;
    try {
      await loadIntoPreview(item.file);
      exportStatus.textContent = `File ${i + 1} of ${files.length}: compressing…`;
      const { blob, ext, tooBig } = await exportCurrent();
      if (tooBig) { skipped++; continue; }
      results.push({ name: Haven.baseName(item.name) + ' (' + settingsSummary() + ').' + ext, blob });
    } catch (err) {
      console.error(`Couldn't compress ${item.name}:`, err);
    }
  }
  if (startIndex !== -1) await selectFile(startIndex);
  if (!results.length) {
    exportStatus.textContent = skipped ? 'Nothing to download: every file was already smaller than the compressed result.' : "Couldn't compress any of those videos.";
  } else {
    exportStatus.textContent = `Downloading ${results.length} file${results.length === 1 ? '' : 's'}…` + (skipped ? ` (${skipped} skipped, already small)` : '');
    await Haven.downloadSequentially(results);
    exportStatus.textContent = 'Done.';
    downloaded = true;
  }
  downloadAllBtn.disabled = files.length < 2;
  exportBtn.disabled = activeIndex === -1;
});
```

Change the batch button label to `Compress all`.

- [ ] **Step 2: Confirm `exportCurrent` uses the loaded file's size for the guard during batch**

In `exportCurrent`, the `tooBig` check reads `files[activeIndex].size`. During batch, `loadIntoPreview(item.file)` is called without changing `activeIndex`, so the guard would compare against the wrong file. Fix `exportCurrent` to take the size explicitly:

```js
async function exportCurrent(originalSize) {
  const { w, h } = computeOutputDims();
  renderCanvas.width = w;
  renderCanvas.height = h;
  const { videoBitsPerSecond, audioBitsPerSecond } = computeBitrate();
  const { blob, ext } = await Haven.recordCanvasFromVideo(sourceVideo, renderCanvas, rctx, {
    drawFrame: (v, c, cx) => cx.drawImage(v, 0, 0, c.width, c.height),
    videoBitsPerSecond,
    audioBitsPerSecond
  });
  const cmp = originalSize === undefined ? (activeIndex >= 0 ? files[activeIndex].size : Infinity) : originalSize;
  return { blob, ext, tooBig: blob.size >= cmp };
}
```

Update the single-file handler call to `exportCurrent()` (unchanged) and the batch call to `exportCurrent(item.size)`.

- [ ] **Step 3: Syntax-check**

Run the `new Function()` extraction command.
Expected: `ok N scripts`.

- [ ] **Step 4: Live test batch**

Load two synthetic clips. Click Compress all. Confirm two correctly named files download (400ms apart via `downloadSequentially`), the active selection is restored afterward, and a deliberately-tiny clip in the batch is skipped with the count shown.

- [ ] **Step 5: Commit**

```bash
git add tools/video-compress/index.html
git commit -m "Add Video Compress batch mode"
```

---

### Task 7: Sitewide version bump, sitemap, and docs

**Files:**
- Modify: every `*.html` referencing `shell.js?v=10` (all pages except the new one, which already uses v=11)
- Modify: `sitemap.xml`
- Modify: `CLAUDE.md`

- [ ] **Step 1: Bump `shell.js` version sitewide**

Replace `shell.js?v=10` with `shell.js?v=11` across all HTML files. From the repo root:

```bash
grep -rl "shell.js?v=10" --include=*.html . | while read f; do sed -i 's/shell\.js?v=10/shell.js?v=11/g' "$f"; done
```

Confirm no stragglers:
```bash
grep -rn "shell.js?v=10" --include=*.html . ; echo "remaining above (should be none)"
```
Leave `shell.css?v=10` untouched (verify it still reads v=10 on a couple of pages).

- [ ] **Step 2: Add the sitemap entry**

In `sitemap.xml`, add a `<url>` entry for `tools/video-compress` matching the format of the other tool entries (same `loc` base, `priority`, and any `changefreq`/`lastmod` fields the siblings use).

- [ ] **Step 3: Update the CLAUDE.md structure snapshot and add a dated section**

- In the `tools/` structure block, add `video-compress/index.html` in the video group.
- Add a new dated section titled `## Video Compress tool added (2026-08-24)` documenting: the two control modes, the reuse of `recordCanvasFromVideo` with the new optional `videoBitsPerSecond`/`audioBitsPerSecond` (backward compatible), the resolution downscale as the largest lever, the larger-than-original guard mirroring Document Compress, batch eligibility, and the video-category tint reshuffle (only Video Adjust kept its tint). Note that this is not codec/container transcoding, which stays scoped out.

- [ ] **Step 4: Syntax-check every page after the bump**

Run the `new Function()` extraction command across all pages to confirm the sed pass broke nothing:

```bash
node -e "const fs=require('fs');const g=require('child_process').execSync('grep -rl \"<script>\" --include=*.html .').toString().trim().split('\n');let bad=0;g.forEach(f=>{const h=fs.readFileSync(f,'utf8');[...h.matchAll(/<script>([\s\S]*?)<\/script>/g)].forEach((s,i)=>{try{new Function(s[1]);}catch(e){console.log(f,'script',i,e.message);bad++;}})});console.log(bad?('FAIL '+bad):'all scripts ok');"
```
Expected: `all scripts ok`.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "Bump shell.js to v=11 sitewide, add sitemap entry and docs for Video Compress"
```

---

### Task 8: Per-tool share card (og-image.jpg)

**Files:**
- Create: `tools/video-compress/og-image.jpg`
- Modify: `tools/video-compress/index.html` (the `og:image` meta reference)

**Note on scope:** the tint reshuffle in Task 2 makes the 11 other video tools' existing `og-image.jpg` cards stale (their baked-in tint no longer matches). Whether to regenerate those 11 is flagged for the user in the execution handoff, not included here. Given the local-only pivot (no public site, cards render nowhere), regenerating them is optional. This task creates only the new tool's card, matching the spec.

- [ ] **Step 1: Confirm the meta reference exists**

The page was copied from Video Volume, so it already has `og:image` pointing at Video Volume's path. Update it to `og-image.jpg` in this tool's own folder (relative), matching how sibling tool pages reference their own card.

- [ ] **Step 2: Generate the card**

Follow the established programmatic-canvas process documented in CLAUDE.md ("Basic backlink/share prep" and the per-tool card passes): draw a 1200x630 canvas using the tool's recomputed tint (`peach`), the wordmark, the eyebrow label "Video Tool", the name "Video Compress", the description "Shrink a video", and the standard "Nothing you use here ever leaves your browser" line. Export as JPEG at quality 0.85. Save the decoded bytes to `tools/video-compress/og-image.jpg`.

- [ ] **Step 3: Verify the file**

Confirm the file starts with the JPEG marker `FFD8` and ends with `FFD9`, and that its `og:image` meta path resolves to it.

- [ ] **Step 4: Commit**

```bash
git add tools/video-compress/og-image.jpg tools/video-compress/index.html
git commit -m "Add Video Compress share card"
```

---

## Self-Review

**Spec coverage:**
- Two control modes (quality + resolution, target size): Task 4. ✓
- Reuse `recordCanvasFromVideo` extended with optional bitrate: Task 1, used in Task 5. ✓
- Resolution downscale via smaller canvas: Task 5 `computeOutputDims` + `renderCanvas` sizing. ✓
- `pickVideoMimeType` format + MP4/WebM disclosure: inherited via the helper; hint text in Task 4. ✓
- Audio passthrough capped ~128kbps: `AUDIO_BPS` in Task 4, passed in Task 5. ✓
- Larger-than-original guard: Task 5 `tooBig`, batch skip in Task 6. ✓
- File list, wireFileList, playback bar, warnBeforeUnload, batch: Tasks 3 and 6 (inherited from Volume skeleton). ✓
- Placement/tint/id: Task 2. og-image: Task 8. Version bump/sitemap/CLAUDE.md: Task 7. ✓
- Live estimate readout: Task 4 `refreshReadout`. ✓
- Verification by measurement: verify steps in Tasks 5 and 6. ✓

**Placeholder scan:** No TBD/TODO. The Task 3 placeholder comment is explicitly replaced in Task 4. Every code step carries real code.

**Type consistency:** `exportCurrent` is defined in Task 5 and refined once in Task 6 Step 2 (adding an `originalSize` param); both call sites are updated in that same step, so no dangling signature. `computeOutputDims`/`computeBitrate`/`settingsSummary`/`refreshReadout` names are used consistently across Tasks 4-6. `videoBitsPerSecond`/`audioBitsPerSecond` match the Task 1 helper option names.
