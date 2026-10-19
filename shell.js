window.Haven = (function () {
  // Custom scroll-position cue, replacing the native scrollbar hidden in
  // shell.css (to stop it squishing the header's wavy edge). Runs
  // automatically on every page as a side effect of loading this script.
  // Local-file navigation fix. When the site is opened straight off disk
  // (file:// protocol) instead of served by a web server, the clean folder
  // URLs (e.g. tools/image-adjust) don't resolve to that folder's index.html
  // the way a server does, so links break. This rewrites every internal nav
  // link to point at the real index.html file, but ONLY under file://; when
  // the site is actually hosted it does nothing. Runs on DOMContentLoaded,
  // after the header/footer/nav links are rendered, so it catches those too.
  (function initLocalFileLinks() {
    if (location.protocol !== 'file:') return;
    var shellEl = document.querySelector('script[src*="shell.js"]');
    var root = (shellEl ? shellEl.getAttribute('src') : '').replace(/shell\.js.*$/, '');
    var rootUrl = new URL(root || './', location.href).href;
    var curDir = location.href.replace(/[^/]*$/, '');
    var rel = decodeURIComponent(curDir.slice(rootUrl.length)).replace(/\/+$/, '');
    function resolve(href) {
      var segs = href.charAt(0) === '/' ? [] : (rel ? rel.split('/') : []).slice(0, -1);
      href.split('/').forEach(function (seg) {
        if (seg === '' || seg === '.') return;
        if (seg === '..') { if (segs.length) segs.pop(); }
        else segs.push(seg);
      });
      return segs.join('/');
    }
    function run() {
      var links = document.querySelectorAll('a[href]');
      for (var i = 0; i < links.length; i++) {
        var raw = links[i].getAttribute('href');
        if (!raw || raw.charAt(0) === '#') continue;
        if (/^[a-zA-Z][\w+.\-]*:/.test(raw) || raw.slice(0, 2) === '//') continue;
        var hi = raw.indexOf('#');
        var pathPart = hi >= 0 ? raw.slice(0, hi) : raw;
        var hash = hi >= 0 ? raw.slice(hi) : '';
        if (pathPart === '') continue;
        var lastSeg = pathPart.replace(/\/+$/, '').split('/').pop();
        if (/\.[a-zA-Z0-9]+$/.test(lastSeg)) continue;
        var targetRel = resolve(pathPart);
        links[i].setAttribute('href', root + (targetRel === '' ? 'index.html' : targetRel + '/index.html') + hash);
      }
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
    else run();
  })();

  (function initScrollIndicator() {
    const el = document.createElement('div');
    el.className = 'scroll-indicator';
    document.body.appendChild(el);
    let hideTimer = null;

    function update() {
      const doc = document.documentElement;
      const scrollable = doc.scrollHeight > doc.clientHeight + 1;
      if (!scrollable) {
        el.classList.remove('visible');
        return;
      }
      const thumbHeight = Math.max(30, (doc.clientHeight / doc.scrollHeight) * doc.clientHeight);
      const maxScroll = doc.scrollHeight - doc.clientHeight;
      const scrollRatio = maxScroll > 0 ? doc.scrollTop / maxScroll : 0;
      el.style.height = thumbHeight + 'px';
      el.style.top = (scrollRatio * (doc.clientHeight - thumbHeight)) + 'px';
      el.classList.add('visible');
      clearTimeout(hideTimer);
      hideTimer = setTimeout(() => el.classList.remove('visible'), 1000);
    }

    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  })();

  // Ordered alphabetically by name WITHIN each category, with a 6-color
  // rainbow tint cycling from pink: pink(319 deg) > peach(33) > lemon(48)
  // > mint(155) > sky(200) > purple(285): CYCLING back to pink for the
  // 7th tool in that category onward, rather than inventing a 7th/8th/etc.
  // tint. Pink leads the cycle (a deliberate choice, not hue-order default)
  // because it was judged to look best as the first color tools reach; the
  // rest of the cycle still runs in the same ascending-hue rotation as
  // before, just starting from a different point around the wheel.
  // Tool-tint pairing was never meant to be permanent (redact isn't "the
  // pink one", transform is "the pink one" now, and next reshuffle it'll be
  // someone else): it's recomputed from scratch, in alphabetical order,
  // every time a tool is added *within its own category* (the cycle restarts
  // at pink per category, it does not carry across image/audio/video/document).
  // `category` drives both the homepage's grouped sections and this
  // per-category tint cycle: when adding a tool, re-sort just that
  // category's entries alphabetically first, THEN reassign tint = the
  // 6-color cycle by position within that category: don't just append a
  // new entry with a guessed tint.
  const TOOLS = [
    { id: 'image-adjust',    name: 'Image Adjust',    desc: 'Brightness, contrast, saturation, and filters', href: 'tools/image-adjust', tint: 'pink', category: 'image' },
    { id: 'image-compress',  name: 'Image Compress',  desc: 'Shrink an image',                      href: 'tools/image-compress', tint: 'peach', category: 'image' },
    { id: 'image-convert',   name: 'Image Convert',   desc: 'Swap image formats',                   href: 'tools/image-convert', tint: 'lemon', category: 'image' },
    { id: 'image-merge',     name: 'Image Merge',     desc: 'Combine images into one',              href: 'tools/image-merge', tint: 'mint', category: 'image' },
    { id: 'image-metadata',  name: 'Image Metadata',  desc: 'View and remove hidden EXIF data',      href: 'tools/image-metadata', tint: 'sky', category: 'image' },
    { id: 'image-redact',    name: 'Image Redact',    desc: 'Blur, pixelate, or black out an image', href: 'tools/image-redact', tint: 'purple', category: 'image' },
    { id: 'image-transform', name: 'Image Transform', desc: 'Crop, resize, rotate, or flip',        href: 'tools/image-transform', tint: 'pink', category: 'image' },
    { id: 'image-watermark', name: 'Image Watermark', desc: 'Stamp a text or image watermark',      href: 'tools/image-watermark', tint: 'peach', category: 'image' },

    { id: 'audio-convert', name: 'Audio Convert', desc: 'Swap audio formats',          href: 'tools/audio-convert', tint: 'pink', category: 'audio' },
    { id: 'audio-editor',  name: 'Audio Edit',    desc: 'Trim, fade, and adjust volume', href: 'tools/audio-editor', tint: 'peach', category: 'audio' },
    { id: 'audio-merge',   name: 'Audio Merge',   desc: 'Combine audio clips into one', href: 'tools/audio-merge', tint: 'lemon', category: 'audio' },
    { id: 'audio-speed',   name: 'Audio Speed',   desc: 'Speed up, slow down, or reverse a clip', href: 'tools/audio-speed', tint: 'mint', category: 'audio' },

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

    { id: 'document-compress', name: 'Document Compress', desc: 'Shrink a PDF’s file size', href: 'tools/document-compress', tint: 'pink', category: 'document' },
    { id: 'document-convert',  name: 'Document Convert',  desc: 'PDF pages to JPG/PNG, or images to PDF', href: 'tools/document-convert', tint: 'peach', category: 'document' },
    { id: 'document-merge',    name: 'Document Merge',    desc: 'Combine PDF files into one',    href: 'tools/document-merge', tint: 'lemon', category: 'document' },
    { id: 'document-ocr',      name: 'Document OCR',      desc: 'Extract text from an image or PDF', href: 'tools/document-ocr', tint: 'mint', category: 'document' },
    { id: 'document-organize', name: 'Document Organize', desc: 'Reorder, rotate, or split PDF pages', href: 'tools/document-organize', tint: 'sky', category: 'document' },
    { id: 'document-watermark', name: 'Document Watermark', desc: 'Stamp a text or image watermark', href: 'tools/document-watermark', tint: 'purple', category: 'document' }
  ];

  // Homepage category order + the label each renders under: audio/video
  // sections just won't render at all until TOOLS has an entry for them.
  const CATEGORIES = [
    { id: 'image', label: 'Image Tools' },
    { id: 'audio', label: 'Audio Tools' },
    { id: 'video', label: 'Video Tools' },
    { id: 'document', label: 'Document Tools' }
  ];

  // Two time-format flavors, each duplicated identically across multiple
  // tool pages before this. formatClipTime keeps one decimal place, for
  // trim/scrub readouts precise enough to see a fade or a fine seek
  // (Audio Edit, Video Trim, Video GIF). formatDuration rounds to the
  // nearest second, for a clip-list summary where sub-second precision
  // doesn't matter (Audio Merge, Video Merge).
  function formatClipTime(t) {
    const m = Math.floor(t / 60);
    const s = (t - m * 60).toFixed(1).padStart(4, '0');
    return `${m}:${s}`;
  }
  function formatDuration(t) {
    const m = Math.floor(t / 60);
    const s = Math.round(t - m * 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  }

  function formatBytes(n) {
    if (n < 1024) return n + ' B';
    if (n < 1024 * 1024) return (n / 1024).toFixed(1) + ' KB';
    return (n / (1024 * 1024)).toFixed(1) + ' MB';
  }

  // Strips a filename's extension, so a downloaded file can read
  // "photo (compressed).png" instead of "photo.jpg (compressed).png".
  // Was duplicated identically in compress's and convert's own scripts.
  function baseName(filename) {
    const idx = filename.lastIndexOf('.');
    return idx > 0 ? filename.slice(0, idx) : filename;
  }

  // Triggers one browser download per {name, blob} entry, a short delay
  // apart. Firing N <a download> clicks in the same tick gets some of them
  // silently blocked as a popup-spam heuristic in Chrome/Edge; spacing them
  // out avoids that. Used by every tool's batch ("Process all") mode.
  // Makes text safe to put inside innerHTML templates (file names can
  // contain characters like & that would otherwise be read as HTML).
  function escapeHtml(text) {
    return String(text).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  // Two inputs can produce the same output name (song.wav and song.mp3
  // both converting to song.mp3), so repeats get " (2)", " (3)" added.
  function uniqueNames(files) {
    const seen = {};
    return files.map(({ name, blob }) => {
      const key = name.toLowerCase();
      seen[key] = (seen[key] || 0) + 1;
      if (seen[key] === 1) return { name, blob };
      const dot = name.lastIndexOf('.');
      const stem = dot > 0 ? name.slice(0, dot) : name;
      const ext = dot > 0 ? name.slice(dot) : '';
      return { name: stem + ' (' + seen[key] + ')' + ext, blob };
    });
  }

  // Draws a min/max waveform of an AudioBuffer's first channel, sized to
  // the canvas's on-screen width. Same look as Audio Edit's waveform.
  function drawWaveform(canvas, buffer) {
    const W = Math.max(200, Math.round(canvas.clientWidth || 600));
    const H = 160;
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, W, H);
    if (!buffer) return;
    const data = buffer.getChannelData(0);
    const perPx = Math.max(1, Math.floor(data.length / W));
    ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim();
    for (let x = 0; x < W; x++) {
      let min = 1, max = -1;
      const start = x * perPx;
      const end = Math.min(data.length, start + perPx);
      for (let i = start; i < end; i++) {
        const v = data[i];
        if (v < min) min = v;
        if (v > max) max = v;
      }
      if (min > max) { min = 0; max = 0; }
      const yTop = (1 - (max + 1) / 2) * H;
      const yBottom = (1 - (min + 1) / 2) * H;
      ctx.fillRect(x, yTop, 1, Math.max(1, yBottom - yTop));
    }
  }

  async function downloadSequentially(files) {
    for (const { name, blob } of uniqueNames(files)) {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = name;
      a.click();
      URL.revokeObjectURL(url);
      await new Promise(r => setTimeout(r, 400));
    }
  }

  // root = './' on index.html, '../' (or deeper) on other pages. activeId
  // (a TOOLS id) marks that tool as the current page in the dropdown below.
  function renderHeader(el, { root, activeId }) {
    // Skip link: first focusable element on the page, so keyboard/
    // screen-reader users can jump straight past the header to <main>
    // instead of tabbing through it every load. Hidden off-screen until
    // focused (see .skip-link in shell.css).
    const main = document.querySelector('main');
    if (main) {
      if (!main.id) main.id = 'main-content';
      const skip = document.createElement('a');
      skip.href = '#' + main.id;
      skip.className = 'skip-link';
      skip.textContent = 'Skip to content';
      el.insertAdjacentElement('beforebegin', skip);
    }

    // Every tool, grouped by category, for the header's dropdown. A
    // category with zero tools (shouldn't happen, but matches
    // renderToolSections' own defensiveness) just doesn't render.
    const groups = CATEGORIES.map(cat => {
      const tools = TOOLS.filter(t => t.category === cat.id);
      if (!tools.length) return '';
      return `
        <div class="tools-menu-group">
          <h3>${cat.label}</h3>
          <div class="tools-menu-links">
            ${tools.map(t => `
              <a href="${root}${t.href}"${t.id === activeId ? ' aria-current="page"' : ''}><span class="tools-menu-dot tint-${t.tint}"></span>${t.name}</a>
            `).join('')}
          </div>
        </div>
      `;
    }).join('');

    el.innerHTML = `
      <div class="wordmark">
        <a href="${root}"><span class="site-name"><span class="site-name-prompt">&gt;</span> Mindy&rsquo;s Media Tools<span class="site-name-cursor">_</span></span></a>
      </div>
      <details class="tools-menu" id="toolsMenu">
        <summary class="tools-menu-btn" aria-label="All tools">
          Tools
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="14" height="14"><path d="M6 9l6 6 6-6"/></svg>
        </summary>
        <div class="tools-menu-panel">${groups}</div>
      </details>
    `;

    // <details> doesn't close itself on an outside click or Escape:
    // handles both, and returns focus to the button on Escape so keyboard
    // users don't lose their place.
    const menu = el.querySelector('#toolsMenu');
    document.addEventListener('click', e => {
      if (menu.open && !menu.contains(e.target)) menu.removeAttribute('open');
    });
    menu.addEventListener('keydown', e => {
      if (e.key === 'Escape' && menu.open) {
        menu.removeAttribute('open');
        menu.querySelector('summary').focus();
      }
    });
  }

  // Renders TOOLS grouped into their category sections (Image/Audio/Video),
  // each its own `.tool-category` with an `.other-tools-label`-styled `<h2>`
  // above a `.nav-grid`. Used by BOTH the homepage (no `activeId`: shows
  // every tool, plain "Image tools"/"Audio tools"/"Video tools" labels) and
  // every tool page's own footer (`activeId` given: excludes that tool
  // and labels its own category "Other Image Tools" etc., since that
  // section no longer holds the full set). Replaces what used to be two
  // near-identical category-grouping blocks (index.html's own inline
  // script, and this function's single flat "Other tools" list) once the
  // same grouping logic was needed in both places. A category left with
  // zero tools (e.g. audio/video before their first tool existed) just
  // doesn't render at all.
  function renderToolSections(el, { root, activeId }) {
    const activeTool = activeId ? TOOLS.find(t => t.id === activeId) : null;
    const activeCategory = activeTool ? activeTool.category : null;

    // On a tool page, its own category leads (as "Other X tools").
    // The most relevant tools should be the first thing below the fold,
    // not buried after every other category. The homepage (no activeId)
    // keeps the plain Image/Audio/Video order since nothing there is
    // "more relevant" than anything else.
    const orderedCategories = activeCategory
      ? [CATEGORIES.find(c => c.id === activeCategory), ...CATEGORIES.filter(c => c.id !== activeCategory)]
      : CATEGORIES;

    el.innerHTML = orderedCategories.map(cat => {
      const tools = TOOLS.filter(t => t.category === cat.id && t.id !== activeId);
      if (!tools.length) return '';
      const label = cat.id === activeCategory ? `Other ${cat.label}` : cat.label;
      return `
        <section class="tool-category">
          <h2 class="other-tools-label">${label}</h2>
          <nav class="nav-grid">
            ${tools.map(t => `
              <a class="nav-card tint-${t.tint}" href="${root}${t.href}">
                <h3>${t.name}</h3>
                <p>${t.desc}</p>
              </a>
            `).join('')}
          </nav>
        </section>
      `;
    }).join('');
  }

  // Hand-rolled 16-bit PCM WAV encoder for a decoded AudioBuffer: shared
  // by Audio Editor and Audio Convert (identical logic, was duplicated
  // before this). No library needed: WAV's format is simple enough to
  // write directly, same reasoning as compress's own hand-rolled PNG
  // encoder.
  function encodeWav(buffer) {
    const numChannels = buffer.numberOfChannels;
    const sampleRate = buffer.sampleRate;
    const numFrames = buffer.length;
    const blockAlign = numChannels * 2;
    const dataSize = numFrames * blockAlign;

    const out = new ArrayBuffer(44 + dataSize);
    const view = new DataView(out);
    function writeString(offset, str) {
      for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
    }
    writeString(0, 'RIFF');
    view.setUint32(4, 36 + dataSize, true);
    writeString(8, 'WAVE');
    writeString(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, numChannels, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * blockAlign, true);
    view.setUint16(32, blockAlign, true);
    view.setUint16(34, 16, true);
    writeString(36, 'data');
    view.setUint32(40, dataSize, true);

    const channelData = [];
    for (let ch = 0; ch < numChannels; ch++) channelData.push(buffer.getChannelData(ch));

    let offset = 44;
    for (let i = 0; i < numFrames; i++) {
      for (let ch = 0; ch < numChannels; ch++) {
        const s = Math.max(-1, Math.min(1, channelData[ch][i]));
        view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
        offset += 2;
      }
    }
    return new Blob([out], { type: 'audio/wav' });
  }

  // Picks the best video MIME type this browser's MediaRecorder actually
  // supports: tries MP4 first (some browsers, e.g. Safari, can record it
  // directly), falls back to WebM (Chrome/Firefox). Shared by every
  // canvas-re-render video tool (Trim/Transform/Adjust/Watermark) so they
  // all get whichever format is actually best for the visitor's browser,
  // rather than each hardcoding one.
  function pickVideoMimeType() {
    const candidates = [
      'video/mp4;codecs=avc1,mp4a',
      'video/mp4',
      'video/webm;codecs=vp9,opus',
      'video/webm;codecs=vp8,opus',
      'video/webm'
    ];
    return candidates.find(t => window.MediaRecorder && MediaRecorder.isTypeSupported(t)) || 'video/webm';
  }

  // Shared "re-render a video frame-by-frame through a canvas, record the
  // result" pipeline: was identical logic in Video Trim before this,
  // Transform/Adjust/Watermark all need the exact same thing with only
  // their own per-frame drawing differing. No ffmpeg.wasm-scale dependency
  // needed for straight re-encodes like this: canvas.captureStream() +
  // MediaRecorder covers it. The real tradeoff: rendering is tied to actual
  // playback speed (there's no way to decode faster than realtime this
  // way), so export always takes about as long as the rendered range does.
  //
  // Preserves the source video's own audio track untouched by combining
  // canvas.captureStream()'s video track with video.captureStream()'s
  // audio track into one output stream: confirmed with a real audio
  // track end-to-end (decoded byte count > 0 in the exported file) during
  // Video Trim's own testing, not assumed to work.
  //
  // drawFrame(video, canvas, ctx) is called once per rendered frame; it
  // owns everything about what actually lands on the canvas (a plain copy
  // for Trim, a filter/crop/watermark for the others). canvas must already
  // be sized correctly before calling this.
  //
  // videoBitsPerSecond and audioBitsPerSecond are optional target bitrates
  // for re-encoding. Omit both to keep the recorder at the browser's default
  // bitrate (the existing behavior for all current callers).
  async function recordCanvasFromVideo(video, canvas, ctx, { drawFrame, startTime = 0, endTime, fps = 30, videoBitsPerSecond, audioBitsPerSecond } = {}) {
    const mimeType = pickVideoMimeType();
    const outStream = new MediaStream();
    canvas.captureStream(fps).getVideoTracks().forEach(t => outStream.addTrack(t));
    if (video.captureStream) {
      video.captureStream().getAudioTracks().forEach(t => outStream.addTrack(t));
    }

    const recorderOpts = { mimeType };
    if (videoBitsPerSecond) recorderOpts.videoBitsPerSecond = videoBitsPerSecond;
    if (audioBitsPerSecond) recorderOpts.audioBitsPerSecond = audioBitsPerSecond;
    const recorder = new MediaRecorder(outStream, recorderOpts);
    const chunks = [];
    recorder.ondataavailable = e => { if (e.data.size > 0) chunks.push(e.data); };
    const stopped = new Promise(res => { recorder.onstop = res; });

    const wasMuted = video.muted;
    video.muted = true;
    video.currentTime = startTime;
    await new Promise(res => { video.onseeked = res; });

    const end = endTime === undefined ? video.duration : endTime;

    recorder.start();
    await video.play();

    await new Promise(resolveDraw => {
      function tick() {
        if (video.paused || video.ended || video.currentTime >= end) {
          video.pause();
          resolveDraw();
          return;
        }
        drawFrame(video, canvas, ctx);
        requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    });

    recorder.stop();
    await stopped;
    video.muted = wasMuted;

    const blob = new Blob(chunks, { type: mimeType });
    const ext = mimeType.startsWith('video/mp4') ? 'mp4' : 'webm';
    return { blob, mimeType, ext };
  }

  const PLAY_ICON = '<svg viewBox="0 0 24 24" fill="currentColor" width="14" height="14"><path d="M6 4l14 8-14 8V4z"/></svg>';
  const PAUSE_ICON = '<svg viewBox="0 0 24 24" fill="currentColor" width="14" height="14"><rect x="5" y="4" width="5" height="16"/><rect x="14" y="4" width="5" height="16"/></svg>';
  const VOLUME_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="14" height="14"><path d="M4 9v6h4l5 5V4L8 9H4z"/><path d="M17 8a5 5 0 0 1 0 8"/></svg>';
  const MUTE_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="14" height="14"><path d="M4 9v6h4l5 5V4L8 9H4z"/><path d="M16 9l5 6M21 9l-5 6"/></svg>';

  // Shared playback bar for tools whose live preview must stay canvas-based
  // (crop-drag, rotate/flip, watermark stamping all need the actual pixels
  // a scriptable <video> can be redrawn from: a real <video controls>
  // element can't have its frames intercepted and re-drawn with an
  // overlay/transform without either losing the interaction or risking the
  // live preview no longer matching what gets exported). Reused across
  // Video Adjust/Transform/Watermark instead of each tool's own bare
  // <input type=range> scrubber. onFrame is called on every seek, and on
  // every animation frame while playing, so the caller's own canvas redraw
  // (which may include a filter, transform, or stamp) stays in sync with
  // real playback, not just paused-frame scrubbing.
  function wireVideoControls(video, { playPauseBtn, scrubber, timeLabel, muteBtn, volumeSlider, onFrame }) {
    function formatTime(t) {
      if (!isFinite(t)) return '0:00';
      const m = Math.floor(t / 60);
      const s = Math.floor(t % 60).toString().padStart(2, '0');
      return `${m}:${s}`;
    }
    function updateTimeLabel() {
      if (timeLabel) timeLabel.textContent = `${formatTime(video.currentTime)} / ${formatTime(video.duration)}`;
    }
    function updateScrubber() {
      if (scrubber && video.duration) scrubber.value = Math.round((video.currentTime / video.duration) * 1000);
    }
    function setPlayIcon(playing) {
      if (!playPauseBtn) return;
      playPauseBtn.innerHTML = playing ? PAUSE_ICON : PLAY_ICON;
      playPauseBtn.setAttribute('aria-label', playing ? 'Pause' : 'Play');
    }

    let rafId = null;
    function loop() {
      updateScrubber();
      updateTimeLabel();
      if (onFrame) onFrame();
      if (!video.paused && !video.ended) rafId = requestAnimationFrame(loop);
    }

    if (playPauseBtn) {
      setPlayIcon(false);
      playPauseBtn.addEventListener('click', () => {
        if (video.paused) video.play(); else video.pause();
      });
    }
    video.addEventListener('play', () => { setPlayIcon(true); cancelAnimationFrame(rafId); loop(); });
    video.addEventListener('pause', () => {
      setPlayIcon(false);
      cancelAnimationFrame(rafId);
      updateScrubber(); updateTimeLabel();
      if (onFrame) onFrame();
    });
    video.addEventListener('ended', () => setPlayIcon(false));
    video.addEventListener('seeked', () => {
      updateScrubber(); updateTimeLabel();
      if (onFrame) onFrame();
    });
    video.addEventListener('loadedmetadata', () => { updateTimeLabel(); updateScrubber(); });

    if (scrubber) {
      scrubber.addEventListener('input', () => {
        if (video.duration) video.currentTime = (parseInt(scrubber.value, 10) / 1000) * video.duration;
      });
    }

    if (muteBtn) {
      muteBtn.innerHTML = VOLUME_ICON;
      muteBtn.addEventListener('click', () => {
        video.muted = !video.muted;
        muteBtn.innerHTML = video.muted ? MUTE_ICON : VOLUME_ICON;
        muteBtn.setAttribute('aria-label', video.muted ? 'Unmute' : 'Mute');
      });
    }
    if (volumeSlider) {
      volumeSlider.addEventListener('input', () => {
        video.volume = parseInt(volumeSlider.value, 10) / 100;
        video.muted = video.volume === 0;
        if (muteBtn) {
          muteBtn.innerHTML = video.muted ? MUTE_ICON : VOLUME_ICON;
          muteBtn.setAttribute('aria-label', video.muted ? 'Unmute' : 'Mute');
        }
      });
    }

    return { updateTimeLabel, updateScrubber };
  }

  // Shared dropzone wiring (click/keyboard/drag/drop): was duplicated
  // boilerplate in every tool page before this. onFiles always receives
  // the raw FileList; single-file tools just read files[0]. Resets
  // fileInput after every change so re-picking the same file still fires
  // a change event (browsers don't fire change on an unchanged value).
  function wireDropzone(dropzone, fileInput, onFiles) {
    dropzone.addEventListener('click', () => fileInput.click());
    dropzone.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); fileInput.click(); }
    });
    dropzone.addEventListener('dragover', e => { e.preventDefault(); dropzone.classList.add('dragover'); });
    dropzone.addEventListener('dragleave', () => dropzone.classList.remove('dragover'));
    dropzone.addEventListener('drop', e => {
      e.preventDefault();
      dropzone.classList.remove('dragover');
      if (e.dataTransfer.files && e.dataTransfer.files.length) onFiles(e.dataTransfer.files);
    });
    fileInput.addEventListener('change', () => {
      if (fileInput.files && fileInput.files.length) onFiles(fileInput.files);
      fileInput.value = '';
    });
  }

  // Shared undo/redo history for a tool's main canvas: was duplicated
  // near-identically across redact, transform, adjust, and watermark (each
  // with its own history array, historyIndex, MAX_HISTORY, commit/restore,
  // and backBtn/forwardBtn wiring) before this. Snapshots are always
  // {width, height, data}, even for tools whose canvas never actually
  // resizes (redact/adjust/watermark): harmless there, and required for
  // transform (crop/resize/rotate all change canvas dimensions).
  //
  // onRestore(entry) covers whatever a specific tool needs to re-sync after
  // an undo/redo/reset lands a snapshot back onto the canvas: transform's
  // pendingCrop/overlay-size/dims-readout, adjust's sourceCanvas/sliders,
  // watermark's sourceCanvas. That's the part that was never actually
  // identical between tools, so it stays outside this helper as a callback
  // instead of being forced into one shape.
  //
  // backBtn/forwardBtn's click listeners live here now too (they only ever
  // did history navigation in every tool), so a tool page no longer wires
  // them itself.
  function createCanvasHistory(canvas, ctx, { backBtn, forwardBtn, maxHistory = 10, onRestore } = {}) {
    let history = [];
    let historyIndex = -1;

    function updateButtons() {
      if (backBtn) backBtn.disabled = historyIndex <= 0;
      if (forwardBtn) forwardBtn.disabled = historyIndex >= history.length - 1;
    }

    function snapshot() {
      return { width: canvas.width, height: canvas.height, data: ctx.getImageData(0, 0, canvas.width, canvas.height) };
    }

    function restore(entry) {
      canvas.width = entry.width;
      canvas.height = entry.height;
      ctx.putImageData(entry.data, 0, 0);
      if (onRestore) onRestore(entry);
    }

    // Call once an image is loaded: seeds history with the starting state.
    function init() {
      history = [snapshot()];
      historyIndex = 0;
      updateButtons();
    }

    // Call after any edit that should become one discrete undo-able step.
    function commit() {
      history = history.slice(0, historyIndex + 1);
      history.push(snapshot());
      if (history.length > maxHistory) history.shift();
      historyIndex = history.length - 1;
      updateButtons();
    }

    function back() {
      if (historyIndex <= 0) return;
      historyIndex--;
      restore(history[historyIndex]);
      updateButtons();
    }

    function forward() {
      if (historyIndex >= history.length - 1) return;
      historyIndex++;
      restore(history[historyIndex]);
      updateButtons();
    }

    // Collapses back to just the first entry and restores it: what
    // Transform/Adjust/Watermark's "Reset image" button does. Redact's own
    // Reset works differently (repaints the original, then commits a fresh
    // entry on top of the existing chain instead of discarding it) and
    // calls first()/commit() directly rather than this.
    function resetToFirst() {
      if (!history.length) return;
      history = [history[0]];
      historyIndex = 0;
      restore(history[0]);
      updateButtons();
    }

    function first() {
      return history[0];
    }

    function current() {
      return history[historyIndex];
    }

    function canUndo() {
      return historyIndex > 0;
    }

    function canRedo() {
      return historyIndex < history.length - 1;
    }

    // Call from "Choose new image": only touches the history array/button
    // state, not any tool-specific state (pendingCrop, sourceCanvas, slider
    // values, etc.), which each tool page still resets itself.
    function clear() {
      history = [];
      historyIndex = -1;
      updateButtons();
    }

    if (backBtn) backBtn.addEventListener('click', back);
    if (forwardBtn) forwardBtn.addEventListener('click', forward);

    return { commit, init, back, forward, resetToFirst, first, current, canUndo, canRedo, clear, updateButtons };
  }

  // Shared row-click-to-select / remove-button / Clear-All wiring for every
  // batch tool's file list. Was duplicated near-identically across 12 tool
  // pages (each with its own click delegate resolving a row to an index,
  // and its own confirm-then-wipe Clear All handler) before this: the row
  // ->index lookup used three different idioms across those 12 (DOM
  // position, a data-idx attribute, a data-id attribute), unified here on
  // data-id since it's the only one that survives the list re-rendering out
  // from under a stale reference.
  //
  // Callers keep full ownership of their own `files` array and
  // `activeIndex` variable: this only orchestrates calls into them, so each
  // tool's own per-item cleanup (revoking an object URL, or not, if it
  // never created one) and per-tool empty/select state stay exactly as
  // they were.
  //
  // getFiles/getActiveIndex/setActiveIndex: read/write the caller's own
  // state. selectFile(idx): the caller's existing select-and-render
  // function. removeItem(item): caller's own per-item cleanup (splice from
  // the array, revoke a URL if one exists) -- does NOT touch activeIndex or
  // re-render, this helper does that part. clearAll(): caller's own
  // full-wipe (revoke every URL, empty the array). onEmpty(): caller's
  // existing empty-state function (already re-renders the list itself).
  // renderFileList(): caller's own list-redraw function. noun: singular
  // word for the confirm/... this-list? wording ('image', 'video', 'file').
  function wireFileList(fileList, clearAllBtn, {
    getFiles, getActiveIndex, setActiveIndex, selectFile,
    removeItem, clearAll, onEmpty, renderFileList, noun
  }) {
    fileList.addEventListener('click', e => {
      const removeBtn = e.target.closest('.thumb-btn[data-act="remove"]');
      if (removeBtn) {
        const id = parseInt(removeBtn.dataset.id, 10);
        const files = getFiles();
        const idx = files.findIndex(f => f.id === id);
        if (idx === -1) return;
        const activeIndex = getActiveIndex();
        removeItem(files[idx]);
        const remaining = getFiles();
        if (!remaining.length) {
          setActiveIndex(-1);
          onEmpty();
        } else if (idx === activeIndex) {
          selectFile(Math.min(idx, remaining.length - 1));
        } else if (idx < activeIndex) {
          setActiveIndex(activeIndex - 1);
          renderFileList();
        } else {
          renderFileList();
        }
        return;
      }
      const row = e.target.closest('.file-row');
      if (!row) return;
      const id = parseInt(row.dataset.id, 10);
      const idx = getFiles().findIndex(f => f.id === id);
      if (idx !== -1 && idx !== getActiveIndex()) selectFile(idx);
    });

    clearAllBtn.addEventListener('click', () => {
      const files = getFiles();
      if (!files.length) return;
      if (!confirm(`Remove all ${files.length} ${noun}${files.length === 1 ? '' : 's'} from this list?`)) return;
      clearAll();
      setActiveIndex(-1);
      onEmpty();
    });
  }

  // Warns before leaving the page if isDirty() is true at that moment.
  // IsDirty is checked live on every unload attempt, not just wired once,
  // so a tool can flip from dirty to clean (e.g. right after a download)
  // without needing to re-register anything.
  function warnBeforeUnload(isDirty) {
    window.addEventListener('beforeunload', (e) => {
      if (!isDirty()) return;
      e.preventDefault();
      e.returnValue = '';
    });
  }

  // Alternating dark/white dashed stroke ("marching ants"), so a selection
  // or preview outline stays visible over both light and dark parts of a
  // photo. octx is the overlay canvas's 2D context; refWidth scales the
  // dash size (pass the canvas's own width); pathFn issues the actual
  // octx.beginPath()/moveTo()/etc. calls; strokeColor is the dark pass's
  // color (the light pass is always a fixed white). Shared by redact's
  // brush/shape preview and transform's crop-selection preview.
  function strokeHalo(octx, refWidth, pathFn, strokeColor) {
    const dash = refWidth / 150;
    const gap = refWidth / 220;
    const width = Math.max(1.4, refWidth / 450);

    octx.save();
    octx.strokeStyle = strokeColor;
    octx.lineWidth = width;
    octx.setLineDash([dash, gap]);
    octx.lineDashOffset = 0;
    pathFn();
    octx.stroke();
    octx.restore();

    octx.save();
    octx.strokeStyle = 'rgba(255,255,255,0.95)';
    octx.lineWidth = width;
    octx.setLineDash([dash, gap]);
    octx.lineDashOffset = dash;
    pathFn();
    octx.stroke();
    octx.restore();
  }

  return { TOOLS, CATEGORIES, escapeHtml, drawWaveform, formatBytes, formatClipTime, formatDuration, baseName, downloadSequentially, renderHeader, renderToolSections, wireDropzone, wireFileList, strokeHalo, createCanvasHistory, encodeWav, pickVideoMimeType, recordCanvasFromVideo, wireVideoControls, warnBeforeUnload };
})();
