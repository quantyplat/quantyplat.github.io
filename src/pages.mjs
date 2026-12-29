// Page templates. Content lives in content/; this file only decides how it is shown.
const esc = (s = '') => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const paras = (list = []) => list.map((p) => `<p>${esc(p)}</p>`).join('\n');
const date = (d) => new Date(`${d}T12:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const statusText = { 'in-development': 'In\u00a0development', released: 'Out now' };

export function pages({ site, games, art, preview }) {
  // Shown in the preview only. Never reaches the public website.
  const todo = (text) => (preview ? `<p class="todo"><b>Still needed:</b> ${esc(text)}</p>` : '');

  // The preview uses relative links so that it also works when opened as plain files.
  const linker = (page) => (to) => {
    if (!preview) return `/${to}`;
    const [p, hash] = to.split('#');
    const up = '../'.repeat(page.endsWith('.html') ? 0 : page.split('/').length - 1);
    return up + p + (p === '' || p.endsWith('/') ? 'index.html' : '') + (hash ? `#${hash}` : '');
  };

  const use = (id, cls = '') => `<svg class="${cls}" aria-hidden="true" focusable="false"><use href="#${id}"/></svg>`;

  function layout({ path, title, description, body, header = '', scripts = '', symbols = '', image, noindex }) {
    const to = linker(path);
    const full = title ? `${title} | ${site.name}` : `${site.name}: ${site.tagline}`;
    const nav = [['games/', 'Games'], ['about/', 'About'], ['contact/', 'Contact']];
    const current = (p) => (path === p ? ' aria-current="page"' : path.startsWith(p) ? ' aria-current="true"' : '');
    const csp = "default-src 'none'; img-src 'self'; media-src 'self'; font-src 'self'; style-src 'self'; script-src 'self'; base-uri 'none'; form-action 'none'";
    return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${preview ? '' : `<meta http-equiv="Content-Security-Policy" content="${csp}">\n`}<title>${esc(full)}</title>
<meta name="description" content="${esc(description)}">
${preview || noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${site.url}/${path}">`}
<meta name="theme-color" content="#0b1236">
<meta property="og:site_name" content="${esc(site.name)}">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(title || site.name)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${site.url}/${path}">
<meta property="og:image" content="${site.url}/${image ?? 'social-card.png'}">
${image ? '' : `<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="A violet platypus floating on a wave at night, with two fainter copies of itself">
`}<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${to('favicon.svg')}" type="image/svg+xml">
<link rel="apple-touch-icon" href="${to('apple-touch-icon.png')}">
<link rel="preload" href="${to('fonts/unbounded-700.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${to('fonts/figtree.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${to('assets/style.css')}">
</head>
<body>
<svg class="symbols" aria-hidden="true" focusable="false">${art.mark}${symbols}</svg>
<a class="skip" href="#main">Skip to content</a>
<header class="top wrap">
  <a class="brand" href="${to('')}"${path === '' ? ' aria-current="page"' : ''}>${use('mark')}<span>${esc(site.name)}</span></a>
  <nav aria-label="Main"><ul>${nav.map(([p, t]) => `<li><a href="${to(p)}"${current(p)}>${t}</a></li>`).join('')}</ul></nav>
</header>
<main id="main" tabindex="-1">
${header}${body(to)}
</main>
<footer class="bottom">
  <div class="wrap">
    <p class="brand">${use('mark')}<span>${esc(site.name)}</span></p>
    <ul>${[...nav, ...(site.privacy.show ? [['privacy/', 'Privacy']] : [])].map(([p, t]) => `<li><a href="${to(p)}">${t}</a></li>`).join('')}${site.github ? `<li><a href="${esc(site.github)}">GitHub</a></li>` : ''}</ul>
  </div>
</footer>
${scripts ? `<script src="${to(scripts)}" defer></script>\n` : ''}</body>
</html>
`;
  }

  const media = (g, file) => `media/${g.slug}/${file}`;
  const cover = (g, to) => (g.cover?.image
    ? `<img${g.cover.fit === 'whole' ? ' class="whole"' : ''} src="${to(media(g, g.cover.image))}" alt="${esc(g.cover.alt)}" loading="lazy" decoding="async">`
    : art[g.cover?.art] ?? '');

  const card = (g, to) => `<li class="card">
  <div class="cover">${cover(g, to)}</div>
  <div class="card-text">
    <h3><a href="${to(`games/${g.slug}/`)}">${esc(g.title)}</a></h3>
    <p>${esc(g.summary)}</p>
    <p class="meta">${[g.kind, statusText[g.status]].map(esc).join(' · ')}</p>
  </div>
</li>`;
  const cards = (to) => `<ul class="cards">${games.map((g) => card(g, to)).join('\n')}</ul>`;

  const pageHead = (title, lead = '') => `<div class="page-head wrap"><h1>${esc(title)}</h1>${lead ? `<p class="lead">${esc(lead)}</p>` : ''}</div>\n`;
  const emailLink = () => (site.email
    ? `<a class="email" href="mailto:${esc(site.email)}">${esc(site.email)}</a>`
    : preview ? '<span class="email">your-address@example.com</span>' : '');

  // ---------- home ----------
  const { Pond } = globalThis;
  const surface = Pond.path(Pond.rest, 1);
  const home = {
    path: '',
    description: site.description,
    symbols: art.platypus,
    scripts: 'assets/pond.js',
    header: `<section class="hero">
  <svg class="sky" viewBox="0 0 1200 700" preserveAspectRatio="xMaxYMax slice" aria-hidden="true" focusable="false">
    <g class="stars"><circle cx="80" cy="120" r="2"/><circle cx="210" cy="60" r="1.500"/><circle cx="390" cy="130" r="2"/><circle cx="520" cy="50" r="1.500"/><circle cx="640" cy="170" r="2"/><circle cx="730" cy="70" r="2"/><circle cx="1130" cy="90" r="2"/><circle cx="1060" cy="40" r="1.500"/><circle cx="1160" cy="260" r="1.500"/><circle cx="600" cy="300" r="1.500"/></g>
  </svg>
  <svg class="moon" viewBox="0 0 200 200" aria-hidden="true" focusable="false"><circle class="halo" cx="100" cy="100" r="100"/><circle class="disc" cx="100" cy="100" r="70"/><path class="crater" d="M72 62a14 14 0 1 0 1 0zM124 84a9 9 0 1 0 1 0zM88 118a6 6 0 1 0 1 0z"/></svg>
  <svg class="hills" viewBox="0 480 1200 220" preserveAspectRatio="none" aria-hidden="true" focusable="false">
    <path class="hill far" d="M0 560c140-60 240-30 360-50s200-60 330-20 200 30 300 6 150-20 210 4v200H0z"/>
    <path class="hill near" d="M0 600c120-30 220 6 340-6s180-40 320-14 240 34 340 8 140-14 200-4v116H0z"/>
  </svg>
  <div class="wrap hero-text">
    <h1>${esc(site.name)}</h1>
    <p class="lead">${esc(site.tagline)}</p>
    <p>An independent hobby project making creative and occasionally nostalgic video games.</p>
    <a class="button" href="${linker('')('games/')}">See the games</a>
  </div>
  <div class="pond">
    ${[0, 1, 2].map((i) => `<div class="platy at-${i}">${use('platypus')}</div>`).join('\n    ')}
    <svg class="surface" viewBox="0 0 1000 200" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path class="surface-water" d="${surface}V200H0Z"/><path class="surface-line" d="${surface}"/>
    </svg>
    <div class="observer"><button class="observe" type="button" hidden>Observe the platypus</button><p class="observe-status" role="status"></p></div>
  </div>
</section>
`,
    body: (to) => `<section class="band wrap" aria-labelledby="games"><h2 id="games">Games</h2>${cards(to)}</section>`,
  };

  // ---------- games ----------
  const list = {
    path: 'games/', title: 'Games',
    description: `Games by ${site.name}: ${games.map((g) => g.title).join(', ')}.`,
    header: pageHead('Games'),
    body: (to) => `<section class="wrap band-end"><h2 class="hidden">All games</h2>${cards(to)}</section>`,
  };

  const section = (title, html, id = '') => (html ? `<section${id ? ` id="${id}"` : ''}><h2>${title}</h2>\n${html}\n</section>\n` : '');

  function gamePage(g) {
    const facts = [['Status', g.statusOnPage === false ? '' : statusText[g.status]], ['Platforms', g.platforms?.join(', ')],
      [g.status === 'released' || g.price === 'Free' ? 'Price' : 'Planned price', g.price], ['Licence', g.licence?.name]].filter(([, v]) => v);

    const trailer = (to) => {
      const t = g.trailer ?? {};
      if (t.file) return `<video controls preload="none" playsinline aria-label="${esc(t.title || `${g.title} trailer`)}"${t.poster ? ` poster="${to(media(g, t.poster))}"` : ''}><source src="${to(media(g, t.file))}" type="video/mp4">${t.captions ? `<track kind="captions" srclang="en" label="English" src="${to(media(g, t.captions))}" default>` : ''}</video>`;
      // A plain link: YouTube receives nothing about visitors unless they choose to go there.
      if (t.youtube) return `${t.poster ? `<img class="poster" src="${to(media(g, t.poster))}" alt="" loading="lazy">` : ''}<p><a class="button" href="https://www.youtube.com/watch?v=${esc(t.youtube)}">Watch the trailer on YouTube</a></p>`;
      return todo('a trailer, as an MP4 file or a YouTube link.');
    };
    const shots = (to) => (g.screenshots?.length
      ? `<ul class="shots">${g.screenshots.map((s) => `<li><figure><a href="${to(media(g, s.file))}"><img src="${to(media(g, s.file))}" alt="${esc(s.alt)}" loading="lazy" decoding="async"></a>${s.caption ? `<figcaption>${esc(s.caption)}</figcaption>` : ''}</figure></li>`).join('')}</ul>`
      : todo('screenshots.'));
    const links = [[g.appStore?.ios, 'App Store for iOS'], [g.appStore?.macos, 'Mac App Store'], [g.github, 'Source code on GitHub']].filter(([u]) => u);
    const missing = [!(g.appStore?.ios || g.appStore?.macos) && 'App Store links, once the game is live', g.nonCommercial && !g.github && 'the GitHub repository link'].filter(Boolean);
    const get = (links.length ? `<p class="buttons">${links.map(([u, t]) => `<a class="button" href="${esc(u)}">${t}</a>`).join('')}</p>` : '')
      + (g.status === 'released' ? '' : `<p>The game is not out yet. ${g.nonCommercial && !g.github ? 'Download and source code links' : 'Download links'} will appear here when it is.</p>`)
      + (missing.length ? todo(`${missing.join(' and ')}.`) : '');
    // Credits with the same "group" are shown together under that heading.
    const creditGroups = [...new Set((g.credits ?? []).map((c) => c.group || ''))];
    const credits = g.credits?.length
      ? `${g.creditsNote ? `<p>${esc(g.creditsNote)}</p>` : ''}${creditGroups.map((name) => `${name ? `<h3>${esc(name)}</h3>` : ''}<dl class="credits">${g.credits.filter((c) => (c.group || '') === name).map((c) => `<div><dt>${esc(c.role)}</dt><dd>${esc(c.names)}${c.url ? `<br><a href="${esc(c.url)}">${esc(c.linkText || c.url)}</a>` : ''}</dd></div>`).join('')}</dl>`).join('')}` : '';
    const licence = g.licence ? `${paras(g.licence.text)}<p><a href="${esc(g.licence.url)}">Read the ${esc(g.licence.name)} licence</a></p>` : '';

    return {
      path: `games/${g.slug}/`, title: g.title, description: g.summary,
      image: g.cover?.image ? media(g, g.cover.image) : undefined,
      header: `<div class="game-head"><div class="cover">${cover(g, linker(`games/${g.slug}/`)).replace(' loading="lazy"', '')}</div></div>\n`,
      body: (to) => `<article class="wrap game">
  <div class="game-title">
    <p class="kind">${esc(g.kind)}</p>
    <h1>${esc(g.title)}</h1>
    ${g.disclaimer ? `<p class="disclaimer">${esc(g.disclaimer)}</p>` : ''}
  </div>
  <aside aria-label="At a glance"><dl class="facts">${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
    <p><a href="${to('contact/')}">Get support</a>${site.privacy.show ? `<br><a href="${to(`privacy/#${g.slug}`)}">Privacy</a>` : ''}</p></aside>
  <div class="game-body">
${section('About the game', paras(g.description) + (g.slug === 'cooking-game' && !g.screenshots?.length ? todo('the title, description and cover image.') : ''))}${section('Trailer', trailer(to))}${section('Screenshots', shots(to))}${section('Get the game', get)}${section('Thanks', g.thanks ? `<p>${esc(g.thanks)}</p>` : '')}${section('Credits', credits)}${section('Licence', licence)}  </div>
</article>`,
    };
  }

  // ---------- about, contact, privacy, 404 ----------
  const about = {
    path: 'about/', title: 'About', symbols: art.platypus,
    description: `${site.name} is an independent, hobby-driven project making enjoyable, creative and occasionally nostalgic video games.`,
    header: pageHead('About'),
    body: () => `<div class="wrap split band-end">
  <div class="prose">
    <p class="lead">${esc(site.name)} is an independent, hobby-driven project. It makes enjoyable, creative and occasionally nostalgic video games.</p>
    <p>The games are made in spare time, for the fun of making them. Some are new ideas. Some look back at old favourites.</p>
    <p>The name comes from a fondness for physics and for platypuses. A platypus has a bill, lays eggs and makes milk, so it already seems to be in several states at once.</p>
  </div>
  <div class="double">${use('platypus', 'ghost')}${use('platypus')}</div>
</div>`,
  };

  const contact = {
    path: 'contact/', title: 'Contact and support',
    description: `Contact ${site.name}, get help with a game or report a problem.`,
    header: pageHead('Contact and support', 'For help with a game, a bug report or just to say hello, send an email.'),
    body: () => `<div class="wrap prose band-end">
  <p>${emailLink()}</p>${site.email ? '' : todo('the Quantum Platypus Games email address.')}
</div>`,
  };

  const gamePrivacy = (g) => {
    const p = g.privacy;
    const h = `<h2>${esc(g.title)}</h2>`;
    if (p.confirmed) return `<section id="${g.slug}">${h}<p class="meta">Last updated ${date(p.lastUpdated)}</p>${p.sections.map((s) => `<h3>${esc(s.heading)}</h3>${paras(s.text)}`).join('')}</section>`;
    return `<section id="${g.slug}">${h}<p>This game is not out yet. Its privacy information will be published here before release.</p>${todo('your answers about what this game collects, stores or sends.')}</section>`;
  };
  const privacy = {
    path: 'privacy/', title: 'Privacy policy',
    description: `Privacy information for the ${site.name} website and each game.`,
    header: pageHead('Privacy policy', 'This website and each game have their own section.'),
    body: (to) => `<div class="wrap prose band-end">
  <nav aria-label="Privacy sections"><ul class="jump"><li><a href="#website">This website</a></li>${games.map((g) => `<li><a href="#${g.slug}">${esc(g.title)}</a></li>`).join('')}</ul></nav>
  <section id="website"><h2>This website</h2>${site.privacy.lastUpdated ? `<p class="meta">Last updated ${date(site.privacy.lastUpdated)}</p>` : ''}
  <p>This website has no cookies, analytics, advertising or forms. Its fonts and images are part of the site, so your browser loads nothing from other companies.</p>
  <p>The site is hosted on GitHub Pages. GitHub logs visitors’ IP addresses for security purposes, as explained in the <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement">GitHub privacy statement</a>.</p>
  <p>Links to other sites, such as the App Store or GitHub, lead to pages with their own privacy policies.</p>
  ${site.privacy.confirmed ? '' : todo('your confirmation that this section is correct.')}</section>
  ${games.map(gamePrivacy).join('\n  ')}
  <section><h2>Questions</h2><p>Questions about privacy can go to the address on the <a href="${to('contact/')}">contact page</a>.</p></section>
</div>`,
  };

  const lost = {
    path: '404.html', title: 'Page not found', noindex: true, symbols: art.platypus,
    description: 'This page could not be found.',
    header: '',
    body: (to) => `<div class="wrap lost band-end">
  <div class="double">${use('platypus', 'ghost')}${use('platypus', 'ghost')}</div>
  <h1>Page not found</h1>
  <p class="lead">It was both here and not here. Then you looked.</p>
  <p class="buttons"><a class="button" href="${to('')}">Go to the home page</a><a href="${to('games/')}">See the games</a></p>
</div>`,
  };

  return [home, list, ...games.map(gamePage), about, contact, ...(site.privacy.show ? [privacy] : []), lost].map((p) => ({ path: p.path, html: layout(p) }));
}
