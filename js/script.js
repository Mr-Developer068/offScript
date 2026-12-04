/* OFFSCRIPT — vanilla JS storefront (frontend-only demo) */
(() => {
'use strict';

/* ---------- Data ---------- */
const IMG = 'assets/images/';
const SIZES = [6, 7, 8, 9, 10, 11];
const FREE_SHIP = 2999, SHIP_FEE = 99, MAX_QTY = 10;
const CATEGORIES = [
  { name: 'Sneakers', img: 'category-sneakers.jpg', alt: 'Red running sneaker on a red backdrop' },
  { name: 'Casual Shoes', img: 'category-casual.jpg', alt: 'White low-top shoe on a dark backdrop' },
  { name: 'Boots', img: 'category-boots.jpg', alt: 'Tan leather boots with orange laces' },
  { name: 'Sandals & Slides', img: 'category-sandals.jpg', alt: 'Taupe two-strap slide sandals' }
];
const PRODUCTS = [
  { id: 1, name: 'The Static Runner', price: 4299, cat: 'Sneakers', color: 'Red / White', tag: 'New drop', img: 'product-static-runner.jpg', desc: 'A featherweight runner with a loud personality. Breathable knit upper, springy sole, zero apologies.' },
  { id: 2, name: 'Offgrid Low', price: 3499, cat: 'Casual Shoes', color: 'White / Black', tag: 'Everyday, rewired', img: 'product-offgrid-low.jpg', desc: 'The clean low-top, rewired. Soft leather upper and a cushioned footbed for days that never end on time.' },
  { id: 3, name: 'Riot High', price: 5499, cat: 'Boots', color: 'Tan', tag: 'Make some noise', img: 'product-riot-high.jpg', desc: 'Lace-up boots built for puddles, pavements and bad decisions. Grippy lug sole, tough upper.' },
  { id: 4, name: 'The Drift Slide', price: 1999, cat: 'Sandals & Slides', color: 'Taupe', tag: 'Off-duty energy', img: 'product-drift-slide.jpg', desc: 'Contoured cork footbed, two adjustable straps. The slide for slow mornings and last-minute plans.' },
  { id: 5, name: 'Reverb 02', price: 3999, cat: 'Sneakers', color: 'Wheat / Black', tag: 'Cult favourite', img: 'product-reverb.jpg', sale: true, desc: 'Workwear-inspired low-top in tough canvas and suede trims. A cult favourite for a reason.' },
  { id: 6, name: 'Zero Routine', price: 2999, cat: 'Casual Shoes', color: 'Burgundy / White', tag: 'Less rules', img: 'product-zero-routine.jpg', sale: true, desc: 'A little louder. A little different. Built for all-day comfort and absolutely no blending in.' },
  { id: 7, name: 'Concrete Club', price: 4599, cat: 'Sneakers', color: 'Chalk / Orange', tag: 'Street tested', img: 'product-concrete-club.jpg', desc: 'Lightweight runner with a visible air unit and a pop of orange. Street tested.' },
  { id: 8, name: 'After Hours', price: 5999, cat: 'Boots', color: 'Tan', tag: 'After dark', img: 'product-after-hours.jpg', desc: 'Sleek city boots for when the sun goes down. Smooth upper, stacked sole, quiet confidence.' }
];

const FALLBACK = 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><rect width="400" height="400" fill="#e4dfd3"/><text x="200" y="210" text-anchor="middle" font-family="Impact,Arial Narrow,sans-serif" font-size="34" fill="#171717" opacity=".55">OFFSCRIPT.</text></svg>');
function imgFallback(img) { if (img.dataset.fb) return; img.dataset.fb = '1'; img.removeAttribute('srcset'); img.src = FALLBACK; }
document.addEventListener('error', e => { if (e.target.tagName === 'IMG') imgFallback(e.target); }, true);

/* ---------- Helpers ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const money = n => '₹' + n.toLocaleString('en-IN');
const byId = id => PRODUCTS.find(p => p.id === Number(id));
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const store = {
  get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage unavailable */ } }
};

/* ---------- State ---------- */
let cart = store.get('os_cart', []).filter(i => byId(i.id) && SIZES.includes(i.size) && i.qty > 0);
let wish = store.get('os_wish', []).filter(byId);
const view = { cat: 'All', sale: false, sort: 'featured' };
let modalSize = null, lastFocus = null, openEl = null;

