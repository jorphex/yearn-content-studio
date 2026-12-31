import {publicRoot, outputFor, chromeExecutable} from './paths.mjs';
import {compArg} from './comps.mjs';
import {bundle} from '@remotion/bundler';
import {openBrowser, renderMedia, renderStill, selectComposition} from '@remotion/renderer';
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';

const here = path.dirname(fileURLToPath(import.meta.url));
const comp = compArg();
const out = outputFor(comp.dir);
const run = promisify(execFile);
const totalFrames = comp.frames, duration = totalFrames / 30;
const samplesOnly = process.argv.includes('--samples');
await fs.mkdir(path.join(out, 'verification'), {recursive: true});
const report = {result: 'RUNNING', engine: 'Remotion 4.0.539', composition: comp.id, samplesOnly, capture: {sharedMemory: false, multiProcess: true, concurrency: 1}, samples: [], warnings: []};
let browser;
try {
  const serveUrl = await bundle({entryPoint: path.join(here, 'src/index.tsx'), publicDir: publicRoot, outDir: path.join(here, 'build'), onProgress: () => {}});
  const chromiumOptions = {enableMultiProcessOnLinux: true};
  browser = await openBrowser('chrome', {browserExecutable: chromeExecutable, chromiumOptions, logLevel: 'error'});
  const common = {serveUrl, puppeteerInstance: browser, chromiumOptions, timeoutInMilliseconds: 90000, logLevel: 'error', onBrowserLog: (entry) => {
    if (entry.type === 'error' || entry.type === 'warning') report.warnings.push(entry.text);
  }};
  const composition = await selectComposition({...common, id: comp.id});
  assert.equal(composition.width, 1080); assert.equal(composition.height, 1080); assert.equal(composition.fps, 30); assert.equal(composition.durationInFrames, totalFrames);
  report.composition = {id: composition.id, width: composition.width, height: composition.height, fps: composition.fps, frames: composition.durationInFrames};
  for (const frame of comp.stills) {
    const filename = `frame-${String(frame).padStart(3, '0')}.png`;
    await renderStill({...common, composition, frame, output: path.join(out, 'verification', filename), imageFormat: 'png'});
    report.samples.push({frame, seconds: frame / 30, file: filename});
    console.log(`STILL ${frame}/${totalFrames}`);
  }
  if (!samplesOnly) {
    let printed = -1;
    const destination = path.join(out, comp.mp4);
    await renderMedia({...common, composition, codec: 'h264', pixelFormat: 'yuv420p', crf: comp.crf ?? 17, imageFormat: 'png', enforceAudioTrack: comp.audio !== false, audioCodec: 'aac', concurrency: 1, disableSharedMemoryCapture: true, disallowParallelEncoding: true,
      outputLocation: destination,
      metadata: {title: comp.title, comment: comp.comment},
      onProgress: ({progress}) => {const step = Math.floor(progress * 10); if (step !== printed) {printed = step; console.log(`RENDER ${Math.round(progress * 100)}%`);}},
    });
    const probe = JSON.parse((await run('ffprobe', ['-v', 'error', '-show_streams', '-show_format', '-of', 'json', destination])).stdout);
    const video = probe.streams.find((stream) => stream.codec_type === 'video');
    assert.equal(video.width, 1080); assert.equal(video.height, 1080); assert.equal(video.codec_name, 'h264'); assert.equal(video.pix_fmt, 'yuv420p');
    assert.equal(video.avg_frame_rate, '30/1'); assert.equal(Number(video.nb_frames), totalFrames); assert.equal(Number(video.duration), duration);
    const motion = comp.motionCheck;
    const motionFilter = `fps=${motion?.fps ?? 2}`;
    const decoded = await run('ffmpeg', ['-v', 'error', '-i', destination, '-an', '-vf', motionFilter, '-f', 'framemd5', '-']);
    assert.equal(decoded.stderr, '');
    const hashes = decoded.stdout.split('\n').filter((line) => line && !line.startsWith('#')).map((line) => line.split(',').at(-1).trim());
    const uniqueFrames = new Set(motion ? hashes.slice(0, motion.seconds * motion.fps) : hashes).size;
    assert(uniqueFrames >= (motion?.minimumUniqueFrames ?? 8));
    const bytes = await fs.readFile(destination); assert(bytes.indexOf('moov') < bytes.indexOf('mdat'));
    report.video = {file: path.basename(destination), bytes: bytes.length, sha256: createHash('sha256').update(bytes).digest('hex'), width: 1080, height: 1080, fps: 30, frames: totalFrames, duration, codec: 'h264', pixelFormat: 'yuv420p', completeDecode: true, fastStart: true};
    if (motion) report.video.motionCheck = {...motion, uniqueFrames};
    else report.video.uniqueHalfSecondFrames = uniqueFrames;
    await run('ffmpeg', ['-y', '-v', 'error', '-ss', String(Math.max(0, duration - 0.5)), '-i', destination, '-frames:v', '1', '-update', '1', path.join(out, 'poster.png')]);
  }
  report.warnings = [...new Set(report.warnings)];
  assert(!report.warnings.some((message) => /context lost|failed to load|cannot read/i.test(message)));
  report.result = 'PASS';
} catch (error) {report.result = 'FAIL'; report.failure = error.stack; process.exitCode = 1;}
finally {
  if (browser) await browser.close({silent: true});
  report.completedAt = new Date().toISOString();
  await fs.writeFile(path.join(out, 'verification', report.samplesOnly ? 'sample-checks.json' : 'render-checks.json'), JSON.stringify(report, null, 2));
  console.log(JSON.stringify({result: report.result, samples: report.samples.length, video: report.video, warnings: report.warnings, failure: report.failure}));
}
