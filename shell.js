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

  const TOOLS = [
    { id: 'redact',   name: 'Redact',   desc: 'Blur, pixelate, or black out an image', href: 'tools/redact', tint: 'pink' },
    { id: 'compress', name: 'Compress', desc: 'Shrink an image',                      href: 'tools/compress', tint: 'mint' },
    { id: 'convert',  name: 'Convert',  desc: 'Swap image formats',                   href: 'tools/convert', tint: 'sky' },
    { id: 'merge',    name: 'Merge',    desc: 'Combine images into one',              href: 'tools/merge', tint: 'peach' }
  ];

  function formatBytes(n) {
    if (n < 1024) return n + ' B';
    if (n < 1024 * 1024) return (n / 1024).toFixed(1) + ' KB';
    return (n / (1024 * 1024)).toFixed(1) + ' MB';
  }

  // root = './' on index.html, '../' (or deeper) on other pages. The
  // wordmark is intentionally not an <h1> -- each page has exactly one
  // real <h1>, its own title. Pass either `tagline` (a literal string) or
  // `activeId` (looked up in TOOLS) so the tagline can't drift out of
  // sync with the matching nav card.
  function renderHeader(el, { root, tagline, activeId }) {
    const tool = activeId ? TOOLS.find(t => t.id === activeId) : null;
    const label = tool ? `${tool.name} — ${tool.desc}` : tagline;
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

  return { TOOLS, formatBytes, renderHeader, renderOtherTools, renderSiteFooter, setLocalBytes, wireDropzone };
})();