/* ---------- Toasts ---------- */
function toast(msg) {
  const t = document.createElement('div');
  t.className = 'toast'; t.textContent = msg;
  $('#toasts').append(t);
  setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 320); }, 2600);
}

/* ---------- Layers (drawers, modals, search) ---------- */
function openLayer(el) {
  if (openEl && openEl !== el) closeLayer(true);
  lastFocus = lastFocus || document.activeElement;
  openEl = el;
  el.classList.add('open'); el.setAttribute('aria-hidden', 'false');
  const bd = $('#backdrop');
  if (!el.classList.contains('modal') && !el.classList.contains('search')) { bd.hidden = false; requestAnimationFrame(() => bd.classList.add('show')); }
  document.body.classList.add('lock');
  setTimeout(() => (el.querySelector('input,select,[data-action="close"],.m-close,button') || el).focus({ preventScroll: true }), 60);
}
function closeLayer(keepFocus) {
  if (!openEl) return;
  openEl.classList.remove('open'); openEl.setAttribute('aria-hidden', 'true');
  const bd = $('#backdrop'); bd.classList.remove('show'); setTimeout(() => { if (!openEl || !bd.classList.contains('show')) bd.hidden = true; }, 300);
  document.body.classList.remove('lock');
  openEl = null;
  if (!keepFocus && lastFocus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
  if (!keepFocus) lastFocus = null;
}

/* ---------- Product cards ---------- */
function cardHTML(p) {
  const on = wish.includes(p.id);
  return `<article class="card reveal">
    <div class="im">
      <button class="imgbtn" data-action="open-product" data-id="${p.id}" aria-label="View ${esc(p.name)}"><img src="${IMG + p.img}" alt="${esc(p.name)} — ${esc(p.cat)} in ${esc(p.color)}" loading="lazy" decoding="async" width="624" height="656"></button>
      <span class="tag">${esc(p.tag)}</span>
      <button class="heart ${on ? 'on' : ''}" data-action="wish" data-id="${p.id}" aria-pressed="${on}" aria-label="${on ? 'Remove from' : 'Add to'} wishlist: ${esc(p.name)}"><svg class="ic" ${on ? 'style="fill:var(--coral)"' : ''}><use href="#i-heart"/></svg></button>
      <button class="quick" data-action="quick" data-id="${p.id}" aria-label="Quick add ${esc(p.name)} to bag"><svg class="ic"><use href="#i-plus"/></svg></button>
    </div>
    <div class="meta"><button data-action="open-product" data-id="${p.id}">${esc(p.name)}</button><span>${money(p.price)}</span></div>
    <p class="sub">${esc(p.cat)} · ${esc(p.color)}</p>
  </article>`;
}
const observer = 'IntersectionObserver' in window
  ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); observer.unobserve(e.target); } }), { threshold: .12 })
  : null;
function observeReveals() { $$('.reveal:not(.in)').forEach(el => observer ? observer.observe(el) : el.classList.add('in')); }

function renderStatic() {
  $('#cats').innerHTML = CATEGORIES.map(c => `<button class="cat reveal" data-action="cat" data-cat="${esc(c.name)}"><div class="im"><img src="${IMG + c.img}" alt="${esc(c.alt)}" loading="lazy" decoding="async" width="668" height="336"></div><span class="lb">${esc(c.name)}<svg class="ic"><use href="#i-arrow"/></svg></span></button>`).join('');
  $('#gridFresh').innerHTML = PRODUCTS.slice(0, 4).map(cardHTML).join('');
  $('#gridUsual').innerHTML = PRODUCTS.slice(4).map(cardHTML).join('');
  const chips = ['All', ...CATEGORIES.map(c => c.name), 'Sale'];
  $('#chips').innerHTML = chips.map(c => `<button class="chip" data-action="chip" data-cat="${esc(c)}">${esc(c)}</button>`).join('');
}

