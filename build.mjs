import { cp, mkdir, readdir, rm, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const output = path.join(root, 'dist');
const privateFiles = new Set(['.gitignore', 'README.md', 'build.mjs', 'index.html']);

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });

const entries = await readdir(root, { withFileTypes: true });
const assets = [];

for (const entry of entries) {
  if (!entry.isFile() || privateFiles.has(entry.name)) continue;
  await cp(path.join(root, entry.name), path.join(output, entry.name));
  assets.push(entry.name);
}

assets.sort((left, right) => left.localeCompare(right));

const escapeHtml = (value) => value.replace(/[&<>"']/g, (character) => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
})[character]);

const cards = await Promise.all(assets.map(async (name) => {
  const safeName = escapeHtml(name);
  const href = `/${encodeURIComponent(name)}`;
  const extension = path.extname(name).toLowerCase();
  const preview = ['.png', '.jpg', '.jpeg', '.gif', '.webp', '.svg'].includes(extension)
    ? `<img src="${href}" alt="" loading="lazy">`
    : '<div class="file-mark" aria-hidden="true">FILE</div>';
  const details = await stat(path.join(root, name));
  const size = details.size < 1024
    ? `${details.size} B`
    : `${(details.size / 1024).toFixed(1)} KB`;

  return `<li class="asset">
    <a class="preview" href="${href}" target="_blank" rel="noreferrer">${preview}</a>
    <div class="asset-info"><a class="asset-name" href="${href}" target="_blank" rel="noreferrer">${safeName}</a><span>${size}</span></div>
    <button class="copy" type="button" data-url="${href}" aria-label="Copy link for ${safeName}" title="Copy link">Copy link</button>
  </li>`;
}));

const page = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#f3f5f0">
  <title>CatState FRC 12364 | Assets</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=Manrope:wght@400;500;600;700;800&display=swap');
    :root { color-scheme: light; --ink: #17231f; --muted: #64716b; --paper: #f3f5f0; --line: #dce2da; --accent: #d04c32; --green: #245c4b; }
    * { box-sizing: border-box; }
    body { margin: 0; color: var(--ink); background: var(--paper); font-family: 'Manrope', sans-serif; }
    header { padding: 28px clamp(20px, 6vw, 88px); border-bottom: 1px solid var(--line); display: flex; align-items: center; justify-content: space-between; gap: 20px; }
    .brand { display: flex; align-items: center; gap: 12px; color: inherit; text-decoration: none; font-size: 14px; font-weight: 800; }
    .brand-mark { width: 34px; height: 34px; display: grid; place-items: center; color: white; background: var(--green); border-radius: 50%; font-size: 12px; }
    header a:last-child { color: var(--muted); font-size: 13px; text-decoration: none; }
    main { max-width: 1280px; margin: 0 auto; padding: 76px clamp(20px, 6vw, 88px) 96px; }
    .eyebrow { color: var(--accent); font: 500 12px 'DM Mono', monospace; letter-spacing: .08em; text-transform: uppercase; }
    h1 { margin: 12px 0 10px; font-size: 56px; line-height: 1.04; letter-spacing: 0; }
    .intro { margin: 0; color: var(--muted); font-size: 15px; }
    .list-head { display: flex; align-items: baseline; justify-content: space-between; margin: 60px 0 16px; padding-bottom: 12px; border-bottom: 1px solid var(--line); }
    h2 { margin: 0; font-size: 17px; }
    .count { color: var(--muted); font: 12px 'DM Mono', monospace; }
    .assets { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 260px), 1fr)); gap: 14px; margin: 0; padding: 0; list-style: none; }
    .asset { min-width: 0; padding: 12px; border: 1px solid var(--line); background: rgba(255,255,255,.62); display: grid; grid-template-columns: 72px minmax(0, 1fr) auto; align-items: center; gap: 13px; }
    .preview { width: 72px; height: 62px; display: grid; place-items: center; overflow: hidden; background: #e8ece5; }
    .preview img { width: 100%; height: 100%; object-fit: contain; }
    .file-mark { color: var(--muted); font: 10px 'DM Mono', monospace; }
    .asset-info { min-width: 0; display: grid; gap: 6px; }
    .asset-name { overflow-wrap: anywhere; color: var(--ink); font-size: 12px; font-weight: 700; text-decoration: none; }
    .asset-info span { color: var(--muted); font: 11px 'DM Mono', monospace; }
    .copy { padding: 8px 9px; border: 1px solid var(--line); background: transparent; color: var(--green); font: 600 11px 'Manrope', sans-serif; cursor: pointer; }
    .copy:hover, .copy:focus-visible { border-color: var(--green); outline: none; }
    .copy.copied { color: white; border-color: var(--green); background: var(--green); }
    footer { margin-top: 64px; color: var(--muted); font: 11px 'DM Mono', monospace; }
    @media (max-width: 600px) { h1 { font-size: 40px; } }
    @media (max-width: 480px) { main { padding-top: 52px; } .asset { grid-template-columns: 58px minmax(0, 1fr); } .preview { width: 58px; height: 54px; } .copy { grid-column: 2; justify-self: start; } }
  </style>
</head>
<body>
  <header><a class="brand" href="/"><span class="brand-mark">CS</span><span>CATSTATE · FRC 12364</span></a><a href="https://catstate.xyz">catstate.xyz ↗</a></header>
  <main>
    <div class="eyebrow">Team CatState / Public files</div>
    <h1>Assets</h1>
    <p class="intro">Logos and files, ready to use.</p>
    <div class="list-head"><h2>Available files</h2><span class="count">${assets.length} FILE${assets.length === 1 ? '' : 'S'}</span></div>
    <ul class="assets">${cards.join('\n')}</ul>
    <footer>CATSTATE ROBOTICS · FIRST ROBOTICS COMPETITION</footer>
  </main>
  <script>
    document.querySelectorAll('.copy').forEach((button) => {
      button.addEventListener('click', async () => {
        const url = new URL(button.dataset.url, window.location.origin).href;
        try {
          await navigator.clipboard.writeText(url);
          button.textContent = 'Copied';
          button.classList.add('copied');
          window.setTimeout(() => { button.textContent = 'Copy link'; button.classList.remove('copied'); }, 1400);
        } catch {
          window.prompt('Copy this link:', url);
        }
      });
    });
  </script>
</body>
</html>`;

await writeFile(path.join(output, 'index.html'), page);
await writeFile(path.join(output, '404.html'), `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Redirecting to CatState</title>
</head>
<body>
  <p>Taking you to <a href="https://catstate.xyz">catstate.xyz</a>.</p>
  <script>window.location.replace('https://catstate.xyz');</script>
</body>
</html>`);
await writeFile(
  path.join(output, '_routes.json'),
  JSON.stringify({ version: 1, include: ['/*'], exclude: [] }),
);