// The home page pond. The water's surface is the platypus's probability curve:
// "Observe" collapses it to one place, then it slowly spreads out again.
// build.mjs also loads this file, to draw the first frame into the HTML.
const Pond = {
  centres: [200, 500, 780],
  rest: [0.13, 0.19, 0.68],
  base: 92,
  height: (p) => 52 * p,
  size: 250, // width of the platypus on the 1000-wide strip, measured again in the browser
  // Outline of the surface. `spread` is 1 at rest, 0 when observed.
  path(p, spread) {
    const width = Pond.size * (0.2 + 0.16 * spread);
    let d = '';
    for (let x = 0; x <= 1000; x += 10) {
      let y = Pond.base;
      Pond.centres.forEach((c, i) => {
        const u = (x - c) / width;
        y -= Pond.height(p[i]) * Math.exp(-(u * u) / 2) * (0.95 + 0.05 * Math.cos((x - c) / 14));
      });
      d += `${x ? 'L' : 'M'}${x} ${y.toFixed(1)}`;
    }
    return d;
  },
};
globalThis.Pond = Pond;

if (typeof document !== 'undefined') {
  const button = document.querySelector('.observe');
  if (button) {
    const line = document.querySelector('.surface-line');
    const water = document.querySelector('.surface-water');
    const status = document.querySelector('.observe-status');
    const platypuses = [...document.querySelectorAll('.platy')];
    const calm = matchMedia('(prefers-reduced-motion: reduce)');
    const places = ['on the left', 'in the middle', 'on the right'];
    let now = { p: [...Pond.rest], s: 1 };
    let frame, timer, last = 2;

    const draw = () => {
      const d = Pond.path(now.p, now.s);
      line.setAttribute('d', d);
      water.setAttribute('d', `${d}V200H0Z`);
      platypuses.forEach((el, i) => el.style.setProperty('--p', now.p[i].toFixed(3)));
    };
    const go = (p, s, ms) => {
      cancelAnimationFrame(frame);
      const from = now, start = performance.now();
      if (calm.matches) { now = { p, s }; return draw(); }
      const step = (t) => {
        const k = Math.min(1, Math.max(0, (t - start) / ms));
        const e = 1 - (1 - k) ** 3;
        now = { p: p.map((v, i) => from.p[i] + (v - from.p[i]) * e), s: from.s + (s - from.s) * e };
        draw();
        if (k < 1) frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    };

    const measure = () => {
      Pond.size = (1000 * platypuses[0].offsetWidth) / line.ownerSVGElement.clientWidth;
      draw();
    };
    measure();
    addEventListener('resize', measure);

    button.hidden = false;
    button.addEventListener('click', () => {
      clearTimeout(timer);
      last = (last + 1 + Math.floor(Math.random() * 2)) % 3;
      go([0, 1, 2].map((i) => (i === last ? 1 : 0)), 0, 450);
      status.textContent = `Found it, ${places[last]}.`;
      timer = setTimeout(() => {
        const p = [0.13, 0.13, 0.13];
        p[last] = 0.74;
        go(p, 1, 2600);
        status.textContent = 'Not so sure any more.';
      }, 3200);
    });
  }
}