/* ---------- Shop: filter + sort ---------- */
function renderShop() {
  let list = PRODUCTS.filter(p => (view.cat === 'All' || p.cat === view.cat) && (!view.sale || p.sale));
  if (view.sort === 'low') list.sort((a, b) => a.price - b.price);
  else if (view.sort === 'high') list.sort((a, b) => b.price - a.price);
  else if (view.sort === 'az') list.sort((a, b) => a.name.localeCompare(b.name));
  $('#gridShop').innerHTML = list.map(cardHTML).join('');
  $('#shopEmpty').hidden = list.length > 0;
  $('#resultCount').textContent = `${list.length} ${list.length === 1 ? 'pair' : 'pairs'}. Endless possibilities.`;
  $('#shopTitle').textContent = view.sale ? 'Good finds. Less spend.' : 'All the good stuff.';
  $$('.chip').forEach(c => { const on = view.sale ? c.dataset.cat === 'Sale' : c.dataset.cat === view.cat; c.classList.toggle('on', on); c.setAttribute('aria-pressed', on); });
  $('#sort').value = view.sort;
  observeReveals();
}
function setFilter(cat, sale, scroll) {
  view.cat = cat; view.sale = !!sale; renderShop();
  if (scroll) $('#shop').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
}

/* ---------- Wishlist ---------- */
function toggleWish(id, btn) {
  id = Number(id);
  const had = wish.includes(id);
  wish = had ? wish.filter(w => w !== id) : [...wish, id];
  store.set('os_wish', wish);
  if (btn && !had) { btn.classList.add('pop'); setTimeout(() => btn.classList.remove('pop'), 500); }
  toast(had ? 'Removed from wishlist' : 'Saved to wishlist');
  syncWish();
}
function syncWish() {
  $$('.heart').forEach(h => {
    const on = wish.includes(Number(h.dataset.id));
    h.classList.toggle('on', on); h.setAttribute('aria-pressed', on);
    h.querySelector('.ic').style.fill = on ? 'var(--coral)' : '';
  });
  const c = $('#wishCount'); c.textContent = wish.length; c.hidden = !wish.length;
  c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump');
  $('#wishBody').innerHTML = wish.length ? wish.map(id => {
    const p = byId(id);
    return `<div class="item"><img src="${IMG + p.img}" alt="${esc(p.name)}"><div>
      <h3>${esc(p.name)} <span class="tot">${money(p.price)}</span></h3><p>${esc(p.cat)} · ${esc(p.color)}</p>
      <select data-wsize="${p.id}" aria-label="Size for ${esc(p.name)}"><option value="">Size (UK)</option>${SIZES.map(s => `<option value="${s}">UK ${s}</option>`).join('')}</select>
      <div><button class="btn btn-dark" style="padding:10px 14px;margin-top:8px" data-action="wadd" data-id="${p.id}">Add to bag</button><button class="rm" data-action="wish" data-id="${p.id}">Remove</button></div></div></div>`;
  }).join('') : `<div class="blank"><p>Nothing saved yet. Tap a heart on any pair.</p><button class="btn btn-dark" data-action="close-go" data-go="#shop">Browse all</button></div>`;
}

/* ---------- Cart ---------- */
const subtotal = () => cart.reduce((s, i) => s + byId(i.id).price * i.qty, 0);
function addToCart(id, size, qty = 1) {
  const found = cart.find(i => i.id === id && i.size === size);
  if (found) found.qty = Math.min(MAX_QTY, found.qty + qty); else cart.push({ id, size, qty });
  saveCart();
}
function saveCart() { store.set('os_cart', cart); syncCart(); }
function syncCart() {
  const n = cart.reduce((s, i) => s + i.qty, 0);
  const c = $('#cartCount'); c.textContent = n; c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump');
  const sub = subtotal(), left = FREE_SHIP - sub;
  const pct = Math.min(100, sub / FREE_SHIP * 100);
  $('#shipMsg').innerHTML = (cart.length && left > 0
    ? `Add <b>${money(left)}</b> more for free shipping`
    : cart.length ? '🎉 <b>Free shipping unlocked.</b>' : `Free shipping on orders ${money(FREE_SHIP)}+`)
    + `<div class="bar ${left <= 0 && cart.length ? 'full' : ''}"><i style="width:${cart.length ? pct : 0}%"></i></div>`;
  $('#cartBody').innerHTML = cart.length ? cart.map(i => {
    const p = byId(i.id), key = `${i.id}|${i.size}`;
    return `<div class="item"><img src="${IMG + p.img}" alt="${esc(p.name)}"><div>
      <h3>${esc(p.name)} <span class="tot">${money(p.price * i.qty)}</span></h3>
      <p>UK ${i.size} · ${esc(p.color)} · ${money(p.price)} each</p>
      <div><span class="qty"><button data-action="dec" data-key="${key}" aria-label="Decrease quantity">−</button><span aria-live="polite">${i.qty}</span><button data-action="inc" data-key="${key}" aria-label="Increase quantity">+</button></span>
      <button class="rm" data-action="rm" data-key="${key}">Remove</button></div></div></div>`;
  }).join('') : `<div class="blank"><p><b>Your bag is empty.</b><br>Go find something that doesn't blend in.</p><button class="btn btn-dark" data-action="close-go" data-go="#shop">Shop all</button></div>`;
  $('#cartFoot').innerHTML = cart.length
    ? `<div class="sum"><span>Subtotal</span><span>${money(sub)}</span></div><p class="note">Shipping ${left <= 0 ? 'is free' : money(SHIP_FEE) + ' (free over ' + money(FREE_SHIP) + ')'} — applied at checkout. Demo store: no real payment.</p><button class="btn btn-lime btn-block" data-action="checkout">Checkout (demo)</button>` : '';
}
function changeQty(key, d) {
  const [id, size] = key.split('|').map(Number);
  const it = cart.find(i => i.id === id && i.size === size); if (!it) return;
  it.qty = Math.min(it.qty + d, MAX_QTY);
  if (it.qty <= 0) cart = cart.filter(i => i !== it);
  saveCart();
}

