/* PlatArte · Tienda en línea. Catálogo, existencias y pedidos vienen del panel (panel/api). Pagos: Mercado Pago. Envíos: Envia.com. */
(() => {
'use strict';
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = n => '$' + Number(n || 0).toLocaleString('es-MX', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const LS = { get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const MESL = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

/* ---------- Datos del negocio (el panel los actualiza: Ajustes → Datos del negocio) ---------- */
const D = { negocio: 'PlatArte', telefono: '7711365961', correo: 'platartecosmos@gmail.com', direccion: 'Carpa artesanal, Plaza Independencia, Centro, Pachuca de Soto, Hgo.',
  instagram: 'plateria_cosmos', tiktok: 'punto925cosmos', facebook: 'https://www.facebook.com/share/1HC8Nanb4u/', whatsapp_canal: 'https://whatsapp.com/channel/0029VaNSpxMADTOFzNaqpl0l', nosotros: '' };
const waNum = () => '52' + String(D.telefono).replace(/\D/g, '').slice(-10);
const wa = t => 'https://wa.me/' + waNum() + (t ? '?text=' + encodeURIComponent(t) : '');
const ICO = {
  ig: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>',
  tt: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M16.6 5.8A4.3 4.3 0 0 1 15.5 3h-3.1v12.4a2.6 2.6 0 1 1-2.6-2.6c.3 0 .5 0 .8.1V9.7a5.7 5.7 0 1 0 4.9 5.7V9a7.3 7.3 0 0 0 4.3 1.4V7.3a4.3 4.3 0 0 1-3.2-1.5z"/></svg>',
  fb: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M14 8V6.5c0-.7.5-1 1-1h2V2h-3a4 4 0 0 0-4 4v2H8v3.5h2V22h4V11.5h2.7L17 8z"/></svg>',
  wa: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2z"/></svg>'
};
function pintarDatos() {
  $('#lWa').href = wa('Hola PlatArte, me interesa una pieza'); $('#lWa').textContent = 'WhatsApp ' + String(D.telefono).replace(/\D/g, '').slice(-10).replace(/(\d{2})(\d{4})(\d{4})/, '$1 $2 $3');
  $('#lMail').href = 'mailto:' + D.correo; $('#lMail').textContent = D.correo; $('#lDir').textContent = D.direccion; $('#fwa').href = wa('Hola PlatArte 👋');
  $('#redes').innerHTML = [D.instagram && ['https://www.instagram.com/' + D.instagram + '/', ICO.ig, 'Instagram'], D.tiktok && ['https://www.tiktok.com/@' + D.tiktok, ICO.tt, 'TikTok'], D.facebook && [D.facebook, ICO.fb, 'Facebook'], D.whatsapp_canal && [D.whatsapp_canal, ICO.wa, 'Canal de WhatsApp']]
    .filter(Boolean).map(([u, i, t]) => '<a href="' + esc(u) + '" target="_blank" rel="noopener" aria-label="' + t + '">' + i + '</a>').join('');
  if (D.nosotros) $('#nosTxt').textContent = D.nosotros;
  $('#anio').textContent = new Date().getFullYear();
}

/* ---------- Catálogo (formato del panel: id,n,c,o,v,i,d; v = [ops..., precio, precio_anterior, existencia, foto]) ---------- */
const IMG = window.MK_IMG || '';
const im = f => IMG + f + '.webp';
const P = (window.MK_P || []).map((p, idx) => {
  const no = Math.max(1, (p.o || []).length);
  const vs = p.v.map(v => ({ o: (p.o || []).length ? v.slice(0, no).map(String) : [], price: +v[no], before: +v[no + 1], stock: +v[no + 2], img: +v[no + 3] || 0 }));
  const disp = vs.filter(v => v.stock > 0), pr = (disp.length ? disp : vs).map(v => v.price);
  return { ...p, idx, vs, min: Math.min(...pr), max: Math.max(...pr), avail: disp.length > 0, low: disp.length > 0 && disp.reduce((a, v) => a + v.stock, 0) <= 2, k: norm(p.n + ' ' + p.c + ' ' + (p.d || '') + ' ' + vs.map(v => v.o.join(' ')).join(' ')) };
});
const CATS = [...new Set(P.map(p => p.c).filter(Boolean))];
const F = { cat: '', q: '', sort: '' }; let shown = 12;
function lista() {
  const w = norm(F.q).split(/\s+/).filter(Boolean);
  const a = P.filter(p => (!F.cat || p.c === F.cat) && w.every(x => p.k.includes(x)));
  if (F.sort === 'pa') a.sort((x, y) => x.min - y.min); else if (F.sort === 'pd') a.sort((x, y) => y.min - x.min); else if (F.sort === 'az') a.sort((x, y) => x.n.localeCompare(y.n, 'es'));
  else a.sort((x, y) => (y.avail - x.avail) || (x.idx - y.idx));
  return a;
}
function tarjeta(p) {
  const v0 = p.vs.find(v => v.stock > 0) || p.vs[0];
  return '<article class="pc" data-open="' + esc(p.id) + '" tabindex="0" role="button" aria-label="Ver ' + esc(p.n) + '"><div class="ph"><img src="' + esc(im(p.i[0])) + '" alt="' + esc(p.n) + '" loading="lazy">' +
    (!p.avail ? '<span class="tg x">Agotado</span>' : p.low ? '<span class="tg w">Últimas piezas</span>' : v0.before > v0.price ? '<span class="tg">Oferta</span>' : '') + '</div>' +
    '<div class="bd"><span class="c">' + esc(p.c) + '</span><h3>' + esc(p.n) + '</h3><div class="pr">' + (p.min !== p.max ? 'Desde ' : '') + money(p.min) + (v0.before > v0.price && p.min === p.max ? '<s>' + money(v0.before) + '</s>' : '') + '</div></div></article>';
}
function pintarTienda() {
  $('#cats').innerHTML = CATS.length > 1 ? ['', ...CATS].map(c => '<button class="' + (F.cat === c ? 'on' : '') + '" data-cat="' + esc(c) + '">' + (c ? esc(c) : 'Todo') + '</button>').join('') : '';
  const a = lista(), g = $('#grid');
  if (!P.length) {
    $('.bar').style.display = 'none';
    g.innerHTML = '<div class="vacio"><img src="img/colibri.webp" alt=""><h3>Nuestra colección llega muy pronto</h3><p>Estamos fotografiando cada pieza para subirla aquí. Mientras tanto, visítanos en la Plaza Independencia o pídenos fotos y precios por WhatsApp.</p><a class="btn wa" href="' + esc(wa('Hola PlatArte, ¿me pueden mandar fotos y precios de sus piezas?')) + '" target="_blank" rel="noopener">Pedir catálogo por WhatsApp</a></div>';
    $('#mas').hidden = true; return;
  }
  g.innerHTML = a.length ? a.slice(0, shown).map(tarjeta).join('') : '<div class="vacio"><h3>Sin resultados</h3><p>Prueba con otra búsqueda o elige otra categoría.</p></div>';
  $('#mas').hidden = a.length <= shown;
}

/* ---------- Overlays ---------- */
let pila = [];
function abrir(id) { $('#' + id).hidden = false; pila.push(id); document.body.style.overflow = 'hidden'; }
function cerrar(id) { const e = $('#' + id); if (!e || e.hidden) return; e.hidden = true; pila = pila.filter(x => x !== id); if (!pila.length) document.body.style.overflow = ''; }
let tT; function toast(h) { const t = $('#toast'); t.innerHTML = h; t.classList.add('on'); clearTimeout(tT); tT = setTimeout(() => t.classList.remove('on'), 3800); }

/* ---------- Producto ---------- */
let cur = null;
function varianteSel() { return cur.p.vs.find(v => v.o.every((x, i) => x === cur.sel[i])) || null; }
function abrirProducto(id) {
  const p = P.find(x => String(x.id) === String(id)); if (!p) return;
  const v0 = p.vs.find(v => v.stock > 0) || p.vs[0];
  cur = { p, sel: v0.o.slice(), qty: 1, img: v0.img || 0 };
  pintarProducto(); abrir('pm');
}
function pintarProducto() {
  const { p } = cur, v = varianteSel(), ok = v && v.stock > 0;
  const opciones = (p.o || []).map((nom, i) => '<div class="opt"><b>' + esc(nom) + '</b><div class="chips">' + [...new Set(p.vs.map(x => x.o[i]))].map(val => {
    const posible = p.vs.some(x => x.o[i] === val && x.stock > 0 && x.o.every((y, j) => j === i || j > i || y === cur.sel[j]));
    return '<button data-opt="' + i + '" data-val="' + esc(val) + '" class="' + (cur.sel[i] === val ? 'on' : '') + '"' + (posible ? '' : ' title="Agotado"') + '>' + esc(val) + '</button>';
  }).join('') + '</div></div>').join('');
  $('#pmIn').innerHTML = '<div class="pm"><div class="gal"><img src="' + esc(im(p.i[cur.img] || p.i[0])) + '" alt="' + esc(p.n) + '">' + (p.i.length > 1 ? '<div class="thumbs">' + p.i.map((f, i) => '<img src="' + esc(im(f)) + '" alt="" data-img="' + i + '" class="' + (i === cur.img ? 'on' : '') + '">').join('') + '</div>' : '') + '</div>' +
    '<div class="inf"><span class="eyebrow">' + esc(p.c) + '</span><h2>' + esc(p.n) + '</h2><div class="price">' + money(v ? v.price : p.min) + (v && v.before > v.price ? '<s>' + money(v.before) + '</s>' : '') + '</div>' + opciones +
    (ok ? '<div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap"><div class="qty"><button data-q="-1" aria-label="Menos">−</button><b>' + cur.qty + '</b><button data-q="1" aria-label="Más">+</button></div><button class="btn" data-add style="flex:1">Agregar al carrito</button></div>' + (v.stock <= 2 ? '<small style="color:var(--co);font-weight:600">' + (v.stock === 1 ? 'Última pieza disponible' : 'Solo quedan ' + v.stock + ' piezas') + '</small>' : '')
      : '<div><button class="btn" disabled style="width:100%">Agotado</button><p style="font-size:13.5px;color:var(--mut)">Muchas piezas se pueden hacer sobre pedido.</p></div>') +
    '<a class="btn wa" target="_blank" rel="noopener" href="' + esc(wa('Hola PlatArte, me interesa: ' + p.n + (v && v.o.length ? ' (' + v.o.join(' · ') + ')' : '') + '. ' + location.origin + location.pathname + '#p-' + p.id)) + '">Preguntar por WhatsApp</a>' +
    (p.d ? '<div class="desc">' + esc(p.d) + '</div>' : '') + '<p style="font-size:13px;color:var(--mut);margin:0">Envío a todo México o recoge sin costo en la Plaza Independencia, Pachuca.</p></div></div>';
}
$('#pm').addEventListener('click', e => {
  const t = e.target;
  if (t === $('#pm') || t.closest('[data-close]')) return cerrar('pm');
  const o = t.closest('[data-opt]');
  if (o) { const i = +o.dataset.opt; cur.sel[i] = o.dataset.val; if (!varianteSel()) { const alt = cur.p.vs.find(v => v.o[i] === o.dataset.val && v.stock > 0) || cur.p.vs.find(v => v.o[i] === o.dataset.val); if (alt) cur.sel = alt.o.slice(); } const v = varianteSel(); if (v && v.img) cur.img = v.img; cur.qty = 1; return pintarProducto(); }
  const th = t.closest('[data-img]'); if (th) { cur.img = +th.dataset.img; return pintarProducto(); }
  const q = t.closest('[data-q]'); if (q) { const v = varianteSel(); cur.qty = Math.max(1, Math.min(v ? v.stock : 1, cur.qty + +q.dataset.q)); return pintarProducto(); }
  if (t.closest('[data-add]')) {
    const v = varianteSel(); if (!v) return; const p = cur.p, opts = v.o.join(' · ');
    const key = p.id + '|' + opts, ya = cart.find(c => c.key === key), cant = (ya ? ya.qty : 0) + cur.qty;
    if (cant > v.stock) return toast('<span>Solo hay ' + v.stock + ' disponibles de esta pieza.</span>');
    if (ya) ya.qty = cant; else cart.push({ key, id: p.id, n: p.n, opts, price: v.price, qty: cur.qty, img: im(p.i[v.img] || p.i[0]), max: v.stock });
    guardarCarrito(); cerrar('pm');
    toast('<img src="' + esc(im(p.i[v.img] || p.i[0])) + '" alt=""><span><b>Agregado:</b> ' + esc(p.n) + '</span><button data-carrito>Ver carrito</button>');
  }
});

/* ---------- Carrito, envío y pago ---------- */
const API = 'panel/api/';
const newSid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
let sid = LS.get('pt_sid', '') || newSid(); LS.set('pt_sid', sid);
let cart = LS.get('pt_cart', []).filter(c => P.some(p => String(p.id) === String(c.id)));
const CU = LS.get('pt_cli', {}); let ent = CU.ent || 'tienda', nom = CU.n || '', mail = CU.m || '', tel = CU.t || '', cp = CU.cp || '', dir = CU.d || '';
const SH = { key: '', loading: false, rates: [], sel: '', demo: false, destino: '', err: '' };
const sub = () => cart.reduce((a, c) => a + c.price * c.qty, 0);
const telOk = () => String(tel).replace(/\D/g, '').length === 10, mailOk = () => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(mail.trim()), cpOk = () => /^\d{5}$/.test(cp);
const envioSel = () => ent === 'envio' ? SH.rates.find(r => r.id === SH.sel) || null : null;
const items = () => cart.map(c => ({ key: c.key, id: c.id, n: c.n, opts: c.opts, price: c.price, qty: c.qty }));
const pjson = (url, data) => fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }).then(r => r.json()).catch(() => ({ ok: false, error: 'red' }));
function guardarCli() { LS.set('pt_cli', { ent, n: nom, m: mail, t: tel, cp, d: dir }); }
function guardarCarrito() { LS.set('pt_cart', cart); contador(); if (!$('#cart').hidden) pintarCarrito(); sincronizar(); }
function contador() { const n = cart.reduce((a, c) => a + c.qty, 0); $$('[data-count]').forEach(b => { b.textContent = n; b.classList.toggle('on', n > 0); }); }
let syT; function sincronizar() { clearTimeout(syT); syT = setTimeout(() => { if (!cart.length || !telOk()) return; pjson(API + 'carrito.php', { sid, nombre: nom.trim(), whatsapp: '52' + tel.replace(/\D/g, '').slice(-10), items: items(), subtotal: sub() }); }, 1500); }
function pintarCarrito() {
  if (!cart.length) { $('#cartBd').innerHTML = '<div style="text-align:center;padding:50px 10px"><img src="img/colibri.webp" alt="" style="width:110px;margin:0 auto 10px;opacity:.85"><p style="font:600 24px var(--fd);margin:0">Tu carrito está vacío</p><p style="color:var(--mut)">Elige una pieza de la colección.</p><button class="btn ghost" data-close>Ver colección</button></div>'; $('#cartFt').innerHTML = ''; return; }
  $('#cartBd').innerHTML = cart.map((c, i) => '<div class="ci" data-i="' + i + '"><img src="' + esc(c.img) + '" alt=""><div><b>' + esc(c.n) + '</b>' + (c.opts ? '<small>' + esc(c.opts) + '</small>' : '') + '<small>' + money(c.price) + '</small></div><div style="text-align:right"><div class="qty"><button data-cq="-1" aria-label="Menos">−</button><b>' + c.qty + '</b><button data-cq="1" aria-label="Más">+</button></div></div></div>').join('') +
    '<div class="fm"><span class="eyebrow" style="margin-top:6px">Entrega</span><div class="seg"><button data-ent="tienda" class="' + (ent === 'tienda' ? 'on' : '') + '"><b>Recoger en Pachuca</b>Gratis, en la carpa de Plaza Independencia</button><button data-ent="envio" class="' + (ent === 'envio' ? 'on' : '') + '"><b>Envío a domicilio</b>A todo México por paquetería</button></div>' +
    '<label>Nombre completo<input id="cNom" autocomplete="name" value="' + esc(nom) + '"></label><label>Correo (te mandamos la confirmación)<input id="cMail" type="email" autocomplete="email" value="' + esc(mail) + '"></label><label>WhatsApp (10 dígitos)<input id="cTel" inputmode="tel" autocomplete="tel" value="' + esc(tel) + '"></label>' +
    (ent === 'envio' ? '<label>Código postal<input id="cCp" inputmode="numeric" maxlength="5" autocomplete="postal-code" value="' + esc(cp) + '"></label><label>Dirección completa (calle, número, colonia, ciudad, referencias)<textarea id="cDir" rows="2" autocomplete="street-address">' + esc(dir) + '</textarea></label><div id="ship"></div>' : '') + '</div>';
  pintarTotales(); if (ent === 'envio') cotizar();
}
function pintarEnvio() {
  const b = $('#ship'); if (!b) return;
  if (!cpOk()) b.innerHTML = '<p class="sh-msg">Escribe tu código postal para ver paqueterías y precios.</p>';
  else if (SH.loading) b.innerHTML = '<p class="sh-msg">Cotizando paqueterías…</p>';
  else if (SH.err) b.innerHTML = '<p class="sh-msg">' + (SH.err === 'sin_tarifas' ? 'No encontramos paqueterías para ese código postal. Pide por WhatsApp y te cotizamos.' : 'No pudimos cotizar el envío ahora. Puedes pedir por WhatsApp.') + '</p>';
  else b.innerHTML = (SH.destino ? '<p class="sh-msg">Envío a ' + esc(SH.destino) + '</p>' : '') + SH.rates.map(r => '<label class="sh-opt"><input type="radio" name="ship" value="' + esc(r.id) + '"' + (r.id === SH.sel ? ' checked' : '') + '><span><b>' + esc(r.desc) + '</b><small>' + esc(r.dias || '') + '</small></span><strong>' + money(r.precio) + '</strong></label>').join('') + (SH.demo ? '<p class="sh-msg">Tarifas de ejemplo: las reales se activan al conectar Envia.com.</p>' : '');
}
function pintarTotales() {
  if (!cart.length) return;
  const s = envioSel(), t = sub() + (s ? s.precio : 0);
  $('#cartFt').innerHTML = '<div class="tot"><span>Subtotal</span><span>' + money(sub()) + '</span></div><div class="tot"><span>' + (ent === 'envio' ? 'Envío' : 'Entrega') + '</span><span>' + (ent === 'envio' ? (s ? money(s.precio) : 'Elige paquetería') : 'Gratis') + '</span></div><div class="tot big"><span>Total</span><span>' + money(t) + ' MXN</span></div>' +
    '<button class="btn" data-pagar style="width:100%;margin-top:12px">Pagar con tarjeta, OXXO o transferencia</button><button class="btn wa" data-pedirwa style="width:100%;margin-top:8px">Pedir por WhatsApp</button><p style="font-size:12px;color:var(--mut);text-align:center;margin:8px 0 0">Pago seguro con Mercado Pago</p>';
  pintarEnvio();
}
let qT; function cotizar() {
  clearTimeout(qT); if (!cpOk() || !cart.length) return pintarEnvio();
  const key = cp + '|' + cart.map(c => c.id + 'x' + c.qty).join(',');
  if (key === SH.key && (SH.rates.length || SH.loading)) return pintarEnvio();
  qT = setTimeout(() => { SH.key = key; SH.loading = true; SH.err = ''; pintarEnvio();
    pjson('pagos/envio.php', { cp, items: items() }).then(r => { if (SH.key !== key) return; SH.loading = false;
      if (r && r.ok) { SH.rates = r.tarifas || []; SH.demo = !!r.demo; SH.destino = r.destino || ''; if (!SH.rates.some(x => x.id === SH.sel)) SH.sel = SH.rates[0] ? SH.rates[0].id : ''; }
      else { SH.rates = []; SH.sel = ''; SH.err = (r && r.error) || 'red'; SH.key = ''; }
      pintarTotales(); }); }, 400);
}
function faltan() {
  const f = (id, m) => { const i = $(id); if (i) { i.focus(); i.style.borderColor = '#d33'; } toast('<span>' + m + '</span>'); return true; };
  if (!nom.trim()) return f('#cNom', 'Escribe tu nombre');
  if (!mailOk()) return f('#cMail', 'Escribe tu correo para mandarte la confirmación');
  if (!telOk()) return f('#cTel', 'Escribe tu WhatsApp a 10 dígitos');
  if (ent === 'envio') { if (!cpOk()) return f('#cCp', 'Escribe tu código postal'); if (!dir.trim()) return f('#cDir', 'Escribe tu dirección completa'); if (!envioSel()) return f(null, 'Elige una paquetería'); }
  return false;
}
const pedido = o => pjson(API + 'pedido.php', Object.assign({ origen: 'carrito', sid, nombre: nom.trim(), email: mail.trim(), whatsapp: '52' + tel.replace(/\D/g, '').slice(-10), entrega: ent, cp: ent === 'envio' ? cp : '', items: items(), subtotal: sub(), notas: '' }, o));
const ERR = { email: 'Revisa tu correo: parece que tiene un error.', pagos_no_configurados: 'El pago en línea se activa muy pronto. Mientras, pide por WhatsApp y te mandamos tu liga de pago.', envios_no_configurados: 'Las tarifas reales de envío se activan muy pronto. Mientras, pide por WhatsApp.', agotado: 'Una de tus piezas se acaba de agotar. Revisa tu carrito.', tarifa_cambio: 'El precio del envío cambió. Revisa la paquetería y vuelve a intentar.' };
function pagar(btn) {
  if (faltan()) return;
  btn.disabled = true; const lbl = btn.textContent; btn.textContent = 'Conectando con Mercado Pago…'; const s = envioSel();
  pjson('pagos/checkout.php', { sid, nombre: nom.trim(), email: mail.trim(), whatsapp: '52' + tel.replace(/\D/g, '').slice(-10), entrega: ent, cp, direccion: dir.trim(), envio: s ? s.id : '', items: items() }).then(async r => {
    if (r && r.ok && r.url) { await pedido({ metodo: 'mercadopago', direccion: dir.trim(), envio: s ? { id: s.id, desc: s.desc, precio: s.precio } : null, notas: 'Pago en línea en proceso' }); LS.set('pt_pay_sid', sid); location.href = r.url; }
    else { btn.disabled = false; btn.textContent = lbl; toast('<span>' + esc(ERR[r && r.error] || 'No pudimos abrir el pago. Intenta de nuevo o pide por WhatsApp.') + '</span>'); }
  });
}
async function pedirWA(btn) {
  if (faltan()) return;
  btn.disabled = true; const s = envioSel();
  const r = await pedido({ metodo: 'whatsapp', direccion: dir.trim(), envio: s ? { id: s.id, desc: s.desc, precio: s.precio } : null });
  const folio = r && r.ok ? r.folio : '';
  const txt = 'Hola PlatArte, quiero hacer este pedido' + (folio ? ' (folio ' + folio + ')' : '') + ':\n' + cart.map(c => '• ' + c.qty + ' × ' + c.n + (c.opts ? ' (' + c.opts + ')' : '') + ' — ' + money(c.price * c.qty)).join('\n') +
    '\nSubtotal: ' + money(sub()) + (ent === 'envio' ? '\nEnvío: ' + (s ? s.desc + ' ' + money(s.precio) : 'por cotizar') + '\nCP ' + cp + ' · ' + dir.trim() : '\nRecojo en la Plaza Independencia, Pachuca') + '\nNombre: ' + nom.trim();
  window.open(wa(txt), '_blank', 'noopener');
  cart = []; sid = newSid(); LS.set('pt_sid', sid); guardarCarrito(); cerrar('cart'); btn.disabled = false;
  toast('<span><b>¡Pedido enviado!</b> Te respondemos por WhatsApp para confirmar.</span>');
}
$('#cart').addEventListener('click', e => {
  const t = e.target;
  if (t === $('#cart') || t.closest('[data-close]')) return cerrar('cart');
  const q = t.closest('[data-cq]'); if (q) { const i = +t.closest('[data-i]').dataset.i, c = cart[i]; c.qty += +q.dataset.cq; if (c.qty > (c.max || 99)) { c.qty = c.max; toast('<span>Solo hay ' + c.max + ' disponibles.</span>'); } if (c.qty < 1) cart.splice(i, 1); return guardarCarrito(); }
  const en = t.closest('[data-ent]'); if (en) { ent = en.dataset.ent; guardarCli(); return pintarCarrito(); }
  if (t.closest('[data-pagar]')) return pagar(t.closest('[data-pagar]'));
  if (t.closest('[data-pedirwa]')) return pedirWA(t.closest('[data-pedirwa]'));
});
$('#cart').addEventListener('input', e => {
  const t = e.target; t.style.borderColor = '';
  if (t.id === 'cNom') nom = t.value; else if (t.id === 'cMail') mail = t.value; else if (t.id === 'cTel') { tel = t.value; sincronizar(); } else if (t.id === 'cDir') dir = t.value;
  else if (t.id === 'cCp') { cp = t.value.replace(/\D/g, '').slice(0, 5); t.value = cp; cotizar(); }
  guardarCli();
});
$('#cart').addEventListener('change', e => { if (e.target.name === 'ship') { SH.sel = e.target.value; pintarTotales(); } });
(function regresoPago() {
  const q = new URLSearchParams(location.search).get('pago'); if (!q) return;
  history.replaceState(null, '', location.pathname + location.hash);
  if (q === 'ok') { cart = []; LS.set('pt_cart', cart); sid = newSid(); LS.set('pt_sid', sid); setTimeout(() => toast('<img src="img/colibri.webp" alt=""><span><b>¡Pago recibido!</b> Gracias por tu compra. Te escribimos para confirmar tu pedido.</span>'), 600); }
  else if (q === 'pendiente') setTimeout(() => toast('<span><b>Tu pago está pendiente.</b> En cuanto se acredite te confirmamos.</span>'), 600);
  else setTimeout(() => toast('<span>El pago no se completó. Tu carrito sigue aquí para intentarlo de nuevo.</span>'), 600);
})();

/* ---------- Ferias y eventos ---------- */
function pintarEventos(l) {
  const box = $('#eventos');
  if (!l.length) { box.innerHTML = '<div class="card"><h3 style="font-size:22px">Muy pronto anunciamos nuevas fechas</h3><p>Síguenos en Instagram y TikTok para enterarte de las ferias y eventos a los que vamos.</p><p><a href="https://www.instagram.com/' + esc(D.instagram) + '/" target="_blank" rel="noopener" style="color:var(--tq);font-weight:600">@' + esc(D.instagram) + ' →</a></p></div>'; return; }
  box.innerHTML = l.map(e => { const a = new Date(e.fecha_inicio + 'T12:00:00'), b = new Date(e.fecha_fin + 'T12:00:00'); const mismo = e.fecha_inicio === e.fecha_fin;
    const fechas = mismo ? a.getDate() + ' de ' + MESL[a.getMonth()] : (a.getMonth() === b.getMonth() ? a.getDate() + ' al ' + b.getDate() + ' de ' + MESL[b.getMonth()] : a.getDate() + ' de ' + MESL[a.getMonth()] + ' al ' + b.getDate() + ' de ' + MESL[b.getMonth()]);
    return '<article class="ev"><div class="f"><b>' + a.getDate() + '</b><span>' + MESES[a.getMonth()] + '</span></div><div><h4>' + esc(e.titulo) + '</h4><p>' + esc(fechas) + (e.horario ? ' · ' + esc(e.horario) : '') + '</p><p>' + esc([e.lugar, e.direccion, e.ciudad].filter(Boolean).join(', ')) + '</p>' + (e.descripcion ? '<p>' + esc(e.descripcion) + '</p>' : '') +
      '<p><a href="' + esc(e.mapa_url || 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent([e.lugar, e.direccion, e.ciudad].filter(Boolean).join(', '))) + '" target="_blank" rel="noopener">Cómo llegar →</a></p></div>' + (e.foto ? '<img src="' + esc(e.foto) + '" alt="" loading="lazy">' : '') + '</article>'; }).join('');
}

/* ---------- Información (envíos, cambios, cuidados, privacidad) ---------- */
const INFO = {
  envios: ['Envíos y entregas', () => '<h4>Recoger en Pachuca</h4><p>Sin costo en nuestra carpa de la Plaza Independencia. Te avisamos por WhatsApp cuando tu pedido esté listo.</p><h4>Envíos a todo México</h4><p>Enviamos por paquetería. El costo y el tiempo de entrega se calculan con tu código postal al hacer tu pedido. Cuando lo enviemos, te mandamos el número de guía por correo para que lo rastrees.</p><h4>Tiempos</h4><p>Preparamos tu pedido en 1 a 3 días hábiles después de confirmar el pago. Las piezas sobre pedido pueden tardar más; te lo decimos antes de cobrar.</p>'],
  cambios: ['Cambios y devoluciones', () => '<p>Queremos que ames tu pieza. Si llegó dañada o no es la que pediste, escríbenos por WhatsApp dentro de los 7 días siguientes a recibirla, con fotos de la pieza y su empaque.</p><p>Revisamos cada caso y te ofrecemos cambio por la misma pieza, por otra de valor similar o la devolución de tu dinero. Las piezas hechas sobre pedido o personalizadas no tienen cambio, salvo defecto de fabricación.</p><p>WhatsApp: <a href="' + esc(wa()) + '" target="_blank" rel="noopener">' + esc(D.telefono) + '</a></p>'],
  cuidados: ['Cuidado de tus joyas', () => '<ul><li>Guárdalas por separado, en una bolsita o cajita, para que no se rayen.</li><li>Quítatelas para bañarte, nadar, hacer ejercicio o limpiar con químicos.</li><li>Ponte perfume y cremas antes de tus joyas, no después.</li><li>Límpialas con un paño suave y seco. La plata se oscurece con el tiempo; un paño para plata le devuelve el brillo.</li><li>Las piezas con pedrería y esmalte no deben tallarse ni mojarse por mucho tiempo.</li></ul>'],
  privacidad: ['Aviso de privacidad', () => '<p><b>' + esc(D.negocio) + '</b>, con domicilio en ' + esc(D.direccion) + ', es responsable del uso y protección de tus datos personales.</p><h4>Para qué usamos tus datos</h4><p>Usamos tu nombre, correo, teléfono y dirección para procesar y entregar tus pedidos, enviarte la confirmación y el seguimiento de tu compra, y atender dudas, cambios o devoluciones. No vendemos ni compartimos tus datos con terceros, salvo con la paquetería y la plataforma de pagos que procesan tu pedido.</p><h4>Pagos</h4><p>Los pagos se hacen en Mercado Pago. Nosotros no vemos ni guardamos los datos de tu tarjeta.</p><h4>Tus derechos</h4><p>Puedes pedir acceder, corregir o borrar tus datos, u oponerte a su uso, escribiendo a <a href="mailto:' + esc(D.correo) + '">' + esc(D.correo) + '</a>.</p><p style="font-size:12.5px">Última actualización: diciembre de 2026.</p>']
};
function abrirInfo(k) { const x = INFO[k]; if (!x) return; $('#infoT').textContent = x[0]; $('#infoB').innerHTML = x[1](); abrir('info'); }
$('#info').addEventListener('click', e => { if (e.target === $('#info') || e.target.closest('[data-close]')) cerrar('info'); });

/* ---------- Eventos globales ---------- */
document.addEventListener('click', e => {
  const t = e.target;
  const op = t.closest('[data-open]'); if (op && !t.closest('.ov')) { abrirProducto(op.dataset.open); return; }
  if (t.closest('[data-carrito]')) { e.preventDefault(); $('#toast').classList.remove('on'); pintarCarrito(); abrir('cart'); return; }
  const c = t.closest('[data-cat]'); if (c) { F.cat = c.dataset.cat; shown = 12; pintarTienda(); return; }
  const inf = t.closest('[data-info]'); if (inf) { e.preventDefault(); abrirInfo(inf.dataset.info); return; }
  if (t.closest('[data-menu]')) { $('#nav').classList.toggle('open'); return; }
  if (t.closest('#nav a')) $('#nav').classList.remove('open');
  if (t.closest('[data-buscar]')) { if (!P.length) return toast('<span>La colección llega muy pronto.</span>'); location.hash = '#coleccion'; setTimeout(() => $('#q').focus(), 350); }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && pila.length) cerrar(pila[pila.length - 1]); if (e.key === 'Enter' && e.target.matches('.pc')) abrirProducto(e.target.dataset.open); });
$('#q').addEventListener('input', e => { F.q = e.target.value; shown = 12; pintarTienda(); });
$('#orden').addEventListener('change', e => { F.sort = e.target.value; pintarTienda(); });
$('#mas').addEventListener('click', () => { shown += 12; pintarTienda(); });

pintarDatos(); pintarTienda(); contador(); pintarEventos([]);
fetch(API + 'sitio.php').then(r => r.json()).then(j => { if (j && j.datos) { Object.assign(D, Object.fromEntries(Object.entries(j.datos).filter(([, v]) => v))); pintarDatos(); } pintarEventos((j && j.eventos) || []); }).catch(() => {});
const m = location.hash.match(/^#p-(.+)$/); if (m) abrirProducto(decodeURIComponent(m[1]));
})();
