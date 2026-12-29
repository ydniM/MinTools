// One check for each bug that was fixed, so it can't come back unnoticed.
module.exports = ({ test, Tool, browser, base, serve, ROOT, equal, assert, near, probe, stream, loudness, names, file, PDFLib, fs }) => {
  const size = f => { const s = stream(f, 'video'); return [s.width, s.height]; };
  const secs = f => parseFloat(probe(f).format.duration);
  const using = (name, id, run, options) => test(name, async () => {
    const t = await Tool.open(browser, base, id, options);
    try { await run(t); equal(t.errors, [], 'console errors'); } finally { await t.close(); }
  });
  // Holds back the MP3 encoder until `release()`, so a test can click things during a save.
  const holdMp3 = t => t.page.evaluate(() => {
    const real = Haven.encodeMp3;
    let go; const gate = new Promise(r => { go = r; });
    window.release = go;
    Haven.encodeMp3 = async (...a) => { window.held = true; await gate; return real(...a); };
  });

  test('offline copies match the newest files, and old ones are cleared out', async () => {
    const files = {};
    const page = v => `<!doctype html><title>x</title><link rel="icon" href="data:,"><script src="made-up.js?v=${v}"></script>`;
    files['made-up.html'] = page(1); files['made-up.js'] = 'window.version = 1';
    const site = await serve(files);
    const t = await Tool.open(browser, site.url, '');
    try {
      await t.page.evaluate(() => navigator.serviceWorker.ready);
      await t.page.goto(site.url + 'made-up.html');
      await t.page.waitForTimeout(300);
      files['made-up.html'] = page(2); files['made-up.js'] = 'window.version = 2';
      await t.page.goto(site.url + 'made-up.html');
      equal(await t.page.evaluate(() => window.version), 2, 'online');
      await t.page.waitForTimeout(500);
      const saved = await t.page.evaluate(async () => (await (await caches.open('mintools')).keys()).map(r => r.url).filter(u => u.includes('made-up.js')));
      site.close();
      await t.page.goto(site.url + 'made-up.html');
      equal(await t.page.evaluate(() => window.version), 2, 'offline');
      equal(saved.map(u => u.split('/').pop()), ['made-up.js?v=2'], 'saved copies');
    } finally { site.close(); await t.close(); }
  });

  using('Video Merge shows the drop area again once the last clip is removed', 'video-merge', async t => {
    await t.add('Clip.mp4', 'Vertical.mp4');
    await t.ready('#exportBtn');
    await t.page.click('[data-act="remove"] >> nth=0'); await t.page.click('[data-act="remove"] >> nth=0');
    assert(await t.shown('#dropzone'), 'the page is blank');
    assert(!await t.shown('#previewCanvas') && !await t.shown('#previewVideo'), 'the old preview still shows');
  });

  using('Image Adjust forgets the edits of an image that was removed', 'image-adjust', async t => {
    await t.add('Photo.jpg');
    await t.ready('#brightnessSlider'); await t.set('#brightnessSlider', 40); await t.ready('#backBtn');
    await t.page.click('[data-act="remove"]');
    assert(await t.disabled('#backBtn'), 'Undo can still be clicked');
    await t.page.keyboard.press('Control+z');
    assert(await t.disabled('#downloadBtn'), 'Download can be clicked with no image');
    equal(await t.text('#brightnessOut'), '0%', 'brightness');
  });

  using('Audio Edit saves in the format and name picked at the start', 'audio-editor', async t => {
    await t.add('Song.mp3'); await t.ready('#downloadBtn'); await holdMp3(t);
    await t.set('#volumeSlider', 50);
    await t.click('#downloadBtn'); await t.page.waitForFunction(() => window.held);
    await t.page.click('[data-format="wav"]', { force: true, timeout: 1000 }).catch(() => {});
    await t.add('Tone.wav'); await t.page.waitForTimeout(400);
    await t.page.evaluate(() => release());
    const [out] = await t.downloads(0, 1);
    equal(names([out]), ['Song (edited).mp3'], 'name');
    equal(stream(out, 'audio').codec_name, 'mp3', 'format');
  });

  using('Audio Merge saves in the format picked at the start, one save at a time', 'audio-merge', async t => {
    await t.add('Song.mp3', 'Tone.wav'); await t.ready('#downloadBtn'); await holdMp3(t);
    await t.click('#downloadBtn'); await t.page.waitForFunction(() => window.held);
    await t.page.click('[data-format="wav"]', { force: true, timeout: 1000 }).catch(() => {});
    await t.page.click('[data-act="down"] >> nth=0', { force: true, timeout: 1000 }).catch(() => {});
    assert(await t.disabled('#downloadBtn'), 'Download can be clicked again during a merge');
    await t.page.evaluate(() => release());
    const [out] = await t.downloads(0, 1);
    equal(names([out]), ['merged.mp3'], 'name');
    await t.ready('#downloadBtn');
  });

  using('Audio Speed names the file after the speed it was saved at', 'audio-speed', async t => {
    await t.add('Song.mp3', 'Tone.wav'); await t.ready('#downloadBtn'); await holdMp3(t);
    await t.set('#speedSlider', 1.5);
    await t.click('#downloadBtn'); await t.page.waitForFunction(() => window.held);
    await t.set('#speedSlider', 0.75);
    await t.page.click('.file-row >> nth=1'); await t.page.waitForTimeout(400);
    await t.page.evaluate(() => release());
    equal(names(await t.downloads(0, 1)), ['Song (1.5x).mp3'], 'name');
  });

  using('Audio Speed never reuses sound made at another speed', 'audio-speed', async t => {
    await t.add('Slow.mp3'); await t.ready('#downloadBtn');
    await t.set('#speedSlider', 2);
    await t.page.evaluate(() => { downloadBtn.click(); speedSlider.value = 1.5; speedSlider.dispatchEvent(new Event('input')); });
    await t.downloads(0, 1);
    const [out] = await t.download('#downloadBtn');
    equal(names([out]), ['Slow (1.5x).mp3'], 'name'); near(secs(out), 40, 0.5, 'length');
  });

  using('Document Compress moves on when the open file is removed while the next one loads', 'document-compress', async t => {
    await t.page.evaluate(() => {
      const real = Haven.openPdf;
      const gate = new Promise(r => { window.release = r; });
      let n = 0;
      Haven.openPdf = async b => { if (++n === 2) await gate; return real(b); };
    });
    await t.add('Scan.pdf'); await t.ready('#downloadBtn'); await t.add('Letter.pdf');
    await t.page.click('[data-act="remove"] >> nth=0');
    assert(await t.disabled('#downloadBtn'), 'the removed file can still be downloaded');
    await t.page.evaluate(() => release());
    await t.ready('#downloadBtn');
    equal(await t.text('#pageCountOut'), '3', 'pages');
  });

  using('Audio Speed moves on when the open file is removed while the next one loads', 'audio-speed', async t => {
    await t.page.evaluate(() => {
      const real = Haven.decodeAudio;
      const gate = new Promise(r => { window.release = r; });
      Haven.decodeAudio = async f => { if (f.name === 'Tone.wav') await gate; return real(f); };
    });
    await t.add('Song.mp3', 'Tone.wav'); await t.ready('#downloadBtn');
    await t.page.click('[data-act="remove"] >> nth=0');
    assert(await t.disabled('#downloadBtn'), 'the removed file can still be downloaded');
    await t.page.evaluate(() => release());
    await t.ready('#downloadBtn'); await t.set('#speedSlider', 2);
    const [out] = await t.download('#downloadBtn');
    equal(names([out]), ['Tone (2x).wav'], 'name'); near(secs(out), 1, 0.1, 'length');
  });

  using('Video Compress leaves files alone that are already under the size asked for', 'video-compress', async t => {
    await t.add('Clip.mp4', 'Big.mp4'); await t.ready('#exportBtn');
    await t.click('[data-mode="target"]');
    const small = fs.statSync(file('Clip.mp4')).size, big = fs.statSync(file('Big.mp4')).size;
    await t.set('#targetSize', ((small + big) / 2 / 1048576).toFixed(3));
    const from = Date.now();
    equal((await t.download('#downloadAllBtn', 1)).length, 1, 'files');
    await t.page.waitForFunction(() => /Done/.test(document.getElementById('exportStatus').textContent));
    assert(/1 was skipped because it's already under/.test(await t.text('#exportStatus')), await t.text('#exportStatus'));
    assert(Date.now() - from < 20000, 'too slow');
  });

  using('Video Transform keeps the crop boxes in step with the crop', 'video-transform', async t => {
    await t.add('Clip.mp4'); await t.ready('#exportBtn');
    const crop = () => t.page.evaluate(() => [+cropWidthInput.value, +cropHeightInput.value]);
    const b = await t.page.locator('#previewCanvas').boundingBox();
    await t.page.mouse.move(b.x + 20, b.y + 20); await t.page.mouse.down();
    await t.page.mouse.move(b.x + 22, b.y + 22); await t.page.mouse.up();
    equal(await crop(), [320, 240], 'after a slip of the mouse');
    await t.page.click('#cropPositionGrid [data-anchor="center"]');
    equal(await crop(), [192, 144], 'default crop');
    await t.page.click('[data-ratio="1"]');
    const [w, h] = await crop();
    equal(w, h, 'square crop');
    await t.page.keyboard.press('Escape');
    equal(await crop(), [320, 240], 'after Escape');
  });

  for (const [id, w, h, go, extra] of [['image-transform', '#widthInput', '#heightInput', '#applyResizeBtn', 'Wide.png']]) {
    using('Resizing a very wide image never works out to a height of 0', id, async t => {
      await t.add(extra); await t.ready(w);
      if (!await t.page.isChecked('#lockAspect')) await t.page.check('#lockAspect');
      await t.set(w, 300); equal(await t.page.inputValue(h), '1', 'height');
      await t.click(go);
      equal(size((await t.download('#downloadBtn'))[0]), [300, 1], 'size');
    });
  }

  using('Mute and volume wait while a video is being saved, and never change its sound', 'video-trim', async t => {
    await t.add('Clip.mp4'); await t.ready('#exportBtn');
    await t.set('#volumeSlider', 20);
    await t.click('#exportBtn'); await t.page.waitForTimeout(500);
    assert(await t.disabled('#muteBtn') && await t.disabled('#volumeSlider'), 'mute and volume can be changed');
    const [out] = await t.downloads(0, 1);
    near(loudness(out), loudness(file('Clip.mp4')), 2, 'loudness');
    await t.ready('#muteBtn');
  });

  for (const [id, prepare] of [['video-trim'], ['video-volume', t => t.set('#gainSlider', 90)], ['video-speed', t => t.click('[data-speed="2"]')],
    ['video-adjust', t => t.click('[data-filter="sepia"]')], ['video-watermark', t => t.set('#wmTextInput', 'Sample')],
    ['video-subtitles', t => t.set('#subtitleText', '0:00 Hello')], ['video-compress'], ['video-transform', t => t.click('[data-rotate="180"]')]]) {
    using(`${id} can save a video with an odd number of pixels`, id, async t => {
      await t.add('Odd.webm'); await t.ready('#playPauseBtn'); await t.page.waitForTimeout(500);
      if (prepare) await prepare(t);
      const from = t.saved.length;
      await t.click('#exportBtn');
      await Promise.race([t.downloads(from, 1, 20000), t.page.waitForFunction(() => /bigger|larger/.test(document.getElementById('exportStatus').textContent), null, { timeout: 20000 })]);
      if (t.saved.length > from) {
        const [out] = await t.downloads(from, 1);
        const s = size(out);
        assert(s[0] >= 320 && s[0] <= 322 && s[1] >= 240 && s[1] <= 242, 'size ' + s);
        near(secs(out), id === 'video-speed' ? 1 : 2, 0.5, 'length');
      }
    });
  }

  using('Document Edit leaves Alt+Left and other browser shortcuts alone', 'document-editor', async t => {
    await t.add('Letter.pdf'); await t.ready('#nextPageBtn'); await t.click('#nextPageBtn');
    await t.click('[data-tool="select"]');
    const taken = await t.page.evaluate(() => {
      const e = new KeyboardEvent('keydown', { key: 'ArrowLeft', altKey: true, bubbles: true, cancelable: true });
      document.body.dispatchEvent(e); return e.defaultPrevented;
    });
    assert(!taken, 'Alt+Left flips the page');
    equal(await t.text('#pageCount'), 'Page 2 of 3', 'page');
  });

  // ---------- keyboard shortcuts ----------
  using('Shortcuts: undo, redo, and save in Image Adjust', 'image-adjust', async t => {
    await t.add('Photo.jpg'); await t.ready('#brightnessSlider');
    await t.set('#brightnessSlider', 30); await t.ready('#backBtn');
    await t.page.keyboard.press('Control+z'); equal(await t.text('#brightnessOut'), '0%', 'after Ctrl+Z');
    await t.page.keyboard.press('Control+y'); equal(await t.text('#brightnessOut'), '+30%', 'after Ctrl+Y');
    await t.page.keyboard.press('Control+z'); await t.page.keyboard.press('Control+Shift+z');
    equal(await t.text('#brightnessOut'), '+30%', 'after Ctrl+Shift+Z');
    await t.page.keyboard.press('Control+s');
    equal(names(await t.downloads(0, 1)), ['Photo (adjusted).jpg'], 'name');
  });

  using('Shortcuts: Space plays and pauses a video, but types a space in a box', 'video-subtitles', async t => {
    await t.add('Clip.mp4'); await t.ready('#playPauseBtn'); await t.page.waitForTimeout(400);
    const paused = () => t.page.$eval('#sourceVideo', v => v.paused);
    await t.page.keyboard.press('Space'); assert(!await paused(), 'Space did not play');
    await t.page.keyboard.press('Space'); assert(await paused(), 'Space did not pause');
    await t.page.click('#subtitleText'); await t.page.keyboard.type('one two');
    equal(await t.page.inputValue('#subtitleText'), 'one two', 'typing'); assert(await paused(), 'typing played the video');
  });

  using('Shortcuts: undo in Document Edit covers fields, marks, and signature strokes', 'document-editor', async t => {
    await t.add('Form.pdf'); await t.page.click('[data-field="Agree"]');
    const checked = () => t.page.getAttribute('[data-field="Agree"]', 'aria-checked');
    await t.click('[data-tool="mark"]');
    const b = await t.page.locator('.pdf-page').first().boundingBox();
    await t.page.mouse.click(b.x + 300, b.y + 400);
    const marks = () => t.page.locator('.anno').count();
    equal([await marks(), await checked()], [1, 'true'], 'start');
    await t.page.keyboard.press('Control+z'); equal([await marks(), await checked()], [0, 'true'], 'one undo');
    await t.page.keyboard.press('Control+z'); equal([await marks(), await checked()], [0, 'false'], 'two undos');
    await t.page.keyboard.press('Control+y'); await t.page.keyboard.press('Control+y');
    equal([await marks(), await checked()], [1, 'true'], 'two redos');
    await t.click('[data-tool="signature"]'); await t.page.locator('#sigPad').scrollIntoViewIfNeeded();
    const s = await t.page.locator('#sigPad').boundingBox();
    const ink = () => t.page.$eval('#sigPad', c => c.getContext('2d').getImageData(0, 0, c.width, c.height).data.filter((v, i) => i % 4 === 3 && v).length);
    const stroke = async y => { await t.page.mouse.move(s.x + 20, s.y + y); await t.page.mouse.down(); await t.page.mouse.move(s.x + 90, s.y + y, { steps: 4 }); await t.page.mouse.up(); };
    await stroke(20); const one = await ink(); await stroke(50);
    await t.page.keyboard.press('Control+z'); equal(await ink(), one, 'ink after taking back a stroke');
    equal(await marks(), 1, 'marks on the page');
    await t.page.keyboard.press('Control+z'); equal(await ink(), 0, 'ink after both');
    assert(await t.disabled('#sigSaveBtn'), 'an empty signature can be saved');
  });

  test('the header wave carries on above the scrollbar', async () => {
    // Playwright hides scrollbars unless it's told not to.
    const own = await browser.browserType().launch({ ignoreDefaultArgs: ['--hide-scrollbars'] });
    try {
      for (const width of [1200, 1187, 1009, 1366, 700]) {
        const page = await own.newPage({ viewport: { width, height: 1900 } });
        await page.goto(base + 'index.html');
        equal(await page.evaluate(() => innerWidth - document.documentElement.clientWidth), 14, 'scrollbar width');
        const shot = await page.screenshot({ clip: { x: width - 56, y: 56, width: 56, height: 14 } });
        // Where the dark line is in each column, from the header into the scrollbar's track.
        const line = await page.evaluate(async src => {
          const img = new Image(); img.src = src; await img.decode();
          const c = document.createElement('canvas'); c.width = 56; c.height = 14;
          const g = c.getContext('2d'); g.drawImage(img, 0, 0);
          const d = g.getImageData(0, 0, 56, 14).data;
          return Array.from({ length: 56 }, (_, x) => {
            let sum = 0, at = 0;
            for (let y = 0; y < 14; y++) { const dark = Math.max(0, 150 - d[(y * 56 + x) * 4]); sum += dark; at += dark * y; }
            return at / sum;
          });
        }, 'data:image/png;base64,' + shot.toString('base64'));
        // The wave repeats every 28px, so each column matches the one 28px before it.
        const off = Math.max(...line.slice(28).map((y, x) => Math.abs(y - line[x])));
        assert(off < 0.5, `the wave breaks at ${width}px wide (${off.toFixed(1)}px off)`);
        await page.close();
      }
    } finally { await own.close(); }
  });
};
