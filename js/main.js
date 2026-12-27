(function () {
  const $ = id => document.getElementById(id), root = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Welcome page: once per visitor, remembered for a year ---------- */
  const page = $('page'), welcome = $('welcome');
  if (root.classList.contains('show-welcome')) {
    page.inert = true;
    const open = () => {
      if (welcome.classList.contains('opening')) return;
      document.cookie = 'cns_welcomed=1; max-age=31536000; path=/; SameSite=Lax' + (location.protocol === 'https:' ? '; Secure' : '');
      /* Browsers drop cookies on file:// pages, so keep a fallback there. */
      if (!/cns_welcomed=1/.test(document.cookie)) try { localStorage.setItem('cns_welcomed', '1'); } catch (e) {}
      welcome.classList.add('opening');
      page.inert = false;
      setTimeout(() => { root.classList.remove('show-welcome'); drip(); }, calm ? 0 : 1950);
    };
    /* Opens by itself; a tap or any key only skips the wait. */
    setTimeout(open, calm ? 1600 : 2600);
    welcome.onclick = open; addEventListener('keydown', open, { once: true });
  }

  /* ---------- Polish drip under the hero ---------- */
  const svg = $('drip'), body = svg.querySelector('.drip-body'), shine = svg.querySelector('.drip-shine');
  let raf;
  function drip() {
    cancelAnimationFrame(raf);
    const W = svg.clientWidth, n = Math.max(5, Math.round(W / 125)), gap = W / n, small = W < 700 ? .62 : 1;
    const drops = Array.from({ length: n }, (_, i) => {
      const r = Math.abs(Math.sin(i * 12.9898 + 4) * 43758.5453) % 1, q = Math.abs(Math.sin(i * 78.233 + 1) * 9631.17) % 1;
      return { x: gap * (i + .5) + (r - .5) * gap * .35, w: (24 + q * 24) * small, len: (34 + r * 96) * small, delay: q * .35 };
    });
    const draw = t => {
      const b = 16; let d = `M0 0V${b}`, s = '';
      for (const o of drops) {
        const k = Math.min(1, Math.max(0, (t - o.delay) / 1.5)), ease = 1 - Math.pow(1 - k, 3) + Math.sin(k * Math.PI) * .08;
        const h = o.w / 2, r = 13, y = b + r + (o.len - h) * ease + 1, l = o.x - h, R = o.x + h;
        d += `L${l - r} ${b}Q${l} ${b} ${l} ${b + r}V${y}A${h} ${h} 0 0 0 ${R} ${y}V${b + r}Q${R} ${b} ${R + r} ${b}`;
        if (o.len > 60 * small) s += `M${l + 8} ${Math.max(b + r, y - 24)}V${y}`;
      }
      body.setAttribute('d', d + `L${W} ${b}V0Z`); shine.setAttribute('d', s);
    };
    if (calm) return draw(9);
    const t0 = performance.now();
    (function step(now) { const t = Math.max(0, (now - t0) / 1000); draw(t); if (t < 2) raf = requestAnimationFrame(step); })(t0);
  }
  drip();
  let lastW = innerWidth;
  addEventListener('resize', () => { if (innerWidth !== lastW) { lastW = innerWidth; drip(); } });
  document.addEventListener('polish', () => { if (svg.getBoundingClientRect().bottom > 0) drip(); });

  /* ---------- Best sellers and new arrivals, in the old site's order ---------- */
  const { products, card } = window.CNS, seen = new Set();
  const row = (id, path) => {
    const out = [];
    for (const i of window.CNS_LISTS[path]) {      /* one per brand, so the row is not four versions of one item */
      const p = products[i], k = path + p.brand;
      if (!seen.has(k) && !seen.has(p.id)) { seen.add(k); seen.add(p.id); out.push(p); }
      if (out.length === 8) break;
    }
    $(id).innerHTML = out.slice(0, out.length > 7 ? 8 : 4).map(card).join('');
  };
  row('products', 'latest'); row('arrivals', 'latest/new-arrival');

  /* ---------- New Year countdown ---------- */
  const now = new Date(), days = Math.ceil((new Date(now.getFullYear() + 1, 0, 1) - now) / 864e5);
  if (days <= 31) { $('count-label').textContent = `${now.getFullYear() + 1} starts in`; $('count-num').textContent = days; $('count-unit').textContent = days === 1 ? 'day' : 'days'; }
  else { $('count-label').textContent = 'Up to'; $('count-num').textContent = '50%'; $('count-unit').textContent = 'off sets this season'; }

})();
