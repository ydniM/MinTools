// Runs the real site in Chromium with made-up files, from a server and from file://.
//   node "Tests/Run Tests.js" [part of a test's name, or "fixed" for only the old bugs]
const fs = require('fs'), os = require('os'), path = require('path'), http = require('http');
const { execFileSync } = require('child_process');
const { chromium } = require('playwright');
const PDFLib = require('../vendor/pdf-lib.min.js');
const makeFiles = require('./Make Files.js');

const ROOT = path.resolve(process.env.SITE || path.join(__dirname, '..'));
const WORK = fs.mkdtempSync(path.join(os.tmpdir(), 'mintools-'));
const TYPES = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', svg: 'image/svg+xml', png: 'image/png', woff2: 'font/woff2' };

function assert(ok, message) { if (!ok) throw new Error(message); }
const equal = (a, b, message) => assert(JSON.stringify(a) === JSON.stringify(b), `${message}: got ${JSON.stringify(a)}, expected ${JSON.stringify(b)}`);
const probe = file => JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_streams', '-show_format', '-of', 'json', file]));
const stream = (file, type) => probe(file).streams.find(s => s.codec_type === type);
// The loudest and average level of a file's sound, in dB.
const loudness = file => {
  const out = execFileSync('sh', ['-c', 'ffmpeg -hide_banner -i "$1" -af volumedetect -f null - 2>&1', 'sh', file]).toString();
  return parseFloat(out.match(/mean_volume: (\S+)/)[1]);
};
const near = (a, b, by, message) => assert(Math.abs(a - b) <= by, `${message}: got ${a}, expected about ${b}`);

// A server that behaves like GitHub Pages. `files` lets a test change what it answers.
function serve(files = {}) {
  return new Promise(done => {
    const s = http.createServer((req, res) => {
      let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      if (!p.startsWith('/MinTools/')) { res.writeHead(404); return res.end(); }
      p = p.slice(10);
      if (p === '' || p.endsWith('/')) p += 'index.html';
      const file = path.join(ROOT, p);
      if (files[p] === undefined && !fs.existsSync(file)) { res.writeHead(404); return res.end('Not found'); }
      res.writeHead(200, { 'Content-Type': TYPES[p.split('.').pop()] || 'application/octet-stream', 'Cache-Control': 'max-age=600' });
      res.end(files[p] !== undefined ? files[p] : fs.readFileSync(file));
    }).listen(0, '127.0.0.1', () => done({ url: `http://localhost:${s.address().port}/MinTools/`, close: () => { s.closeAllConnections(); s.close(); } }));
  });
}

const tests = [];
const test = (name, fn) => tests.push({ name, fn });
const file = name => path.join(WORK, 'files', name);

// One tool open in its own browser profile, with what it downloads and anything that goes wrong.
class Tool {
  static async open(browser, base, id, options = {}) {
    const t = new Tool();
    t.context = await browser.newContext({ acceptDownloads: true, viewport: { width: 1200, height: 960 }, ...options });
    t.page = await t.context.newPage();
    t.errors = []; t.dialogs = []; t.saved = [];
    t.page.on('console', m => { if (m.type() === 'error') t.errors.push(m.text()); });
    t.page.on('pageerror', e => t.errors.push(e.message));
    t.page.on('dialog', d => { t.dialogs.push(d.message()); d.accept().catch(() => {}); });
    t.page.on('download', d => t.saved.push(d));
    await t.page.goto(base + (id ? `tools/${id}/` : '') + (base.startsWith('file:') ? 'index.html' : ''));
    return t;
  }
  add(...names) { return this.page.locator('#fileInput, #imageInput').first().setInputFiles(names.map(file)); }
  async ready(selector, timeout = 30000) {
    await this.page.waitForFunction(s => { const e = document.querySelector(s); return e && !e.disabled; }, selector, { timeout });
  }
  async click(selector) { await this.ready(selector); await this.page.click(selector); }
  // Clicks a button and hands back the paths of the `count` files it saves.
  async download(selector, count = 1, timeout = 60000) {
    const from = this.saved.length;
    await this.click(selector);
    return this.downloads(from, count, timeout);
  }
  async downloads(from, count, timeout = 60000) {
    const end = Date.now() + timeout;
    while (this.saved.length < from + count) {
      assert(Date.now() < end, `waited for ${count} file(s), got ${this.saved.length - from}. Messages: ${this.dialogs.join(' | ')} ${this.errors.join(' | ')}`);
      await new Promise(r => setTimeout(r, 50));
    }
    const out = [];
    for (const d of this.saved.slice(from, from + count)) {
      const to = path.join(fs.mkdtempSync(path.join(WORK, 'out-')), d.suggestedFilename());
      await d.saveAs(to);
      assert(fs.statSync(to).size > 0, `${d.suggestedFilename()} is empty`);
      out.push(to);
    }
    return out;
  }
  set(selector, value) {
    return this.page.$eval(selector, (e, v) => {
      e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true }));
    }, String(value));
  }
  shown(selector) { return this.page.locator(selector).first().isVisible(); }
  disabled(selector) { return this.page.$eval(selector, e => e.disabled); }
  text(selector) { return this.page.$eval(selector, e => e.textContent.trim()); }
  close() { return this.context.close(); }
}
const names = files => files.map(f => path.basename(f)).sort();
const E2E = require('./Every Tool.js')({ equal, assert, near, probe, stream, loudness, names, file, PDFLib, fs });

(async () => {
  fs.mkdirSync(path.join(WORK, 'files'));
  await makeFiles(path.join(WORK, 'files'));
  const site = await serve();
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const bases = [['server', site.url], ['file://', 'file://' + ROOT.split('/').map(encodeURIComponent).join('/') + '/']];
  for (const [where, base] of bases) {
    for (const [id, run] of Object.entries(E2E)) {
      test(`${id} works from ${where}`, async () => {
        const t = await Tool.open(browser, base, id);
        try { await run(t); equal(t.errors, [], 'console errors'); } finally { await t.close(); }
      });
    }
  }
  require('./Fixed Bugs.js')({ test, Tool, browser, base: site.url, serve, ROOT, equal, assert, near, probe, stream, loudness, names, file, PDFLib, fs });

  const only = process.argv[2];
  const queue = tests.filter(x => !only || (only === 'fixed' ? !/ works from /.test(x.name) : x.name.includes(only)));
  let failed = 0, next = 0;
  // Exports run in real time, so more than three at once would slow each other down.
  await Promise.all([0, 1, 2].map(async () => {
    while (next < queue.length) {
      const { name, fn } = queue[next++];
      const from = Date.now();
      try { await fn(); console.log(`ok    ${name} (${((Date.now() - from) / 1000).toFixed(1)}s)`); }
      catch (err) { failed++; console.log(`FAIL  ${name}\n      ${err.message.split('\n').slice(0, 6).join('\n      ')}`); }
    }
  }));
  await browser.close();
  site.close();
  fs.rmSync(WORK, { recursive: true, force: true });
  console.log(failed ? `${failed} of ${queue.length} failed` : `All ${queue.length} passed`);
  process.exit(failed ? 1 : 0);
})();
