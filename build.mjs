// Builds the website. No dependencies: Node 20 or newer is all it needs.
//   npm start        preview with "still needed" notes, on http://localhost:4000
//   npm run preview  the same preview, written to preview/
//   npm run build    the public website, written to dist/ (stops if something must be confirmed first)
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import './src/pond.js';
import { pages } from './src/pages.mjs';

const root = import.meta.dirname;
const preview = process.argv.includes('--preview');
const out = path.join(root, preview ? 'preview' : 'dist');
const errors = [];
const warnings = [];

function readJson(file) {
  try {
    return JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
  } catch (e) {
    console.error(`\nCannot read ${file}: ${e.message}`);
    process.exit(1);
  }
}

const site = readJson('content/site.json');
const allGames = fs.readdirSync(path.join(root, 'content/games'))
  .filter((f) => f.endsWith('.json') && !f.startsWith('_'))
  .map((f) => ({ slug: f.replace('.json', ''), ...readJson(`content/games/${f}`) }))
  .sort((a, b) => a.order - b.order);
const games = allGames.filter((g) => !g.hidden); // "hidden": true keeps a game off the site

// ---------- content checks ----------
const isDate = (d) => /^\d{4}-\d{2}-\d{2}$/.test(d);

if (!site.email) errors.push('content/site.json: "email" is empty. The contact page needs it.');
if (site.privacy.show && !site.privacy.confirmed) errors.push('content/site.json: the website privacy text has not been confirmed ("privacy.confirmed").');
else if (site.privacy.show && !isDate(site.privacy.lastUpdated)) errors.push('content/site.json: "privacy.lastUpdated" must be a date such as 2027-01-31.');

for (const g of games) {
  const at = `content/games/${g.slug}.json`;
  const shots = g.screenshots ?? [];
  const files = [g.cover?.image, g.trailer?.file, g.trailer?.poster, g.trailer?.captions, ...shots.map((s) => s.file)].filter(Boolean);
  if (!/^[a-z0-9-]+$/.test(g.slug)) errors.push(`${at}: use only small letters, digits and hyphens in the file name.`);
  if (!g.title || !g.summary) errors.push(`${at}: "title" and "summary" are required.`);
  if (!['in-development', 'released'].includes(g.status)) errors.push(`${at}: "status" must be "in-development" or "released".`);
  if (g.nonCommercial && g.price && g.price !== 'Free') errors.push(`${at}: a non-commercial game cannot have a price.`);
  if (g.cover?.image && !g.cover.alt) errors.push(`${at}: the cover image needs "alt" text.`);
  for (const s of shots) if (!s.alt) errors.push(`${at}: screenshot ${s.file} needs "alt" text.`);
  for (const [store, link] of Object.entries(g.appStore ?? {})) {
    if (link && !link.startsWith('https://apps.apple.com/')) errors.push(`${at}: the ${store} App Store link must start with https://apps.apple.com/`);
  }
  if (g.download && !(g.download.url?.startsWith('https://') && g.download.text)) errors.push(`${at}: "download" needs a "url" that starts with https:// and a "text".`);
  if (g.github && !g.github.startsWith('https://github.com/')) errors.push(`${at}: "github" must start with https://github.com/`);
  if (g.privacy.confirmed && !isDate(g.privacy.lastUpdated)) errors.push(`${at}: "privacy.lastUpdated" must be a date such as 2027-01-31.`);
  if (g.privacy.confirmed && !g.privacy.sections.length) errors.push(`${at}: the privacy policy is marked confirmed but has no sections.`);
  if (g.status === 'released' && !g.privacy.confirmed) errors.push(`${at}: a released game needs a confirmed privacy policy.`);
  for (const f of files) {
    const full = path.join(root, 'public/media', g.slug, f);
    if (!fs.existsSync(full)) { errors.push(`${at}: public/media/${g.slug}/${f} does not exist.`); continue; }
    const size = fs.statSync(full).size;
    if (/\.(jpe?g|png|webp)$/i.test(f)) {
      if (size > 500_000) warnings.push(`${f} is ${Math.round(size / 1000)} KB. Under 500 KB loads better.`);
      const bytes = fs.readFileSync(full);
      if (['Exif\0\0', 'eXIf', 'EXIF', 'ns.adobe.com/xap', 'XML:com.adobe.xmp'].some((m) => bytes.includes(m))) {
        errors.push(`public/media/${g.slug}/${f} contains hidden photo metadata, which can hold personal details. Remove it (see README).`);
      }
    } else if (/\.mp4$/i.test(f) && size > 50_000_000) warnings.push(`${f} is over 50 MB. YouTube may suit it better.`);
  }
}

