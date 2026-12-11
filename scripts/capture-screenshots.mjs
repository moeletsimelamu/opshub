// Retakes the README screenshots in docs/screenshots and the social preview PNG, from a running
// OpsHub with the fictional demo data. Signs in as each role in headless Chrome, opens the same
// screens every time and saves them at 1440x900 (the phone queue at 390x844, device scale 2).
//
// Usage:  A11Y_PASSWORD='<demo password>' node scripts/capture-screenshots.mjs <base-url>
//   e.g.  A11Y_PASSWORD="$DEMO_PASSWORD" node scripts/capture-screenshots.mjs https://localhost:9443
// Optional: CHROME=<path to Chrome>; OUT=<folder> (default docs/screenshots).
//
// Use a fresh demo database, so the tickets match the README captions (OPS-000001 is the
// in-progress VPN ticket, OPS-000012 the resolved mailbox ticket).
//
// Like scripts/a11y-check.mjs it drives Chrome through its own DevTools protocol, so it needs
// no packages. Each PNG is then made smaller with Node's zlib: reduced to a 256-colour palette
// in which every flat interface colour stays exact (only rare anti-aliasing shades at text
// edges are merged into their nearest neighbour), then compressed at the highest level.
// LOSSLESS=1 keeps every pixel exact instead (larger files).

import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { deflateSync, inflateSync } from 'node:zlib';

const base = process.argv[2]?.replace(/\/$/, '');
const password = process.env.A11Y_PASSWORD;
if (!base || !password) {
  console.error('Usage: A11Y_PASSWORD=<demo password> node scripts/capture-screenshots.mjs <base-url>');
  process.exit(2);
}

const outDir = process.env.OUT ?? 'docs/screenshots';
const lossless = process.env.LOSSLESS === '1';
const socialPreviewOut = 'docs/brand/social-preview.png';
const chromePath = process.env.CHROME ?? [
  '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
].find((p) => existsSync(p));
if (!chromePath) {
  console.error('Chrome not found; set CHROME to its path.');
  process.exit(2);
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const port = 9300 + Math.floor(Math.random() * 500);
const profile = mkdtempSync(join(tmpdir(), 'opshub-shots-'));
const chrome = spawn(chromePath, [
  '--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`,
  '--no-first-run', '--no-default-browser-check', '--ignore-certificate-errors',
  '--hide-scrollbars', '--force-color-profile=srgb',
  ...(process.env.CI === 'true' ? ['--no-sandbox'] : []),
  'about:blank',
], { stdio: 'ignore' });

let ws;
let nextId = 0;
const pending = new Map();
const send = (method, params = {}) => new Promise((resolve, reject) => {
  const id = ++nextId;
  pending.set(id, { resolve, reject });
  ws.send(JSON.stringify({ id, method, params }));
});

async function connect() {
  for (let attempt = 0; attempt < 50; attempt++) {
    try {
      const target = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })).json();
      ws = new WebSocket(target.webSocketDebuggerUrl);
      await new Promise((r) => (ws.onopen = r));
      ws.onmessage = (event) => {
        const message = JSON.parse(event.data);
        // Leaving the filled-in report form asks "discard changes?": answer yes.
        if (message.method === 'Page.javascriptDialogOpening') {
          send('Page.handleJavaScriptDialog', { accept: true }).catch(() => {});
          return;
        }
        const call = pending.get(message.id);
        if (call) {
          pending.delete(message.id);
          message.error ? call.reject(new Error(message.error.message)) : call.resolve(message.result);
        }
      };
      return;
    } catch {
      await sleep(200);
    }
  }
  throw new Error('Could not connect to Chrome');
}

async function evaluate(expression) {
  const result = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description ?? 'evaluation failed');
  return result.result.value;
}

async function waitFor(expression, what, timeout = 20000) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    try { if (await evaluate(expression)) return; } catch { /* page still loading */ }
    await sleep(200);
  }
  throw new Error(`Timed out waiting for ${what}`);
}

// The app's own root, so a browser error page (which has an h1 too) never counts as ready.
const pageReady = `document.readyState === 'complete' && !!document.querySelector('app-root h1') && !document.querySelector('.skeleton')`;

async function go(path) {
  await send('Page.navigate', { url: base + path });
  await waitFor(pageReady, path);
  await evaluate('document.fonts.ready.then(() => true)');
  await sleep(600);
}

