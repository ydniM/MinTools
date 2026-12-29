window.Haven = (function () {
  // Opened straight off disk, a folder link like tools/image-adjust doesn't load that
  // folder's index.html the way a server would, so internal links get rewritten to point
  // at the file. Runs on DOMContentLoaded, after the header and tool links exist.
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

  // Lets Chrome install the site as an app. Neither part works on a page opened from a file.
  (function allowInstalling() {
    if (location.protocol === 'file:') return;
    const root = document.querySelector('script[src*="shell.js"]').getAttribute('src').replace(/shell\.js.*$/, '');
    const link = document.createElement('link');
    link.rel = 'manifest';
    link.href = root + 'Manifest.json';
    document.head.appendChild(link);
    if ('serviceWorker' in navigator) navigator.serviceWorker.register(root + 'Service%20Worker.js').catch(() => {});
  })();

  // When the site runs in its own app window, it first opens in the middle of the screen at 1200 x 960,
  // the same as MinKitchen. After that it opens where it was left. Ordinary browser tabs are never
  // touched. It's placed once, when the window opens, not on every move between tools.
  (function sizeAppWindow() {
    if (!window.matchMedia) return;
    const appWindow = matchMedia('(display-mode: standalone)');
    // Installing turns the open tab into the app window without reloading the page, and that
    // window copies the browser window's size, maximized or not.
    if (appWindow.matches) start();
    else appWindow.addEventListener('change', () => setTimeout(() => { if (appWindow.matches) start(); }, 300), { once: true });

    function start() {
      const KEY = 'mintools-app-window', s = window.screen;
      const maximized = () => window.outerWidth >= s.availWidth && window.outerHeight >= s.availHeight;

      function firstSize() {
        // Windows counts an invisible edge around a window as part of it: all but 1px of the frame.
        const edge = Math.min(7, Math.max(0, (window.outerWidth - window.innerWidth) / 2 - 1));
        return { w: 1200 + 2 * edge, h: 960 + edge };
      }
      function place(b) {
        const left = s.availLeft || 0, top = s.availTop || 0;
        const w = Math.min(b.w, s.availWidth), h = Math.min(b.h, s.availHeight);
        // Centered the first time, or if it would land off every screen (a monitor was unplugged).
        const onScreen = b.x + w > left + 100 && b.x < left + s.availWidth - 100 &&
                         b.y >= top - 20 && b.y < top + s.availHeight - 100;
        window.resizeTo(w, h);
        window.moveTo(onScreen ? b.x : Math.round(left + (s.availWidth - w) / 2),
                      onScreen ? b.y : Math.round(top + (s.availHeight - h) / 2));
      }

      // `max` means it was maximized after it opened, not by Chrome.
      let box = null, placed = false, last = '';
      try { box = JSON.parse(localStorage.getItem(KEY)); } catch (_) {}
      try {
        if (!sessionStorage.getItem(KEY)) {
          if (!box) { placed = !maximized(); place(firstSize()); }
          else if (!box.max || !maximized()) place(box);
        }
        sessionStorage.setItem(KEY, '1');
      } catch (_) { return; /* storage blocked: the window just opens at Chrome's size */ }

      function save() {
        if (maximized()) {
          if (!box) return;
          box.max = true;
        } else if (!box && !placed) {
          // It opened maximized, where a page can't always set the size. Now it can.
          placed = true;
          place(firstSize());
          return;
        } else {
          if (window.outerWidth < 200 || window.outerHeight < 200) return;
          box = { x: window.screenX, y: window.screenY, w: window.outerWidth, h: window.outerHeight };
        }
        const text = JSON.stringify(box);
        if (text === last) return;
        last = text;
        try { localStorage.setItem(KEY, text); } catch (_) {}
      }
      // Checked on a timer, because moving a window fires no event, and because a window that's
      // closing reports itself smaller than it was, so saving then would shrink it every time.
      setInterval(save, 500);
    }
  })();

  // Pixelarticons 2.4.2 by Gerrit Halfmann (MIT, https://pixelarticons.com). One icon per
  // action, so Compress looks the same for images, videos, and documents.
  const ICONS = {
    adjust: 'M17 18h5v2h-5v2h-2v-6h2v2Zm-4 2H2v-2h11v2Zm-4-5H7v-2H2v-2h5V9h2v6Zm13-2H11v-2h11v2Zm-7-9h7v2h-7v2h-2V2h2v2Zm-4 2H2V4h9v2Z',
    compress: 'M7 19h2v-2h2v-2h2v2h2v2h2v2H7v-2Zm13-6H4v-2h16v2Zm-3-8h-2v2h-2v2h-2V7H9V5H7V3h10v2Z',
    convert: 'M5 21H3v-2h2v2Zm16 0h-6v-2h2v-2h2v-2h2v6ZM7 19H5v-2h2v2Zm2-2H7v-2h2v2Zm8 0h-2v-2h2v2Zm-2-2h-2v-2h2v2Zm-2-2h-2v-2h2v2Zm-2-2H9V9h2v2Zm4 0h-2V9h2v2ZM9 9H7V7h2v2Zm8 0h-2V7h2v2Zm4-6v6h-2V7h-2V5h-2V3h6ZM7 7H5V5h2v2ZM5 5H3V3h2v2Z',
    merge: 'M15 1h6v2h-6zm-2 2h2v6h-2zm2 6h6v2h-6zm6-6h2v6h-2zM3 5h6v2H3zM1 7h2v14H1zm2 14h14v2H3zm14-6h2v6h-2zM3 13h14v2H3zM9 7h2v14H9z',
    metadata: 'M16 22h-4v-2h4v2Zm-4-2h-2v-2h2v2Zm6 0h-2v-2h2v2Zm-8-2H8v-2h2v2Zm10 0h-2v-2h2v2ZM8 16H6v-2h2v2Zm14 0h-2v-4h2v4ZM6 14H4v-2h2v2Zm-2-2H2V4h2v8Zm16 0h-2v-2h2v2Zm-2-2h-2V8h2v2ZM8 8H6V6h2v2Zm8 0h-2V6h2v2Zm-2-2h-2V4h2v2Zm-2-2H4V2h8v2Z',
    redact: 'M0 10h2v4H0zm24 0h-2v4h2zm-8 0h-2v2h2zm-6 0H8v4h2zM2 8h2v2H2zm0 8h2v-2H2zm20-8h-2v2h2zm0 8h-2v-2h2zM4 6h4v2H4zm0 12h4v-2H4zM20 6h-4v2h4zM10 4h6v2h-6zM8 20h8v-2H8zm4-12h2v2h-2zm-2 6h4v2h-4zM8 8h2v2H8zm2 2h2v4h-2zm2 2h2v2h-2zM6 6h2v2H6zM4 4h2v2H4zM2 2h2v2H2zm12 12h2v2h-2zm2 2h2v2h-2zm2 2h2v2h-2zm2 2h2v2h-2z',
    transform: 'M18 16h4v2h-4v4h-2V8h2v8Zm-4 2H8v-2h6v2Zm-6-2H6v-6h2v6ZM8 6h8v2H2V6h4V2h2v4Z',
    watermark: 'M4 4h16v2H4zM2 6h2v12H2zm2 12h16v2H4zM20 6h2v12h-2zm-8 2h6v2h-6zm4 2h2v4h-2zm-6 2h6v2h-6zm0-4h2v4h-2z',
    edit: 'M5 3h6v2H5zM3 5h2v14H3zm16 8h2v6h-2zM5 19h14v2H5zm3-9h2v6H8zm2 4h4v2h-4zm0-6h2v2h-2zm2-2h2v2h-2zm2-2h2v2h-2zm2-2h2v2h-2zm2 2h2v2h-2zm2 2h2v2h-2zm-2 2h2v2h-2zm-2 2h2v2h-2zm-2 2h2v2h-2zm-4 0h2v2h-2z',
    trim: 'M5 2h4v2H5zm0 12h4v2H5zm0-6h4v2H5zm0 12h4v2H5zM3 4h2v4H3zm0 12h2v4H3zM9 4h2v4H9zm0 12h2v4H9zm0-8h2v2H9zm2 2h2v2h-2zm-2 4h2v2H9zm2-2h2v2h-2zm2-2h2v2h-2zm2 4h2v2h-2zm2 2h2v2h-2zm2 2h2v2h-2zM15 8h2v2h-2zm2-2h2v2h-2zm2-2h2v2h-2z',
    speed: 'M5 19H3v-2h2v2Zm16 0h-2v-2h2v2ZM3 17H1v-6h2v6Zm11 0h-4v-4h4v4Zm9 0h-2v-6h2v6Zm-7-4h-2v-2h2v2ZM5 11H3V9h2v2Zm13 0h-2V9h2v2ZM9 9H5V7h4v2Zm11 0h-2V7h2v2Zm-5-2H9V5h6v2Z',
    extract: 'M4 5h4v2H4zm4-2h8v2H8zm8 2h4v2h-4zM2 7h2v12H2zm2 12h16v2H4zM20 7h2v12h-2zM10 8h4v2h-4zm0 6h4v2h-4zm-2-4h2v4H8zm6 0h2v4h-2z',
    gif: 'M17 5h2v2h-2zM5 17h2v2H5zm6-14h2v6h-2zM9 1h2v8H9zm0 8h2v2H9zm10 8H9v2h10zM5 7H3v10h2zM13 15h-2v6h2zm2-2h-2v8h2zm0 8h-2v2h2zM5 5h10v2H5zm14 12h2V7h-2z',
    strip: 'M4 12h4v2H4zm-2 2h2v4H2zm2 4h4v2H4zM8 6h2v12H8zm10 0h2v12h-2zm-6 8h2v4h-2zm2-2h4v2h-4zm0 6h4v2h-4zM10 4h8v2h-8z',
    subtitles: 'M3 4h18v2H3zm0 14h18v2H3zM1 6h2v12H1zm20 0h2v12h-2zm-6 8h4v2h-4zM5 10h4v2H5zm0 4h8v2H5zm6-4h8v2h-8z',
    volume: 'M11 22H9v-2H7v-2h2V6H7V4h2V2h2v20Zm8 0h-6v-2h6v2Zm2-2h-2v-2h2v2ZM7 18H5v-2h2v2Zm10 0h-4v-2h4v2Zm6 0h-2V6h2v12ZM5 10H3v4h2v2H1V8h4v2Zm14 6h-2V8h2v8Zm-4-2h-2v-4h2v4ZM7 8H5V6h2v2Zm10 0h-4V6h4v2Zm4-2h-2V4h2v2Zm-2-2h-6V2h6v2Z',
    ocr: 'M6 4H4v16h2zm10-2H6v2h10zm4 4h-2v14h2zm-2 14H6v2h12zM16 4h2v2h-2zm-4 0h2v6h-2zM12 8h6v2h-6zm-4 8h8v2H8zm0-4h8v2H8zm0-4h2v2H8z',
    organize: 'M9 3H7v14h2zM5 7H3v14h2zm12-6H9v2h8zm4 4h-2v12h2zm-2 12H9v2h10zm-4 4H5v2h10zm2-18h2v2h-2zm-4 0h2v6h-2zM13 7h6v2h-6zM5 5h2v2H5zm10 14h2v2h-2z',
    image: 'M4 2h16v2H4zm0 18h16v2H4zM2 4h2v16H2zm18 0h2v16h-2zm-4 8h2v2h-2zm-2 2h2v2h-2zm4 0h2v2h-2zm-8 0h2v2h-2zm2 2h2v2h-2zm2 2h2v2h-2zM20 16h2v2h-2zM8 16h2v2H8zm-2 2h2v2H6zM8 6h2v2H8zM6 8h2v2H6zm2 2h2v2H8zm2-2h2v2h-2z',
    audio: 'M14 13h7v2h-7zm2 6h3v2h-3zM14 13h2v8h-2zm5-6h2v12h-2zM3 13h7v2H3zm2 6h3v2H5zM3 7h2v12H3zm5 6h2v8H8zM7 3h10v2H7zM5 5h2v2H5zm12 0h2v2h-2z',
    video: 'M20 17V7h2v10zm-2-2V9h2v6zM2 7h2v10H2zm14 0h2v10h-2zM4 5h12v2H4zm0 12h12v2H4z',
    document: 'M6 4H4v16h2zm10-2H6v2h10zm4 4h-2v14h2zm-2 14H6v2h12zM16 4h2v2h-2zm-4 0h2v6h-2zM12 8h6v2h-6z'
  };
  function icon(name) {
    return `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[name]}"/></svg>`;
  }

  // Sorted by name within each category. A tool's color comes from its category, and its
  // icon is the ICONS entry named after its action.
  const TOOLS = [
    { id: 'image-adjust',    name: 'Image Adjust', icon: 'adjust',    desc: 'Brightness, contrast, saturation, and filters', href: 'tools/image-adjust/', category: 'image' },
    { id: 'image-compress',  name: 'Image Compress', icon: 'compress',  desc: 'Shrink an image',                      href: 'tools/image-compress/', category: 'image' },
    { id: 'image-convert',   name: 'Image Convert', icon: 'convert',   desc: 'Swap image formats',                   href: 'tools/image-convert/', category: 'image' },
    { id: 'image-merge',     name: 'Image Merge', icon: 'merge',     desc: 'Combine images into one',              href: 'tools/image-merge/', category: 'image' },
    { id: 'image-metadata',  name: 'Image Metadata', icon: 'metadata',  desc: 'View and remove hidden EXIF data',      href: 'tools/image-metadata/', category: 'image' },
    { id: 'image-redact',    name: 'Image Redact', icon: 'redact',    desc: 'Blur, pixelate, or black out an image', href: 'tools/image-redact/', category: 'image' },
    { id: 'image-transform', name: 'Image Transform', icon: 'transform', desc: 'Crop, resize, rotate, or flip',        href: 'tools/image-transform/', category: 'image' },
    { id: 'image-watermark', name: 'Image Watermark', icon: 'watermark', desc: 'Stamp a text or image watermark',      href: 'tools/image-watermark/', category: 'image' },

    { id: 'audio-convert', name: 'Audio Convert', icon: 'convert', desc: 'Swap audio formats',          href: 'tools/audio-convert/', category: 'audio' },
    { id: 'audio-editor',  name: 'Audio Edit', icon: 'trim',    desc: 'Trim, fade, and adjust volume', href: 'tools/audio-editor/', category: 'audio' },
    { id: 'audio-merge',   name: 'Audio Merge', icon: 'merge',   desc: 'Combine audio clips into one', href: 'tools/audio-merge/', category: 'audio' },
    { id: 'audio-speed',   name: 'Audio Speed', icon: 'speed',   desc: 'Speed up, slow down, or reverse a clip', href: 'tools/audio-speed/', category: 'audio' },

    { id: 'video-adjust',  name: 'Video Adjust', icon: 'adjust',  desc: 'Brightness, contrast, saturation, and filters', href: 'tools/video-adjust/', category: 'video' },
    { id: 'video-compress', name: 'Video Compress', icon: 'compress', desc: 'Shrink a video', href: 'tools/video-compress/', category: 'video' },
    { id: 'extract-frame', name: 'Video Extract', icon: 'extract', desc: 'Grab a still image from a video', href: 'tools/extract-frame/', category: 'video' },
    { id: 'video-to-gif',  name: 'Video GIF', icon: 'gif',     desc: 'Turn a clip into an animated GIF', href: 'tools/video-to-gif/', category: 'video' },
    { id: 'video-merge',   name: 'Video Merge', icon: 'merge',   desc: 'Combine video clips into one',   href: 'tools/video-merge/', category: 'video' },
    { id: 'video-speed',   name: 'Video Speed', icon: 'speed',   desc: 'Speed up or slow down a clip',   href: 'tools/video-speed/', category: 'video' },
    { id: 'video-strip',   name: 'Video Strip', icon: 'strip',   desc: 'Pull the audio track out of a video', href: 'tools/video-strip/', category: 'video' },
    { id: 'video-subtitles', name: 'Video Subtitles', icon: 'subtitles', desc: 'Burn text captions into a video', href: 'tools/video-subtitles/', category: 'video' },
    { id: 'video-transform', name: 'Video Transform', icon: 'transform', desc: 'Crop, resize, rotate, or flip', href: 'tools/video-transform/', category: 'video' },
    { id: 'video-trim',    name: 'Video Trim', icon: 'trim',    desc: "Cut a clip down to size",       href: 'tools/video-trim/', category: 'video' },
    { id: 'video-volume',  name: 'Video Volume', icon: 'volume',  desc: 'Turn a video’s volume up or down', href: 'tools/video-volume/', category: 'video' },
    { id: 'video-watermark', name: 'Video Watermark', icon: 'watermark', desc: 'Stamp a text or image watermark', href: 'tools/video-watermark/', category: 'video' },

    { id: 'document-compress', name: 'Document Compress', icon: 'compress', desc: 'Shrink a PDF’s file size', href: 'tools/document-compress/', category: 'document' },
    { id: 'document-convert',  name: 'Document Convert', icon: 'convert',  desc: 'PDF pages to JPEG/PNG, or images to PDF', href: 'tools/document-convert/', category: 'document' },
    { id: 'document-editor',   name: 'Document Edit', icon: 'edit',     desc: 'Fill out, sign, and mark up a PDF', href: 'tools/document-editor/', category: 'document' },
    { id: 'document-merge',    name: 'Document Merge', icon: 'merge',    desc: 'Combine PDF files into one',    href: 'tools/document-merge/', category: 'document' },
    { id: 'document-ocr',      name: 'Document OCR', icon: 'ocr',      desc: 'Extract text from an image or PDF', href: 'tools/document-ocr/', category: 'document' },
    { id: 'document-organize', name: 'Document Organize', icon: 'organize', desc: 'Reorder, rotate, or split PDF pages', href: 'tools/document-organize/', category: 'document' },
    { id: 'document-watermark', name: 'Document Watermark', icon: 'watermark', desc: 'Stamp a text or image watermark', href: 'tools/document-watermark/', category: 'document' }
  ];

  // Category order and labels. Inside a category's own group a tool goes by its action alone.
  const shortName = tool => tool.name.slice(tool.name.indexOf(' ') + 1);
  const CATEGORIES = [
    { id: 'image', label: 'Image' },
    { id: 'audio', label: 'Audio' },
    { id: 'video', label: 'Video' },
    { id: 'document', label: 'Document' }
  ];

  // formatClipTime keeps one decimal, for trim and scrub readouts. formatDuration rounds
  // to the second, for clip lists. Both round the whole time first: rounding only the
  // seconds turned 59.96 into "0:60.0" instead of "1:00.0".
  function formatClipTime(t) {
    const tenths = Math.round(t * 10);
    const m = Math.floor(tenths / 600);
    const s = ((tenths - m * 600) / 10).toFixed(1).padStart(4, '0');
    return `${m}:${s}`;
  }
  function formatDuration(t) {
    const total = Math.round(t);
    const m = Math.floor(total / 60);
    const s = (total - m * 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  }

  function formatBytes(n) {
    if (n < 1024) return n + ' B';
    if (n < 1024 * 1024) return (n / 1024).toFixed(1) + ' KB';
    return (n / (1024 * 1024)).toFixed(1) + ' MB';
  }

  // Strips a filename's extension, so a download reads "photo (compressed).png" rather
  // than "photo.jpg (compressed).png".
  function baseName(filename) {
    const idx = filename.lastIndexOf('.');
    return idx > 0 ? filename.slice(0, idx) : filename;
  }

  // Makes text safe inside innerHTML templates (file names can contain & and <).
  function escapeHtml(text) {
    return String(text).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  // Two inputs can produce the same output name (song.wav and song.mp3
  // both converting to song.mp3), so repeats get " (2)", " (3)" added.
  // A number that would match another file's own name is skipped.
  function uniqueNames(files) {
    const wanted = new Set(files.map(f => f.name.toLowerCase()));
    const used = new Set();
    return files.map(({ name, blob }) => {
      const stem = baseName(name), ext = name.slice(stem.length);
      let out = name;
      for (let n = 2; used.has(out.toLowerCase()) || (out !== name && wanted.has(out.toLowerCase())); n++) out = `${stem} (${n})${ext}`;
      used.add(out.toLowerCase());
      return { name: out, blob };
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

  // JPEG has no transparency, so transparent pixels would save as black. This draws the
  // source onto white first. Pass the result to toBlob(..., 'image/jpeg').
  function flattenOnWhite(source, width, height) {
    const out = document.createElement('canvas');
    out.width = width;
    out.height = height;
    const octx = out.getContext('2d');
    octx.fillStyle = '#ffffff';
    octx.fillRect(0, 0, width, height);
    octx.drawImage(source, 0, 0, width, height);
    return out;
  }

  // One download per {name, blob}, 400ms apart: Chrome and Edge silently block some of a
  // burst of downloads started in the same tick. Each file's address is released a little
  // later rather than straight after the click, since some browsers read it after the
  // click returns.
  async function downloadSequentially(files) {
    for (const { name, blob } of uniqueNames(files.filter(f => f && f.blob))) {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = name;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 10000);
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
        <div class="tools-menu-group" data-category="${cat.id}">
          <h3>${cat.label}</h3>
          <div class="tools-menu-links">
            ${tools.map(t => `
              <a href="${root}${t.href}"${t.id === activeId ? ' aria-current="page"' : ''}>${icon(t.icon)}${shortName(t)}</a>
            `).join('')}
          </div>
        </div>
      `;
    }).join('');

    el.innerHTML = `
      <div class="wordmark"${root === './' ? ' role="heading" aria-level="1"' : ''}>
        <a href="${root}"><span class="site-name"><span class="site-name-prompt">&gt;</span> MinTools<span class="site-name-cursor">_</span></span></a>
      </div>
      <details class="tools-menu" id="toolsMenu">
        <summary class="tools-menu-btn" aria-label="All tools">
          Tools
          <svg viewBox="0 0 24 24" fill="currentColor" shape-rendering="crispEdges" width="16" height="16" aria-hidden="true"><path d="M4 8h4v2H4zM6 10h4v2H6zM8 12h8v2H8zM10 14h4v2h-4zM14 10h4v2h-4zM16 8h4v2h-4z"/></svg>
        </summary>
        <div class="tools-menu-panel">${groups}</div>
      </details>
    `;

    // The tool's own icon, next to its title and in the empty dropzone.
    const tool = TOOLS.find(t => t.id === activeId);
    if (tool) {
      const title = document.querySelector('.tool-title');
      if (title) title.insertAdjacentHTML('afterbegin', icon(tool.icon));
      document.querySelectorAll('.dropzone').forEach(d => {
        const content = document.createElement('div');
        content.className = 'drop-content';
        content.innerHTML = icon(tool.icon);
        content.append(...d.querySelectorAll('.drop-title, .hint'));
        d.prepend(content);
      });
    }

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

  // Renders every tool in one drawer per category. On a tool page (activeId given) that
  // tool's own category comes first and the tool is marked as the current one.
  function renderToolSections(el, { root, activeId }) {
    const active = TOOLS.find(t => t.id === activeId);
    if (active) el.setAttribute('aria-label', 'All tools');
    const isOwn = cat => !!active && cat.id === active.category;
    const ordered = [...CATEGORIES.filter(isOwn), ...CATEGORIES.filter(c => !isOwn(c))];

    el.innerHTML = ordered.map(cat => `
      <section class="tool-drawer" data-category="${cat.id}">
        <div class="drawer-label">${icon(cat.id)}<h2>${cat.label}</h2></div>
        <nav class="drawer-tools" aria-label="${cat.label}">
          ${TOOLS.filter(t => t.category === cat.id).map(t => `
            <a href="${root}${t.href}"${t.id === activeId ? ' aria-current="page"' : ''}>
              ${icon(t.icon)}
              <div><h3>${shortName(t)}</h3><p>${t.desc}</p></div>
            </a>
          `).join('')}
        </nav>
      </section>
    `).join('');
  }

  // lamejs takes at most 2 channels at up to 48 kHz. Anything more is rendered down
  // through an OfflineAudioContext first, which applies the standard speaker downmix,
  // so 5.1 keeps its center (dialogue) channel instead of dropping it.
  async function fitForMp3(buffer) {
    const channels = Math.min(2, buffer.numberOfChannels);
    const rate = Math.min(48000, buffer.sampleRate);
    if (channels === buffer.numberOfChannels && rate === buffer.sampleRate) return buffer;
    const off = new OfflineAudioContext(channels, Math.ceil(buffer.duration * rate), rate);
    const src = off.createBufferSource();
    src.buffer = buffer;
    src.connect(off.destination);
    src.start();
    return off.startRendering();
  }
  function toInt16(data, start, len, out) {
    for (let i = 0; i < len; i++) {
      const s = Math.max(-1, Math.min(1, data[start + i]));
      out[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
    }
    return out.subarray(0, len);
  }
  // MP3 encoding with lamejs (the tool page loads vendor/lame.min.js). It pauses every 200
  // frames so a long file doesn't freeze the page, reporting progress from 0 to 1. Samples
  // are converted one block at a time, so a long file isn't copied whole. An ID3v2 tag
  // passed in (title, artist, cover art) is placed in front of the audio.
  async function encodeMp3(buffer, bitrate, onProgress, tag) {
    buffer = await fitForMp3(buffer);
    const channels = buffer.numberOfChannels;
    const encoder = new lamejs.Mp3Encoder(channels, buffer.sampleRate, bitrate);
    const left = buffer.getChannelData(0);
    const right = channels > 1 ? buffer.getChannelData(1) : null;
    const blockSize = 1152;
    const l16 = new Int16Array(blockSize), r16 = new Int16Array(blockSize);
    const chunks = tag ? [tag] : [];
    for (let i = 0, n = 1; i < left.length; i += blockSize, n++) {
      const len = Math.min(blockSize, left.length - i);
      const l = toInt16(left, i, len, l16);
      const mp3buf = right ? encoder.encodeBuffer(l, toInt16(right, i, len, r16)) : encoder.encodeBuffer(l);
      if (mp3buf.length > 0) chunks.push(new Int8Array(mp3buf));
      if (n % 200 === 0) {
        if (onProgress) onProgress(i / left.length);
        await new Promise(r => setTimeout(r, 0));
      }
    }
    const end = encoder.flush();
    if (end.length > 0) chunks.push(new Int8Array(end));
    if (onProgress) onProgress(1);
    return new Blob(chunks, { type: 'audio/mpeg' });
  }

  // 16-bit PCM WAV for a decoded AudioBuffer. The format is simple enough to write by hand.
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

  // The first MP4 type Chrome's recorder accepts, else WebM. Ask for H.264 by name. Chrome rejects 'avc1,mp4a' (AAC has to be written mp4a.40.2),
  // and a bare 'video/mp4' let it fill the .mp4 with VP9 and Opus, which many players and
  // editors won't open.
  const MP4_TYPES = [
    'video/mp4;codecs=avc1.640033,mp4a.40.2',
    'video/mp4;codecs=avc1,mp4a.40.2',
    'video/mp4;codecs=avc1,opus',
    'video/mp4;codecs=avc1'
  ];
  function pickVideoMimeType() {
    const candidates = [
      ...MP4_TYPES,
      'video/webm;codecs=vp9,opus',
      'video/webm;codecs=vp8,opus',
      'video/webm'
    ];
    return candidates.find(t => window.MediaRecorder && MediaRecorder.isTypeSupported(t)) || 'video/webm';
  }

  // Without a bitrate Chrome picked about 1 to 2 Mbps, so a 34 Mbps 1440p60 recording came
  // out blocky with shifted colors. About 4 bits per pixel per second keeps it clean:
  // roughly 15 Mbps at 1440p, 8 Mbps at 1080p. Tools that set their own (Compress) win.
  // Given the source file, the bitrate is also capped at 1.5 times the source's own (scaled
  // to the output size, at least 1.5 Mbps), so a small phone clip isn't re-saved 4 to 5
  // times bigger. The extra half makes up for Chrome's real-time encoder being less
  // efficient than the one that made the source.
  function defaultRecorderBitrates(canvas, sourceFile, video) {
    let bps = Math.min(40e6, Math.max(1.5e6, canvas.width * canvas.height * 4));
    if (sourceFile && video && isFinite(video.duration) && video.duration > 0 && video.videoWidth) {
      const scale = (canvas.width * canvas.height) / (video.videoWidth * video.videoHeight) * (video.playbackRate || 1);
      const source = sourceFile.size * 8 / video.duration * scale;
      bps = Math.min(bps, Math.max(1.5e6, source * 1.5));
    }
    return { videoBitsPerSecond: Math.round(bps), audioBitsPerSecond: 160000 };
  }

  // Seeks and resolves once the frame there is ready. The listener goes on before the seek
  // starts, so a fast seek can't finish before anything is listening.
  function seekTo(video, time) {
    return new Promise(res => {
      video.addEventListener('seeked', res, { once: true });
      video.currentTime = time;
    });
  }

  // Re-renders a video frame by frame through a canvas and records the result, keeping the
  // source's own audio. Real time: export takes about as long as the clip.
  //
  // The seek runs BEFORE the source's audio track is captured. When a video has just been
  // loaded, the browser swaps in a fresh audio track as it seeks; a recorder created
  // earlier is left holding the old, ended track, and its file comes out silent and cut
  // short. That's what broke "Download all", which loads each clip right before recording.
  //
  // drawFrame(video, canvas, ctx) draws one frame (a plain copy for Trim, a filter, crop or
  // watermark for the others). Size the canvas before calling. videoBitsPerSecond and
  // audioBitsPerSecond are optional target bitrates. gain (Video Volume) sets the volume.
  // sourceFile (or video.sourceFile, which the tools set when loading) lets the default
  // bitrate follow the source's own.
  //
  // The audio always goes through Web Audio. The element shows each frame when its sound
  // reaches the speakers, but its captured audio skips that wait, so passed straight to
  // the recorder it ran about 50 ms ahead of the picture. Web Audio's own buffering delays
  // it by about the same amount: measured with a flash-and-beep clip, the offset went
  // from 50 ms early to under one frame. It taps a captured copy of the stream, because
  // createMediaElementSource would take over the element's own sound for good and leave
  // the preview mute after the first export.
  let recordingCount = 0;
  async function recordCanvasFromVideo(video, canvas, ctx, { drawFrame, startTime = 0, endTime, fps = 30, videoBitsPerSecond, audioBitsPerSecond, gain, sourceFile } = {}) {
    const wasMuted = video.muted;
    video.muted = true;
    recordingCount++;
    const tracks = [];
    let audioCtx = null;
    let onEnded = null;
    let stallTimer = null;
    let visibilityHandler = null;
    try {
      await seekTo(video, startTime);

      const mimeType = pickVideoMimeType();
      const outStream = new MediaStream();
      // With requestVideoFrameCallback the canvas is drawn once per source frame, so the
      // stream takes frames as they're drawn and a 60 fps clip stays 60 fps. The fixed rate
      // (fps, 30 by default) is only for browsers without it.
      const perFrame = 'requestVideoFrameCallback' in video;
      (perFrame ? canvas.captureStream() : canvas.captureStream(fps)).getVideoTracks().forEach(t => { tracks.push(t); outStream.addTrack(t); });
      const audioTracks = video.captureStream ? video.captureStream().getAudioTracks() : [];
      tracks.push(...audioTracks);
      if (audioTracks.length) {
        audioCtx = new AudioContext();
        const dest = audioCtx.createMediaStreamDestination();
        const g = audioCtx.createGain();
        g.gain.value = gain === undefined ? 1 : gain;
        audioCtx.createMediaStreamSource(new MediaStream(audioTracks)).connect(g).connect(dest);
        // Only when there's real audio: an audio track fed by nothing makes the recorder
        // wait for sound that never comes, and the file comes out a fraction of a second long.
        dest.stream.getAudioTracks().forEach(t => { tracks.push(t); outStream.addTrack(t); });
      }

      const defaults = defaultRecorderBitrates(canvas, sourceFile || video.sourceFile, video);
      const recorder = new MediaRecorder(outStream, {
        mimeType,
        videoBitsPerSecond: videoBitsPerSecond || defaults.videoBitsPerSecond,
        audioBitsPerSecond: audioBitsPerSecond || defaults.audioBitsPerSecond
      });
      const chunks = [];
      recorder.ondataavailable = e => { if (e.data.size > 0) chunks.push(e.data); };
      const stopped = new Promise((res, rej) => {
        recorder.onstop = res;
        recorder.onerror = e => rej(e.error || new Error('The recorder stopped with an error.'));
      });
      // Awaited below; this only stops an error after an early exit going unreported.
      stopped.catch(() => {});

      const end = endTime === undefined || !isFinite(endTime) ? Infinity : endTime;

      recorder.start();
      const startedAt = performance.now();
      let pausedMs = 0;
      await video.play();

      await new Promise((resolveDraw, rejectDraw) => {
        const next = perFrame ? cb => video.requestVideoFrameCallback(cb) : cb => requestAnimationFrame(cb);
        let done = false;
        // Chrome stops drawing frames for a minimized or fully covered window, while the
        // sound plays on, so a 7-minute export left in the background came out with the
        // picture frozen for 5 minutes. While the window is hidden, the video and the
        // recorder both pause, and they pick up where they left off when it's shown again.
        let suspended = false, hiddenAt = 0;
        function onVisibility() {
          if (done) return;
          if (document.hidden && !suspended) {
            suspended = true;
            hiddenAt = performance.now();
            video.pause();
            if (recorder.state === 'recording') recorder.pause();
          } else if (!document.hidden && suspended) {
            pausedMs += performance.now() - hiddenAt;
            if (recorder.state === 'paused') recorder.resume();
            video.play().then(() => {
              suspended = false;
              stuckSince = performance.now();
              next(tick);
            }, err => finish(err));
          }
        }
        visibilityHandler = onVisibility;
        document.addEventListener('visibilitychange', onVisibility);
        function finish(err) {
          if (done) return;
          done = true;
          video.pause();
          if (err) rejectDraw(err); else resolveDraw();
        }
        // A frame callback never fires again once the video ends, so 'ended' finishes too.
        onEnded = () => finish();
        video.addEventListener('ended', onEnded);
        // A damaged file can stop playing partway (its header promises more than it holds)
        // without ending, which used to leave the export on "Rendering…" for good.
        let lastSeen = -1, stuckSince = performance.now();
        stallTimer = setInterval(() => {
          if (suspended) { stuckSince = performance.now(); return; }
          if (video.error) { finish(new Error('The video stopped playing partway through. It may be damaged.')); return; }
          if (video.currentTime !== lastSeen) { lastSeen = video.currentTime; stuckSince = performance.now(); return; }
          if (performance.now() - stuckSince > 8000) finish(new Error('The video stopped playing partway through. It may be damaged.'));
        }, 1000);
        function tick() {
          if (done || suspended) return;
          if (video.paused || video.ended || video.currentTime >= end) { finish(); return; }
          try { drawFrame(video, canvas, ctx); } catch (e) { finish(e); return; }
          next(tick);
        }
        if (document.hidden) onVisibility();
        else next(tick);
      });

      recorder.stop();
      await stopped;

      let blob = new Blob(chunks, { type: mimeType });
      const ext = mimeType.startsWith('video/mp4') ? 'mp4' : 'webm';
      // Wall-clock time is the recording's real length, also when playbackRate isn't 1.
      if (ext === 'webm') blob = await fixWebmDuration(blob, performance.now() - startedAt - pausedMs);
      return { blob, mimeType, ext };
    } finally {
      recordingCount--;
      clearInterval(stallTimer);
      if (visibilityHandler) document.removeEventListener('visibilitychange', visibilityHandler);
      if (onEnded) video.removeEventListener('ended', onEnded);
      if (!video.paused) video.pause();
      tracks.forEach(t => t.stop());
      if (audioCtx) audioCtx.close();
      video.muted = wasMuted;
    }
  }

  // Chrome records WebM live, so the file has no duration in its header and players show
  // no length or can't seek. This adds a Duration element to the Info section. It reads
  // and rewrites only the first 64 KB; the rest of the file is reused as is.
  async function fixWebmDuration(blob, durationMs) {
    if (!(durationMs > 0)) return blob;
    try {
      const headLen = Math.min(blob.size, 65536);
      const head = new Uint8Array(await blob.slice(0, headLen).arrayBuffer());
      const find = (id, from, to) => {
        outer: for (let i = from; i <= to - id.length; i++) {
          for (let j = 0; j < id.length; j++) if (head[i + j] !== id[j]) continue outer;
          return i;
        }
        return -1;
      };
      const vint = pos => {
        const first = head[pos];
        let len = 1;
        while (len <= 8 && !(first & (0x80 >> (len - 1)))) len++;
        let value = first & (0xff >> len);
        let unknown = value === (0xff >> len);
        for (let i = 1; i < len; i++) { value = value * 256 + head[pos + i]; if (head[pos + i] !== 0xff) unknown = false; }
        return { len, value, unknown };
      };
      const seg = find([0x18, 0x53, 0x80, 0x67], 0, headLen);
      if (seg < 0) return blob;
      // A Segment with a known size would also need its size and any index rewritten.
      if (!vint(seg + 4).unknown) return blob;
      const info = find([0x15, 0x49, 0xa9, 0x66], seg, headLen);
      if (info < 0) return blob;
      const size = vint(info + 4);
      const bodyStart = info + 4 + size.len;
      const bodyEnd = bodyStart + size.value;
      if (bodyEnd > headLen || find([0x44, 0x89], bodyStart, bodyEnd) >= 0) return blob;
      let scale = 1e6;
      const ts = find([0x2a, 0xd7, 0xb1], bodyStart, bodyEnd);
      if (ts >= 0) {
        const v = vint(ts + 3);
        let n = 0;
        for (let i = 0; i < v.value; i++) n = n * 256 + head[ts + 3 + v.len + i];
        if (n > 0) scale = n;
      }
      const dur = new Uint8Array(11);
      dur.set([0x44, 0x89, 0x88]);
      new DataView(dur.buffer).setFloat64(3, durationMs * 1e6 / scale);
      const newSize = size.value + dur.length;
      let len = size.len;
      while (newSize >= Math.pow(2, 7 * len) - 1) len++;
      const sizeBytes = new Uint8Array(len);
      let v = newSize;
      for (let i = len - 1; i >= 0; i--) { sizeBytes[i] = v % 256; v = Math.floor(v / 256); }
      sizeBytes[0] |= 0x80 >> (len - 1);
      return new Blob([head.subarray(0, info + 4), sizeBytes, head.subarray(bodyStart, bodyEnd), dur, head.subarray(bodyEnd), blob.slice(headLen)], { type: blob.type });
    } catch (e) {
      return blob;
    }
  }

  // MediaRecorder WebM files often report a duration of Infinity until the end has been
  // read. Seeking far past the end makes Chrome work out the real length. If it can't,
  // this still returns Infinity, which callers treat as "to the end".
  async function finiteDuration(video) {
    if (video.readyState < 1) await new Promise(res => video.addEventListener('loadedmetadata', res, { once: true }));
    if (isFinite(video.duration)) return video.duration;
    await new Promise(res => {
      const timer = setTimeout(done, 3000);
      function done() { clearTimeout(timer); video.removeEventListener('durationchange', check); res(); }
      function check() { if (isFinite(video.duration)) done(); }
      video.addEventListener('durationchange', check);
      video.currentTime = 1e9;
    });
    const d = video.duration;
    if (video.seeking) await new Promise(res => video.addEventListener('seeked', res, { once: true }));
    await seekTo(video, 0);
    return d > 0 ? d : Infinity;
  }

  // Right after loading or seeking, Chrome sometimes hands drawImage an empty frame, which
  // saved a fully transparent image. Video frames are always opaque, so a clear probe pixel
  // means "not ready yet": wait a moment and try again. The probe is the frame's center
  // pixel, away from any edge padding.
  let probeCtx = null;
  async function waitForOpaqueFrame(video) {
    if (!probeCtx) {
      const probe = document.createElement('canvas');
      probe.width = probe.height = 1;
      probeCtx = probe.getContext('2d', { willReadFrequently: true });
    }
    const cx = Math.floor(video.videoWidth / 2), cy = Math.floor(video.videoHeight / 2);
    for (let tries = 0; tries < 40; tries++) {
      probeCtx.clearRect(0, 0, 1, 1);
      probeCtx.drawImage(video, cx, cy, 1, 1, 0, 0, 1, 1);
      if (probeCtx.getImageData(0, 0, 1, 1).data[3] > 0) return;
      await new Promise(res => setTimeout(res, 50));
    }
  }

  const PLAY_ICON = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4h2v16H7zM9 6h2v12H9zM11 7h2v10h-2zM13 8h2v8h-2zM15 10h2v4h-2zM17 11h2v2h-2z"/></svg>';
  const PAUSE_ICON = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M10 20H4V4h6v16Zm8-16v16h-6V4h6Z"/></svg>';
  const VOLUME_ICON = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M11 22H9v-2H7v-2h2V6H7V4h2V2h2v20Zm8 0h-6v-2h6v2Zm2-2h-2v-2h2v2ZM7 18H5v-2h2v2Zm10 0h-4v-2h4v2Zm6 0h-2V6h2v12ZM5 10H3v4h2v2H1V8h4v2Zm14 6h-2V8h2v8Zm-4-2h-2v-4h2v4ZM7 8H5V6h2v2Zm10 0h-4V6h4v2Zm4-2h-2V4h2v2Zm-2-2h-6V2h6v2Z"/></svg>';
  const MUTE_ICON = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M13 22h-2v-2H9v-2h2V6H9V4h2V2h2v20Zm-4-4H7v-2h2v2Zm-2-8H5v4h2v2H3V8h4v2Zm10.001 5.224h-2v-2H17v-2h-1.999v-2h2v2H19v2h-1.999v2Zm3.999 0h-2v-2h2v2Zm0-4h-2v-2h2v2ZM9 8H7V6h2v2Z"/></svg>';

  // Shared playback bar for tools whose preview is drawn on a canvas (crop, rotate,
  // watermark), since a plain <video controls> can't have its frames redrawn with an
  // overlay. onFrame runs on every seek and every animation frame while playing, so the
  // tool's own redraw follows playback. setEnabled(false) locks the bar during an export,
  // because pausing or scrubbing would cut the recording short or move it.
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

    function setEnabled(on) {
      if (playPauseBtn) playPauseBtn.disabled = !on;
      if (scrubber) scrubber.disabled = !on;
      if (muteBtn) muteBtn.disabled = !on;
      if (volumeSlider) volumeSlider.disabled = !on;
    }

    return { updateTimeLabel, updateScrubber, setEnabled };
  }

  // Shared dropzone wiring (click, keyboard, drag and drop). onFiles receives the raw
  // FileList. fileInput is reset after each pick so choosing the same file again still fires.
  //
  // isBusy (optional) says when a new file has to wait, for tools that work on their one
  // file for a while. hasChanges (optional) says when opening another file would throw
  // away work that hasn't been downloaded, so it asks first.
  // Marks a preview over 2.5 times as tall as it is wide as a .strip (see shell.css). Setting
  // canvas.width or height changes the attribute, so this sees every new image and crop.
  document.querySelectorAll('#canvasWrap.wide #canvas').forEach(c => {
    const update = () => c.classList.toggle('strip', c.height > c.width * 2.5);
    new MutationObserver(update).observe(c, { attributes: true, attributeFilter: ['width', 'height'] });
  });

  function wireDropzone(dropzone, fileInput, onFiles, { isBusy, hasChanges } = {}) {
    dropzone.addEventListener('click', () => fileInput.click());
    dropzone.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); fileInput.click(); }
    });
    dropzone.addEventListener('dragover', () => dropzone.classList.add('dragover'));
    dropzone.addEventListener('dragleave', () => dropzone.classList.remove('dragover'));
    // Files that don't match the input's accept list (a photo dropped on a video tool) are
    // left out with a message, instead of being ignored without a word.
    function deliver(files) {
      const tokens = (fileInput.accept || '').split(',').map(t => t.trim().toLowerCase()).filter(Boolean);
      if (!tokens.length) { onFiles(files); return; }
      const fits = f => tokens.some(t => t.startsWith('.') ? f.name.toLowerCase().endsWith(t)
        : t.endsWith('/*') ? (f.type || '').startsWith(t.slice(0, -1)) : f.type === t
          || (t === 'application/pdf' && f.name.toLowerCase().endsWith('.pdf')));
      const ok = Array.from(files).filter(fits);
      const bad = Array.from(files).filter(f => !fits(f));
      if (bad.length) {
        const names = bad.map(f => f.name).join(', ');
        alert(bad.length === 1 ? `${names} isn't a file this tool can open, so it was left out.`
          : `These aren't files this tool can open, so they were left out: ${names}.`);
      }
      if (ok.length && confirmDiscard(hasChanges)) onFiles(bad.length ? ok : files);
    }
    // Video exports lock their file list (inert) or record through recordCanvasFromVideo.
    // A new file then would swap the source mid-recording.
    function mustWait() {
      const busy = recordingCount > 0 || document.querySelector('.file-list[inert]') || (isBusy && isBusy());
      if (busy) alert('Wait for this to finish, then add the file again.');
      return !!busy;
    }
    // A drop works anywhere on the page. The dropzone hides once a file is loaded, and Chrome
    // opens a file dropped outside it, which left the tool and lost the work. An image dragged
    // from the page itself also counts as a file, so drags that started here are left alone.
    let ownDrag = false;
    document.addEventListener('dragstart', () => { ownDrag = true; });
    document.addEventListener('dragend', () => { ownDrag = false; });
    const isFileDrag = e => !ownDrag && e.dataTransfer && Array.from(e.dataTransfer.types).includes('Files');
    document.addEventListener('dragover', e => { if (isFileDrag(e)) e.preventDefault(); });
    document.addEventListener('drop', e => {
      dropzone.classList.remove('dragover');
      if (!isFileDrag(e)) return;
      e.preventDefault();
      if (e.dataTransfer.files.length && !mustWait()) deliver(e.dataTransfer.files);
    });
    fileInput.addEventListener('change', () => {
      if (fileInput.files && fileInput.files.length) deliver(fileInput.files);
      fileInput.value = '';
    });
    // Ctrl+V anywhere on the page works like a drop: a screenshot, an image copied from a
    // web page, or files copied in File Explorer. Each page has one main dropzone. Text
    // pastes are left alone, so typing into a field still works.
    document.addEventListener('paste', e => {
      const files = e.clipboardData ? Array.from(e.clipboardData.files || []) : [];
      if (!files.length) return;
      e.preventDefault();
      if (!mustWait()) deliver(files.map(namePastedImage));
    });
  }

  // Asks before work that hasn't been downloaded is replaced. True means go ahead.
  function confirmDiscard(hasChanges) {
    return !hasChanges || !hasChanges() || confirm('Open a different file? Your changes to this one haven’t been downloaded yet.');
  }

  // A copied screenshot or web image arrives named just "image.png", which would make every
  // download "image (compressed).png". It gets the time of the paste instead.
  function namePastedImage(file) {
    if (!/^image\.\w+$/i.test(file.name)) return file;
    const d = new Date(), p = n => String(n).padStart(2, '0');
    const stamp = `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}-${p(d.getMinutes())}-${p(d.getSeconds())}`;
    return new File([file], `Pasted image ${stamp}.${file.name.split('.').pop()}`, { type: file.type, lastModified: Date.now() });
  }

  // Undo and redo for a tool's main canvas. Snapshots include width and height because
  // Transform changes the canvas size. onRestore lets each tool re-sync after an undo,
  // redo or reset. The history wires its own back and forward buttons.
  //
  // The first entry is always the original, so Reset can go back to it however many edits
  // were made. When there are too many steps, or they take too much memory (a 50-megapixel
  // photo is 200 MB a step), the oldest edits after the original are dropped.
  const MAX_HISTORY_BYTES = 800e6;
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
      const tooMuch = () => history.reduce((sum, h) => sum + h.data.data.length, 0) > MAX_HISTORY_BYTES;
      while (history.length > maxHistory || (history.length > 3 && tooMuch())) history.splice(1, 1);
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

  // Row select, remove buttons and a confirmed Clear all for a batch file list. Rows are
  // found by data-id, which survives re-rendering.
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
  // the array, revoke a URL if one exists). It does NOT touch activeIndex or
  // re-render: this helper does that part. clearAll(): caller's own
  // full-wipe (revoke every URL, empty the array). onEmpty(): caller's
  // existing empty-state function (already re-renders the list itself).
  // renderFileList(): caller's own list-redraw function. noun: singular
  // word used in the "Remove all N ...s from this list?" confirm ('image', 'video', 'file').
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
        } else if (idx === activeIndex || activeIndex === -1) {
          // Nothing is open until selectFile says so: the next file may still be loading.
          setActiveIndex(-1);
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

  // Remembers a tool's options between visits. Mark each control to remember with
  // data-remember="name": an <input> (range, number, text, color, checkbox) or <select>
  // keeps its value, and a .modes group keeps which button is active. Call it once at the
  // end of the tool's script, after every handler is wired, because restoring works by
  // replaying the change (setting the value and firing input/change, or clicking the
  // saved button), so the tool updates its labels and state exactly as if she'd done it.
  // A "Reset to default settings" button appears at the end of the toolbar whenever
  // anything differs from the defaults. Storage can be unavailable, so every access is
  // guarded and the tool simply starts with its defaults.
  function rememberSettings(toolId) {
    const els = Array.from(document.querySelectorAll('[data-remember]'));
    if (!els.length) return;
    const key = 'mmt-settings:' + toolId;
    const isGroup = el => el.classList.contains('modes');
    const buttonValue = btn => Object.values(btn.dataset)[0];

    function read(el) {
      if (isGroup(el)) {
        const active = el.querySelector('.mode-btn.active');
        return active ? buttonValue(active) : null;
      }
      return el.type === 'checkbox' ? el.checked : el.value;
    }
    function write(el, value) {
      if (value === null || value === undefined || read(el) === value) return;
      if (isGroup(el)) {
        const btn = Array.from(el.querySelectorAll('.mode-btn')).find(b => buttonValue(b) === value);
        if (!btn) return;
        // A dispatched click reaches the handler even while the button, or the fieldset
        // around it, is disabled until a file loads. click() does nothing in either case.
        btn.dispatchEvent(new MouseEvent('click', { bubbles: true }));
        return;
      }
      if (el.tagName === 'SELECT' && !Array.from(el.options).some(o => o.value === value)) return;
      if (el.type === 'checkbox') el.checked = value; else el.value = value;
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    }
    const snapshot = () => Object.fromEntries(els.map(el => [el.dataset.remember, read(el)]));
    const defaults = snapshot();

    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(key) || '{}'); } catch (e) { saved = {}; }
    if (!saved || typeof saved !== 'object' || Array.isArray(saved)) saved = {};

    const resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.className = 'reset-settings';
    resetBtn.textContent = 'Reset to default settings';
    const toolbar = document.querySelector('.toolbar');
    if (toolbar) toolbar.appendChild(resetBtn);
    function updateResetBtn() {
      const now = snapshot();
      resetBtn.style.display = Object.keys(now).some(k => now[k] !== defaults[k]) ? '' : 'none';
    }

    let restoring = true;
    els.forEach(el => { if (el.dataset.remember in saved) write(el, saved[el.dataset.remember]); });
    restoring = false;
    updateResetBtn();

    function save() {
      if (restoring) return;
      // Handlers run first, so the saved state is what the tool ended up with.
      setTimeout(() => {
        try { localStorage.setItem(key, JSON.stringify(snapshot())); } catch (e) {}
        updateResetBtn();
      }, 0);
    }
    els.forEach(el => ['input', 'change', 'click'].forEach(evt => el.addEventListener(evt, save)));

    resetBtn.addEventListener('click', () => {
      restoring = true;
      els.forEach(el => write(el, defaults[el.dataset.remember]));
      restoring = false;
      try { localStorage.removeItem(key); } catch (e) {}
      updateResetBtn();
    });
  }

  // Warns before leaving the page if isDirty() is true at that moment. It's checked on
  // every unload attempt, so a tool can go from dirty to clean without re-registering.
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

  // ---------- images: keep the input's format ----------
  // Output follows the input's format: a photo saved as PNG comes out several times bigger.
  // Formats Chrome can't write (GIF, BMP, AVIF, SVG) save as PNG.
  function keepImageFormat(type) {
    if (type === 'image/jpeg') return { mime: 'image/jpeg', ext: 'jpg', quality: 1 };
    if (type === 'image/webp') return { mime: 'image/webp', ext: 'webp', quality: 0.9 };
    return { mime: 'image/png', ext: 'png' };
  }
  // Resolves null when the browser can't encode the canvas (usually because it's too big).
  function canvasToBlob(canvas, mime, quality) {
    const src = mime === 'image/jpeg' ? flattenOnWhite(canvas, canvas.width, canvas.height) : canvas;
    return new Promise(res => {
      try { src.toBlob(res, mime, quality); } catch (e) { res(null); }
    });
  }
  // Saves a canvas as "name (verb).ext" in the input's format. Returns false if it
  // couldn't be encoded, after telling her why. With sourceFile, a JPEG keeps the
  // source photo's date taken and camera details (copyJpegExif).
  async function saveCanvasKeepingFormat(canvas, inputType, name, verb, sourceFile) {
    const fmt = keepImageFormat(inputType);
    let blob = await canvasToBlob(canvas, fmt.mime, fmt.quality);
    if (!blob) { alert('This image is too big for the browser to save. Try making it smaller in Image Transform first.'); return false; }
    if (sourceFile && fmt.mime === 'image/jpeg') blob = await copyJpegExif(sourceFile, blob);
    await downloadSequentially([{ name: `${baseName(name)} (${verb}).${fmt.ext}`, blob }]);
    return true;
  }

  // ---------- images: keep the date taken ----------
  // A canvas-made JPEG has no EXIF, so edited photos lost their date taken, which photo
  // apps sort by. This copies a whitelist of date and camera tags from the source JPEG
  // into the output. GPS, MakerNote and thumbnails are left out on purpose, and
  // Orientation is written as 1 because the pixels are already drawn upright.
  const EXIF_IFD0_TAGS = [0x010F, 0x0110, 0x0132, 0x013B, 0x8298];
  const EXIF_SUB_TAGS = [0x829A, 0x829D, 0x8827, 0x9003, 0x9004, 0x9010, 0x9011, 0x9012, 0x9291, 0x920A, 0xA405, 0xA433, 0xA434];
  const EXIF_TYPE_SIZE = { 2: 1, 3: 2, 4: 4, 5: 8, 10: 8 };

  // Finds the "Exif\0\0" APP1 payload (the TIFF data) in a JPEG File/Blob, or null.
  async function readJpegExifTiff(file) {
    const read = async (start, len) => new Uint8Array(await file.slice(start, start + len).arrayBuffer());
    const soi = await read(0, 2);
    if (soi[0] !== 0xFF || soi[1] !== 0xD8) return null;
    let pos = 2;
    for (let guard = 0; guard < 64; guard++) {
      const h = await read(pos, 10);
      if (h.length < 4 || h[0] !== 0xFF) return null;
      const marker = h[1];
      if (marker === 0xDA || marker === 0xD9) return null;
      const len = (h[2] << 8) | h[3];
      if (marker === 0xE1 && h[4] === 0x45 && h[5] === 0x78 && h[6] === 0x69 && h[7] === 0x66 && h[8] === 0 && h[9] === 0) {
        return read(pos + 10, len - 8);
      }
      pos += 2 + len;
    }
    return null;
  }

  // Reads the whitelisted entries of one IFD as { tag, type, count, bytes } with the
  // value bytes already converted to little-endian.
  function readExifIfd(view, le, offset, whitelist) {
    const out = [];
    let pointer = 0;
    const n = view.getUint16(offset, le);
    for (let i = 0; i < n; i++) {
      const e = offset + 2 + i * 12;
      const tag = view.getUint16(e, le), type = view.getUint16(e + 2, le), count = view.getUint32(e + 4, le);
      if (tag === 0x8769) pointer = view.getUint32(e + 8, le);
      const size = EXIF_TYPE_SIZE[type];
      if (!whitelist.includes(tag) || !size || !count) continue;
      const total = size * count;
      const at = total <= 4 ? e + 8 : view.getUint32(e + 8, le);
      if (at + total > view.byteLength) throw new Error('EXIF value out of range');
      const bytes = new Uint8Array(total);
      const dv = new DataView(bytes.buffer);
      const unit = type === 3 ? 2 : (type === 2 ? 1 : 4);
      for (let j = 0; j < total; j += unit) {
        if (unit === 1) bytes[j] = view.getUint8(at + j);
        else if (unit === 2) dv.setUint16(j, view.getUint16(at + j, le), true);
        else dv.setUint32(j, view.getUint32(at + j, le), true);
      }
      out.push({ tag, type, count, bytes });
    }
    return { entries: out, pointer };
  }

  async function copyJpegExif(srcFile, outBlob) {
    try {
      if (!srcFile || !outBlob) return outBlob;
      const tiff = await readJpegExifTiff(srcFile);
      if (!tiff || tiff.length < 8) return outBlob;
      const out = new Uint8Array(await outBlob.arrayBuffer());
      if (out[0] !== 0xFF || out[1] !== 0xD8) return outBlob;

      const view = new DataView(tiff.buffer, tiff.byteOffset, tiff.byteLength);
      const order = view.getUint16(0, false);
      if (order !== 0x4949 && order !== 0x4D4D) return outBlob;
      const le = order === 0x4949;
      const ifd0 = readExifIfd(view, le, view.getUint32(4, le), EXIF_IFD0_TAGS);
      const sub = ifd0.pointer ? readExifIfd(view, le, ifd0.pointer, EXIF_SUB_TAGS).entries : [];
      const e0 = ifd0.entries.concat([{ tag: 0x0112, type: 3, count: 1, bytes: new Uint8Array([1, 0]) }]);
      if (sub.length) e0.push({ tag: 0x8769, type: 4, count: 1, bytes: new Uint8Array(4) });
      const ifds = [e0, sub].filter(list => list.length);
      ifds.forEach(list => list.sort((a, b) => a.tag - b.tag));

      // Layout: 8-byte header, the IFDs, then values longer than 4 bytes, each at an even offset.
      let size = 8;
      const ifdAt = ifds.map(list => { const at = size; size += 2 + list.length * 12 + 4; return at; });
      const dataAt = new Map();
      ifds.flat().forEach(en => { if (en.bytes.length > 4) { dataAt.set(en, size); size += en.bytes.length + (en.bytes.length & 1); } });
      if (size > 65000) return outBlob;
      if (sub.length) new DataView(e0.find(en => en.tag === 0x8769).bytes.buffer).setUint32(0, ifdAt[1], true);

      const t = new Uint8Array(size);
      const w = new DataView(t.buffer);
      w.setUint16(0, 0x4949); w.setUint16(2, 42, true); w.setUint32(4, 8, true);
      ifds.forEach((list, k) => {
        let p = ifdAt[k];
        w.setUint16(p, list.length, true); p += 2;
        list.forEach(en => {
          w.setUint16(p, en.tag, true); w.setUint16(p + 2, en.type, true); w.setUint32(p + 4, en.count, true);
          if (en.bytes.length > 4) { w.setUint32(p + 8, dataAt.get(en), true); t.set(en.bytes, dataAt.get(en)); }
          else t.set(en.bytes, p + 8);
          p += 12;
        });
        w.setUint32(p, 0, true);
      });

      const app1 = new Uint8Array(10 + size);
      app1.set([0xFF, 0xE1, (size + 8) >> 8, (size + 8) & 0xFF, 0x45, 0x78, 0x69, 0x66, 0, 0]);
      app1.set(t, 10);

      // Copy the output's own segments, dropping any EXIF APP1 it already has.
      const parts = [];
      let pos = 2;
      while (pos + 4 <= out.length) {
        if (out[pos] !== 0xFF) return outBlob;
        const marker = out[pos + 1];
        if (marker === 0xDA) break;
        const end = pos + 2 + ((out[pos + 2] << 8) | out[pos + 3]);
        const isExif = marker === 0xE1 && out[pos + 4] === 0x45 && out[pos + 5] === 0x78 && out[pos + 6] === 0x69 && out[pos + 7] === 0x66;
        if (!isExif) parts.push(out.subarray(pos, end));
        pos = end;
      }
      parts.push(out.subarray(pos));
      // A JFIF segment has to come first, so the EXIF goes right after it when there is one.
      const jfifFirst = parts.length > 1 && parts[0][1] === 0xE0;
      const ordered = jfifFirst ? [parts[0], app1, ...parts.slice(1)] : [app1, ...parts];
      return new Blob([out.subarray(0, 2), ...ordered], { type: 'image/jpeg' });
    } catch (e) {
      return outBlob;
    }
  }

  // ---------- audio: decoding ----------
  // The sample rate written in an audio or video file's own header, or 0 when it isn't found.
  function sourceSampleRate(bytes) {
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const len = bytes.length;
    const text = (i, n) => String.fromCharCode(...bytes.subarray(i, i + n));
    const find = (str, from, to) => {
      const c = Array.from(str, x => x.charCodeAt(0));
      outer: for (let i = from; i <= to - c.length; i++) {
        for (let j = 0; j < c.length; j++) if (bytes[i + j] !== c[j]) continue outer;
        return i;
      }
      return -1;
    };
    // AAC can store its rate halved (HE-AAC), so a low one is doubled: too high loses nothing.
    const aacRate = rate => rate <= 24000 ? rate * 2 : rate;
    if (len < 64) return 0;

    if (text(0, 4) === 'RIFF') {
      for (let pos = 12; pos + 16 <= len; pos += 8 + view.getUint32(pos + 4, true) + (view.getUint32(pos + 4, true) & 1)) {
        if (text(pos, 4) === 'fmt ') return view.getUint32(pos + 12, true);
      }
      return 0;
    }
    if (text(0, 4) === 'fLaC') return view.getUint32(18) >>> 12;
    if (text(0, 4) === 'OggS') {
      const vorbis = find('\x01vorbis', 0, Math.min(len, 4096));
      return vorbis < 0 || vorbis + 16 > len ? 48000 : view.getUint32(vorbis + 12, true);
    }
    if (text(4, 4) === 'ftyp') {
      // Only the moov box is searched (OBS writes it at the end), so the media data can't
      // produce a false match.
      for (let pos = 0; pos + 8 <= len;) {
        let size = view.getUint32(pos);
        if (size === 1 && pos + 16 <= len) size = Number(view.getBigUint64(pos + 8));
        else if (size === 0) size = len - pos;
        if (size < 8) break;
        if (text(pos + 4, 4) === 'moov') {
          const at = find('mp4a', pos + 8, Math.min(len, pos + size) - 30);
          return at < 0 ? 0 : aacRate(view.getUint16(at + 28));
        }
        pos += size;
      }
      return 0;
    }
    // MP3 and plain AAC: the first frame header, after any ID3 tag.
    let start = 0;
    if (text(0, 3) === 'ID3') start = 10 + ((bytes[6] & 0x7f) << 21 | (bytes[7] & 0x7f) << 14 | (bytes[8] & 0x7f) << 7 | (bytes[9] & 0x7f));
    for (let i = start; i + 4 <= Math.min(len, start + 65536); i++) {
      if (bytes[i] !== 0xff || (bytes[i + 1] & 0xe0) !== 0xe0) continue;
      const version = bytes[i + 1] >> 3 & 3, layer = bytes[i + 1] >> 1 & 3, index = bytes[i + 2] >> 2 & 15;
      if (layer === 0 && (bytes[i + 1] & 0xf0) === 0xf0) {
        const rate = [96000, 88200, 64000, 48000, 44100, 32000, 24000, 22050, 16000, 12000, 11025, 8000][index];
        if (rate) return aacRate(rate);
      } else if (layer === 1 && version !== 1 && (index & 3) !== 3 && bytes[i + 2] >> 4 !== 15 && bytes[i + 2] >> 4) {
        return [44100, 48000, 32000][index & 3] / (version === 3 ? 1 : version === 2 ? 2 : 4);
      }
    }
    return 0;
  }

  // Decodes an audio file, or a video file's sound, at its own sample rate. An ordinary
  // AudioContext runs at the sound card's rate and converts everything to it, which quietly
  // saved 44.1 kHz music as 48 kHz or the other way round. 48 kHz, the usual rate for video,
  // is used when the file doesn't say.
  async function decodeAudio(file) {
    const data = await file.arrayBuffer();
    const rate = sourceSampleRate(new Uint8Array(data));
    return new OfflineAudioContext(1, 1, rate >= 8000 && rate <= 192000 ? rate : 48000).decodeAudioData(data);
  }

  // ---------- audio: default output format ----------
  const MP3_BITRATES = [96, 128, 192, 256, 320];
  function isLosslessAudio(file) {
    return /wav|flac|aiff/i.test(file.type || '') || /\.(wav|flac|aiff?)$/i.test(file.name || '');
  }
  // An MP3's title, artist and cover art live in an ID3v2 tag at the very start of the
  // file. Returns that tag as a Blob, or null.
  async function readId3Tag(file) {
    const head = new Uint8Array(await file.slice(0, 10).arrayBuffer());
    if (head.length < 10 || head[0] !== 0x49 || head[1] !== 0x44 || head[2] !== 0x33) return null;
    const size = ((head[6] & 0x7f) << 21) | ((head[7] & 0x7f) << 14) | ((head[8] & 0x7f) << 7) | (head[9] & 0x7f);
    return file.slice(0, 10 + size + (head[5] & 0x10 ? 10 : 0));
  }
  // The source's own bitrate is its audio size (tag and cover art left out) over its
  // duration, so a 128 kbps MP3 with a big cover picture isn't taken for 192.
  async function sourceKbps(file, duration) {
    if (!(duration > 0) || !isFinite(duration)) return 0;
    const tag = await readId3Tag(file);
    return (file.size - (tag ? tag.size : 0)) * 8 / duration / 1000;
  }
  function nearestBitrate(kbps, options = MP3_BITRATES) {
    if (!(kbps > 0) || !isFinite(kbps)) return Math.max(...options);
    return options.reduce((best, v) => Math.abs(v - kbps) < Math.abs(best - kbps) ? v : best);
  }

  // ---------- documents ----------
  // Opens PDF bytes with pdf.js. Eval stays off: pdf.js 3.11 can run script hidden in a
  // crafted font when it compiles glyphs with eval (CVE-2024-4367), and under file:// its
  // worker runs on the page itself.
  function openPdf(data) {
    return pdfjsLib.getDocument({ data, isEvalSupported: false }).promise;
  }

  // pdf-lib can't save an encrypted PDF. pdf.js tells apart one that needs a password to
  // open ('password') from one that opens but whose owner locked it against changes
  // ('owner'). Anything else that stops pdf.js gives null.
  async function pdfLockKind(bytes) {
    try {
      (await openPdf(bytes.slice())).destroy();
      return 'owner';
    } catch (err) {
      if (err && err.name === 'PasswordException') return 'password';
      console.error(err);
      return null;
    }
  }

  // What to tell her about an encrypted PDF. verb is what the tool does: 'edited', 'merged'.
  async function pdfLockedMessage(bytes, name, verb) {
    const kind = await pdfLockKind(bytes);
    if (kind === 'password') return `${name} needs a password to open, so it can’t be used here.`;
    if (kind === 'owner') return `${name} is locked against changes by its owner, so it can’t be ${verb} here. Document Convert, Compress and OCR can still read it.`;
    return "Couldn't open that PDF. It may be password-protected or corrupted.";
  }

  // pdf-lib's copyPages brings each page's form widgets along but not the document's form
  // (/AcroForm), so fillable fields stopped being fillable. This copies the pages with one
  // shared copier, then lists the copied fields in the output's form, so each field is the
  // same object its widgets point at.
  //
  // A link to another page, or a widget's /P, points at a whole page object, and the copier
  // follows it: extracting one page used to carry hidden copies of the pages it linked to.
  // Those pointers are set aside while copying, then links are pointed at the copied page
  // (or dropped if that page wasn't copied) and widgets at their own page.
  function copyPagesWithForm(out, src, indices) {
    const { PDFName, PDFDict, PDFArray, PDFRef, PDFPage, PDFObjectCopier } = PDFLib;
    const N = PDFName.of;
    const copier = PDFObjectCopier.for(src.context, out.context);
    const srcPages = src.getPages();
    const pageRefs = srcPages.map(p => p.ref);

    const setAside = [];
    const links = [];
    const isPageDest = d => d instanceof PDFArray && d.size() > 0 && pageRefs.includes(d.get(0));
    srcPages.forEach(pg => {
      const annots = pg.node.lookupMaybe(N('Annots'), PDFArray);
      if (!annots) return;
      for (let k = 0; k < annots.size(); k++) {
        const ref = annots.get(k);
        const dict = src.context.lookup(ref);
        if (!(dict instanceof PDFDict)) continue;
        if (dict.has(N('P'))) { setAside.push([dict, N('P'), dict.get(N('P'))]); dict.delete(N('P')); }
        const dest = dict.lookup(N('Dest'));
        if (isPageDest(dest)) {
          links.push({ ref, dest, inAction: false });
          setAside.push([dict, N('Dest'), dict.get(N('Dest'))]);
          dict.delete(N('Dest'));
        }
        const action = dict.lookupMaybe(N('A'), PDFDict);
        if (action && isPageDest(action.lookup(N('D')))) {
          links.push({ ref, dest: action.lookup(N('D')), inAction: true });
          setAside.push([action, N('D'), action.get(N('D'))]);
          action.delete(N('D'));
        }
      }
    });

    let pages;
    try {
      pages = indices.map(i => {
        const node = copier.copy(srcPages[i].node);
        return PDFPage.of(node, out.context.register(node), out);
      });
      links.forEach(({ ref, dest, inAction }) => {
        const outRef = copier.traversedObjects && copier.traversedObjects.get(ref);
        const outDict = outRef && out.context.lookup(outRef);
        if (!(outDict instanceof PDFDict)) return;
        const k = indices.indexOf(pageRefs.indexOf(dest.get(0)));
        const target = inAction ? outDict.lookupMaybe(N('A'), PDFDict) : outDict;
        if (!target) return;
        if (k === -1) {
          outDict.delete(N(inAction ? 'A' : 'Dest'));
          return;
        }
        const rest = [];
        for (let n = 1; n < dest.size(); n++) rest.push(copier.copy(dest.get(n)));
        target.set(N(inAction ? 'D' : 'Dest'), out.context.obj([pages[k].ref, ...rest]));
      });
      pages.forEach(p => {
        const annots = p.node.lookupMaybe(N('Annots'), PDFArray);
        if (!annots) return;
        for (let k = 0; k < annots.size(); k++) {
          const dict = out.context.lookup(annots.get(k));
          if (dict instanceof PDFDict && dict.get(N('Subtype')) === N('Widget')) dict.set(N('P'), p.ref);
        }
      });
    } finally {
      setAside.forEach(([dict, key, value]) => dict.set(key, value));
    }

    const srcForm = src.catalog.lookupMaybe(N('AcroForm'), PDFDict);
    if (!srcForm) return pages;

    const roots = new Set();
    pages.forEach(p => {
      const annots = p.node.lookupMaybe(N('Annots'), PDFArray);
      if (!annots) return;
      for (let k = 0; k < annots.size(); k++) {
        let ref = annots.get(k);
        let dict = out.context.lookup(ref);
        if (!(ref instanceof PDFRef) || !(dict instanceof PDFDict)) continue;
        if (dict.get(N('Subtype')) !== N('Widget')) continue;
        // A widget can be a kid of a field (radio buttons are), so climb to the top field.
        // A broken file can loop its parents, so each one is visited once.
        const seen = new Set([ref]);
        while (dict.get(N('Parent')) instanceof PDFRef && !seen.has(dict.get(N('Parent')))) {
          ref = dict.get(N('Parent'));
          seen.add(ref);
          dict = out.context.lookup(ref);
        }
        roots.add(ref);
      }
    });
    if (!roots.size) return pages;

    let outForm = out.catalog.lookupMaybe(N('AcroForm'), PDFDict);
    if (!outForm) {
      outForm = out.context.obj({ Fields: [] });
      out.catalog.set(N('AcroForm'), out.context.register(outForm));
      // The default font and look that fields without their own settings fall back on.
      ['DA', 'Q', 'NeedAppearances'].forEach(key => {
        const v = srcForm.get(N(key));
        if (v !== undefined) outForm.set(N(key), copier.copy(v));
      });
    }
    // Font resources are merged by name, so fields from every file can find their fonts.
    const srcDR = srcForm.lookupMaybe(N('DR'), PDFDict);
    if (srcDR) {
      let outDR = outForm.lookupMaybe(N('DR'), PDFDict);
      if (!outDR) { outDR = out.context.obj({}); outForm.set(N('DR'), outDR); }
      srcDR.entries().forEach(([key, value]) => {
        const srcSub = srcDR.lookup(key);
        const outSub = outDR.lookupMaybe(key, PDFDict);
        if (srcSub instanceof PDFDict && outSub) {
          srcSub.entries().forEach(([name, v]) => { if (!outSub.has(name)) outSub.set(name, copier.copy(v)); });
        } else if (!outDR.has(key)) {
          outDR.set(key, copier.copy(value));
        }
      });
    }
    // Two fields with the same name count as one field in every PDF app, so merging the
    // same form twice would hide the second copy's answers. Repeats get " (2)" and so on.
    const fieldList = outForm.lookup(N('Fields'), PDFArray);
    const taken = new Set();
    for (let k = 0; k < fieldList.size(); k++) {
      const t = out.context.lookup(fieldList.get(k)).get(N('T'));
      if (t && t.decodeText) taken.add(t.decodeText());
    }
    roots.forEach(ref => {
      const dict = out.context.lookup(ref);
      const t = dict.get(N('T'));
      if (t && t.decodeText) {
        const name = t.decodeText();
        let unique = name;
        for (let n = 2; taken.has(unique); n++) unique = `${name} (${n})`;
        if (unique !== name) dict.set(N('T'), PDFLib.PDFHexString.fromText(unique));
        taken.add(unique);
      }
      fieldList.push(ref);
    });
    return pages;
  }

  // ---------- sitewide accessibility ----------
  // Tools mark the chosen option button, and the file being previewed, with an "active"
  // class. This mirrors that into aria-pressed / aria-current for screen readers, makes
  // selectable file rows reachable with Tab and pickable with Enter or Space, and gives
  // sliders the value text shown beside their label (so "Balanced" is read, not "3").
  function initA11y() {
    const sync = root => {
      root.querySelectorAll('.mode-btn, .position-grid .btn').forEach(b => {
        const v = String(b.classList.contains('active'));
        if (b.getAttribute('aria-pressed') !== v) b.setAttribute('aria-pressed', v);
      });
      root.querySelectorAll('.file-row.selectable').forEach(r => {
        if (!r.hasAttribute('tabindex')) r.tabIndex = 0;
        if (r.classList.contains('active')) r.setAttribute('aria-current', 'true'); else r.removeAttribute('aria-current');
      });
    };
    const valueText = range => {
      const label = (range.id && document.querySelector(`label[for="${range.id}"]`)) || null;
      const out = label && label.querySelector('span');
      if (out && out.textContent.trim()) range.setAttribute('aria-valuetext', out.textContent.trim());
    };
    let queued = false;
    new MutationObserver(() => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => { queued = false; sync(document); });
    }).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] });
    sync(document);
    document.querySelectorAll('input[type=range]').forEach(valueText);
    document.addEventListener('input', e => { if (e.target.matches && e.target.matches('input[type=range]')) valueText(e.target); });
    document.addEventListener('keydown', e => {
      const row = e.target;
      if (!(row instanceof HTMLElement) || !row.matches('.file-row.selectable')) return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        const id = row.dataset.id;
        const list = row.parentElement;
        row.dispatchEvent(new MouseEvent('click', { bubbles: true }));
        // Selecting usually redraws the list, which drops focus to the page. Put it back
        // on the same file's new row.
        requestAnimationFrame(() => {
          if (document.activeElement && document.activeElement !== document.body) return;
          const again = list && id !== undefined && list.querySelector(`.file-row[data-id="${CSS.escape(id)}"]`);
          if (again) { again.tabIndex = 0; again.focus(); }
        });
      }
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initA11y);
  else initA11y();

  // Keyboard shortcuts for every tool. Each one clicks the button already on the page, so it
  // does exactly what the button does, and nothing while the button is disabled or hidden.
  const SAVE_BUTTONS = '#downloadBtn, #exportBtn, #convertBtn, #createPdfBtn, #downloadAllPagesBtn, #downloadSelectedBtn, #downloadTxtBtn';

  // Text boxes keep the browser's own Ctrl+Z and Space. Sliders, check boxes and color
  // pickers are inputs too, but hold no text.
  function isTyping(el) {
    return el.isContentEditable || el.matches('textarea, input:not([type=range], [type=checkbox], [type=radio], [type=color], [type=file], [type=button])');
  }

  function initShortcuts() {
    // Undoing halfway through a drag would leave the rest of the stroke on the wrong image.
    let dragging = false;
    ['pointerdown', 'pointermove', 'pointerup', 'pointercancel'].forEach(type =>
      document.addEventListener(type, e => { dragging = type !== 'pointercancel' && e.buttons > 0; }, true));

    const ready = selector => Array.from(document.querySelectorAll(selector)).find(b => !b.disabled && b.checkVisibility());

    document.addEventListener('keydown', e => {
      const target = e.target;
      if (e.defaultPrevented || e.altKey || !(target instanceof Element)) return;
      const key = e.key.toLowerCase();

      if (e.ctrlKey || e.metaKey) {
        const undo = key === 'z' && !e.shiftKey;
        const redo = (key === 'z' && e.shiftKey) || (key === 'y' && !e.shiftKey);
        if (undo || redo) {
          const selector = undo ? '#backBtn, #undoBtn' : '#forwardBtn, #redoBtn';
          if (isTyping(target) || !document.querySelector(selector)) return;
          e.preventDefault();
          const btn = !dragging && ready(selector);
          if (btn) btn.click();
        } else if (key === 's' && !e.shiftKey && document.querySelector(SAVE_BUTTONS)) {
          e.preventDefault();
          if (e.repeat || dragging) return;
          // Leaving a text box is what applies its value, as clicking the button would.
          if (isTyping(target)) target.blur();
          const btn = ready(SAVE_BUTTONS);
          if (btn) btn.click();
        }
        return;
      }

      // Space keeps its usual job on buttons, lists and links.
      if (key === ' ' && !e.shiftKey && !isTyping(target)
        && !target.closest('button, a, select, summary, [role=button], .file-row, input:not([type=range])')) {
        const btn = ready('#playPauseBtn, #playBtn');
        if (!btn) return;
        e.preventDefault();
        if (!e.repeat) btn.click();
      }
    });
  }
  initShortcuts();

  return { TOOLS, escapeHtml, flattenOnWhite, drawWaveform, formatBytes, formatClipTime, formatDuration, baseName, downloadSequentially, renderHeader, renderToolSections, wireDropzone, confirmDiscard, wireFileList, strokeHalo, createCanvasHistory, encodeWav, encodeMp3, rememberSettings, MP4_TYPES, defaultRecorderBitrates, recordCanvasFromVideo, wireVideoControls, warnBeforeUnload, fixWebmDuration, finiteDuration, seekTo, waitForOpaqueFrame, keepImageFormat, canvasToBlob, saveCanvasKeepingFormat, copyJpegExif, decodeAudio, isLosslessAudio, readId3Tag, sourceKbps, nearestBitrate, openPdf, pdfLockedMessage, copyPagesWithForm };
})();
