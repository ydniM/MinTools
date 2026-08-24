# Video Compress: design

## Summary

A new client-side tool, `tools/video-compress/`, that makes a video file smaller by
re-encoding it at a lower bitrate and, optionally, a smaller resolution. It runs entirely in
the browser through the same canvas plus `MediaRecorder` pipeline every other video tool
already uses, so it adds no new dependency. This is deliberately not codec or container
transcoding (that would need an ffmpeg.wasm-scale library and stays scoped out). The tool
re-encodes through the browser's own encoder at a quality the user chooses.

## Goals

- Let a person shrink a video so they can send or upload it, without anything leaving the tab.
- Give two ways to ask for compression: by quality, or by a target file size.
- Be honest that the output lands near the requested size, never exactly, because
  `MediaRecorder` aims a bitrate rather than hitting a byte count.
- Reuse the existing shared video pipeline instead of writing a parallel one.

## Non-goals

- Arbitrary codec or container conversion (take any format in, force any format out). That is
  the separately scoped-out "Video Convert" idea and needs much heavier tooling.
- Hitting an exact target file size. Only an estimate is possible with this approach.
- Two-pass encoding or any bitrate control finer than what `MediaRecorder` exposes.

## Control modes

The tool offers two modes, chosen with a `.modes` toggle group (the same mutually-exclusive
button pattern Image Redact uses for Effect and Shape). The fields specific to each mode live
inside that mode's own area, following the standing rule that a conditionally-visible field
belongs with the choice that controls it.

### By quality

- A compression-level slider (for example five steps from "Smaller file" to "Higher
  quality").
- A resolution dropdown: Original, 1080p, 720p, 480p. Downscaling keeps the source aspect
  ratio by scaling to the target height and letting width follow.
- A live "Estimated output" readout, computed from the resulting bitrate and the clip
  duration (which is known from the loaded file's metadata).

### By target size

- A number field: the size the user wants the result to come in under, in MB.
- The tool back-solves the video bitrate from the clip duration:
  `videoBitrate = targetBytes * 8 / duration - audioBitrate`, clamped to a sane minimum floor.
- A readout showing the bitrate this works out to, plus a warning when the math forces the
  bitrate very low (the result will look blocky) or when the target is larger than the source
  (nothing to compress).

Both modes state plainly that the result lands near, not exactly on, the requested size.

## Compression mechanics

Two levers do the actual work:

1. **Video bitrate.** Passed to `MediaRecorder` as `videoBitsPerSecond`. In quality mode the
   compression level maps to a bits-per-pixel factor, multiplied by the chosen output
   resolution and the 30fps render rate to get a bitrate that stays sensible across
   resolutions. In target-size mode the bitrate comes from the back-solve above.
2. **Resolution.** The render canvas is sized smaller than the source, and each frame is drawn
   scaled down onto it. This is the largest single lever on output size.

### Shared helper change

`Haven.recordCanvasFromVideo` gains two optional options, `videoBitsPerSecond` and
`audioBitsPerSecond`, forwarded to `new MediaRecorder(outStream, {...})`. When they are
undefined the recorder behaves exactly as it does today, so this is backward compatible with
every current caller (Trim, Transform, Adjust, Watermark) and needs no changes to them. The
resolution downscale needs no helper change at all: the caller already owns sizing the canvas
and supplies `drawFrame`, so Video Compress sizes the canvas to the chosen resolution and its
`drawFrame` draws the source scaled to fill it.

Because audio is a plain passthrough here (no gain stage), Video Compress can reuse this
shared helper directly, unlike Video Volume, which needed its own recorder for a Web Audio
gain node.

## Format, audio, and the larger-than-original guard

- **Format:** chosen by the existing `Haven.pickVideoMimeType()`, so the visitor gets MP4
  where their browser can record it and WebM otherwise. The hint text notes that an MP4 in can
  come back out as WebM on some browsers, the same behavior other video tools already carry.
- **Audio:** passed through, with `audioBitsPerSecond` capped around 128kbps so audio does not
  quietly eat the budget the user is trying to shrink.
- **Larger-than-original guard:** after export, if the result is not actually smaller than the
  source file (which happens when the source was already efficiently compressed), the tool does
  not hand back the larger file. It keeps the original and tells the user there was nothing to
  gain, matching how Document Compress already handles this case.

## UI and batch mode

The page uses Video Volume's structure as its template:

- A file list with add, select, and remove, wired through `Haven.wireFileList`.
- The shared `sourceVideo` element and `Haven.wireVideoControls` playback bar.
- A single-file "Compress and download" button and a batch "Compress all" button, since one
  compression setting applies uniformly to any number of files. This makes the tool batch
  eligible like the other twelve batch tools.
- `Haven.warnBeforeUnload` guarding a `downloaded` flag, reset on every list mutation and set
  after a successful download, following the convention already used across the batch tools.

Per-file processing stays independent and sequential: each file drives the shared
`sourceVideo` through its own real-time export before the next file loads, because export time
is inherently bound to each clip's own duration.

## Placement, assets, and docs

- A new entry in `shell.js`'s `TOOLS`, `id: 'video-compress'`, in the video category. It
  alphabetizes second among video tools (Adjust, Compress, Extract, and so on), so the whole
  video category's tint cycle recomputes, and tools after it shift color. That is expected, the
  same as every prior tool insertion.
- Its own `og-image.jpg` share card, drawn the same programmatic-canvas way as the other
  per-tool cards, using the tool's recomputed tint.
- A `?v=` bump on `shell.js` (new `TOOLS` entry and helper change) and `shell.css` if any
  shared style is touched, applied sitewide per the cache-busting convention.
- The `sitemap.xml` entry, the CLAUDE.md structure list, and a new dated CLAUDE.md section
  documenting the tool and the shared-helper change.

## Copy

Written to the writing guidelines: no dashes as punctuation, plain language, no marketing
filler. Tool pages no longer carry About or FAQ sections, so the copy is limited to the tool
title, field labels, the mode toggle labels, the export status messages, and the compression
and format disclosure hints.

## Verification

Following the project norm of verifying rather than assuming:

- Syntax-check every touched page's inline `<script>` with `new Function()`, and re-check all
  pages after the `shell.js` version bump touches every `<script src>`.
- Live browser test against the local static server with a synthetic clip built in the browser
  (`canvas.captureStream()` plus `MediaRecorder`), loaded through a real `DataTransfer`-backed
  file input change event. Confirm by direct measurement, not visual assumption:
  - A lower quality level or a lower target size produces a smaller output file.
  - Choosing a smaller resolution actually changes the exported video's pixel dimensions.
  - The estimated-size and computed-bitrate readouts match what the export produces, within the
    expected estimate margin.
  - Batch "Compress all" downloads one correctly named file per input.
  - The larger-than-original guard fires for a source that is already small.
- Note the standing environment caveat: this session's browser pane can throttle the
  `requestAnimationFrame`-driven recording loop for a backgrounded tab, so an export hang during
  automated testing is checked against an untouched video tool before being treated as a
  regression.
