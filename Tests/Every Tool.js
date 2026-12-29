// The main job of every tool, with a check of the file it saves.
module.exports = ({ equal, assert, near, probe, stream, loudness, names, file, PDFLib, fs }) => {
  const size = f => { const s = stream(f, 'video'); return [s.width, s.height]; };
  const secs = f => parseFloat(probe(f).format.duration);
  const pdf = f => PDFLib.PDFDocument.load(fs.readFileSync(f));
  const video = (f, w, h, long, sound = true) => {
    equal(size(f), [w, h], 'video size');
    near(secs(f), long, 0.5, 'video length');
    assert(!!stream(f, 'audio') === sound, sound ? 'the sound is missing' : 'there is sound where there was none');
    if (sound) near(loudness(f), -21, 3, 'loudness');
  };

  return {
    'image-adjust': async t => {
      await t.add('Photo.jpg', 'Second.png');
      await t.ready('#brightnessSlider');
      await t.set('#brightnessSlider', 30);
      const [one] = await t.download('#downloadBtn');
      equal(names([one]), ['Photo (adjusted).jpg'], 'name'); equal(size(one), [1200, 800], 'size');
      equal((await t.download('#downloadAllBtn', 2)).length, 2, 'files');
    },
    'image-compress': async t => {
      await t.add('Photo.jpg', 'Second.png');
      const [one] = await t.download('#downloadBtn');
      assert(fs.statSync(one).size < fs.statSync(file('Photo.jpg')).size, 'it did not get smaller');
      await t.download('#downloadAllBtn', 2);
      await t.click('[data-mode="target"]'); await t.set('#targetInput', 50);
      await t.page.waitForTimeout(500);
      const [small] = await t.download('#downloadBtn');
      assert(fs.statSync(small).size <= 50 * 1024, `over the 50 KB asked for: ${fs.statSync(small).size}`);
    },
    'image-convert': async t => {
      await t.add('Second.png', 'Web.webp', 'Clear.png');
      equal(names(await t.download('#downloadBtn')).map(n => n.split('.').pop()), ['jpg'], 'format');
      await t.download('#downloadAllBtn', 3);
      for (const type of await t.page.$$eval('#formatSelect option', o => o.map(x => x.value))) {
        await t.page.selectOption('#formatSelect', type); await t.page.waitForTimeout(300);
        equal(size((await t.download('#downloadBtn'))[0]), [640, 480], type);
      }
    },
    'image-merge': async t => {
      await t.add('Photo.jpg', 'Tall.jpg', 'Second.png');
      for (const d of ['vertical', 'horizontal', 'grid']) {
        await t.click(`[data-direction="${d}"]`); await t.page.waitForTimeout(300);
        const [out] = await t.download('#downloadBtn');
        assert(size(out)[0] > 100, d);
      }
      for (const fit of ['cover', 'contain', 'rows']) {
        await t.click(`[data-fit="${fit}"]`); await t.page.waitForTimeout(300);
        await t.download('#downloadBtn');
      }
    },
    'image-metadata': async t => {
      await t.add('Phone.jpg', 'Photo.jpg');
      await t.page.waitForSelector('#metaWrap >> text=TestCam');
      const [out] = await t.download('#downloadBtn');
      assert(!fs.readFileSync(out).includes('TestCam'), 'the camera name is still in the file');
      equal(size(out), [1200, 800], 'size');
      await t.download('#downloadAllBtn', await t.page.$$eval('#fileList li', l => l.length) - 1);
    },
    'image-redact': async t => {
      await t.add('Photo.jpg');
      await t.page.waitForSelector('#canvas', { state: 'visible' });
      await t.click('[data-mode="blackout"]'); await t.click('[data-shape="rectangle"]');
      const b = await t.page.locator('#canvas').boundingBox();
      await t.page.mouse.move(b.x + 50, b.y + 50); await t.page.mouse.down();
      await t.page.mouse.move(b.x + 200, b.y + 150, { steps: 5 }); await t.page.mouse.up();
      await t.ready('#backBtn');
      const [out] = await t.download('#downloadBtn');
      equal(names([out]), ['Photo (redacted).jpg'], 'name');
      await t.page.keyboard.press('Control+z');
      assert(await t.disabled('#backBtn'), 'Ctrl+Z did not undo');
    },
    'image-transform': async t => {
      await t.add('Photo.jpg');
      await t.click('#rotateRightBtn');
      equal(size((await t.download('#downloadBtn'))[0]), [800, 1200], 'turned');
      await t.page.keyboard.press('Control+z');
      await t.set('#cropWidthInput', 400); await t.set('#cropHeightInput', 300);
      await t.click('#setCropSizeBtn');
      await t.page.evaluate(() => document.activeElement.blur());
      await t.page.keyboard.press('Enter');
      equal(size((await t.download('#downloadBtn'))[0]), [400, 300], 'cropped');
    },
    'image-watermark': async t => {
      await t.add('Photo.jpg', 'Second.png');
      await t.ready('#wmTextInput');
      await t.set('#wmTextInput', 'Sample'); await t.click('#applyAllBtn');
      await t.download('#downloadAllBtn', 2);
    },
    'audio-convert': async t => {
      await t.add('Tone.wav', 'Song.mp3');
      await t.click('[data-format="mp3"]');
      const [out] = await t.download('#convertBtn');
      equal(stream(out, 'audio').codec_name, 'mp3', 'format'); near(secs(out), 2, 0.1, 'length');
      await t.click('[data-format="wav"]');
      await t.download('#downloadAllBtn', 1);
    },
    'audio-editor': async t => {
      await t.add('Song.mp3');
      await t.set('#volumeSlider', 50);
      const [out] = await t.download('#downloadBtn');
      equal(names([out]), ['Song (edited).mp3'], 'name'); near(secs(out), 3, 0.1, 'length');
      assert(loudness(out) < loudness(file('Song.mp3')) - 4, 'it is not quieter');
    },
    'audio-merge': async t => {
      await t.add('Song.mp3', 'Tone.wav');
      const [out] = await t.download('#downloadBtn');
      equal(names([out]), ['merged.mp3'], 'name'); near(secs(out), 5, 0.2, 'length');
    },
    'audio-speed': async t => {
      await t.add('Song.mp3', 'Tone.wav');
      await t.ready('#downloadBtn'); await t.set('#speedSlider', 1.5);
      const [out] = await t.download('#downloadBtn');
      near(secs(out), 2, 0.15, 'length');
      await t.download('#downloadAllBtn', 2);
    },
    'document-compress': async t => {
      await t.add('Scan.pdf', 'Letter.pdf');
      const [out] = await t.download('#downloadBtn');
      assert(fs.statSync(out).size < fs.statSync(file('Scan.pdf')).size, 'it did not get smaller');
      equal((await pdf(out)).getPageCount(), 2, 'pages');
      await t.download('#downloadAllBtn', 1);
    },
    'document-convert': async t => {
      await t.add('Letter.pdf');
      await t.page.waitForSelector('.page-card');
      const pages = await t.download('#downloadAllPagesBtn', 3);
      equal(names(pages), ['Letter (page 1).jpg', 'Letter (page 2).jpg', 'Letter (page 3).jpg'], 'names');
      await t.click('[data-dir="img-to-pdf"]');
      await t.add('Photo.jpg', 'Clear.png');
      equal((await pdf((await t.download('#createPdfBtn'))[0])).getPageCount(), 2, 'pages');
    },
    'document-editor': async t => {
      await t.add('Form.pdf');
      await t.page.fill('[data-field="Name"]', 'Test Person');
      await t.page.click('[data-field="Agree"]');
      await t.page.selectOption('[data-field="Color"]', 'Blue');
      await t.page.click('[data-field="Size"] >> nth=1');
      await t.click('[data-tool="text"]');
      const b = await t.page.locator('.pdf-page').first().boundingBox();
      await t.page.mouse.click(b.x + b.width / 2, b.y + b.height * 0.7);
      await t.page.keyboard.type('Typed here');
      const [out] = await t.download('#downloadBtn');
      const form = (await pdf(out)).getForm();
      equal([form.getTextField('Name').getText(), form.getCheckBox('Agree').isChecked(), form.getDropdown('Color').getSelected(), form.getRadioGroup('Size').getSelected()],
        ['Test Person', true, ['Blue'], 'Large'], 'fields');
    },
    'document-merge': async t => {
      await t.add('Letter.pdf', 'Form.pdf', 'Sideways.pdf');
      const doc = await pdf((await t.download('#downloadBtn'))[0]);
      equal([doc.getPageCount(), doc.getForm().getFields().length], [6, 4], 'pages and fields');
    },
    'document-ocr': async t => {
      await t.add('Letter.pdf');
      await t.click('#runBtn');
      await t.ready('#downloadTxtBtn', 90000);
      const text = fs.readFileSync((await t.download('#downloadTxtBtn'))[0], 'utf8');
      assert(/quick brown fox/.test(text) && /page 3/.test(text), 'the text is wrong: ' + text.slice(0, 200));
    },
    'document-organize': async t => {
      await t.add('Letter.pdf');
      await t.page.click('[data-act="down"] >> nth=0');
      await t.page.click('[data-act="rotate"] >> nth=0');
      await t.page.click('[data-act="toggle-remove"] >> nth=2');
      const doc = await pdf((await t.download('#downloadBtn'))[0]);
      equal(doc.getPages().map(p => p.getRotation().angle), [90, 0], 'pages');
    },
    'document-watermark': async t => {
      await t.add('Letter.pdf');
      await t.ready('#wmTextInput'); await t.set('#wmTextInput', 'DRAFT');
      equal((await pdf((await t.download('#downloadBtn'))[0])).getPageCount(), 3, 'pages');
    },
    'extract-frame': async t => {
      await t.add('Clip.mp4');
      await t.click('#captureBtn');
      equal(size((await t.download('#downloadBtn'))[0]), [320, 240], 'size');
      await t.click('[data-mode="several"]'); await t.click('#grabBtn'); await t.ready('#downloadSelectedBtn');
      const count = await t.page.$$eval('#frameGrid input', l => l.length);
      await t.download('#downloadSelectedBtn', count);
    },
    'video-adjust': async t => {
      await t.add('Clip.mp4', 'Vertical.mp4');
      await t.ready('#exportBtn').catch(() => {}); await t.click('[data-filter="grayscale"]');
      video((await t.download('#exportBtn'))[0], 320, 240, 2);
      await t.download('#downloadAllBtn', 2);
    },
    'video-compress': async t => {
      await t.add('Clip.mp4');
      await t.ready('#exportBtn'); await t.set('#qualitySlider', 20);
      const [out] = await t.download('#exportBtn');
      video(out, 320, 240, 2);
      assert(fs.statSync(out).size < fs.statSync(file('Clip.mp4')).size, 'it did not get smaller');
    },
    'video-merge': async t => {
      await t.add('Clip.mp4', 'Vertical.mp4');
      const [out] = await t.download('#exportBtn');
      near(secs(out), 4, 0.6, 'length'); assert(stream(out, 'audio'), 'the sound is missing');
    },
    'video-speed': async t => {
      await t.add('Clip.mp4');
      await t.click('[data-speed="0.5"]');
      near(secs((await t.download('#exportBtn'))[0]), 4, 0.6, 'length');
    },
    'video-strip': async t => {
      await t.add('Clip.mp4', 'Vertical.mp4');
      const [out] = await t.download('#exportBtn');
      equal(stream(out, 'audio').codec_name, 'mp3', 'format'); near(secs(out), 2, 0.2, 'length');
      await t.download('#downloadAllBtn', 2);
    },
    'video-subtitles': async t => {
      await t.add('Clip.mp4');
      await t.set('#subtitleText', '0:00 Hello there\n0:01 Goodbye');
      video((await t.download('#exportBtn'))[0], 320, 240, 2);
    },
    'video-to-gif': async t => {
      await t.add('Clip.mp4');
      await t.click('#createBtn');
      await t.page.waitForSelector('#downloadBtn', { state: 'visible', timeout: 60000 });
      const [out] = await t.download('#downloadBtn');
      equal(probe(out).format.format_name, 'gif', 'format'); near(secs(out), 2, 0.3, 'length');
    },
    'video-transform': async t => {
      await t.add('Clip.mp4');
      await t.click('[data-rotate="90"]');
      video((await t.download('#exportBtn'))[0], 240, 320, 2);
    },
    'video-trim': async t => {
      await t.add('Clip.mp4');
      await t.ready('#exportBtn');
      await t.set('#scrubber', 500); await t.page.waitForTimeout(300); await t.click('#setEndBtn');
      const [out] = await t.download('#exportBtn');
      near(secs(out), 1, 0.4, 'length');
    },
    'video-volume': async t => {
      await t.add('Clip.mp4');
      await t.ready('#gainSlider'); await t.set('#gainSlider', 50);
      const [out] = await t.download('#exportBtn');
      assert(loudness(out) < loudness(file('Clip.mp4')) - 4, 'it is not quieter');
    },
    'video-watermark': async t => {
      await t.add('Clip.mp4');
      await t.set('#wmTextInput', 'Sample');
      video((await t.download('#exportBtn'))[0], 320, 240, 2);
    }
  };
};