// ---------- write ----------
if (errors.length && !preview) {
  console.error('\nNot built. Before publishing:\n' + errors.map((e) => `  - ${e}`).join('\n') + '\n');
  process.exit(1);
}

fs.rmSync(out, { recursive: true, force: true });
fs.cpSync(path.join(root, 'public'), out, { recursive: true, filter: (f) => !f.endsWith('.gitkeep') });
for (const g of allGames) if (g.hidden) fs.rmSync(path.join(out, 'media', g.slug), { recursive: true, force: true });
fs.mkdirSync(path.join(out, 'assets'), { recursive: true });
for (const f of ['style.css', 'pond.js']) fs.copyFileSync(path.join(root, 'src', f), path.join(out, 'assets', f));

const art = Object.fromEntries(fs.readdirSync(path.join(root, 'src/art'))
  .map((f) => [f.replace('.svg', ''), fs.readFileSync(path.join(root, 'src/art', f), 'utf8').trim()]));
const symbol = (name) => art[name].replace('<symbol', '<svg xmlns="http://www.w3.org/2000/svg"').replace('</symbol>', '</svg>');
fs.writeFileSync(path.join(out, 'favicon.svg'), symbol('mark'));

const built = pages({ site, games, art, preview });
for (const page of built) {
  const file = path.join(out, page.path.endsWith('.html') ? page.path : path.join(page.path, 'index.html'));
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, page.html);
}
if (!preview) {
  const urls = built.filter((p) => p.path !== '404.html').map((p) => `  <url><loc>${site.url}/${p.path}</loc></url>`);
  fs.writeFileSync(path.join(out, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`);
}
fs.writeFileSync(path.join(out, 'robots.txt'), preview ? 'User-agent: *\nDisallow: /\n' : `User-agent: *\nAllow: /\nSitemap: ${site.url}/sitemap.xml\n`);

// ---------- check every internal link ----------
let broken = 0;
for (const page of built) {
  const dir = page.path.endsWith('.html') ? '' : page.path;
  for (const [, link] of page.html.matchAll(/(?:href|src|poster)="([^"]+)"/g)) {
    if (/^(https?:|mailto:|data:)/.test(link)) continue;
    const [target, hash] = link.split('#');
    let file = target ? (target.startsWith('/') ? target.slice(1) : path.join(dir, target)) : page.path;
    if (file === '' || file === './' || file.endsWith('/')) file = path.join(file, 'index.html');
    const full = path.join(out, file);
    const ok = fs.existsSync(full) && (!hash || fs.readFileSync(full, 'utf8').includes(`id="${hash}"`));
    if (!ok) { broken++; console.error(`Broken link on /${page.path}: ${link}`); }
  }
}
if (broken) process.exit(1);

for (const w of warnings) console.warn(`Note: ${w}`);
console.log(`Built ${built.length} pages in ${path.basename(out)}/`);
if (preview && errors.length) console.log('\nStill needed before publishing:\n' + errors.map((e) => `  - ${e}`).join('\n'));

// ---------- local server ----------
if (process.argv.includes('--serve')) {
  const types = { html: 'text/html; charset=utf-8', css: 'text/css', js: 'text/javascript', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', woff2: 'font/woff2', mp4: 'video/mp4', vtt: 'text/vtt', xml: 'application/xml', txt: 'text/plain; charset=utf-8' };
  http.createServer((req, res) => {
    let file = path.join(out, path.normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)));
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
    const found = fs.existsSync(file);
    if (!found) file = path.join(out, '404.html');
    res.writeHead(found ? 200 : 404, { 'Content-Type': types[path.extname(file).slice(1)] ?? 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  }).listen(4000, 'localhost', () => console.log('\nOpen http://localhost:4000 (Ctrl+C to stop)'));
}
