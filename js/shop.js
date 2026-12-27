/* Category and search results page: shop.html?c=<category path> or ?q=<words> */
(function () {
  const { esc, url, cats, products: P, card, reveal } = window.CNS, $ = id => document.getElementById(id);
  const LISTS = window.CNS_LISTS, ask = new URLSearchParams(location.search), q = (ask.get('q') || '').trim(), path = (ask.get('c') || '').replace(/^\/|\.html$/g, ''), cat = cats.get(path);
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/&/g, ' ').replace(/[^a-z0-9]+/g, ' ').trim();
  const text = new Map(P.map(p => [p, ' ' + norm(p.brand + ' ' + p.name) + ' ']));
  const SKIP = new Set(['the', 'and', 'of', 'in', 'a', 'new', 'collection', 'collections', 'shop', 'sale', 'accessories', 'nail', 'nails', 'spring', 'summer', 'fall', 'holiday']);
  const words = s => norm(s).split(' ').filter(w => w && !SKIP.has(w)).map(w => w.length > 4 ? w.replace(/(es|s)$/, '') : w);
  const match = (pool, s) => { const w = words(s); return w.length ? pool.filter(p => w.every(x => text.get(p).includes(' ' + x))) : []; };
  const under = root => { const s = new Set(); (function go(p, seen) { if (seen.has(p)) return; seen.add(p); (LISTS[p] || []).forEach(i => s.add(P[i])); (cats.get(p) ? cats.get(p).kids : []).forEach(k => go(k, seen)); })(root, new Set()); return [...s]; };
  /* The old site has several addresses for the same page */
  const SAME = { 'new-arrival': 'latest/new-arrival', 'new-arrivals': 'latest/new-arrival', 'best-seller': 'latest', 'store-pickup': '' };
  function find(c) {
    if (SAME[c.path]) return under(SAME[c.path]);
    if (c.path === 'brand') return [];
    const off = /^(\d)0-off$/.exec(c.path);
    if (off) return P.filter(p => p.was && Math.floor((1 - p.price / p.was) * 10 + .001) === +off[1]);
    if (c.path.startsWith('brand/')) { const b = norm(c.name).replace(/ /g, ''); return P.filter(p => { const x = norm(p.brand).replace(/ /g, ''); return x === b || (x.length > 3 && b.startsWith(x)) || (b.length > 3 && x.startsWith(b)); }); }
    const own = under(c.path); if (own.length) return own;
    for (let u = c.up; u; u = cats.get(u).up) { const m = match(under(u), c.name); if (m.length) return m; }
    return match(P, c.name);
  }
  window.CNS.find = find;
  const h1 = $('shop-title'), crumbs = $('crumbs'), kids = $('kids'), grid = $('grid');
  const title = t => { h1.textContent = t; document.title = t + ' | Click Nail Supply'; };
  const links = l => l.map(k => cats.get(k)).filter(Boolean);

  if (!q && (!cat || path === 'more')) {            /* no category chosen: list every one of them */
    title(path && !cat ? 'We could not find that category' : path === 'more' ? 'More categories' : 'All categories');
    $('tools').hidden = true;
    const branch = ([name, p, ch = []]) => `<li><a href="${url(p)}">${esc(name)}</a>${ch.length ? `<ul>${ch.map(branch).join('')}</ul>` : ''}</li>`;
    const list = path === 'more' ? window.CNS_CATS.filter(c => c[1] === 'more') : window.CNS_CATS;
    $('every').innerHTML = list.map(([name, p, ch = []]) => `<section><h2>${p === 'more' ? esc(name) : `<a href="${url(p)}">${esc(name)}</a>`}</h2>${ch.length ? `<ul class="branch">${ch.map(branch).join('')}</ul>` : ''}</section>`).join('');
    return;
  }

  let all, from = null;
  if (q) { title(`Results for “${q}”`); $('site-q').value = q; all = P.filter(p => norm(q).split(' ').every(w => text.get(p).includes(w))); }
  else {
    title(cat.name); all = find(cat);
    /* Nothing of its own yet: show the closest parent that has products, and say so */
    for (let u = cat.up; !all.length && path !== 'brand' && u && u !== 'more' && u !== 'brand'; u = cats.get(u).up) { all = find(cats.get(u)); from = cats.get(u); }
    if (from && all.length) { $('from').hidden = false; $('from').innerHTML = `No products are listed under ${esc(cat.name)} yet. These are from <a href="${url(from.path)}">${esc(from.name)}</a>.`; }
    const up = []; for (let u = cat.up; u; u = cats.get(u).up) if (u !== 'more') up.unshift(cats.get(u));
    crumbs.innerHTML = ['<a href="index.html">Home</a>', '<a href="shop.html">All categories</a>', ...up.map(c => `<a href="${url(c.path)}">${esc(c.name)}</a>`)].join('<span aria-hidden="true">/</span>');
    kids.innerHTML = links(cat.kids).map(c => `<a href="${url(c.path)}">${esc(c.name)}</a>`).join('');
  }
  const brands = [...new Set(all.map(p => p.brand))].sort((a, b) => a.localeCompare(b));
  $('brand').innerHTML = '<option value="">All brands</option>' + brands.map(b => `<option>${esc(b)}</option>`).join('');
  let shown = 24;
  function draw() {
    const b = $('brand').value, s = $('sort').value;
    let l = b ? all.filter(p => p.brand === b) : all.slice();
    if (s) l.sort({ low: (x, y) => x.price - y.price, high: (x, y) => y.price - x.price, name: (x, y) => x.name.localeCompare(y.name) }[s]);
    $('n').textContent = l.length === 1 ? '1 product' : l.length + ' products';
    grid.innerHTML = l.slice(0, shown).map(card).join('');
    $('more').hidden = l.length <= shown; reveal(grid);
  }
  $('tools').hidden = !all.length; $('none').hidden = !!all.length || path === 'brand';
  if (!all.length) { const u = cat && cat.up && cat.up !== 'more' && cats.get(cat.up); $('none-text').innerHTML = q ? 'Check the spelling, or try a brand or shade code.' : `Call <a href="tel:+14705508432">+1 470 550 8432</a> to order from ${esc(cat.name)}${u ? `, or browse <a href="${url(u.path)}">${esc(u.name)}</a>` : ''}.`; $('none-h').textContent = q ? 'No products match' : 'Nothing listed here yet'; }
  $('brand').onchange = $('sort').onchange = () => { shown = 24; draw(); };
  $('more').onclick = () => { shown += 24; draw(); };
  draw();
})();