async function signIn(email) {
  await send('Network.clearBrowserCookies');
  await go('/login');
  await evaluate(`(() => {
    const set = (id, v) => { const el = document.getElementById(id); el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); };
    set('email', ${JSON.stringify(email)}); set('password', ${JSON.stringify(password)});
    document.querySelector('form').requestSubmit();
  })()`);
  await waitFor(`!location.pathname.startsWith('/login') && !!document.querySelector('.who')`, `sign-in as ${email}`);
  await waitFor(pageReady, 'home page');
}

/** Desktop or phone size, and the colour scheme the app follows when no theme was chosen. */
async function setView({ width = 1440, height = 900, scale = 1, mobile = false, scheme = 'light' } = {}) {
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: scale, mobile });
  await send('Emulation.setEmulatedMedia', {
    features: [
      { name: 'prefers-color-scheme', value: scheme },
      { name: 'prefers-reduced-motion', value: 'reduce' }, // no half-finished transitions
    ],
  });
}

const clickButton = (label) => evaluate(`(() => {
  const button = [...document.querySelectorAll('main button')].find(b => b.textContent.trim().startsWith(${JSON.stringify(label)}));
  if (!button) throw new Error('No button labelled ${label}');
  button.click();
})()`);

// ---------- PNG: lossless re-encode ----------

