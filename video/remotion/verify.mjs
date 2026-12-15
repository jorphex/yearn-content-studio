import {publicRoot, outputFor, chromeExecutable} from './paths.mjs';
import {compArg} from './comps.mjs';
import {chromium} from 'playwright';
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';

const here = path.dirname(fileURLToPath(import.meta.url));
const comp = compArg();
const out = outputFor(comp.dir);
const hash = (value) => createHash('sha256').update(value).digest('hex');
const rendered = JSON.parse(await fs.readFile(path.join(out, 'verification/render-checks.json'), 'utf8'));
const report = {result: 'RUNNING', composition: comp.id, checks: [], errors: [], requests: []};
const browser = await chromium.launch({headless: true, executablePath: chromeExecutable, args: ['--no-sandbox']});
try {
  assert.equal(rendered.result, 'PASS'); assert.equal(rendered.samples.length, comp.stills.length);
  for (const sample of rendered.samples) {
    const file = path.join(out, 'verification', sample.file);
    assert((await fs.stat(file)).size > 1000, `Missing sample still: ${sample.file}`);
  }
  report.checks.push({name: 'Render report PASS with sample stills', result: 'PASS'});

  for (const file of comp.sources) {
    const source = await fs.readFile(path.join(here, 'src', file), 'utf8');
    assert(!/useFrame\(|Date\.now\(|Math\.random\(/.test(source), `Frame-driven source rule broken: ${file}`);
  }
  const assets = await fs.readFile(path.join(here, 'src/shared/assets.ts'), 'utf8');
  assert.equal((assets.match(/staticFile\('brand\/YEARN_SYMBOL_WHITE_RGB\.svg'\)/g) || []).length, 1);
  assert.equal(hash(await fs.readFile(path.join(publicRoot, 'brand/YEARN_SYMBOL_WHITE_RGB.svg'))), 'f3714c1421908994f492a57600a1dd465acc6fd532113bb65569a3d791c5b1a7');
  report.checks.push({name: 'Frame-driven sources, single brand symbol, unmodified presskit mark', result: 'PASS'});

  const context = await browser.newContext({viewport: {width: 1200, height: 1100}});
  await context.setOffline(true);
  const page = await context.newPage();
  page.on('pageerror', (error) => report.errors.push(error.message));
  page.on('request', (request) => {if (/^https?:/.test(request.url())) report.requests.push(request.url());});
  const player = path.join(out, 'verification/player.html');
  await fs.writeFile(player, `<!doctype html><body style="margin:0"><video src="../${comp.mp4}" width="1080" muted playsinline></video></body>`);
  await page.goto(pathToFileURL(player).href, {waitUntil: 'load'});
  const video = page.locator('video');
  await page.waitForFunction(() => {const element = document.querySelector('video'); return element && element.readyState >= 1;});
  const metadata = await video.evaluate((v) => ({width: v.videoWidth, height: v.videoHeight, duration: v.duration}));
  assert.equal(metadata.width, 1080); assert.equal(metadata.height, 1080); assert(Math.abs(metadata.duration - comp.duration) < .05);
  await video.evaluate((v) => v.play()); await page.waitForTimeout(800);
  const played = await video.evaluate((v) => ({time: v.currentTime, frames: v.getVideoPlaybackQuality().totalVideoFrames, error: v.error?.message || null}));
  assert(played.time > .35 && played.frames > 8 && !played.error);
  await video.evaluate((v) => v.pause());
  await video.evaluate((v, time) => new Promise((resolve) => {v.addEventListener('seeked', resolve, {once: true}); v.currentTime = time;}), comp.duration - 0.5);
  assert(Math.abs(await video.evaluate((v) => v.currentTime) - (comp.duration - 0.5)) < .05);
  await video.screenshot({path: path.join(out, 'verification/playback-frame.png')});
  report.checks.push({name: 'Native MP4 playback and seeking', result: 'PASS', metadata, played});

  const png = (await fs.readFile(path.join(out, 'verification', comp.paletteFrame))).toString('base64');
  const pixels = await page.evaluate(async ({png, background}) => {
    const image = new Image(); image.src = 'data:image/png;base64,' + png; await image.decode();
    const canvas = document.createElement('canvas'); canvas.width = canvas.height = 1080;
    const c = canvas.getContext('2d'); c.drawImage(image, 0, 0);
    const bytes = c.getImageData(0, 0, 1080, 1080).data;
    const palette = {background: background.rgb, blue: [6, 117, 249], cream: [245, 241, 232], white: [218, 218, 219]};
    // The symbol renders at 0.85 opacity over the dark canvas: 0.85 white + 0.15 background.
    return Object.fromEntries(Object.entries(palette).map(([name, target]) => {
      let count = 0;
      const tolerance = name === 'background' ? background.tolerance : 4;
      for (let p = 0; p < bytes.length; p += 4) if (target.every((value, axis) => Math.abs(bytes[p + axis] - value) < tolerance)) count++;
      return [name, count];
    }));
  }, {png, background: comp.backgroundPalette ?? {rgb: [10, 13, 19], tolerance: 4}});
  assert(pixels.background > 600000); assert(pixels.blue > 1500); assert(pixels.cream > 1000); assert(pixels.white > 1500);
  report.checks.push({name: 'Dark canvas, official blue elements, cream text and white symbol present', result: 'PASS', pixels});

  assert.deepEqual(report.errors, []); assert.deepEqual(report.requests, []);
  report.result = 'PASS';
} catch (error) {report.result = 'FAIL'; report.failure = error.stack; process.exitCode = 1;}
finally {
  await browser.close();
  report.completedAt = new Date().toISOString();
  await fs.writeFile(path.join(out, 'verification/playback-checks.json'), JSON.stringify(report, null, 2));
  console.log(JSON.stringify({result: report.result, checks: report.checks.length, failure: report.failure}));
}
