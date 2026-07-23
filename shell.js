window.Loopback = (function () {
  // Custom scroll-position cue, replacing the native scrollbar hidden in
  // shell.css (to stop it squishing the header's wavy edge). Runs
  // automatically on every page as a side effect of loading this script.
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

  // Ordered alphabetically by name, with a 6-color rainbow tint cycling
  // from pink -- pink(319 deg) > peach(33) > lemon(48) > mint(155) >
  // sky(200) > purple(285) -- CYCLING back to pink for the 7th tool
  // onward, rather than inventing a 7th/8th/etc. tint. Pink leads the
  // cycle (a deliberate choice, not hue-order default) because it was
  // judged to look best as the first color tools reach; the rest of the
  // cycle still runs in the same ascending-hue rotation as before, just
  // starting from a different point around the wheel. Tool-tint pairing
  // was never meant to be permanent (redact isn't "the pink one", transform
  // is "the pink one" now, and next reshuffle it'll be someone else) --
  // it's recomputed from scratch, in alphabetical order, every time a tool
  // is added. When adding a tool, re-sort this array alphabetically first,
  // THEN reassign tint = the 6-color cycle by position (position 7 =
  // position 1's color, position 8 = position 2's, etc.) -- don't just
  // append a new entry with a guessed tint.
  const TOOLS = [
    { id: 'adjust',    name: 'Adjust',    desc: 'Brightness, contrast, and saturation', href: 'tools/adjust', tint: 'pink' },
    { id: 'compress',  name: 'Compress',  desc: 'Shrink an image',                      href: 'tools/compress', tint: 'peach' },
    { id: 'convert',   name: 'Convert',   desc: 'Swap image formats',                   href: 'tools/convert', tint: 'lemon' },
    { id: 'merge',     name: 'Merge',     desc: 'Combine images into one',              href: 'tools/merge', tint: 'mint' },
    { id: 'redact',    name: 'Redact',    desc: 'Blur, pixelate, or black out an image', href: 'tools/redact', tint: 'sky' },
    { id: 'transform', name: 'Transform', desc: 'Crop, resize, rotate, or flip',        href: 'tools/transform', tint: 'purple' },
    { id: 'watermark', name: 'Watermark', desc: 'Stamp a text or image watermark',      href: 'tools/watermark', tint: 'pink' }
  ];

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

  // root = './' on index.html, '../' (or deeper) on other pages. The
  // wordmark is intentionally not an <h1> -- each page has exactly one
  // real <h1>, its own title. Pass either `tagline` (a literal string) or
  // `activeId` (looked up in TOOLS) so the tagline can't drift out of
  // sync with the matching nav card.
  function renderHeader(el, { root, tagline, activeId }) {
    const tool = activeId ? TOOLS.find(t => t.id === activeId) : null;
    const label = tool ? `${tool.name}: ${tool.desc}` : tagline;
    el.innerHTML = `
      <div class="wordmark">
        <a href="${root}"><span class="site-name">loop<span>back</span></span></a>
        <div class="tagline">${label}</div>
      </div>
      <div class="readout">
        <div class="row"><span class="label">Sent to server</span><span class="stat-sent">0 B</span></div>
        <div class="row"><span class="label">Processed locally</span><span class="stat-local" id="localBytesValue">0 B</span></div>
      </div>
    `;
  }

  function renderOtherTools(el, { root, activeId, label }) {
    const others = TOOLS.filter(t => t.id !== activeId);
    el.innerHTML = `
      <p class="other-tools-label">${label}</p>
      <nav class="nav-grid">
        ${others.map(t => `
          <a class="nav-card tint-${t.tint}" href="${root}${t.href}">
            <h3>${t.name}</h3>
            <p>${t.desc}</p>
          </a>
        `).join('')}
      </nav>
    `;
  }

  function setLocalBytes(n) {
    const el = document.getElementById('localBytesValue');
    if (el) el.textContent = formatBytes(n);
  }

  // Shared dropzone wiring (click/keyboard/drag/drop) -- was duplicated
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

  // Shared undo/redo history for a tool's main canvas -- was duplicated
  // near-identically across redact, transform, adjust, and watermark (each
  // with its own history array, historyIndex, MAX_HISTORY, commit/restore,
  // and backBtn/forwardBtn wiring) before this. Snapshots are always
  // {width, height, data}, even for tools whose canvas never actually
  // resizes (redact/adjust/watermark) -- harmless there, and required for
  // transform (crop/resize/rotate all change canvas dimensions).
  //
  // onRestore(entry) covers whatever a specific tool needs to re-sync after
  // an undo/redo/reset lands a snapshot back onto the canvas -- transform's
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

    // Call once an image is loaded -- seeds history with the starting state.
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

    // Collapses back to just the first entry and restores it -- what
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

    // Call from "Choose new image" -- only touches the history array/button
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

  // Footer link row (privacy/terms/credits), shared so the links can't
  // drift between pages.
  function renderSiteFooter(el, { root }) {
    const year = new Date().getFullYear();
    el.innerHTML = `
      <p class="copyright">&copy; ${year} loopback</p>
      <div class="footer-links">
        <a href="${root}privacy">Privacy</a>
        <a href="${root}terms">Terms</a>
        <a href="${root}credits">Credits</a>
      </div>
    `;
  }

  return { TOOLS, formatBytes, baseName, renderHeader, renderOtherTools, renderSiteFooter, setLocalBytes, wireDropzone, strokeHalo, createCanvasHistory };
})();
