/* =========================================================
   VRO Transportes · «Ruta Viva»
   Sin dependencias. Todo el contenido es visible por defecto:
   los estados ocultos solo existen bajo la clase .js y siempre
   tienen respaldo (observador + geometría + temporizador).
   ========================================================= */

// Número de WhatsApp (México, con lada 52). Única fuente de verdad.
// Si se deja vacío, los botones y el envío de WhatsApp se ocultan.
const WHATSAPP_NUMBER = "525513616967";

(function () {
  'use strict';
  window.__vro = true;

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const root = document.documentElement;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => 1 - Math.pow(1 - t, 3);
  const rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = window.matchMedia('(pointer:fine)').matches;
  const desk = () => window.innerWidth >= 900;
  if (rm) root.classList.add('rm');

  /* ---------- WhatsApp ---------- */
  const waUrl = msg => 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(msg);
  function initWA() {
    const ok = !!WHATSAPP_NUMBER;
    $$('[data-wa]').forEach(a => {
      if (!ok) { a.hidden = true; return; }
      a.href = waUrl(a.dataset.wa);
      a.target = '_blank';
      a.rel = 'noopener';
    });
    $$('[data-tel]').forEach(a => {
      if (ok) a.href = 'tel:+' + WHATSAPP_NUMBER; else a.removeAttribute('href');
    });
    if (!ok) {
      const f = $('#waFlot'); if (f) f.classList.add('oculto');
      const e = $('#enviar'); if (e) e.hidden = true;
    }
  }

  /* ---------- Texto dividido ---------- */
  let letraIdx = 0;
  function splitLetras(el) {
    const txt = el.textContent;
    el.textContent = '';
    el.setAttribute('aria-hidden', 'true');
    txt.split(/(\s+)/).forEach(parte => {
      if (!parte) return;
      if (/^\s+$/.test(parte)) { el.appendChild(document.createTextNode(' ')); return; }
      const w = document.createElement('span');
      w.className = 'w';
      Array.from(parte).forEach(ch => {
        const l = document.createElement('span');
        l.className = 'l';
        l.style.setProperty('--i', letraIdx++);
        l.textContent = ch;
        w.appendChild(l);
      });
      el.appendChild(w);
    });
  }
  function splitPalabras(el) {
    const txt = el.textContent.trim();
    el.textContent = '';
    const out = [];
    txt.split(/\s+/).forEach((p, i, arr) => {
      const s = document.createElement('span');
      s.className = 'pal';
      s.textContent = p;
      if (!rm) s.style.opacity = '.15';
      el.appendChild(s);
      if (i < arr.length - 1) el.appendChild(document.createTextNode(' '));
      out.push(s);
    });
    return out;
  }

  /* ---------- Cargador ---------- */
  let cargaHecha = false;
  function listo() {
    if (cargaHecha) return;
    cargaHecha = true;
    root.classList.add('listo');
    document.body.classList.remove('bloq');
    const c = $('#cargador');
    if (c) {
      c.classList.add('salida');
      setTimeout(() => c.classList.add('fuera'), 900);
    }
  }
  function cargador() {
    const c = $('#cargador');
    if (!c) { listo(); return; }
    document.body.classList.add('bloq');
    const arco = $('#cgArco'), pct = $('#cgPct'), van = $('#cgVan'), cam = $('.cg-camino');
    const dur = rm ? 250 : 1800;
    const t0 = performance.now();
    function f(t) {
      const p = clamp((t - t0) / dur);
      const e = 1 - Math.pow(1 - p, 2.2);
      if (arco) arco.style.strokeDashoffset = (339.3 * (1 - e)).toFixed(1);
      if (pct) pct.textContent = Math.round(e * 100);
      if (van && cam) van.style.transform = 'translateX(' + (e * (cam.clientWidth - 44)).toFixed(1) + 'px)';
      if (p < 1) requestAnimationFrame(f); else listo();
    }
    requestAnimationFrame(f);
    setTimeout(listo, 2200); // respaldo
  }

  /* ---------- Revelado + respaldo por geometría ---------- */
  const revs = $$('[data-reveal]');
  const mostrar = el => el.classList.add('visto');
  function initReveal() {
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(es => {
        es.forEach(e => { if (e.isIntersecting) { mostrar(e.target); io.unobserve(e.target); } });
      }, { threshold: 0.1, rootMargin: '0px 0px -5% 0px' });
      revs.forEach(el => io.observe(el));
    } else revs.forEach(mostrar);
  }
  function geoReveal() {
    const vh = window.innerHeight;
    revs.forEach(el => {
      if (el.classList.contains('visto')) return;
      const r = el.getBoundingClientRect();
      if (r.top < vh * 0.92 && r.bottom > 0) mostrar(el);
    });
  }

  /* ---------- Odómetro ---------- */
  function construirOdo(el, inicio) {
    const fin = String(el.dataset.fin);
    el.setAttribute('role', 'img');
    el.setAttribute('aria-label', fin);
    el.textContent = '';
    el._cols = [];
    for (let i = 0; i < fin.length; i++) {
      const d = document.createElement('span'); d.className = 'od-d'; d.setAttribute('aria-hidden', 'true');
      const c = document.createElement('span'); c.className = 'od-c';
      for (let n = 0; n < 10; n++) { const s = document.createElement('span'); s.textContent = n; c.appendChild(s); }
      d.appendChild(c); el.appendChild(d); el._cols.push(c);
    }
    el._fin = fin;
    ponerOdo(el, inicio);
  }
  function ponerOdo(el, val) {
    const s = String(val).padStart(el._cols.length, '0');
    el._cols.forEach((c, i) => { c.style.transform = 'translateY(' + (-Number(s[i])) + 'em)'; });
  }

  /* ---------- Estado global del scroll ---------- */
  const hero = $('#inicio');
  const progBarra = $('#progBarra');
  const cabecera = $('#cabecera');
  const pistaMan = $('#promesa');
  const pistaServ = $('#servicios');
  const pistaAbre = $('#destino');
  let palabras = [];
  let heroVis = true, uniVis = false;
  let dirty = true, lastY = window.scrollY, sv = 0;
  const odos = $$('.odo[data-fin]');
  const odoCifras = odos.filter(o => !o.closest('#uniOdo'));
  const uniOdo = $('#uniOdo .odo');
  let cifrasHechas = false;

  function prog(el) {
    const r = el.getBoundingClientRect();
    const d = r.height - window.innerHeight;
    return d > 0 ? clamp(-r.top / d) : 0;
  }

  /* ---------- Servicios ---------- */
  const riel = $('#riel'), rielVp = $('#rielVp');
  const tarjs = $$('.tarj');
  const srvN = $('#srvN'), srvBarra = $('.srv-barra');
  const puntos = $$('.srv-puntos i');
  function servCont() {
    const cx = window.innerWidth * 0.5;
    let best = 0, bd = 1e9;
    tarjs.forEach((t, i) => {
      const r = t.getBoundingClientRect();
      const d = Math.abs(r.left + r.width / 2 - cx);
      if (d < bd) { bd = d; best = i; }
    });
    if (srvN) srvN.textContent = String(best + 1).padStart(2, '0');
    puntos.forEach((p, i) => p.classList.toggle('on', i <= best));
  }
  function servUpdate() {
    if (!pistaServ || !riel) return;
    if (desk() && !rm) {
      const p = prog(pistaServ);
      const max = Math.max(0, riel.scrollWidth - window.innerWidth);
      riel.style.transform = 'translate3d(' + (-p * max).toFixed(1) + 'px,0,0)';
      if (srvBarra) srvBarra.style.setProperty('--sp', p.toFixed(3));
    } else riel.style.transform = '';
    servCont();
  }

  /* ---------- Imagen que se abre ---------- */
  const abre = $('#abre'), abreTxt = $('.abre-txt'), abreFin = $('#abreFin');
  function abreUpdate() {
    if (!pistaAbre || !abre || rm) return;
    const p = prog(pistaAbre);
    const e = ease(clamp(p / 0.6));
    const vw = window.innerWidth, vh = window.innerHeight;
    const movil = vw < 900;
    const w0 = movil ? 0.62 : 0.28, h0 = movil ? 0.3 : 0.36;
    abre.style.setProperty('--it', ((1 - h0) / 2 * vh * (1 - e)).toFixed(1) + 'px');
    abre.style.setProperty('--ib', ((1 - h0) / 2 * vh * (1 - e)).toFixed(1) + 'px');
    abre.style.setProperty('--il', ((1 - w0) / 2 * vw * (1 - e)).toFixed(1) + 'px');
    abre.style.setProperty('--ir', ((1 - w0) / 2 * vw * (1 - e)).toFixed(1) + 'px');
    abre.style.setProperty('--rr', (28 * (1 - e)).toFixed(1) + 'px');
    abre.style.setProperty('--is', (1.35 - 0.35 * e).toFixed(3));
    if (abreFin) abreFin.style.setProperty('--fo', clamp((p - 0.62) / 0.18).toFixed(3));
    if (abreTxt) abreTxt.classList.toggle('vis', pistaAbre.getBoundingClientRect().top < vh * 0.45);
  }

  /* ---------- Unidad ---------- */
  const uniGrid = $('.uni-grid');
  const asientos = $$('#asientos i');
  function uniUpdate() {
    if (!uniGrid || !uniOdo) return;
    const r = uniGrid.getBoundingClientRect();
    const vh = window.innerHeight;
    const p = rm ? 1 : clamp((vh * 0.75 - r.top) / (r.height * 0.7));
    const n = Math.round(p * 14);
    if (uniOdo._n !== n) {
      uniOdo._n = n;
      ponerOdo(uniOdo, n);
      asientos.forEach((a, i) => a.classList.toggle('on', i < n));
    }
  }

  /* ---------- Ruta (mapa) ---------- */
  const mapa = $('#mapa');
  const rutaDib = $('#rutaDib');
  const mapaVan = $('#mapaVan');
  const nodos = $$('.nodo');
  let rutaL = 0, rutaFr = [0.02, 0.5, 1];
  function rutaInit() {
    if (!rutaDib) return;
    rutaL = rutaDib.getTotalLength();
    rutaDib.style.strokeDasharray = rutaL;
    rutaDib.style.strokeDashoffset = rutaL;
    const pts = [[90, 320], [400, 175], [710, 250]];
    rutaFr = pts.map((pt, k) => {
      let best = 0, bd = 1e9;
      for (let i = 0; i <= 300; i++) {
        const q = rutaDib.getPointAtLength(rutaL * i / 300);
        const d = Math.hypot(q.x - pt[0], q.y - pt[1]);
        if (d < bd) { bd = d; best = i / 300; }
      }
      return k === 0 ? 0.02 : (k === 2 ? 0.985 : best);
    });
  }
  function rutaUpdate() {
    if (!mapa || !rutaL) return;
    const r = mapa.getBoundingClientRect();
    const p = rm ? 1 : clamp((window.innerHeight * 0.85 - r.top) / (r.height * 0.9));
    rutaDib.style.strokeDashoffset = (rutaL * (1 - p)).toFixed(1);
    const pt = rutaDib.getPointAtLength(rutaL * p);
    const pt2 = rutaDib.getPointAtLength(Math.min(rutaL, rutaL * p + 2));
    const ang = Math.atan2(pt2.y - pt.y, pt2.x - pt.x) * 180 / Math.PI * 0.6;
    if (mapaVan) {
      mapaVan.setAttribute('transform', 'translate(' + pt.x.toFixed(1) + ' ' + pt.y.toFixed(1) + ') rotate(' + ang.toFixed(1) + ')');
      mapaVan.classList.toggle('on', p > 0.005);
    }
    nodos.forEach((n, i) => n.classList.toggle('on', p >= rutaFr[i]));
  }
  function tabsRuta() {
    const pes = $$('.pes'), txt = $('#pesTxt'), btn = $('#pesBtn');
    pes.forEach(b => b.addEventListener('click', () => {
      pes.forEach(x => { x.classList.remove('on'); x.setAttribute('aria-selected', 'false'); });
      b.classList.add('on'); b.setAttribute('aria-selected', 'true');
      const z = b.dataset.z;
      txt.textContent = 'Salgo de ' + z + ': cotizar desde aquí.';
      const m = 'Hola VRO Transportes, quiero cotizar un viaje saliendo de ' + z + '.';
      btn.dataset.wa = m;
      if (WHATSAPP_NUMBER) btn.href = waUrl(m);
    }));
  }

  /* ---------- Cómo reservar ---------- */
  const camino = $('#camino');
  const camFill = $('#camFill');
  const camVan = $('#camVan');
  const pasos = $$('.paso');
  function caminoUpdate() {
    if (!camino) return;
    const vh = window.innerHeight;
    const r = camino.getBoundingClientRect();
    const p = rm ? 1 : clamp((vh * 0.62 - r.top) / r.height);
    camino.style.setProperty('--ch', (p * 100).toFixed(1) + '%');
    const vt = p * (r.height - 56);
    camino.style.setProperty('--vt', vt.toFixed(1) + 'px');
    const vanY = r.top + vt + 28;
    pasos.forEach(el => {
      if (el.classList.contains('on')) return;
      const q = el.getBoundingClientRect();
      if (rm || q.top + q.height * 0.35 <= vanY || r.bottom < vh * 0.5) el.classList.add('on');
    });
  }

  /* ---------- Destinos (parallax) ---------- */
  const mosaico = $('#mosaico');
  const fotos = $$('.foto');
  function destUpdate() {
    if (!mosaico || rm) return;
    const r = mosaico.getBoundingClientRect();
    const vh = window.innerHeight;
    if (r.bottom < -200 || r.top > vh + 200) return;
    const off = r.top + r.height / 2 - vh / 2;
    fotos.forEach(f => {
      const v = parseFloat(f.dataset.vel) || 0;
      f.style.setProperty('--py', clamp(off * v, -70, 70).toFixed(1) + 'px');
    });
  }

  /* ---------- Cierre ---------- */
  const cieCam = $('.cie-camino');
  const cieVan = $('#cieVan');
  function cierreUpdate() {
    if (!cieCam || !cieVan) return;
    const r = cieCam.getBoundingClientRect();
    const vh = window.innerHeight;
    const p = rm ? 0.5 : clamp((vh - r.top) / (vh * 0.55));
    const w = cieVan.offsetWidth || 160;
    cieCam.style.setProperty('--cx', (-w - 10 + p * (window.innerWidth + w + 20)).toFixed(1) + 'px');
    cieVan.style.setProperty('--cx', (-w - 10 + p * (window.innerWidth + w + 20)).toFixed(1) + 'px');
  }

  /* ---------- Cifras (se lanzan al entrar) ---------- */
  function cifrasUpdate() {
    if (cifrasHechas || !odoCifras.length) return;
    const r = odoCifras[0].getBoundingClientRect();
    const vh = window.innerHeight;
    if (rm || (r.top < vh * 0.85 && r.bottom > 0)) {
      cifrasHechas = true;
      odoCifras.forEach((o, i) => setTimeout(() => ponerOdo(o, o._fin), i * 150));
    }
  }

  /* ---------- Actualización por scroll ---------- */
  const cintas = $$('.cinta-pista, .cie-pista').map(el => ({ el, a: el.getAnimations ? el.getAnimations()[0] : null, r: 1 }));
  function updateScroll() {
    const y = window.scrollY;
    const vh = window.innerHeight;
    const doc = Math.max(1, document.documentElement.scrollHeight - vh);
    if (progBarra) progBarra.style.setProperty('--sp', clamp(y / doc).toFixed(4));
    if (cabecera) cabecera.classList.toggle('fondo', y > 40);
    if (hero) hero.style.setProperty('--hp', clamp(y / (hero.offsetHeight * 0.85)).toFixed(3));
    // cintas: velocidad y sesgo según scroll
    const sk = clamp(sv * 0.05, -6, 6);
    const cin = $$('.cinta');
    cin.forEach(c => c.style.setProperty('--sk', (c.classList.contains('cinta-a') ? sk : -sk).toFixed(2) + 'deg'));
    cintas.forEach(c => {
      if (!c.a) return;
      const rate = 1 + clamp(Math.abs(sv) * 0.2, 0, 7);
      if (Math.abs(rate - c.r) > 0.05) { c.a.playbackRate = rate; c.r = rate; }
    });
    // manifiesto
    if (pistaMan && palabras.length && !rm) {
      const p = prog(pistaMan);
      const n = palabras.length;
      const k = p * 1.15 * (n + 6);
      palabras.forEach((w, i) => {
        const o = clamp((k - i) / 6, 0.15, 1).toFixed(2);
        if (w._o !== o) { w._o = o; w.style.opacity = o; }
      });
    }
    cifrasUpdate();
    servUpdate();
    abreUpdate();
    uniUpdate();
    rutaUpdate();
    caminoUpdate();
    destUpdate();
    cierreUpdate();
    geoReveal();
  }

  /* ---------- Hero: parallax automático, partículas ---------- */
  let px = 0, py = 0, tx = 0, ty = 0;
  const cv = $('#particulas');
  const ctx = cv && cv.getContext ? cv.getContext('2d') : null;
  let W = 0, H = 0, dpr = 1, parts = [];
  let pmx = -999, pmy = -999;
  function partInit() {
    if (!ctx) return;
    const r = cv.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = r.width; H = r.height;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = window.innerWidth < 900 ? 28 : 60;
    parts = [];
    for (let i = 0; i < n; i++) {
      parts.push({
        x: Math.random() * W, y: Math.random() * H,
        r: 0.8 + Math.random() * 1.9,
        vx: (Math.random() - 0.5) * 0.18, vy: -0.05 - Math.random() * 0.18,
        ph: Math.random() * 6.28, sp: 0.6 + Math.random() * 1.4,
        c: Math.random() < 0.6 ? '255,201,40' : '255,255,255'
      });
    }
  }
  function partDraw(t) {
    if (!ctx) return;
    ctx.clearRect(0, 0, W, H);
    for (const p of parts) {
      const dx = p.x - pmx, dy = p.y - pmy;
      const d = Math.hypot(dx, dy);
      if (d < 90 && d > 0.1) { p.x += dx / d * (90 - d) * 0.04; p.y += dy / d * (90 - d) * 0.04; }
      p.x += p.vx; p.y += p.vy;
      if (p.y < -6) { p.y = H + 6; p.x = Math.random() * W; }
      if (p.x < -6) p.x = W + 6; else if (p.x > W + 6) p.x = -6;
      const a = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(t / 1000 * p.sp + p.ph));
      ctx.beginPath();
      ctx.fillStyle = 'rgba(' + p.c + ',' + a.toFixed(2) + ')';
      ctx.arc(p.x, p.y, p.r, 0, 6.2832);
      ctx.fill();
    }
  }
  function heroFrame(t) {
    const sx = Math.sin(t / 3200) * 0.5, sy = Math.cos(t / 4100) * 0.4;
    px = lerp(px, tx, 0.06); py = lerp(py, ty, 0.06);
    hero.style.setProperty('--mx', (sx + px).toFixed(3));
    hero.style.setProperty('--my', (sy + py).toFixed(3));
    if (!rm) partDraw(t);
  }
  function initHeroInput() {
    if (!hero) return;
    hero.addEventListener('pointermove', e => {
      const r = hero.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
      if (cv) {
        const c = cv.getBoundingClientRect();
        pmx = e.clientX - c.left; pmy = e.clientY - c.top;
      }
    }, { passive: true });
    hero.addEventListener('pointerleave', () => { tx = 0; ty = 0; pmx = pmy = -999; });
    window.addEventListener('deviceorientation', e => {
      if (e.gamma == null) return;
      tx = clamp(e.gamma / 30, -1, 1); ty = clamp((e.beta - 40) / 30, -1, 1);
    }, { passive: true });
  }
  function heroObs() {
    if (!('IntersectionObserver' in window)) return;
    new IntersectionObserver(es => { heroVis = es[0].isIntersecting; }, { threshold: 0 }).observe(hero);
    const u = $('#unidad');
    if (u) new IntersectionObserver(es => { uniVis = es[0].isIntersecting; }, { threshold: 0 }).observe(u);
  }

  /* ---------- Bucle único ---------- */
  function loop(t) {
    const y = window.scrollY;
    const v = y - lastY;
    lastY = y;
    sv = lerp(sv, v, 0.12);
    if (dirty || Math.abs(sv) > 0.05) { updateScroll(); dirty = false; }
    if (heroVis && hero) heroFrame(t);
    if (uniVis && !fine && !rm) tilt3dAuto(t);
    requestAnimationFrame(loop);
  }

  /* ---------- Ticker, horario ---------- */
  function ticker() {
    const l = $('#tkLista');
    if (!l || rm) return;
    const total = l.children.length;
    l.appendChild(l.children[0].cloneNode(true));
    let i = 0;
    setInterval(() => {
      i++;
      l.style.transform = 'translateY(' + (-i * 1.5) + 'em)';
      if (i === total) {
        setTimeout(() => {
          l.style.transition = 'none';
          l.style.transform = 'translateY(0)';
          void l.offsetHeight;
          l.style.transition = '';
          i = 0;
        }, 650);
      }
    }, 2200);
  }
  function horario() {
    const est = $('#estadoHorario'), pt = $('#ptHorario');
    if (!est || !pt) return;
    try {
      const partes = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Mexico_City', hour: 'numeric', hour12: false }).formatToParts(new Date());
      let h = parseInt(partes.find(p => p.type === 'hour').value, 10);
      if (h === 24) h = 0;
      const abierto = h >= 8 && h < 19;
      est.textContent = abierto ? '· En horario de atención' : '· Fuera de horario: déjanos tu mensaje';
      pt.classList.add(abierto ? 'ok' : 'no');
    } catch (e) { /* sin Intl: se deja el texto base */ }
  }

  /* ---------- Chat animado ---------- */
  function chat() {
    const c = $('#chat');
    if (!c || rm) return;
    const msgs = $$('.msg:not(.tipea)', c);
    const tip = $('.tipea', c);
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    (async function ciclo() {
      for (;;) {
        msgs.forEach(m => m.classList.remove('on'));
        await sleep(600);
        for (let i = 0; i < msgs.length; i++) {
          const el = i % 2 === 1;
          if (el) { tip.classList.add('on'); await sleep(1100); tip.classList.remove('on'); }
          else await sleep(800);
          msgs[i].classList.add('on');
          await sleep(900);
        }
        await sleep(3600);
      }
    })();
  }

  /* ---------- Tilt 3D ---------- */
  const t3 = $('#tarj3dIn');
  function tilt3dAuto(t) {
    if (!t3) return;
    t3.style.setProperty('--ry', (Math.sin(t / 1500) * 5).toFixed(2) + 'deg');
    t3.style.setProperty('--rx', (Math.cos(t / 1900) * 3).toFixed(2) + 'deg');
    t3.style.setProperty('--gx', (50 + Math.sin(t / 1500) * 30).toFixed(0) + '%');
  }
  function tilt() {
    const fig = $('#tarj3d');
    if (fig && t3 && fine && !rm) {
      fig.addEventListener('pointermove', e => {
        const r = fig.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        t3.style.setProperty('--ry', ((x - 0.5) * 14).toFixed(2) + 'deg');
        t3.style.setProperty('--rx', ((0.5 - y) * 10).toFixed(2) + 'deg');
        t3.style.setProperty('--gx', (x * 100).toFixed(0) + '%');
        t3.style.setProperty('--gy', (y * 100).toFixed(0) + '%');
      });
      fig.addEventListener('pointerleave', () => {
        t3.style.setProperty('--ry', '0deg'); t3.style.setProperty('--rx', '0deg');
      });
    }
    const ca = $('#cartel'), ci = $('#cartelIn');
    if (ca && ci && fine && !rm) {
      ca.addEventListener('pointermove', e => {
        const r = ca.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        ci.style.setProperty('--ry', ((x - 0.5) * 22).toFixed(1) + 'deg');
        ci.style.setProperty('--rx', ((0.5 - y) * 16).toFixed(1) + 'deg');
      });
      ca.addEventListener('pointerleave', () => { ci.style.setProperty('--ry', '-8deg'); ci.style.setProperty('--rx', '4deg'); });
    }
  }

  /* ---------- Spotlight en tarjetas ---------- */
  function spotlight() {
    $$('.tarj, .bt').forEach(el => {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        el.style.setProperty('--px', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%');
        el.style.setProperty('--py', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%');
      });
    });
  }

  /* ---------- FAQ ---------- */
  function faq() {
    $$('.q button').forEach(b => b.addEventListener('click', () => {
      const q = b.closest('.q');
      const abierto = q.classList.toggle('abierto');
      b.setAttribute('aria-expanded', abierto ? 'true' : 'false');
    }));
  }

  /* ---------- Formulario ---------- */
  function formulario() {
    const f = $('#form');
    if (!f) return;
    const pers = $('#f-pers');
    $('#menos').addEventListener('click', () => { pers.value = clamp((parseInt(pers.value, 10) || 1) - 1, 1, 14); });
    $('#mas').addEventListener('click', () => { pers.value = clamp((parseInt(pers.value, 10) || 0) + 1, 1, 14); });
    f.addEventListener('submit', e => {
      e.preventDefault();
      const nombre = $('#f-nombre'), eN = $('#e-nombre'), eP = $('#e-pers'), ok = $('#ok');
      eN.textContent = ''; eP.textContent = ''; nombre.classList.remove('mal'); pers.classList.remove('mal');
      let primero = null;
      const n = nombre.value.trim();
      const np = parseInt(pers.value, 10);
      if (n.length < 2) { eN.textContent = 'Dinos tu nombre para saber con quién hablamos.'; nombre.classList.add('mal'); primero = nombre; }
      if (!(np >= 1 && np <= 14)) { eP.textContent = 'Indica de 1 a 14 personas. Si son más, cuéntanoslo en comentarios.'; pers.classList.add('mal'); primero = primero || pers; }
      if (primero) { primero.focus(); return; }
      if (!WHATSAPP_NUMBER) return;
      let fecha = $('#f-fecha').value;
      if (fecha) { const [a, m, d] = fecha.split('-'); fecha = d + '/' + m + '/' + a; }
      const v = id => ($(id).value || '').trim() || 'Por definir';
      const msg = 'Hola VRO Transportes 👋 Quiero cotizar un viaje.\n' +
        '• Nombre: ' + n + '\n' +
        '• Tipo de viaje: ' + $('#f-tipo').value + '\n' +
        '• Salgo de: ' + $('#f-salgo').value + '\n' +
        '• Destino: ' + v('#f-destino') + '\n' +
        '• Fecha: ' + (fecha || 'Por definir') + '\n' +
        '• Personas: ' + np + '\n' +
        '• Comentarios: ' + v('#f-com');
      ok.textContent = '¡Listo! Abriendo WhatsApp…';
      ok.classList.add('ver');
      const a = document.createElement('a');
      a.href = waUrl(msg); a.target = '_blank'; a.rel = 'noopener';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => ok.classList.remove('ver'), 6000);
    });
  }

  /* ---------- Menú y lightbox ---------- */
  function menu() {
    const b = $('#burger'), m = $('#menu');
    if (!b || !m) return;
    const set = abrir => {
      m.classList.toggle('abierto', abrir);
      b.setAttribute('aria-expanded', abrir ? 'true' : 'false');
      b.setAttribute('aria-label', abrir ? 'Cerrar menú' : 'Abrir menú');
      m.setAttribute('aria-hidden', abrir ? 'false' : 'true');
      document.body.classList.toggle('bloq', abrir);
    };
    b.addEventListener('click', () => set(!m.classList.contains('abierto')));
    $$('a', m).forEach(a => a.addEventListener('click', () => set(false)));
    document.addEventListener('keydown', e => { if (e.key === 'Escape') set(false); });
  }
  function lightbox() {
    const lb = $('#lb'), img = $('#lbImg'), x = $('#lbX');
    if (!lb) return;
    let prev = null;
    const cerrar = () => { lb.hidden = true; document.body.classList.remove('bloq'); if (prev) prev.focus(); };
    $$('[data-lb]').forEach(b => b.addEventListener('click', () => {
      const i = $('img', b);
      if (!i || i.style.display === 'none' || (i.complete && i.naturalWidth === 0)) return;
      prev = b;
      img.src = i.currentSrc || i.src;
      img.alt = i.alt;
      lb.hidden = false;
      document.body.classList.add('bloq');
      x.focus();
    }));
    lb.addEventListener('click', cerrar);
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !lb.hidden) cerrar(); });
  }

  /* ---------- Halo del cursor y botón magnético ---------- */
  function cursor() {
    const h = $('#halo');
    if (!h || !fine) return;
    let x = 0, y = 0, hx = 0, hy = 0, vis = false;
    window.addEventListener('pointermove', e => {
      x = e.clientX; y = e.clientY;
      if (!vis) { vis = true; h.classList.add('act'); hx = x; hy = y; }
    }, { passive: true });
    document.addEventListener('mouseover', e => h.classList.toggle('grande', !!e.target.closest('a,button,[data-lb],input,select,textarea')));
    document.documentElement.addEventListener('mouseleave', () => { vis = false; h.classList.remove('act'); });
    (function mover() {
      hx = lerp(hx, x, 0.22); hy = lerp(hy, y, 0.22);
      h.style.transform = 'translate3d(' + hx.toFixed(1) + 'px,' + hy.toFixed(1) + 'px,0)';
      requestAnimationFrame(mover);
    })();
  }
  function magnetico() {
    const b = $('#mag');
    if (!b || !fine || rm) return;
    window.addEventListener('pointermove', e => {
      const r = b.getBoundingClientRect();
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      const dx = e.clientX - cx, dy = e.clientY - cy;
      if (Math.hypot(dx, dy) < 160) {
        b.style.setProperty('--mgx', (dx * 0.28).toFixed(1) + 'px');
        b.style.setProperty('--mgy', (dy * 0.28).toFixed(1) + 'px');
      } else { b.style.setProperty('--mgx', '0px'); b.style.setProperty('--mgy', '0px'); }
    }, { passive: true });
  }

  /* ---------- Burbuja de WhatsApp ---------- */
  function burbuja() {
    const b = $('#waBurbuja');
    if (!b || !WHATSAPP_NUMBER) return;
    setTimeout(() => b.classList.add('ver'), 4000);
    setTimeout(() => b.classList.remove('ver'), 10000);
  }

  /* ---------- Arranque ---------- */
  function init() {
    initWA();
    cargador();
    // hero: letras
    $$('#h1 [data-split]').forEach(splitLetras);
    $$('#abreH2 [data-split]').forEach(el => { letraIdx = 0; });
    letraIdx = 0;
    $$('#abreH2 [data-split]').forEach(splitLetras);
    // manifiesto
    const mh = $('#manH2');
    if (mh) { const t = mh.textContent; mh.setAttribute('aria-label', t.trim()); palabras = splitPalabras(mh); palabras.forEach(p => p.setAttribute('aria-hidden', 'true')); }
    // odómetros
    odos.forEach(o => construirOdo(o, o.closest('#uniOdo') ? 0 : (rm ? o.dataset.fin : 0)));
    if (rm) odoCifras.forEach(o => ponerOdo(o, o._fin));
    if (rm && uniOdo) { ponerOdo(uniOdo, 14); asientos.forEach(a => a.classList.add('on')); }
    initReveal();
    rutaInit();
    tabsRuta();
    partInit();
    initHeroInput();
    heroObs();
    ticker(); horario(); chat();
    tilt(); spotlight(); faq(); formulario(); menu(); lightbox(); cursor(); magnetico(); burbuja();
    // van del cierre: copia de la del hero
    const vh = $('#vanHero svg'), cv2 = $('#cieVan');
    if (vh && cv2) {
      const c = vh.cloneNode(true);
      c.removeAttribute('role'); c.setAttribute('aria-hidden', 'true');
      cv2.appendChild(c);
    }
    if (rielVp) rielVp.addEventListener('scroll', servCont, { passive: true });
    const marcar = () => { dirty = true; };
    window.addEventListener('scroll', marcar, { passive: true });
    window.addEventListener('resize', () => { marcar(); partInit(); servUpdate(); }, { passive: true });
    window.addEventListener('load', () => { marcar(); partInit(); setTimeout(() => { geoReveal(); updateScroll(); }, 2000); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(marcar);
    updateScroll();
    requestAnimationFrame(loop);
    // respaldo final: si algo no se reveló, se revela
    setTimeout(geoReveal, 2000);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
