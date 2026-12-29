// Makes the made-up files the tests open. Needs ffmpeg, and python3 with pypdf for the locked PDF.
const fs = require('fs'), path = require('path');
const { execFileSync } = require('child_process');
const PDFLib = require('../vendor/pdf-lib.min.js');

const ff = args => execFileSync('ffmpeg', ['-v', 'error', '-y', ...args]);

module.exports = async function makeFiles(dir) {
  const f = name => path.join(dir, name);
  const image = (name, size, extra = []) => ff(['-f', 'lavfi', '-i', `testsrc2=s=${size}:d=1`, '-frames:v', '1', ...extra, f(name)]);
  image('Photo.jpg', '1200x800', ['-q:v', '2']);
  image('Tall.jpg', '600x1500', ['-q:v', '2']);
  image('Second.png', '640x480');
  image('Wide.png', '3000x4');
  image('Web.webp', '500x400');
  ff(['-f', 'lavfi', '-i', 'color=c=red@0.5:s=300x200,format=rgba', '-frames:v', '1', f('Clear.png')]);
  fs.writeFileSync(f('Phone.jpg'), withExif(fs.readFileSync(f('Photo.jpg'))));
  fs.writeFileSync(f("Quote's & <b>bold<b>.jpg"), fs.readFileSync(f('Photo.jpg')));
  fs.writeFileSync(f('Broken.jpg'), 'This is not a picture.');

  const tone = (name, hz, secs, extra = []) => ff(['-f', 'lavfi', '-i', `sine=f=${hz}:r=44100:d=${secs}`, ...extra, f(name)]);
  tone('Song.mp3', 440, 3, ['-b:a', '192k', '-metadata', 'title=Test Song', '-metadata', 'artist=Nobody']);
  tone('Tone.wav', 880, 2, ['-ac', '2']);
  tone('Long.wav', 330, 60);
  tone('Slow.mp3', 600, 60);

  const video = (name, size, secs, extra, sound = true) => ff(['-f', 'lavfi', '-i', `testsrc2=s=${size}:r=30:d=${secs}`,
    ...(sound ? ['-f', 'lavfi', '-i', `sine=f=500:r=48000:d=${secs}`] : []), '-shortest', ...extra, f(name)]);
  const h264 = ['-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-c:a', 'aac'];
  video('Clip.mp4', '320x240', 2, h264);
  video('Big.mp4', '320x240', 2, [...h264, '-b:v', '4M', '-minrate', '4M', '-maxrate', '4M', '-bufsize', '2M', '-x264-params', 'nal-hrd=cbr']);
  video('Vertical.mp4', '240x426', 2, h264);
  video('Silent.mp4', '320x240', 2, h264, false);
  video('Odd.webm', '321x241', 2, ['-c:v', 'libvpx', '-b:v', '600k', '-c:a', 'libopus']);

  const { PDFDocument, StandardFonts, rgb, degrees } = PDFLib;
  const paper = async (name, pages, { form, rotate } = {}) => {
    const doc = await PDFDocument.create();
    const font = await doc.embedFont(StandardFonts.Helvetica);
    for (let i = 0; i < pages; i++) {
      const p = doc.addPage([612, 792]);
      p.drawText(`${name} page ${i + 1}`, { x: 60, y: 700, size: 32, font, color: rgb(0, 0, 0) });
      p.drawText('The quick brown fox jumps over the lazy dog near the river bank.', { x: 60, y: 640, size: 16, font });
      if (rotate) p.setRotation(degrees(rotate));
    }
    if (form) {
      const page = doc.getPages()[0], fm = doc.getForm();
      fm.createTextField('Name').addToPage(page, { x: 60, y: 540, width: 200, height: 22 });
      fm.createCheckBox('Agree').addToPage(page, { x: 60, y: 500, width: 18, height: 18 });
      const dd = fm.createDropdown('Color'); dd.addOptions(['Red', 'Blue']); dd.addToPage(page, { x: 60, y: 460, width: 120, height: 22 });
      const rg = fm.createRadioGroup('Size');
      rg.addOptionToPage('Small', page, { x: 60, y: 420, width: 18, height: 18 });
      rg.addOptionToPage('Large', page, { x: 100, y: 420, width: 18, height: 18 });
    }
    fs.writeFileSync(f(name + '.pdf'), await doc.save());
  };
  await paper('Letter', 3);
  await paper('Other', 2);
  await paper('Form', 2, { form: true });
  await paper('Sideways', 1, { rotate: 90 });
  // Photos inside, so Document Compress has something to make smaller.
  const doc = await PDFDocument.create();
  for (let i = 0; i < 2; i++) {
    const img = await doc.embedPng(await noisePng(f('Noise.png')));
    doc.addPage([612, 792]).drawImage(img, { x: 0, y: 0, width: 612, height: 792 });
  }
  fs.writeFileSync(f('Scan.pdf'), await doc.save());
  fs.writeFileSync(f('Broken.pdf'), 'This is not a PDF.');
  execFileSync('python3', ['-c', `
import sys, pypdf
w = pypdf.PdfWriter(clone_from=sys.argv[1]); w.encrypt('secret'); w.write(sys.argv[2])`, f('Letter.pdf'), f('Locked.pdf')]);
  return f;
};

