// The landing page's 468x60 banners, one per entry in src/data/banners.json, each in its project's own look:
// its logo, colors and type (the assets are in design/banners/). Each is laid out in HTML below and rendered
// by Chrome at 2x to public/banners/<slug>.png. Run `node scripts/banners.mjs` after changing one.
// Needs Chrome: CHROME=/path, else Playwright's headless shell or Chrome for Testing, else Google Chrome.
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { join } from 'node:path';

const banners = JSON.parse(readFileSync('src/data/banners.json', 'utf8'));
const data = (path, type) => `data:${type};base64,${readFileSync(path).toString('base64')}`;
const asset = (name, type) => data(`design/banners/${name}`, type);
const inter = (w) => data(`node_modules/@fontsource/inter/files/inter-latin-${w}-normal.woff2`, 'font/woff2');
const mplus = data('node_modules/@fontsource/m-plus-1p/files/m-plus-1p-latin-800-normal.woff2', 'font/woff2');

const fonts = `
  ${[500, 600, 700, 800].map((w) => `@font-face{font-family:Inter;font-weight:${w};src:url(${inter(w)})}`).join('')}
  @font-face{font-family:Caslon;src:url(${asset('libre-caslon-display-400-latin.woff2', 'font/woff2')})}
  @font-face{font-family:Plex;font-weight:500;src:url(${asset('ibm-plex-mono-500-latin.woff2', 'font/woff2')})}
  @font-face{font-family:MPlus;font-weight:800;src:url(${mplus})}
`;

