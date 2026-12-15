import path from 'node:path';
import {homedir} from 'node:os';
import {fileURLToPath} from 'node:url';

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const publicRoot = path.join(root, 'assets/public');
export const chromeExecutable = process.env.CHROME_EXECUTABLE ||
  path.join(homedir(), '.cache/ms-playwright/chromium-1248/chrome-linux64/chrome');
export const outputFor = (topic) => path.join(root, 'video/output', topic);