/* ---------- Product modal ---------- */
function openProduct(id, hint) {
  const p = byId(id); if (!p) return;
  modalSize = null;
  $('#productBox').innerHTML = `<button class="icon-btn m-close" data-action="close" aria-label="Close product details"><svg class="ic"><use href="#i-close"/></svg></button>
    <div class="im"><img src="${IMG + p.img}" alt="${esc(p.name)} — ${esc(p.cat)}"></div>
    <div class="pd"><p class="small-caps">${esc(p.tag)} / Offscript originals</p><h2>${esc(p.name)}</h2>
      <p class="price">${money(p.price)} <small class="note">Inclusive of all taxes</small></p>
      <p class="sub">${esc(p.cat)} · ${esc(p.color)}</p><p>${esc(p.desc)}</p>
      <fieldset class="sizes" id="sizes"><legend>Select size (UK)</legend>${SIZES.map(s => `<button type="button" class="size" data-action="size" data-size="${s}" aria-pressed="false">UK ${s}</button>`).join('')}</fieldset>
      <p class="err-t" id="sizeErr" role="alert">${hint ? 'Pick your size to add this pair.' : ''}</p>
      <button class="btn btn-lime btn-block" data-action="add-modal" data-id="${p.id}">Add to bag</button>
      <p class="note">Free shipping ₹2,999+ / Easy 14-day returns (illustrative)</p></div>`;
  if (hint) $('#sizes').classList.add('err');
  openLayer($('#productModal'));
}

