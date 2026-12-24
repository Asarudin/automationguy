// Scroll animations for phones, tablets and browsers without scroll timelines
{
  const root = document.querySelector('.root'), html = document.documentElement;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const small = matchMedia('(max-width: 900px)');
  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg');
  svg.id = 'wire';
  svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = '<g fill="none"><path stroke="#fff" stroke-opacity=".3" stroke-width="10"/><path stroke="#fff" stroke-width="20"/><path stroke="#EF7F1A" stroke-width="10"/></g><g id="spark"><circle r="17" fill="#FFC247" fill-opacity=".35"/><circle r="8" fill="#FFF3D6"/></g>';
  root.prepend(svg);
  const [track, white, orange] = svg.querySelectorAll('path');
  const spark = svg.querySelector('#spark');
  let total = 0, now = 0, goal = 0, steps = [], seen = 0, moving = false;

  // Position inside the page, ignoring animations
  function box(el) {
    let x = 0, y = 0, e = el;
    while (e && e !== root) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; }
    return { x, y, w: el.offsetWidth, h: el.offsetHeight, cx: x + el.offsetWidth / 2, b: y + el.offsetHeight };
  }
  // Right-angled route with rounded corners
  function route(p, r) {
    let d = `M${p[0][0]} ${p[0][1]}`;
    for (let i = 1; i < p.length - 1; i++) {
      const [a, b, c] = [p[i - 1], p[i], p[i + 1]];
      const l1 = Math.hypot(b[0] - a[0], b[1] - a[1]), l2 = Math.hypot(c[0] - b[0], c[1] - b[1]);
      const k = Math.min(r, l1 / 2, l2 / 2);
      if (!k) continue;
      d += `L${b[0] - (b[0] - a[0]) / l1 * k} ${b[1] - (b[1] - a[1]) / l1 * k}Q${b[0]} ${b[1]} ${b[0] + (c[0] - b[0]) / l2 * k} ${b[1] + (c[1] - b[1]) / l2 * k}`;
    }
    const e = p[p.length - 1];
    return d + `L${e[0]} ${e[1]}`;
  }
  function build() {
    if (!small.matches) return;
    const W = root.offsetWidth, L = 19, R = W - 19, pts = [];
    const go = (x, y) => pts.push([Math.round(x), Math.round(y)]);
    let side = R;
    const down = (x, y) => { go(side, y); go(x, y); };
    const start = box(document.getElementById('top')).b;
    go(W / 2, start - 4); go(W / 2, start + 34); go(R, start + 34);
    // through the eight icons, row by row
    const icons = [...document.querySelectorAll('.stn')].map((el) => box(el.querySelector('.dot')));
    for (let i = 0; i < icons.length; i += 2) {
      const y = icons[i].y + icons[i].h / 2;
      go(side, y); side = side === R ? L : R; go(side, y);
    }
    // into each picture, along its line, and out to the other side
    const visit = (pic, x) => {
      const p = box(pic), g = box(pic.querySelector('.ground')), out = side === R ? L : R;
      down(x ?? p.cx, p.y - 48);
      go(x ?? p.cx, g.y + g.h / 2);
      side = out;
      go(side, g.y + g.h / 2);
    };
    const pics = [...document.querySelectorAll('.pic')].filter((p) => p.querySelector('.ground'));
    const cab = box(document.querySelector('.full'));
    visit(pics[0], cab.x + cab.w * 0.78);
    visit(pics[1]);
    // the string that holds the notebook drawings
    const snaps = [...document.querySelectorAll('.snap')].map(box);
    for (const i of [0, 2]) { go(side, snaps[i].y - 4); side = side === R ? L : R; go(side, snaps[i].y - 4); }
    const card = box(document.querySelector('.card'));
    down(card.cx, card.y - 56); go(card.cx, card.b + 21);
    side = side === R ? L : R; go(side, card.b + 21);
    visit(pics[2]);
    const last = box(pics[3]);
    down(last.cx, last.y - 48); go(last.cx, last.y + 30);

    svg.setAttribute('width', W); svg.setAttribute('height', root.offsetHeight);
    const d = route(pts, 24);
    [track, white, orange].forEach((p) => p.setAttribute('d', d));
    total = track.getTotalLength();
    [white, orange].forEach((p) => { p.style.strokeDasharray = `${total} ${total}`; });
    steps = [];
    for (let l = 0; l <= total; l += 10) steps.push([l, track.getPointAtLength(l).y]);
    aim();
    if (still) { now = goal = total; }
    paint();
  }
  // How far the power has reached when the light is at height y
  function reach(y) {
    let a = 0, b = steps.length - 1;
    while (a < b) { const m = (a + b + 1) >> 1; if (steps[m][1] <= y) a = m; else b = m - 1; }
    return steps.length ? steps[a][0] : 0;
  }
  function aim() {
    if (!total) return;
    const room = html.scrollHeight - innerHeight;
    if (still) goal = total;
    else if (room < 4) goal = reach(seen);
    else goal = scrollY >= room - 4 ? total : reach(scrollY + innerHeight * 0.62);
    if (!moving) { moving = true; requestAnimationFrame(tick); }
  }
  function tick() {
    const gap = goal - now;
    if (Math.abs(gap) < 1) { now = goal; moving = false; }
    else now += Math.sign(gap) * Math.min(Math.abs(gap), Math.max(2, Math.abs(gap) * 0.09));
    paint();
    if (moving) requestAnimationFrame(tick);
  }
  function paint() {
    if (!total) return;
    [white, orange].forEach((p) => { p.style.strokeDashoffset = total - now; });
    const p = track.getPointAtLength(now);
    spark.setAttribute('transform', `translate(${p.x} ${p.y})`);
    spark.style.display = now < 4 || now > total - 34 ? 'none' : '';
  }

  html.classList.add('snake');
  const timeline = CSS.supports('animation-timeline: view()');
  const setMode = () => html.classList.toggle('io', !still && (small.matches || !timeline));
  setMode();
  small.addEventListener('change', () => { setMode(); build(); });
  document.querySelectorAll('.stn').forEach((el, i) => el.style.setProperty('--d', (i % 2) * 0.12 + 's'));
  const wake = new IntersectionObserver((list) => {
    for (const e of list) {
      if (!e.isIntersecting) continue;
      e.target.wakes.forEach((el) => el.classList.add('in'));
      seen = Math.max(seen, box(e.target).b);
      wake.unobserve(e.target);
    }
    aim();
  }, { rootMargin: '0px 0px -12% 0px' });
  document.querySelectorAll('.pop, .rise, .card, .ground, .mc, .lit').forEach((el) => {
    const by = el.matches('.ground, .mc, .lit') ? el.parentElement : el;
    if (!by.wakes) { by.wakes = []; wake.observe(by); }
    by.wakes.push(el);
  });
  addEventListener('scroll', aim, { passive: true });
  new ResizeObserver(build).observe(root);
  document.fonts?.ready.then(build);
  build();
}