// Fine grain over the dark ones.
const grain = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`;
const star = (x, y, s, c) =>
  `<svg style="position:absolute;left:${x}px;top:${y}px;width:${s}px;height:${s}px" viewBox="0 0 10 10"><path fill="${c}" d="M5 0l1.3 3.7L10 5 6.3 6.3 5 10 3.7 6.3 0 5l3.7-1.3z"/></svg>`;

/** Each banner's markup: inside a 468x60 box with the banner's slug as its class. */
const DESIGNS = {
  construct: (b) => `
    <img class="logo" src="${asset('construct-icon.png', 'image/png')}" alt="">
    <div class="text"><div class="name">Construct <span>Computer</span></div><div class="line">${b.line}</div></div>
    <div class="pill">construct.computer →</div>`,
  sh23ds: (b) => `
    <img class="logo" src="${asset('sh23ds-icon.svg', 'image/svg+xml')}" alt="">
    <div class="text"><div class="name">sh23ds</div><div class="line">${b.line}</div></div>
    <div class="addr">ankushkun.com/sh23ds</div>`,
  '3dsdl': (b) => `
    ${star(196, 7, 9, '#ffd84a')}${star(440, 9, 7, '#ffd84a')}${star(300, 46, 6, '#fff')}
    <img class="logo" src="${asset('3dsdl-icon.png', 'image/png')}" alt="">
    <div class="text"><div class="name"><span>3ds</span>DL</div><div class="line">${b.line}</div></div>
    <div class="addr">ankushkun.com/3dsDL</div>`,
  neponet: (b) => `
    <img class="logo" src="${asset('neponet-icon.svg', 'image/svg+xml')}" alt="">
    <div class="text"><div class="name">Nepotism Network</div><div class="line">${b.line}</div></div>
    <div class="chain">
      <span class="who">You</span><span class="dash"></span><span class="who">Mura</span><span class="dash"></span><span class="who end">Them</span>
      <span class="tag">warm intro</span>
    </div>`,
};

const css = `
  ${fonts}
  body { margin: 0; padding: 20px; display: flex; flex-direction: column; gap: 20px; background: #888; }
  .b { position: relative; box-sizing: border-box; width: 468px; height: 60px; overflow: hidden;
       display: flex; align-items: center; gap: 10px; padding: 0 14px 0 10px; font-family: Inter; }
  .b .text { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
  .b .logo { flex: none; }

  .construct { background: radial-gradient(circle at 88% 40%, rgb(143 182 227 / 0.55), transparent 42%), #f8f5ee;
               border: 1px solid #e6e0d3; }
  .construct .logo { width: 42px; height: 42px; border-radius: 10px; }
  .construct .name { font: 600 20px/1 Inter; letter-spacing: -0.02em; color: #111110; }
  .construct .name span { color: #8b8a84; font-weight: 500; }
  .construct .line { font: 500 11.5px/1.2 Inter; color: #6d6b66; }
  .construct .pill { margin-left: auto; padding: 7px 12px; border-radius: 999px; background: #111110; color: #f8f5ee;
                     font: 600 11px/1 Inter; white-space: nowrap; }

  .sh23ds { background: ${grain}, radial-gradient(ellipse 60% 140% at 12% 50%, rgb(179 18 27 / 0.28), transparent 70%), #050505;
            background-blend-mode: soft-light, normal, normal; border: 1px solid #1c1c1c; }
  .sh23ds .logo { width: 30px; height: 30px; margin: 0 4px 0 6px; }
  .sh23ds .name { font: 500 17px/1 Plex; letter-spacing: 0.22em; color: #ece6dc; }
  .sh23ds .line { font: 13px/1.2 Caslon; color: #b9b0a3; }
  .sh23ds .addr { margin-left: auto; align-self: flex-end; margin-bottom: 9px; font: 500 9.5px/1 Plex; letter-spacing: 0.16em;
                  text-transform: uppercase; color: #b3121b; }

  .\\33 dsdl { background: radial-gradient(ellipse 30% 60% at 70% 20%, rgb(255 255 255 / 0.9), transparent 70%),
                          linear-gradient(180deg, #eef8fe, #bfe6f8); border: 1px solid #b6dcef; }
  .\\33 dsdl .logo { width: 44px; height: 44px; border-radius: 10px; box-shadow: 0 2px 6px rgb(20 70 120 / 0.25); }
  .\\33 dsdl .name { font: 800 26px/1 MPlus; letter-spacing: -0.01em; color: #17325a; paint-order: stroke fill;
                     -webkit-text-stroke: 5px #fff; filter: drop-shadow(0 2px 0 rgb(20 70 120 / 0.28)); }
  .\\33 dsdl .name span { color: #1fa2e6; }
  .\\33 dsdl .line { font: 600 11px/1.2 Inter; color: #3c6d8f; }
  .\\33 dsdl .addr { margin-left: auto; align-self: flex-end; margin-bottom: 9px; font: 600 10px/1 Inter; color: #2b7fb5; }

  .neponet { background: radial-gradient(circle, rgb(97 208 255 / 0.14) 1px, transparent 1.4px) 0 0 / 8px 8px,
                         linear-gradient(120deg, #0c1a29, #143352); border: 1px solid #1f4566; }
  .neponet .logo { width: 34px; height: 34px; margin: 0 2px 0 4px; }
  .neponet .name { font: 700 21px/1 Inter; letter-spacing: -0.02em; color: #fff; }
  .neponet .line { font: 500 11px/1.2 Inter; color: #a8bfd4; }
  .neponet .chain { position: relative; margin-left: auto; margin-top: 10px; display: flex; align-items: center; }
  .neponet .who { padding: 4px 8px; border-radius: 6px; background: #fff; color: #0c1a29; font: 600 10.5px/1 Inter; }
  .neponet .who.end { background: #02fd6b; }
  .neponet .dash { width: 16px; border-top: 2px dashed #61d0ff; }
  .neponet .tag { position: absolute; right: 0; top: -13px; padding: 2px 6px; border-radius: 4px; background: #61d0ff;
                  color: #0c1a29; font: 700 8.5px/1.2 Inter; }
`;

const page = `<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body>
${banners.map((b) => `<div class="b ${b.slug}" id="b-${b.slug}">${DESIGNS[b.slug](b)}</div>`).join('\n')}
</body></html>`;

function findChrome() {
  if (process.env.CHROME) return process.env.CHROME;
  const cache = join(homedir(), 'Library/Caches/ms-playwright');
  if (existsSync(cache)) {
    for (const dir of readdirSync(cache).sort().reverse()) {
      for (const bin of [
        'chrome-headless-shell-mac-arm64/chrome-headless-shell',
        'chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing',
        'chrome-linux/chrome',
      ]) {
        if (existsSync(join(cache, dir, bin))) return join(cache, dir, bin);
      }
    }
  }
  return '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
}

for (const b of banners) if (!DESIGNS[b.slug]) throw new Error(`scripts/banners.mjs has no design for "${b.slug}"`);

const profile = join(tmpdir(), `banners-${process.pid}`);
const chrome = spawn(findChrome(), ['--headless=new', '--remote-debugging-port=9399', `--user-data-dir=${profile}`, 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
try {
  let ws;
  for (let i = 0; i < 60 && !ws; i++) {
    await sleep(200);
    try {
      ws = (await (await fetch('http://127.0.0.1:9399/json')).json()).find((t) => t.type === 'page')?.webSocketDebuggerUrl;
    } catch {}
  }
  if (!ws) throw new Error('Chrome did not start');
  const sock = new WebSocket(ws);
  await new Promise((r) => (sock.onopen = r));
  let id = 0;
  const wait = new Map();
  sock.onmessage = (m) => {
    const d = JSON.parse(m.data);
    wait.get(d.id)?.(d);
  };
  const send = (method, params = {}) => new Promise((r) => (wait.set(++id, r), sock.send(JSON.stringify({ id, method, params }))));
  await send('Emulation.setDeviceMetricsOverride', { width: 520, height: 120 + banners.length * 80, deviceScaleFactor: 2, mobile: false });
  await send('Page.enable');
  const { result } = await send('Page.getFrameTree');
  await send('Page.setDocumentContent', { frameId: result.frameTree.frame.id, html: page });
  await send('Runtime.evaluate', { expression: 'document.fonts.ready.then(() => Promise.all([...document.images].map((i) => i.decode())))', awaitPromise: true });
  mkdirSync('public/banners', { recursive: true });
  for (const b of banners) {
    const r = await send('Runtime.evaluate', { expression: `JSON.stringify(document.getElementById('b-${b.slug}').getBoundingClientRect())`, returnByValue: true });
    const { x, y, width, height } = JSON.parse(r.result.result.value);
    const shot = await send('Page.captureScreenshot', { format: 'png', clip: { x, y, width, height, scale: 1 } });
    writeFileSync(`public/banners/${b.slug}.png`, Buffer.from(shot.result.data, 'base64'));
    console.log(`public/banners/${b.slug}.png`);
  }
} finally {
  const exited = new Promise((r) => chrome.once('exit', r));
  chrome.kill();
  await exited;
  rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