function noisePng(file) {
  ff(['-f', 'lavfi', '-i', 'testsrc2=s=1200x1600:d=1,noise=alls=40', '-frames:v', '1', file]);
  return fs.readFileSync(file);
}

// Puts a small EXIF block (camera, date, and a GPS position in the sea) into a JPEG.
function withExif(jpeg) {
  const entries = [], extra = [];
  const base = 8, ifd = n => 2 + n * 12 + 4;
  const ascii = s => Buffer.from(s + '\0', 'latin1');
  const main = [[0x010f, 2, ascii('TestCam')], [0x0110, 2, ascii('Model One')], [0x0112, 3, 1], [0x0132, 2, ascii('2026:01:02 03:04:05')], [0x8825, 4, 'gps']];
  const rat = (...v) => { const b = Buffer.alloc(v.length * 8); v.forEach((x, i) => { b.writeUInt32BE(x, i * 8); b.writeUInt32BE(1, i * 8 + 4); }); return b; };
  const gps = [[1, 2, ascii('N')], [2, 5, rat(10, 20, 30)], [3, 2, ascii('W')], [4, 5, rat(40, 50, 10)]];
  const gpsAt = base + ifd(main.length);
  let dataAt = gpsAt + ifd(gps.length);
  const write = list => {
    const b = Buffer.alloc(ifd(list.length));
    b.writeUInt16BE(list.length, 0);
    list.forEach(([tag, type, v], i) => {
      const o = 2 + i * 12;
      b.writeUInt16BE(tag, o); b.writeUInt16BE(type, o + 2);
      if (v === 'gps') { b.writeUInt32BE(1, o + 4); b.writeUInt32BE(gpsAt, o + 8); }
      else if (typeof v === 'number') { b.writeUInt32BE(1, o + 4); b.writeUInt16BE(v, o + 8); }
      else {
        b.writeUInt32BE(type === 5 ? v.length / 8 : v.length, o + 4);
        if (v.length <= 4) v.copy(b, o + 8);
        else { b.writeUInt32BE(dataAt, o + 8); extra.push(v); dataAt += v.length; }
      }
    });
    entries.push(b);
  };
  write(main); write(gps);
  const tiff = Buffer.concat([Buffer.from([0x4d, 0x4d, 0, 42, 0, 0, 0, 8]), ...entries, ...extra]);
  const body = Buffer.concat([Buffer.from('Exif\0\0', 'latin1'), tiff]);
  const head = Buffer.from([0xff, 0xe1, (body.length + 2) >> 8, (body.length + 2) & 255]);
  return Buffer.concat([jpeg.subarray(0, 2), head, body, jpeg.subarray(2)]);
}
