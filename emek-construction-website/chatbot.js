/* EMEK Construction - help chat with set answers. Nothing is sent anywhere; links open WhatsApp or the phone. */
(function () {
  'use strict';
  const S = window.SITE || { name: 'EMEK Construction', phone: '07588 853052', phoneIntl: '+447588853052', whatsapp: '447588853052' };
  const css = `
.lt-btn{position:fixed;right:18px;bottom:18px;z-index:70;display:flex;align-items:center;gap:10px;padding:9px 16px 9px 9px;border:0;border-radius:8px;background:#13233f;color:#fff;font:700 .95rem 'Archivo',Arial,sans-serif;cursor:pointer;box-shadow:0 14px 30px -12px rgba(12,24,45,.8);transition:transform .3s cubic-bezier(.2,.7,.2,1),background .3s}
.lt-btn:hover{transform:translateY(-3px);background:#1d3358}.lt-btn i{width:34px;height:34px;border-radius:6px;background:#f2b632;color:#13233f;display:grid;place-items:center;font-style:normal;font-weight:800}
.lt-box{position:fixed;right:18px;bottom:82px;z-index:80;width:min(370px,calc(100vw - 24px));height:min(520px,calc(100vh - 120px));display:flex;flex-direction:column;background:#f6f4ef;border-radius:10px;overflow:hidden;box-shadow:0 30px 60px -20px rgba(12,24,45,.6);transform-origin:bottom right;animation:ltIn .3s cubic-bezier(.2,.7,.2,1)}
@keyframes ltIn{from{opacity:0;transform:scale(.94) translateY(10px)}to{opacity:1;transform:none}}
.lt-head{display:flex;align-items:center;gap:10px;padding:14px 16px;background:#13233f;color:#fff;border-bottom:4px solid #f2b632}
.lt-head b{font:800 1.1rem 'Archivo',Arial,sans-serif;display:block}.lt-head small{color:#f2b632;font:600 .78rem 'Source Sans 3',sans-serif}
.lt-head button{margin-left:auto;background:transparent;border:0;color:#fff;font-size:1.5rem;cursor:pointer;width:36px;height:36px;border-radius:6px}.lt-head button:hover{background:rgba(255,255,255,.15)}
.lt-log{flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:10px}
.lt-msg{max-width:86%;padding:10px 14px;border-radius:8px;font:.96rem/1.5 'Source Sans 3',system-ui,sans-serif;white-space:pre-line;animation:ltIn .25s ease}
.lt-bot{background:#fff;color:#18202c;border:1px solid #e4e0d6;border-bottom-left-radius:2px;align-self:flex-start}.lt-bot a{color:#13233f;font-weight:700;text-decoration-color:#f2b632;text-decoration-thickness:2px}
.lt-me{background:#13233f;color:#fff;border-bottom-right-radius:2px;align-self:flex-end}
.lt-chips{display:flex;flex-wrap:wrap;gap:6px}.lt-chips button{border:1.5px solid #13233f;background:#fff;color:#13233f;border-radius:5px;padding:6px 11px;font:600 .88rem 'Source Sans 3',system-ui,sans-serif;cursor:pointer;transition:background .25s,color .25s}.lt-chips button:hover{background:#13233f;color:#fff}
.lt-form{display:flex;gap:8px;padding:12px;border-top:1px solid #e4e0d6;background:#fff}.lt-form input{flex:1;min-width:0;border:2px solid #e4e0d6;border-radius:6px;padding:10px 12px;font:inherit}.lt-form input:focus{outline:0;border-color:#13233f}
.lt-form button{border:0;background:#f2b632;color:#13233f;border-radius:6px;padding:0 14px;font-weight:800;cursor:pointer}
.lt-typing{display:inline-flex;gap:4px}.lt-typing span{width:6px;height:6px;border-radius:50%;background:#8b95a5;animation:ltDot 1s infinite}.lt-typing span:nth-child(2){animation-delay:.15s}.lt-typing span:nth-child(3){animation-delay:.3s}
@keyframes ltDot{0%,100%{opacity:.3}50%{opacity:1}}
@media(max-width:640px){.lt-btn{bottom:84px;right:12px;padding:7px}.lt-btn span{display:none}.lt-box{right:12px;bottom:140px;height:min(480px,calc(100vh - 170px))}}
@media(prefers-reduced-motion:reduce){.lt-box,.lt-msg{animation:none}}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  const btn = document.createElement('button');
  btn.className = 'lt-btn'; btn.type = 'button'; btn.setAttribute('aria-label', 'Open help chat'); btn.setAttribute('aria-expanded', 'false');
  btn.innerHTML = '<i aria-hidden="true">?</i><span>Questions?</span>';
  document.body.appendChild(btn);
  let box, log, input, started = false;

  const wa = (t) => `<a href="https://wa.me/${S.whatsapp}?text=${encodeURIComponent(t || 'Hi EMEK, ')}" target="_blank" rel="noopener">WhatsApp</a>`;
  const call = () => `<a href="tel:${S.phoneIntl}">${S.phone}</a>`;
  const MAIN = ['Kitchen fitting', 'Bathroom fitting', 'Urgent clean', 'Other work', 'Get a quote'];
  const MAP = { 'Kitchen fitting': 'kitchen', 'Bathroom fitting': 'bathroom', 'Urgent clean': 'urgent clean', 'Other work': 'services', 'Get a quote': 'quote', 'Prices': 'prices', 'Contact': 'contact', 'Book it': 'book' };
  const intents = [
    { re: /kitchen|howdens|wren|worktop|splashback|oven|dishwasher/i, run: () => say(`Kitchen fitting is a fixed £2,000 for full fitting and finishing. That includes splashback tiling and connecting the oven, dishwasher and other appliances. You buy the kitchen (IKEA, Howdens, Wren or anywhere), we fit it. Taking out the old one isn’t included.\n<a href="prices.html#kitchen">Kitchen prices</a>`).then(() => chips(['Book it', 'Bathroom fitting', 'Contact'])) },
    { re: /bath|shower|toilet|vanity|tiling|tiles|victorian plumbing|bathstore/i, run: () => say(`Bathroom fitting is a fixed £2,000 for full fitting and finishing, with wall and floor tiling and the shower, bath, toilet and vanity connected. You supply the bathroom (Victorian Plumbing, Bathstore, IKEA…), we fit it. Removing the old bathroom isn’t included.\n<a href="prices.html#bathroom">Bathroom prices</a>`).then(() => chips(['Book it', 'Kitchen fitting', 'Contact'])) },
    { re: /book|lock in|start date|when can you/i, run: () => say(`Text or WhatsApp your address and the date you’d like on ${wa('Hi EMEK, I’d like to book. My address and preferred date: ')} or call ${call()}.`).then(() => chips(MAIN)) },
    { re: /urgent|today|same.?day|tonight|asap|emergency|cleaner (didn|not|hasn)|cancel/i, run: () => say(`Our 24/7 Urgent Cleaners take same-day bookings.\n1+1 bedroom £120\n2+1 bedroom £140\n3+1 bedroom £180\n4+1 bedroom £220\nCall ${call()} or send your address on ${wa('Hi, I need an urgent clean today. My address: ')}.`).then(() => chips(['Prices', 'Contact'])) },
    { re: /clean|airbnb|tenancy|move.?out|move.?in|office|event|deep|dust/i, run: () => say(`We do same-day, regular, deep and after-building cleans, move-in and move-out, Airbnb changeovers, offices and events. <a href="services.html?tab=clean">Cleaning services</a> · <a href="prices.html#cleaning">Prices</a>`).then(() => chips(['Urgent clean', 'Get a quote'])) },
    { re: /renovat|refurb|whole house|full house|loft|extension|build/i, run: () => say(`We take on full renovations and loft conversions. Bigger jobs start with a free site survey. Send a few photos on ${wa('Hi EMEK, I’m planning some work. Photos attached: ')} to get started. <a href="services.html?tab=refurb">Building &amp; refurbishment</a>`).then(() => chips(['Get a quote', 'Contact'])) },
    { re: /paint|decorat|wallpaper|panel|carpent|floor|laminate|door|skirting|plumb|leak|tap|garden|outdoor|fence|patio/i, run: () => say(`Yes, we do that. Our team covers painting and decorating, carpentry, flooring, plumbing and outdoor work. Send a photo on ${wa('Hi EMEK, can you quote for this? ')} and we’ll give you a price. <a href="services.html?tab=refurb">More</a>`).then(() => chips(['Get a quote', 'Other work'])) },
    { re: /price|cost|how much|£|cheap|quote|estimate|survey/i, run: () => say(`Kitchen or bathroom fitting: £2,000 fixed. Urgent cleaning: from £120. Everything else, send a photo or video on ${wa('Hi EMEK, I’d like a quote. ')} for a free quote, or use the <a href="quote.html">quote form</a>.`).then(() => chips(['Kitchen fitting', 'Urgent clean', 'Contact'])) },
    { re: /insur|cscs|dbs|qualified|trust|guarantee/i, run: () => say(`We’re public liability insured, CSCS certified and DBS checked. Ask us if you’d like to see anything before we start.`).then(() => chips(MAIN)) },
    { re: /area|where|cover|london|postcode|near|local|based/i, run: () => say(`We work across London. Send your postcode on ${wa('Hi EMEK, do you cover my area? My postcode is ')} or use the <a href="contact.html#areas">area check</a>.`).then(() => chips(MAIN)) },
    { re: /service|what do you do|other work|offer|do you do/i, run: () => say(`Kitchen and bathroom fitting, full renovations, painting and decorating, carpentry and flooring, loft conversions, plumbing, garden work, and cleaning. <a href="services.html">All services</a>`).then(() => chips(['Kitchen fitting', 'Bathroom fitting', 'Urgent clean'])) },
    { re: /contact|phone|call|number|whatsapp|text|reach|email/i, run: () => say(`📞 Call ${call()}\n💬 ${wa()} (photos and videos welcome)\n✉️ Or text the same number.`).then(() => chips(MAIN)) },
    { re: /^(hi|hello|hey|hiya|good (morning|afternoon|evening))\b/i, run: () => say('Hi! What can we help with?').then(() => chips(MAIN)) },
    { re: /thank|cheers|great|perfect|lovely|\bok(ay)?\b/i, run: () => say('No problem. Speak soon!').then(() => chips(MAIN)) },
  ];
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  async function say(html, ms = 500) {
    const t = document.createElement('div'); t.className = 'lt-msg lt-bot'; t.innerHTML = '<span class="lt-typing"><span></span><span></span><span></span></span>';
    log.appendChild(t); log.scrollTop = log.scrollHeight; await wait(ms); t.innerHTML = html; log.scrollTop = log.scrollHeight;
  }
  function me(text) { const m = document.createElement('div'); m.className = 'lt-msg lt-me'; m.textContent = text; log.appendChild(m); log.scrollTop = log.scrollHeight; }
  function chips(list) {
    const c = document.createElement('div'); c.className = 'lt-chips';
    list.forEach((l) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = l; b.addEventListener('click', () => { c.remove(); me(l); handle(MAP[l] || l); }); c.appendChild(b); });
    log.appendChild(c); log.scrollTop = log.scrollHeight;
  }
  async function handle(q) {
    const hit = intents.find((i) => i.re.test(q));
    if (hit) return hit.run();
    await say(`Best to ask us directly: ${wa()} or call ${call()}.`); chips(MAIN);
  }
  function open() {
    if (!box) {
      box = document.createElement('div'); box.className = 'lt-box'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Help chat');
      box.innerHTML = '<div class="lt-head"><div><b>EMEK</b><small>Ask about prices, fitting or cleaning</small></div><button type="button" aria-label="Close chat">×</button></div><div class="lt-log" aria-live="polite"></div><form class="lt-form"><label for="lt-in" style="position:absolute;left:-9999px">Your message</label><input id="lt-in" autocomplete="off" placeholder="Type a question…" maxlength="300"><button type="submit">Send</button></form>';
      document.body.appendChild(box); log = box.querySelector('.lt-log'); input = box.querySelector('#lt-in');
      box.querySelector('.lt-head button').addEventListener('click', close);
      box.querySelector('form').addEventListener('submit', (e) => { e.preventDefault(); const v = input.value.trim(); if (!v) return; input.value = ''; log.querySelectorAll('.lt-chips').forEach((c) => c.remove()); me(v); handle(v); });
    }
    box.hidden = false; btn.setAttribute('aria-expanded', 'true'); input.focus();
    if (!started) { started = true; say('Hi, this is <strong>EMEK Construction</strong>. Ask about kitchen or bathroom fitting, urgent cleaning, or any other job.', 300).then(() => chips(MAIN)); }
  }
  function close() { box.hidden = true; btn.setAttribute('aria-expanded', 'false'); btn.focus(); }
  btn.addEventListener('click', () => (box && !box.hidden ? close() : open()));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && box && !box.hidden) close(); });
})();