/* ---------- Checkout (demo) ---------- */
function openCheckout() {
  if (!cart.length) return toast('Your bag is empty');
  const sub = subtotal(), ship = sub >= FREE_SHIP ? 0 : SHIP_FEE;
  const lines = cart.map(i => { const p = byId(i.id); return `<div><span>${esc(p.name)} · UK ${i.size} × ${i.qty}</span><span>${money(p.price * i.qty)}</span></div>`; }).join('');
  const field = (id, label, type, ph, ac) => `<label class="f" id="f-${id}">${label}<input name="${id}" type="${type}" placeholder="${ph}" autocomplete="${ac}"><small></small></label>`;
  $('#checkoutBox').innerHTML = `<button class="icon-btn m-close" data-action="close" aria-label="Close checkout"><svg class="ic"><use href="#i-close"/></svg></button>
    <span class="demo">Demo checkout — no real order or payment</span><h2 style="margin-top:12px">Checkout</h2>
    <form class="co" id="coForm" novalidate>
      ${field('name', 'Full name', 'text', 'Ananya Sharma', 'name')}${field('email', 'Email address', 'email', 'you@example.com', 'email')}
      ${field('phone', 'Phone number', 'tel', '98765 43210', 'tel')}${field('address', 'Delivery address', 'text', 'House no., street, city, PIN', 'street-address')}
      <div class="ordsum">${lines}<div><span>Shipping</span><span>${ship ? money(ship) : 'Free'}</span></div><div class="t"><span>Order total</span><span>${money(sub + ship)}</span></div></div>
      <p class="note">No payment details are collected. Submitting saves a demo order in this browser only.</p>
      <button class="btn btn-dark btn-block" type="submit">Place demo order</button></form>`;
  openLayer($('#checkoutModal'));
}
function submitCheckout(form) {
  const v = Object.fromEntries(new FormData(form).entries());
  const phone = String(v.phone || '').replace(/[\s-]/g, '');
  const rules = {
    name: [String(v.name).trim().length >= 2, 'Enter your full name.'],
    email: [/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v.email).trim()), 'Enter a valid email, like you@example.com.'],
    phone: [/^(\+?91)?[6-9]\d{9}$/.test(phone), 'Enter a 10-digit Indian mobile number.'],
    address: [String(v.address).trim().length >= 10, 'Enter your full delivery address.']
  };
  let ok = true;
  Object.entries(rules).forEach(([k, [valid, msg]]) => {
    const f = $('#f-' + k); f.classList.toggle('bad', !valid); $('small', f).textContent = valid ? '' : msg; if (!valid) ok = false;
  });
  if (!ok) { $('.bad input', form)?.focus(); return; }
  const sub = subtotal(), ship = sub >= FREE_SHIP ? 0 : SHIP_FEE;
  const order = {
    orderNumber: 'OS-' + Date.now().toString(36).toUpperCase() + '-' + Math.random().toString(36).slice(2, 5).toUpperCase(),
    placedAt: new Date().toISOString(), demo: true,
    customer: { name: v.name.trim(), email: v.email.trim(), phone, address: v.address.trim() },
    items: cart.map(i => { const p = byId(i.id); return { id: p.id, name: p.name, size: i.size, qty: i.qty, price: p.price }; }),
    shipping: ship, total: sub + ship
  };
  store.set('os_orders', [...store.get('os_orders', []), order]);
  cart = []; saveCart();
  $('#checkoutBox').innerHTML = `<button class="icon-btn m-close" data-action="close" aria-label="Close"><svg class="ic"><use href="#i-close"/></svg></button>
    <span class="demo">Demo order</span><h2 style="margin-top:12px">Order logged. Nice pick.</h2>
    <p class="big">${order.orderNumber}</p>
    <p>Thanks, ${esc(order.customer.name.split(' ')[0])}. Your demo order of ${money(order.total)} is saved in this browser. This is a frontend demo: no real order was placed and nothing will ship.</p>
    <button class="btn btn-dark btn-block" style="margin-top:20px" data-action="close">Keep browsing</button>`;
}

/* ---------- Search ---------- */
function runSearch() {
  const q = $('#searchInput').value.trim().toLowerCase();
  $('#searchClear').hidden = !q;
  const out = $('#searchRes');
  if (!q) { out.innerHTML = '<p class="hint">Try “runner”, “boots” or “tan”.</p>'; return; }
  const words = q.split(/\s+/);
  const hits = PRODUCTS.filter(p => { const hay = `${p.name} ${p.cat} ${p.color} ${p.tag}`.toLowerCase(); return words.every(w => hay.includes(w)); });
  out.innerHTML = hits.length
    ? `<p class="hint">${hits.length} ${hits.length === 1 ? 'result' : 'results'} for “${esc(q)}”</p><div class="grid">${hits.map(cardHTML).join('')}</div>`
    : `<p class="hint"><b>No pairs match “${esc(q)}”.</b> Try a category, colour or shoe name.</p>`;
  $$('.reveal', out).forEach(e => e.classList.add('in'));
}

/* ---------- Newsletter ---------- */
function subscribe(form) {
  const input = $('#email'), msg = $('#newsMsg'), email = input.value.trim().toLowerCase();
  msg.className = 'msg';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { msg.classList.add('err'); msg.textContent = 'Enter a valid email address.'; input.focus(); return; }
  const subs = store.get('os_subs', []);
  if (subs.includes(email)) { msg.classList.add('ok'); msg.textContent = "You're already on the list."; return; }
  store.set('os_subs', [...subs, email]);
  msg.classList.add('ok'); msg.textContent = "You're on the list. (Demo signup, saved on this device.)"; form.reset();
}