const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc32 = (buffer) => {
  let c = 0xffffffff;
  for (const byte of buffer) c = crcTable[(c ^ byte) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
const chunk = (type, data) => {
  const out = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, 'latin1');
  data.copy(out, 8);
  out.writeUInt32BE(crc32(out.subarray(4, 8 + data.length)), 8 + data.length);
  return out;
};
const paeth = (a, b, c) => {
  const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
  return pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
};

/** Returns a smaller PNG with the same pixels, or the original if it can't do better. */
function optimisePng(png) {
  let width, height, colorType, idat = [];
  for (let pos = 8; pos < png.length;) {
    const length = png.readUInt32BE(pos);
    const type = png.toString('latin1', pos + 4, pos + 8);
    const data = png.subarray(pos + 8, pos + 8 + length);
    if (type === 'IHDR') {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      colorType = data[9];
      if (data[8] !== 8 || data[12] !== 0 || ![2, 6].includes(colorType)) return png; // only Chrome's own output
    } else if (type === 'IDAT') idat.push(data);
    pos += 12 + length;
  }
  const inBpp = colorType === 6 ? 4 : 3;
  const raw = inflateSync(Buffer.concat(idat));
  const stride = width * inBpp;
  const pixels = Buffer.alloc(height * stride);
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (stride + 1)];
    const src = y * (stride + 1) + 1, row = y * stride, prev = row - stride;
    for (let i = 0; i < stride; i++) {
      const a = i >= inBpp ? pixels[row + i - inBpp] : 0;
      const b = y > 0 ? pixels[prev + i] : 0;
      const c = i >= inBpp && y > 0 ? pixels[prev + i - inBpp] : 0;
      const x = raw[src + i];
      pixels[row + i] = (filter === 0 ? x : filter === 1 ? x + a : filter === 2 ? x + b
        : filter === 3 ? x + ((a + b) >> 1) : x + paeth(a, b, c)) & 0xff;
    }
  }

  // Drop the alpha channel when every pixel is opaque (screenshots always are).
  let bpp = inBpp, data = pixels;
  if (inBpp === 4) {
    let opaque = true;
    for (let i = 3; i < pixels.length && opaque; i += 4) opaque = pixels[i] === 255;
    if (opaque) {
      bpp = 3;
      data = Buffer.alloc(width * height * 3);
      for (let p = 0, q = 0; p < pixels.length; p += 4, q += 3) {
        data[q] = pixels[p]; data[q + 1] = pixels[p + 1]; data[q + 2] = pixels[p + 2];
      }
    }
  }

  if (bpp === 3 && !lossless) {
    const indexed = toPalette(data, width, height);
    if (indexed.length < png.length) return indexed;
  }

  // Per row, the filter whose output has the smallest sum of absolute values.
  const outStride = width * bpp;
  const filtered = Buffer.alloc(height * (outStride + 1));
  const candidate = Buffer.alloc(outStride);
  for (let y = 0; y < height; y++) {
    const row = y * outStride, prev = row - outStride;
    let best = Infinity;
    for (let filter = 0; filter <= 4; filter++) {
      let sum = 0;
      for (let i = 0; i < outStride; i++) {
        const a = i >= bpp ? data[row + i - bpp] : 0;
        const b = y > 0 ? data[prev + i] : 0;
        const c = i >= bpp && y > 0 ? data[prev + i - bpp] : 0;
        const x = data[row + i];
        const v = (filter === 0 ? x : filter === 1 ? x - a : filter === 2 ? x - b
          : filter === 3 ? x - ((a + b) >> 1) : x - paeth(a, b, c)) & 0xff;
        candidate[i] = v;
        sum += v < 128 ? v : 256 - v;
      }
      if (sum < best) {
        best = sum;
        filtered[y * (outStride + 1)] = filter;
        candidate.copy(filtered, y * (outStride + 1) + 1);
      }
    }
  }

  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header[8] = 8;
  header[9] = bpp === 4 ? 6 : 2;
  const out = Buffer.concat([
    png.subarray(0, 8),
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(filtered, { level: 9, memLevel: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
  return out.length < png.length ? out : png;
}

/**
 * RGB pixels -> 8-bit palette PNG. Colours that cover at least 1 pixel in 2,000 (the flat
 * surfaces, text and borders of the interface) keep their exact value; the remaining shades,
 * almost all anti-aliasing, are grouped by median cut into the free slots and each pixel
 * takes its nearest palette colour.
 */
function toPalette(rgb, width, height) {
  const counts = new Map();
  for (let i = 0; i < rgb.length; i += 3) {
    const key = (rgb[i] << 16) | (rgb[i + 1] << 8) | rgb[i + 2];
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  const colours = [...counts].sort((a, b) => b[1] - a[1]);
  const total = width * height;
  const palette = [];
  let rest = colours;
  if (colours.length <= 256) {
    palette.push(...colours.map(([key]) => key));
    rest = [];
  } else {
    const exact = colours.filter(([, n]) => n * 2000 >= total).slice(0, 160);
    palette.push(...exact.map(([key]) => key));
    rest = colours.slice(exact.length);
  }

  // Median cut over the remaining shades, weighted by how many pixels use them.
  const channel = (key, c) => (key >> (16 - 8 * c)) & 0xff;
  const boxes = rest.length ? [rest] : [];
  const spread = (box) => {
    let best = { c: 0, range: -1 };
    for (let c = 0; c < 3; c++) {
      let lo = 255, hi = 0;
      for (const [key] of box) { const v = channel(key, c); if (v < lo) lo = v; if (v > hi) hi = v; }
      if (hi - lo > best.range) best = { c, range: hi - lo };
    }
    return best;
  };
  while (boxes.length && palette.length + boxes.length < 256) {
    let pick = -1, score = 0;
    boxes.forEach((box, i) => {
      if (box.length < 2) return;
      const weight = box.reduce((sum, [, n]) => sum + n, 0);
      const value = spread(box).range * Math.sqrt(weight);
      if (value > score) { score = value; pick = i; }
    });
    if (pick < 0) break;
    const box = boxes[pick];
    const { c } = spread(box);
    box.sort((a, b) => channel(a[0], c) - channel(b[0], c));
    const half = box.reduce((sum, [, n]) => sum + n, 0) / 2;
    let acc = 0, cut = 1;
    for (; cut < box.length - 1; cut++) { acc += box[cut - 1][1]; if (acc >= half) break; }
    boxes.splice(pick, 1, box.slice(0, cut), box.slice(cut));
  }
  for (const box of boxes) {
    const sum = [0, 0, 0];
    let weight = 0;
    for (const [key, n] of box) { for (let c = 0; c < 3; c++) sum[c] += channel(key, c) * n; weight += n; }
    palette.push((Math.round(sum[0] / weight) << 16) | (Math.round(sum[1] / weight) << 8) | Math.round(sum[2] / weight));
  }

  // Nearest palette colour for each distinct input colour (weights follow the eye's sensitivity).
  const pr = palette.map((k) => channel(k, 0)), pg = palette.map((k) => channel(k, 1)), pb = palette.map((k) => channel(k, 2));
  const index = new Map();
  for (const [key] of colours) {
    const r = channel(key, 0), g = channel(key, 1), b = channel(key, 2);
    let best = 0, bestDistance = Infinity;
    for (let p = 0; p < palette.length; p++) {
      const d = 2 * (r - pr[p]) ** 2 + 4 * (g - pg[p]) ** 2 + 3 * (b - pb[p]) ** 2;
      if (d < bestDistance) { bestDistance = d; best = p; if (d === 0) break; }
    }
    index.set(key, best);
  }

  // Palette images compress best unfiltered.
  const rows = Buffer.alloc(height * (width + 1));
  for (let y = 0, i = 0; y < height; y++) {
    rows[y * (width + 1)] = 0;
    for (let x = 0; x < width; x++, i += 3) {
      rows[y * (width + 1) + 1 + x] = index.get((rgb[i] << 16) | (rgb[i + 1] << 8) | rgb[i + 2]);
    }
  }
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header[8] = 8;
  header[9] = 3;
  const plte = Buffer.alloc(palette.length * 3);
  palette.forEach((key, p) => { plte[p * 3] = pr[p]; plte[p * 3 + 1] = pg[p]; plte[p * 3 + 2] = pb[p]; });
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', header),
    chunk('PLTE', plte),
    chunk('IDAT', deflateSync(rows, { level: 9, memLevel: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

let before = 0, after = 0;
async function save(file, clip) {
  const { data } = await send('Page.captureScreenshot', { format: 'png', ...(clip ? { clip: { ...clip, scale: 1 } } : {}) });
  const png = Buffer.from(data, 'base64');
  const small = optimisePng(png);
  before += png.length;
  after += small.length;
  writeFileSync(file, small);
  console.log(`  ${file}  ${Math.round(png.length / 1024)} kB -> ${Math.round(small.length / 1024)} kB`);
}
const shot = (name) => save(join(outDir, `${name}.png`));

try {
  mkdirSync(outDir, { recursive: true });
  mkdirSync('docs/brand', { recursive: true });
  await connect();
  await send('Page.enable');
  console.log(`Screenshots of ${base}`);

  // Sign-in page, signed out.
  await setView();
  await send('Network.clearBrowserCookies');
  await go('/login');
  await shot('sign-in');

  // Social preview: the brand SVG drawn inline in an app page, so its text uses the app's
  // self-hosted Archivo rather than a fallback font.
  await setView({ width: 1280, height: 640 });
  const svg = readFileSync('src/OpsHub.Web/public/brand/social-preview.svg', 'utf8');
  await evaluate(`(async () => {
    document.body.innerHTML = ${JSON.stringify(svg)};
    document.body.style.cssText = 'margin:0;overflow:hidden';
    const el = document.body.firstElementChild;
    el.style.cssText = 'position:fixed;inset:0;display:block';
    await Promise.all(['700 104px "Archivo Variable"', '500 32px "Archivo Variable"'].map(f => document.fonts.load(f)));
    return true;
  })()`);
  await sleep(400);
  await save(socialPreviewOut, { x: 0, y: 0, width: 1280, height: 640 });

  // Requester: their list, the report form filled in (not sent), a resolved ticket.
  await setView();
  await signIn('thandi@marula.example');
  await go('/tickets');
  await shot('requester-tickets');
  await go('/tickets/new');
  await waitFor(`document.querySelectorAll('#category option').length > 1`, 'the categories');
  await evaluate(`(() => {
    const set = (id, v) => { const el = document.getElementById(id); el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); };
    const choose = (id, text) => {
      const el = document.getElementById(id);
      const option = [...el.options].find(o => o.textContent.trim().startsWith(text));
      if (!option) throw new Error('No option ' + text + ' in #' + id);
      el.value = option.value;
      el.dispatchEvent(new Event('change', { bubbles: true }));
    };
    set('title', 'Laptop keeps disconnecting from the company Wi-Fi');
    choose('category', 'Network');
    choose('priority', 'High');
    set('description', "My laptop keeps disconnecting from the company Wi-Fi, and I can't access the inventory management system while it's down.");
    document.activeElement?.blur();
  })()`);
  await sleep(300);
  await shot('new-ticket');
  await go('/tickets/12');
  await shot('requester-resolved');

  // Support agent: dashboard, queue and a ticket, in light and dark; then the phone queue.
  await signIn('sipho@marula.example');
  await go('/dashboard');
  await shot('dashboard');
  await go('/tickets?view=active');
  await shot('queue');
  await go('/tickets/1');
  await shot('ticket-staff');
  await setView({ scheme: 'dark' });
  await go('/dashboard');
  await shot('dashboard-dark');
  await go('/tickets/1');
  await shot('ticket-dark');
  await setView({ width: 390, height: 844, scale: 2, mobile: true });
  await go('/tickets?view=active');
  await shot('queue-mobile');

  // Administrator: users, with the Add user dialog open.
  await setView();
  await signIn('lerato@marula.example');
  await go('/admin/users');
  await clickButton('Add user');
  await waitFor(`!!document.querySelector('[role=dialog]')`, 'the add-user dialog');
  await sleep(400);
  await shot('admin-users');

  console.log(`Done: ${Math.round(before / 1024)} kB as captured, ${Math.round(after / 1024)} kB saved.`);
} catch (error) {
  console.error(`Could not finish: ${error.message}`);
  process.exitCode = 1;
} finally {
  ws?.close();
  chrome.kill();
  await sleep(300);
  try { rmSync(profile, { recursive: true, force: true }); } catch { /* Chrome may still hold files */ }
}
