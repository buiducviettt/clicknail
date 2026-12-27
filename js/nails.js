/* Shade lab: swatch wheel, painted hand, and the page-wide --polish color. */
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const $ = id => document.getElementById(id);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const el = (tag, attrs = {}, parent) => {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.append(n);
    return n;
  };

  /* Catalog lives in js/shades.js */
  const ALL = window.CNS_SHADES.map(([brand, code, name, hex, fam, pid]) => ({ brand, code, name, hex, fam, pid }));
  const BRANDS = [...new Set(ALL.map(s => s.brand))], FAMS = [...new Set(ALL.map(s => s.fam))].sort((a, b) => 'RPNBD'.indexOf(a[0]) - 'RPNBD'.indexOf(b[0]));
  const PER_PAGE = 14, ANY = 'All brands';
  /* OKLab distance is close to how different two colors look */
  const lab = hex => {
    const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4);
    const l = Math.cbrt(.4122 * r + .5363 * g + .0815 * b), m = Math.cbrt(.2119 * r + .6807 * g + .1074 * b), s = Math.cbrt(.0883 * r + .2817 * g + .63 * b);
    return [.2105 * l + .7936 * m - .0041 * s, 1.978 * l - 2.4286 * m + .4506 * s, .0259 * l + .7828 * m - .8087 * s];
  };
  ALL.forEach(s => { s.lab = lab(s.hex); });
  const dist = (a, b) => Math.hypot(...a.lab.map((v, i) => v - b.lab[i]));
  const byHex = (hex, fam) => { const t = { lab: lab(hex) }; return ALL.filter(s => s.fam === fam).sort((a, b) => dist(a, t) - dist(b, t))[0]; };
  const SKINS = [['Porcelain', '#f6dcc9'], ['Light', '#efc6a8'], ['Medium', '#dba67f'], ['Tan', '#c08558'], ['Brown', '#955f3d'], ['Deep', '#6a3f2a'], ['Rich', '#452719']];
  const FINISHES = ['Cream', 'Chrome', 'Cat eye', 'Glitter', 'Sheer'];
  const SHAPES = { Almond: 40, Coffin: 40, Square: 20, Stiletto: 62 };

  const state = { brand: ANY, fam: 'Reds', q: '', page: 0, shade: null, finish: 'Cream', shape: 'Almond', mix: false };

  /* Nail outline: origin at the cuticle, tip at -h */
  function nailPath(shape, w, h) {
    const a = w / 2, base = `Q${a} ${w * .1} 0 ${w * .12}Q${-a} ${w * .1} ${-a} ${-w * .35}Z`;
    const top = {
      Almond: `L${-a} ${-h * .5}C${-a} ${-h * .8} ${-a * .5} ${-h} 0 ${-h}C${a * .5} ${-h} ${a} ${-h * .8} ${a} ${-h * .5}`,
      Stiletto: `L${-a} ${-h * .4}C${-a} ${-h * .68} ${-a * .15} ${-h} 0 ${-h}C${a * .15} ${-h} ${a} ${-h * .68} ${a} ${-h * .4}`,
      Coffin: `L${-a} ${-h * .5}L${-a * .6} ${-h + 5}Q${-a * .56} ${-h} ${-a * .4} ${-h}L${a * .4} ${-h}Q${a * .56} ${-h} ${a * .6} ${-h + 5}L${a} ${-h * .5}`,
      Square: `L${-a * .97} ${-h + 7}Q${-a * .95} ${-h} ${-a * .7} ${-h}L${a * .7} ${-h}Q${a * .95} ${-h} ${a * .97} ${-h + 7}`
    }[shape];
    return `M${-a} ${-w * .35}${top}L${a} ${-w * .35}${base}`;
  }

  /* ---------- Hand ---------- */
  const hand = $('hand');
  const defs = el('defs', {}, hand);
  defs.innerHTML = `
    <linearGradient id="g-gloss" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".28" stop-color="#fff" stop-opacity=".62"/><stop offset=".42" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".2"/></linearGradient>
    <linearGradient id="g-chrome" x1="0" x2="1" y2=".25"><stop offset="0" stop-color="#000" stop-opacity=".35"/><stop offset=".22" stop-color="#fff" stop-opacity=".95"/><stop offset=".4" stop-color="#fff" stop-opacity=".1"/><stop offset=".58" stop-color="#000" stop-opacity=".38"/><stop offset=".78" stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient>
    <linearGradient id="g-cat" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".88"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <linearGradient id="g-shade" x2="0" y2="1"><stop offset=".6" style="stop-color:var(--sh)"/><stop offset=".95" style="stop-color:var(--sh);stop-opacity:0"/></linearGradient>
    <linearGradient id="g-gold" x2="0" y2="1"><stop stop-color="#f7e3ad"/><stop offset=".5" stop-color="#d5a02a"/><stop offset="1" stop-color="#8f6410"/></linearGradient>`;

  /* x, y = base of finger; L length; b / t = base and tip width; r = angle */
  const FINGERS = [
    { n: 'Thumb', x: 408, y: 640, L: 262, b: 84, t: 62, r: 40 },
    { n: 'Pinky', x: 190, y: 470, L: 232, b: 58, t: 44, r: -17 },
    { n: 'Ring', x: 245, y: 440, L: 306, b: 64, t: 49, r: -6 },
    { n: 'Middle', x: 312, y: 432, L: 336, b: 66, t: 51, r: 2 },
    { n: 'Index', x: 377, y: 446, L: 302, b: 65, t: 50, r: 11 }
  ];
  const nails = [];
  const art = el('g', {}, hand);

  function drawFinger(f) {
    const g = el('g', { transform: `translate(${f.x} ${f.y}) rotate(${f.r})` }, art);
    const B = f.b / 2, T = f.t / 2, L = f.L, J = B * .93;
    const side = s => `C${s * B} ${-L * .2} ${s * J * .93} ${-L * .28} ${s * J} ${-L * .42}C${s * J * 1.02} ${-L * .52} ${s * T} ${-L * .6} ${s * T} ${-L * .74}`;
    const up = `M${-B} 0${side(-1)}L${-T} ${-L + T}A${T} ${T} 0 0 1 ${T} ${-L + T}L${T} ${-L * .74}`;
    const down = `C${T} ${-L * .6} ${J * 1.02} ${-L * .52} ${J} ${-L * .42}C${J * .93} ${-L * .28} ${B} ${-L * .2} ${B} 0`;
    el('path', { class: 'skin', d: up + down + 'Z' }, g);
    el('path', { class: 'shade', d: `M${T} ${-L + T}L${T} ${-L * .74}${down}C${B * .72} ${-L * .3} ${J * .7} ${-L * .4} ${J * .6} ${-L * .5}C${T * .5} ${-L * .7} ${T * .6} ${-L * .85} ${T} ${-L + T}Z` }, g);
    const e = el('path', { class: 'edge', d: up + down }, g);
    e.setAttribute('pathLength', 1); e.setAttribute('stroke-dasharray', '.72 1'); e.setAttribute('stroke-dashoffset', '-.14');
    if (f.n !== 'Thumb') for (const y of [.4, .43, .46]) el('path', { class: 'crease', d: `M${-J * .42} ${-L * y}q${J * .42} ${y === .43 ? 5 : 8} ${J * .84} 0` }, g);
    const w = f.t * .74, bed = f.t * 1.12, cy = -L + bed;
    const ng = el('g', { class: 'nail', tabindex: 0, role: 'button', 'aria-label': `Paint ${f.n.toLowerCase()} nail`, transform: `translate(0 ${cy})` }, g);
    const id = 'clip-' + f.n;
    const clip = el('path', {}, el('clipPath', { id }, defs));
    const shadow = el('path', { fill: '#3a0f0c', opacity: .22, transform: 'translate(3 4)' }, ng);
    const inner = el('g', { 'clip-path': `url(#${id})` }, ng);
    const box = { x: -60, y: -190, width: 120, height: 220 };
    el('rect', { ...box, fill: '#f3cfc0' }, inner);
    const old = el('rect', box, inner), fresh = el('rect', box, inner), fx = el('g', {}, inner);
    const rim = el('path', { class: 'rim' }, ng);
    const nail = { f, w, bed, ng, clip, shadow, old, fresh, fx, rim };
    const act = () => { if (state.mix) paint([nail]); else setMsg('Turn on Mix and match to paint one nail'); };
    ng.addEventListener('click', act);
    ng.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); act(); } });
    nails.push(nail);
  }

  drawFinger(FINGERS[0]);
  /* palm, with the web of skin that joins the thumb */
  el('path', { class: 'skin', d: 'M161 470C158 420 214 396 262 396C318 388 392 394 409 440C414 490 424 532 456 522L466 640L440 667C424 690 412 716 412 770L214 770C214 690 166 590 161 470Z' }, art);
  el('path', { class: 'edge', d: 'M162 474C168 592 214 690 214 770M441 666C424 690 412 716 412 770M409 446C414 490 424 532 453 524' }, art);
  el('path', { class: 'crease', d: 'M420 560C404 590 398 620 404 650', style: 'opacity:.22;stroke-width:6' }, art);
  for (const d of ['M236 470C240 520 256 560 268 600', 'M306 462C306 520 306 560 304 606', 'M368 472C364 520 352 566 342 604']) el('path', { class: 'crease', d, style: 'opacity:.18;stroke-width:7' }, art);
  FINGERS.slice(1).forEach(drawFinger);
  /* ring and bracelet */
  el('path', { d: 'M208 716Q312 748 416 716L416 732Q312 766 208 732Z', fill: 'url(#g-gold)' }, art);
  el('path', { d: 'M-31 -118Q0 -106 31 -118L31 -108Q0 -96 -31 -108Z', fill: 'url(#g-gold)', transform: 'translate(245 440) rotate(-6)' }, art);

  function layoutNails() {
    const ext = SHAPES[state.shape];
    for (const n of nails) {
      n.h = n.bed + ext * (n.f.n === 'Pinky' ? .8 : 1);
      const d = nailPath(state.shape, n.w, n.h);
      for (const p of [n.clip, n.shadow, n.rim]) p.setAttribute('d', d);
      if (n.finish) drawFinish(n);
    }
  }

  function drawFinish(n) {
    const g = n.fx; g.replaceChildren();
    g.setAttribute('class', '');
    const box = { x: -n.w / 2, y: -n.h, width: n.w, height: n.h + 10 };
    n.band = null;
    if (n.finish === 'Chrome') el('rect', { ...box, fill: 'url(#g-chrome)' }, g);
    else el('rect', { ...box, fill: 'url(#g-gloss)' }, g);
    if (n.finish === 'Cat eye') {
      el('rect', { ...box, fill: '#000', opacity: .28 }, g);
      n.band = el('g', {}, g);
      el('rect', { x: -70, y: -17, width: 140, height: 34, fill: 'url(#g-cat)', transform: 'rotate(-24)' }, n.band);
      moveBand(n, 0, -n.h * .5);
    }
    if (n.finish === 'Glitter') {
      g.setAttribute('class', 'sparkle');
      for (let i = 0; i < 46; i++) el('circle', {
        cx: (Math.random() - .5) * n.w, cy: -Math.random() * n.h + 4, r: .8 + Math.random() * 1.9,
        fill: ['#fff', '#ffe9a8', '#ffd0e0'][i % 3], style: `animation-delay:${-Math.random() * 2}s`
      }, g);
    }
  }
  const moveBand = (n, x, y) => { n.band.setAttribute('transform', `translate(${x} ${y})`); };

  /* Cat eye: the light band follows the pointer like a magnet */
  hand.addEventListener('pointermove', ev => {
    for (const n of nails) {
      if (!n.band) continue;
      const p = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(n.ng.getScreenCTM().inverse());
      const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
      moveBand(n, clamp(p.x * .12, -8, 8), clamp(-n.h * .5 + (p.y + n.h * .5) * .35, -n.h * .88, -n.h * .1));
    }
  });

  function paint(list) {
    const s = state.shade, opacity = state.finish === 'Sheer' ? .5 : 1;
    list.forEach((n, k) => {
      if (n.anim) n.anim.cancel();
      if (n.color) { n.old.setAttribute('fill', n.color); n.old.setAttribute('opacity', n.alpha); } else n.old.setAttribute('fill', 'none');
      n.shade = s; n.color = s.hex; n.alpha = opacity; n.finish = state.finish;
      n.fresh.setAttribute('fill', s.hex); n.fresh.setAttribute('opacity', opacity);
      drawFinish(n);
      const done = () => { n.old.setAttribute('fill', 'none'); n.anim = null; };
      if (calm) return done();
      /* brush sweeps from cuticle to tip */
      n.anim = n.fresh.animate([{ transform: 'translateY(215px)' }, { transform: 'none' }], { duration: 620, delay: k * 80, easing: 'cubic-bezier(.3,.7,.2,1)', fill: 'backwards' });
      n.anim.onfinish = done;
    });
    const worn = [...new Set(nails.map(n => n.shade))];
    $('worn').replaceChildren(...worn.map(w => {
      const li = document.createElement('li'), i = document.createElement('i');
      i.style.setProperty('--c', w.hex); li.append(i, `${w.brand} ${w.code}`); return li;
    }));
  }

  /* ---------- Controls ---------- */
  function group(box, items, isOn, pick) {
    box.replaceChildren(...items.map(it => {
      const b = document.createElement('button');
      b.type = 'button';
      if (it.color) { b.style.setProperty('--c', it.color); b.setAttribute('aria-label', it.label); b.title = it.label; } else b.textContent = it.label;
      b.setAttribute('aria-pressed', isOn(it));
      b.onclick = () => { pick(it); [...box.children].forEach((c, i) => c.setAttribute('aria-pressed', isOn(items[i]))); };
      return b;
    }));
  }
  const opts = a => a.map(label => ({ label }));
  let rot = 0, list = [];
  const tip = (hex, box) => {
    const svg = el('svg', { viewBox: '-30 -100 60 108', 'aria-hidden': 'true' }, box), d = nailPath('Almond', 48, 96);
    el('path', { d, fill: hex }, svg); el('path', { d, fill: 'url(#g-gloss)' }, svg);
  };
  const visible = () => list.slice(state.page * PER_PAGE, (state.page + 1) * PER_PAGE);

  function applyFilter() {
    const q = state.q.trim().toLowerCase();
    list = ALL.filter(s => (state.brand === ANY || s.brand === state.brand) && (q ? `${s.brand} ${s.code} ${s.name}`.toLowerCase().includes(q) : s.fam === state.fam));
    /* every brand sits next to its look-alikes: dark to light */
    list.sort((a, b) => a.lab[0] - b.lab[0]);
    state.page = 0;
  }

  function drawWheel() {
    const shown = visible(), step = 360 / Math.max(shown.length, 8), pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
    $('wheel').replaceChildren(...shown.map((s, i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.style.setProperty('--a', i * step + 'deg'); b.title = `${s.brand} ${s.code} ${s.name}`; b.setAttribute('aria-label', b.title);
      tip(s.hex, b); b.onclick = () => choose(s);
      return b;
    }));
    if (!shown.length) { const p = document.createElement('p'); p.className = 'none'; p.textContent = 'No shades match. Try another brand or code.'; $('wheel').append(p); rot = 0; $('wheel').style.setProperty('--rot', '0deg'); }
    $('page-no').textContent = `${state.page + 1} of ${pages}`;
    $('prev').disabled = !state.page; $('next').disabled = state.page >= pages - 1;
    turn();
  }
  function turn() {
    const shown = visible(), i = shown.indexOf(state.shade), step = 360 / Math.max(shown.length, 8);
    [...$('wheel').children].forEach((b, k) => b.setAttribute('aria-pressed', k === i));
    if (i < 0) return;
    rot += ((-i * step - rot) % 360 + 540) % 360 - 180;         // shortest way round
    $('wheel').style.setProperty('--rot', rot + 'deg');
  }
  function drawTabs() {
    group($('brand-tabs'), opts([ANY, ...BRANDS]), o => o.label === state.brand, o => { state.brand = o.label; refilter(); });
    group($('families'), opts(FAMS), o => !state.q && o.label === state.fam, o => { state.fam = o.label; state.q = $('shade-search').value = ''; refilter(); });
  }
  const refilter = () => { applyFilter(); drawWheel(); };

  function drawMatches() {
    const s = state.shade;
    $('matches').replaceChildren(...BRANDS.filter(b => b !== s.brand).map(brand => {
      const m = ALL.filter(x => x.brand === brand).sort((a, b) => dist(a, s) - dist(b, s))[0];
      const b = document.createElement('button'), t = document.createElement('span'), n = document.createElement('b');
      b.type = 'button'; tip(m.hex, b); n.textContent = m.brand; t.append(n, `${m.code} ${m.name}`); b.append(t);
      b.onclick = () => reveal(m);
      return b;
    }));
  }

  /* Pick a shade that is already on the wheel */
  function choose(s, all) {
    state.shade = s;
    turn();
    $('shade-fam').textContent = `${s.brand} ${s.code}`; $('shade-name').textContent = s.name;
    const item = window.CNS.byId.get(s.pid); $('buy-shade').dataset.add = s.pid; $('buy-shade').textContent = `Add to cart, $${item.price.toFixed(2)}`;
    document.documentElement.style.setProperty('--polish', s.hex);
    if (!state.mix || all) paint(nails);
    drawMatches(); drawHeroDots();
    document.dispatchEvent(new CustomEvent('polish'));
  }
  /* Pick any shade: move the filters and the page to where it lives first */
  function reveal(s, all) {
    if (state.brand !== s.brand) state.brand = ANY;
    state.fam = s.fam; state.q = $('shade-search').value = '';
    applyFilter(); state.page = Math.floor(list.indexOf(s) / PER_PAGE);
    drawTabs(); drawWheel(); choose(s, all);
  }
  $('prev').onclick = () => { state.page--; drawWheel(); };
  $('next').onclick = () => { state.page++; drawWheel(); };
  $('shade-search').oninput = e => { state.q = e.target.value; applyFilter(); drawWheel(); [...$('families').children].forEach(b => b.setAttribute('aria-pressed', !state.q && b.textContent === state.fam)); };

  const HERO = [['#a3122f', 'Reds'], ['#e2322b', 'Reds'], ['#d81b72', 'Pinks'], ['#dcb99c', 'Nudes'], ['#1f55d1', 'Brights'], ['#07604a', 'Deeps'], ['#0f1115', 'Deeps']].map(([h, f]) => byHex(h, f));
  function drawHeroDots() {
    const box = $('hero-dots');
    if (box.children.length) return [...box.children].forEach((b, k) => b.setAttribute('aria-pressed', HERO[k] === state.shade));
    group(box, HERO.map(s => ({ s, color: s.hex, label: `${s.brand} ${s.name}` })), o => o.s === state.shade, o => reveal(o.s, true));
  }
  group($('finishes'), opts(FINISHES), o => o.label === state.finish, o => { state.finish = o.label; if (!state.mix) paint(nails); });
  group($('shapes'), opts(Object.keys(SHAPES)), o => o.label === state.shape, o => { state.shape = o.label; layoutNails(); });
  let skin = SKINS[2][1];
  const setSkin = c => { skin = c; hand.style.setProperty('--skin', c); };
  group($('skins'), SKINS.map(([label, color]) => ({ label, color })), o => o.color === skin, o => setSkin(o.color));
  setSkin(skin);
  $('mix').onchange = e => { state.mix = e.target.checked; };
  $('surprise').onclick = () => {
    const fin = FINISHES[Math.random() * FINISHES.length | 0];
    state.finish = fin;
    [...$('finishes').children].forEach(b => b.setAttribute('aria-pressed', b.textContent === fin));
    reveal(ALL[Math.random() * ALL.length | 0], true);
  };
  const setMsg = m => document.dispatchEvent(new CustomEvent('toast', { detail: m }));

  /* ---------- Hero photo: nails traced on the 1431 x 748 image ---------- */
  const TRACE = [
    '639,393 645,385 655,384 672,392 683,402 687,413 680,422 668,429 655,422 642,407',
    '723,408 730,398 742,394 757,402 773,415 779,425 772,435 757,446 742,437 728,422',
    '786,407 790,398 802,395 817,398 827,412 837,438 832,448 817,454 805,452 797,437',
    '815,365 820,356 833,354 846,358 852,375 854,397 848,403 833,405 828,402 822,383',
    '943,270 953,264 962,268 962,283 953,297 937,309 925,307 927,297',
    '952,383 962,376 975,378 981,390 975,408 960,429 947,427 937,417 942,400',
    '980,432 992,424 1008,426 1017,438 1010,458 993,482 983,485 967,477 962,467 968,452',
    '1033,442 1047,432 1063,430 1072,440 1065,457 1050,477 1040,482 1027,477 1021,468',
    '1115,427 1127,417 1137,417 1144,427 1140,442 1123,458 1117,460 1105,449 1105,442'
  ];
  for (const t of TRACE) {
    const p = t.split(' ').map(q => q.split(',').map(Number)), N = p.length, at = i => p[(i + N) % N];
    let d = `M${p[0]}`;                              // closed Catmull-Rom curve through the points
    for (let i = 0; i < N; i++) {
      const [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
      d += `C${b[0] + (c[0] - a[0]) / 6} ${b[1] + (c[1] - a[1]) / 6} ${c[0] - (e[0] - b[0]) / 6} ${c[1] - (e[1] - b[1]) / 6} ${c}`;
    }
    el('path', { d }, $('hero-paint')); el('path', { d }, $('hero-nails'));
  }

  layoutNails();
  reveal(HERO[0], true);
})();