/* ---------- Events ---------- */
document.addEventListener('click', e => {
  const nav = e.target.closest('a[data-nav]');
  if (nav) {
    if (nav.hasAttribute('data-sale')) { e.preventDefault(); setFilter('All', true, true); }
    else if (nav.getAttribute('href') === '#shop') setFilter('All', false);
    if (nav.closest('.nav')) { $$('.nav a').forEach(a => a.classList.toggle('active', a === nav)); setMenu(false); }
  }
  const info = e.target.closest('[data-info]');
  if (info) { e.preventDefault(); const [t, b] = info.dataset.info.split('|'); $('#infoBox').innerHTML = `<button class="icon-btn m-close" data-action="close" aria-label="Close"><svg class="ic"><use href="#i-close"/></svg></button><h2>${t}</h2><p style="margin-top:14px"></p>`; $('#infoBox p').innerHTML = b; openLayer($('#infoModal')); return; }
  if (e.target.classList.contains('modal')) return closeLayer();
  if (e.target.id === 'backdrop') return closeLayer();
  const el = e.target.closest('[data-action]'); if (!el) return;
  const { action, id, key, cat } = el.dataset;
  switch (action) {
    case 'toggle-menu': setMenu(!document.body.classList.contains('menu-open')); break;
    case 'open-search': lastFocus = el; openLayer($('#searchPanel')); runSearch(); break;
    case 'clear-search': $('#searchInput').value = ''; runSearch(); $('#searchInput').focus(); break;
    case 'open-wish': lastFocus = el; openLayer($('#wishDrawer')); break;
    case 'open-cart': lastFocus = el; openLayer($('#cartDrawer')); break;
    case 'close': closeLayer(); break;
    case 'close-go': { const t = el.dataset.go; closeLayer(true); lastFocus = null; $(t).scrollIntoView({ behavior: 'smooth' }); break; }
    case 'cat': setFilter(cat, false, true); break;
    case 'chip': cat === 'Sale' ? setFilter('All', true) : setFilter(cat, false); break;
    case 'open-product': lastFocus = lastFocus || el; openProduct(id); break;
    case 'quick': lastFocus = lastFocus || el; openProduct(id, true); toast('Pick a size to add it'); break;
    case 'wish': toggleWish(id, el); break;
    case 'size':
      modalSize = Number(el.dataset.size);
      $$('.size').forEach(b => { const on = b === el; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
      $('#sizes').classList.remove('err'); $('#sizeErr').textContent = ''; break;
    case 'add-modal':
      if (!modalSize) { $('#sizes').classList.add('err'); $('#sizeErr').textContent = 'Pick your size to add this pair.'; return; }
      addToCart(Number(id), modalSize); toast(`${byId(id).name} (UK ${modalSize}) added to bag`);
      el.textContent = 'Added ✓'; closeLayer(true); lastFocus = $('[data-action="open-cart"]'); openLayer($('#cartDrawer')); break;
    case 'wadd': {
      const s = Number($(`[data-wsize="${id}"]`).value);
      if (!s) return toast('Pick a size first');
      addToCart(Number(id), s); toast(`${byId(id).name} (UK ${s}) added to bag`); break;
    }
    case 'inc': changeQty(key, 1); break;
    case 'dec': changeQty(key, -1); break;
    case 'rm': cart = cart.filter(i => `${i.id}|${i.size}` !== key); saveCart(); toast('Removed from bag'); break;
    case 'checkout': openCheckout(); break;
  }
});
document.addEventListener('submit', e => {
  e.preventDefault();
  if (e.target.id === 'coForm') submitCheckout(e.target);
  if (e.target.id === 'newsForm') subscribe(e.target);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { if (openEl) closeLayer(); else setMenu(false); }
  if (e.key === 'Tab' && openEl) {
    const f = $$('button:not([hidden]),input,select,a[href]', openEl).filter(x => x.offsetParent !== null);
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
});
$('#sort').addEventListener('change', e => { view.sort = e.target.value; renderShop(); });
$('#searchInput').addEventListener('input', runSearch);
function setMenu(open) {
  document.body.classList.toggle('menu-open', open);
  const b = $('.menu-btn'); b.setAttribute('aria-expanded', open); b.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
}
matchMedia('(min-width:861px)').addEventListener?.('change', () => setMenu(false));

/* ---------- Init ---------- */
$$('img').forEach(i => { if (i.complete && i.naturalWidth === 0) imgFallback(i); });
renderStatic(); renderShop(); syncWish(); syncCart(); runSearch(); observeReveals();
})();
