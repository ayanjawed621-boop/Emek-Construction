/* EMEK Construction - menu, tabs, before/after photos, price checker and the forms.
   Forms don't post anywhere: they build a message and open WhatsApp or the phone's messages app. */
(function () {
  'use strict';
  document.documentElement.classList.remove('no-js');
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const S = window.SITE || { name: 'EMEK Construction', phone: '07588 853052', phoneIntl: '+447588853052', whatsapp: '447588853052' };
  const params = new URLSearchParams(location.search);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const waUrl = (t) => `https://wa.me/${S.whatsapp}?text=${encodeURIComponent(t)}`;

  // header shadow + mobile menu
  const hdr = $('.hdr');
  const onScroll = () => hdr && hdr.classList.toggle('scrolled', window.scrollY > 10);
  onScroll(); addEventListener('scroll', onScroll, { passive: true });
  const burger = $('.burger'), nav = $('.nav');
  if (burger && nav) {
    const close = () => { nav.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); burger.setAttribute('aria-label', 'Open menu'); document.body.style.overflow = ''; };
    burger.addEventListener('click', () => {
      const o = nav.classList.toggle('open');
      burger.setAttribute('aria-expanded', String(o)); burger.setAttribute('aria-label', o ? 'Close menu' : 'Open menu');
      document.body.style.overflow = o ? 'hidden' : '';
    });
    $$('a', nav).forEach((a) => a.addEventListener('click', close));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  }

  // fade sections in as they scroll into view (and never leave anything hidden)
  const rv = $$('.rv'); const show = (el) => el.classList.add('in');
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { show(e.target); io.unobserve(e.target); } }), { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
    rv.forEach((el) => io.observe(el));
    let tk = false;
    addEventListener('scroll', () => { if (!tk) { tk = true; requestAnimationFrame(() => { tk = false; rv.forEach((el) => { if (!el.classList.contains('in') && el.getBoundingClientRect().top < innerHeight) show(el); }); }); } }, { passive: true });
  } else rv.forEach(show);
  setTimeout(() => rv.forEach(show), 2500);

  // sliding marker under the active tab / filter button
  const moveInd = (wrap, b) => { const ind = $('.ind', wrap); if (ind && b) { ind.style.width = b.offsetWidth + 'px'; ind.style.transform = `translateX(${b.offsetLeft}px)`; } };
  const keepInd = (wrap, cur) => { addEventListener('resize', () => moveInd(wrap, cur())); addEventListener('load', () => moveInd(wrap, cur())); if (document.fonts) document.fonts.ready.then(() => moveInd(wrap, cur())); };

  // services tabs (?tab=clean opens a tab)
  $$('[role=tablist]').forEach((list) => {
    const tabs = $$('[role=tab]', list);
    const cur = () => tabs.find((x) => x.getAttribute('aria-selected') === 'true');
    const select = (tb, focus) => {
      tabs.forEach((x) => { const on = x === tb; x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1; const p = document.getElementById(x.getAttribute('aria-controls')); if (p) p.hidden = !on; });
      moveInd(list, tb); if (focus) tb.focus();
    };
    tabs.forEach((tb, i) => {
      tb.addEventListener('click', () => select(tb));
      tb.addEventListener('keydown', (e) => { const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (k) { e.preventDefault(); select(tabs[(i + k + tabs.length) % tabs.length], true); } });
    });
    const want = tabs.find((x) => x.dataset.id === params.get('tab'));
    select(want || cur() || tabs[0]);
    if (want && location.hash) { const t = document.getElementById(location.hash.slice(1)); if (t) setTimeout(() => t.scrollIntoView({ block: 'start' }), 60); }
    keepInd(list, cur);
  });

  // our work filter
  const filt = $('.filt'), grid = $('[data-grid]');
  if (filt && grid) {
    const btns = $$('button', filt);
    const cur = () => btns.find((b) => b.getAttribute('aria-pressed') === 'true');
    btns.forEach((b) => b.addEventListener('click', () => {
      btns.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      moveInd(filt, b);
      const f = b.dataset.filter;
      $$('.wk', grid).forEach((w) => { const on = f === 'all' || w.dataset.cat === f; w.classList.toggle('out', !on); if (on) show(w); });
    }));
    moveInd(filt, cur()); keepInd(filt, cur);
  }

  // before / after photos: press and drag (or use arrow keys) to move the line
  $$('.ba-box').forEach((box) => {
    const range = $('input', box), tb = $('.ba-tb', box), ta = $('.ba-ta', box);
    const set = (v) => {
      v = Math.max(0, Math.min(100, v));
      box.style.setProperty('--p', v + '%'); range.value = Math.round(v);
      tb.style.opacity = v < 12 ? 0 : 1; ta.style.opacity = v > 88 ? 0 : 1;
    };
    const fromX = (x) => { const r = box.getBoundingClientRect(); set(((x - r.left) / r.width) * 100); };
    let down = false, sx = 0, sy = 0, decided = false;
    box.addEventListener('pointerdown', (e) => {
      box.dataset.touched = '1'; down = true; decided = e.pointerType === 'mouse'; sx = e.clientX; sy = e.clientY;
      if (decided) { box.setPointerCapture(e.pointerId); box.classList.add('drag'); fromX(e.clientX); e.preventDefault(); }
    });
    box.addEventListener('pointermove', (e) => {
      if (!down) return;
      if (!decided) { // on touch, only grab the slider for a sideways swipe so the page can still scroll
        const dx = Math.abs(e.clientX - sx), dy = Math.abs(e.clientY - sy);
        if (dx < 6 && dy < 6) return;
        if (dy > dx) { down = false; return; }
        decided = true; box.setPointerCapture(e.pointerId); box.classList.add('drag');
      }
      fromX(e.clientX);
    });
    const up = (e) => {
      if (down && !decided && e.type === 'pointerup') fromX(e.clientX); // a tap moves the line there
      down = false; box.classList.remove('drag');
    };
    box.addEventListener('pointerup', up); box.addEventListener('pointercancel', up);
    range.addEventListener('input', () => { box.dataset.touched = '1'; set(Number(range.value)); });
    set(50);
    // hero photo: a small sweep on load so people notice it moves
    if (box.closest('.hint') && !reduce) setTimeout(() => {
      const keys = [[0, 50], [700, 22], [1500, 78], [2200, 50]], t0 = performance.now();
      const step = (t) => {
        if (box.dataset.touched) return;
        const el = t - t0; let i = 0; while (i < keys.length - 2 && el > keys[i + 1][0]) i++;
        const [a, va] = keys[i], [b, vb] = keys[i + 1], k = Math.min(1, (el - a) / (b - a)), e2 = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        set(va + (vb - va) * e2);
        if (el < keys[keys.length - 1][0]) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }, 1100);
  });

  // same-day clean price checker
  const chk = $('#checker');
  if (chk) {
    const out = $('[data-clean-price]', chk), link = $('[data-clean-wa]', chk);
    const render = () => {
      const r = $('input[name=beds]:checked', chk); if (!r) return;
      out.textContent = '£' + r.dataset.price;
      out.classList.remove('bump'); void out.offsetWidth; out.classList.add('bump');
      link.href = waUrl(`Hi, I need an urgent clean. ${r.value} (£${r.dataset.price}). My address: `);
    };
    $$('input[name=beds]', chk).forEach((i) => i.addEventListener('change', render));
    render();
  }

  // links like quote.html?service=kitchen tick the right box
  const svc = params.get('service');
  if (svc) $$('input[name="service"]').forEach((r) => { if (r.dataset.key === svc) r.checked = true; });
  const issue = params.get('issue'), det = $('#q-details');
  if (issue && det && !det.value) det.value = issue + ' ';

  // forms
  const rules = {
    name: (v) => v.trim().length >= 2 || 'Please enter your name.',
    postcode: (v) => /^[A-Za-z]{1,2}\d[A-Za-z\d]?\s*\d[A-Za-z]{2}$/.test(v.trim()) || 'Please enter a full postcode, e.g. E1 6AN.',
    details: (v) => v.trim().length >= 10 || 'Please tell us a bit about the job.',
    message: (v) => v.trim().length >= 5 || 'Please write a little more.',
  };
  const labels = { service: 'Job', topic: 'Property', when: 'When', details: 'Details', postcode: 'Postcode', name: 'Name', message: 'Message', subject: 'About' };
  $$('form[data-send]').forEach((form) => {
    const fields = $$('input, textarea', form).filter((el) => rules[el.name] && el.required);
    const check = (el) => {
      const r = rules[el.name](el.value), box = el.closest('.f'), err = box && $('.err', box), ok = r === true;
      if (box) box.classList.toggle('bad', !ok); if (err) err.textContent = ok ? '' : r; el.setAttribute('aria-invalid', String(!ok)); return ok;
    };
    fields.forEach((el) => {
      el.addEventListener('blur', () => { const bx = el.closest('.f'); if (!el.value.trim() && !(bx && bx.classList.contains('bad'))) return; check(el); });
      el.addEventListener('input', () => { const bx = el.closest('.f'); if (bx && bx.classList.contains('bad')) check(el); });
    });
    const status = $('.status', form);
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (form.elements._honey && form.elements._honey.value) return;
      if (fields.map(check).includes(false)) {
        status.className = 'status bad'; status.textContent = 'Please fix the highlighted fields and try again.';
        const f = $('.f.bad input, .f.bad textarea', form); if (f) f.focus(); return;
      }
      const via = (e.submitter && e.submitter.value) || 'wa';
      const fd = new FormData(form);
      $$('fieldset[data-multi]', form).forEach((fs) => { const n = fs.dataset.multi; fd.set(n, fd.getAll(n).join(', ')); });
      const lines = [...fd].filter(([k, v]) => labels[k] && String(v).trim()).map(([k, v]) => `${labels[k]}: ${String(v).trim()}`);
      const msg = `Hi EMEK, ${form.dataset.send} from your website.\n\n${lines.join('\n')}`;
      const first = String(fd.get('name') || '').trim().split(' ')[0];
      const wa = waUrl(msg), sms = `sms:${S.phoneIntl}?&body=${encodeURIComponent(msg)}`;
      status.className = 'status ok';
      status.innerHTML = `<strong>Nearly done${first ? ', ' + esc(first) : ''}.</strong> Your message is waiting in ${via === 'sms' ? 'your messages app' : 'WhatsApp'}. Add any photos, then press <b>send</b>. Didn’t open? <a href="${wa}" target="_blank" rel="noopener">Open WhatsApp</a>, <a href="${sms}">send it as a text</a> or call <a href="tel:${S.phoneIntl}">${esc(S.phone)}</a>.`;
      if (via === 'sms') location.href = sms; else window.open(wa, '_blank', 'noopener');
      status.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
    });
  });

  // cookie box + year
  const ck = $('.cookie');
  if (ck) {
    let seen = false; try { seen = localStorage.getItem('emek-cookies') === 'ok'; } catch (e) {}
    if (!seen) ck.hidden = false;
    $('button', ck).addEventListener('click', () => { ck.hidden = true; try { localStorage.setItem('emek-cookies', 'ok'); } catch (e) {} });
  }
  $$('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });
})();
