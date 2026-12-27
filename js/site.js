/* Shared by every page: menu drawer, cart, search, product cards. */
(function () {
  const $ = id => document.getElementById(id), C = window.CNS = {};
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const usd = n => '$' + n.toFixed(2);
  const url = path => 'shop.html?c=' + path.split('/').map(encodeURIComponent).join('/');
  const P = window.CNS_PRODUCTS.map(([id, name, brand, price, was]) => ({ id, name, brand, price, was }));
  const byId = new Map(P.map(p => [p.id, p]));

  /* Category lookup: path -> { name, path, kids, up } (up = the first place it sits in the menu) */
  const cats = new Map();
  (function walk(list, up) {
    for (const [name, path, kids = []] of list) {
      const n = { name, path, up, kids: kids.map(k => k[1]) };
      if (!cats.has(path)) cats.set(path, n);
      else if (kids.length && !cats.get(path).kids.length) cats.get(path).kids = n.kids;
      walk(kids, path);
    }
  })(window.CNS_CATS, null);

  C.card = p => `
    <article class="prod reveal"><div class="pic"><img src="assets/products/${p.id}.webp" alt="" width="420" height="420" loading="lazy">${p.was ? `<span class="off">${Math.round((1 - p.price / p.was) * 100)}% off</span>` : ''}</div>
    <p class="by">${esc(p.brand)}</p><h3>${esc(p.name)}</h3><p class="price">${usd(p.price)}${p.was ? ` <s><span class="sr">Regular price </span>${usd(p.was)}</s>` : ''}</p><button class="btn btn-small" type="button" data-add="${p.id}" aria-label="Add to cart: ${esc(p.name)}">Add to cart</button></article>`;

  /* ---------- Toast ---------- */
  let tt;
  const toast = m => { $('toast').textContent = m; $('toast').classList.add('on'); clearTimeout(tt); tt = setTimeout(() => $('toast').classList.remove('on'), 2400); };
  document.addEventListener('toast', e => toast(e.detail));

  /* ---------- Cart (kept in this browser) ---------- */
  let cart = {};
  try { cart = JSON.parse(localStorage.getItem('cns_cart')) || {}; } catch (e) {}
  for (const id in cart) if (!byId.has(id) || !(cart[id] > 0)) delete cart[id];
  function drawCart() {
    let q = 0, sum = 0;
    $('cart-list').replaceChildren(...Object.entries(cart).map(([id, c]) => {
      const p = byId.get(id); q += c; sum += c * p.price;
      const li = document.createElement('li'), t = document.createElement('span'), b = document.createElement('button');
      t.textContent = `${c} × ${p.name}`; b.type = 'button'; b.textContent = 'Remove'; b.setAttribute('aria-label', 'Remove ' + p.name);
      b.onclick = e => { e.stopPropagation(); delete cart[id]; drawCart(); };
      li.append(t, b); return li;
    }));
    $('cart-count').textContent = q;
    $('cart-total').textContent = !q ? 'Nothing here yet. Add a product to get started.' : 'Subtotal ' + usd(sum) + (sum > 49 ? '. Free shipping in the continental US.' : `. Spend over $49 for free shipping.`);
    try { localStorage.setItem('cns_cart', JSON.stringify(cart)); } catch (e) {}
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-add]'); if (!b) return;
    cart[b.dataset.add] = (cart[b.dataset.add] || 0) + 1; drawCart(); toast('Added to cart');
    const c = $('cart-count'); c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop');
  });
  drawCart();
  const cartBtn = $('cart-btn'), showCart = on => { $('cart').hidden = !on; cartBtn.setAttribute('aria-expanded', on); };
  cartBtn.onclick = () => showCart($('cart').hidden);
  document.addEventListener('click', e => { if (!e.target.closest('.head')) showCart(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape') showCart(false); });

  /* ---------- Menu drawer: every category, one level at a time ---------- */
  const arrow = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>';
  const dlg = document.createElement('dialog');
  dlg.className = 'drawer'; dlg.id = 'menu'; dlg.setAttribute('aria-label', 'All categories');
  dlg.innerHTML = `
    <div class="d-top"><img src="assets/img/logo.png" width="900" height="419" alt="Click Nail Supply"><button class="icon-btn" type="button" id="menu-x" aria-label="Close menu"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg></button></div>
    <form class="d-find" action="shop.html"><input type="search" name="q" id="menu-q" placeholder="Find a category or product" aria-label="Find a category or product" autocomplete="off"></form>
    <div class="d-body" id="menu-body"></div>
    <div class="d-foot"><a href="index.html#shade-lab">Try a shade</a><a href="info.html#shipping">Shipping</a><a href="info.html#returns">Returns</a><a href="info.html#faq">FAQ</a><a href="info.html#contact">Contact</a><a href="tel:+14705508432">+1 470 550 8432</a></div>`;
  document.body.append(dlg);
  const body = $('menu-body');
  let trail = [];                                   /* open levels, each [name, path, children] */
  const row = (k, i) => k[2] ? `<li><button type="button" data-in="${i}">${esc(k[0])}<small>${k[2].length}</small>${arrow}</button></li>` : `<li><a href="${url(k[1])}">${esc(k[0])}</a></li>`;
  function level(dir) {
    const cur = trail[trail.length - 1], list = cur ? cur[2] : window.CNS_CATS;
    body.innerHTML = `<div class="d-level ${dir}">${cur ? `<button class="d-back" type="button" id="menu-back">${arrow}${esc(trail.length > 1 ? trail[trail.length - 2][0] : 'All categories')}</button><h2 tabindex="-1">${esc(cur[0])}</h2>` : ''}<ul>${cur && cur[1] !== 'more' ? `<li><a class="d-all" href="${url(cur[1])}">View all</a></li>` : ''}${list.map(row).join('')}${cur ? '' : '<li><a class="d-all" href="shop.html">See every category on one page</a></li>'}</ul></div>`;
    body.scrollTop = 0;
  }
  body.addEventListener('click', e => {
    const b = e.target.closest('[data-in]');
    if (b) { const cur = trail[trail.length - 1]; trail.push((cur ? cur[2] : window.CNS_CATS)[+b.dataset.in]); level('fwd'); body.querySelector('h2').focus({ preventScroll: true }); }
    else if (e.target.closest('#menu-back')) { trail.pop(); level('back'); (body.querySelector('h2') || body.querySelector('button')).focus({ preventScroll: true }); }
    else if (e.target.closest('a')) dlg.close();
  });
  $('menu-q').addEventListener('input', e => {
    const q = e.target.value.trim().toLowerCase();
    if (!q) return level('');
    const hit = [...cats.values()].filter(c => c.path !== 'more' && c.name.toLowerCase().includes(q)).sort((a, b) => b.name.toLowerCase().startsWith(q) - a.name.toLowerCase().startsWith(q));
    body.innerHTML = `<div class="d-level"><ul>${hit.slice(0, 60).map(c => `<li><a href="${url(c.path)}"><span>${esc(c.name)}${c.up ? `<i>${esc(cats.get(c.up).name)}</i>` : ''}</span></a></li>`).join('')}<li><a class="d-all" href="shop.html?q=${encodeURIComponent(e.target.value.trim())}">Search products for “${esc(e.target.value.trim())}”</a></li></ul></div>`;
  });
  const btn = $('menu-btn');
  btn.onclick = () => { trail = []; $('menu-q').value = ''; level(''); showCart(false); dlg.showModal(); btn.setAttribute('aria-expanded', true); };
  $('menu-x').onclick = () => dlg.close();
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('close', () => btn.setAttribute('aria-expanded', false));
  document.querySelectorAll('[data-open-menu]').forEach(b => b.onclick = () => btn.click());

  /* ---------- Scroll reveal ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .08 });
  C.reveal = root => root.querySelectorAll('.reveal:not(.in)').forEach(n => {
    const sib = [...n.parentElement.children].filter(c => c.classList.contains('reveal'));
    n.style.setProperty('--d', sib.indexOf(n) % 4 * .08 + 's'); io.observe(n);
  });
  addEventListener('DOMContentLoaded', () => C.reveal(document));

  Object.assign(C, { esc, url, cats, products: P, byId });
})();
