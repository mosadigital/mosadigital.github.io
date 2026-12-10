/* Realistic app screens: chats that type, maps that fill, counters that move.
   Every screen starts only when it scrolls into view, and loops. */
(function () {
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function whenVisible(el, start) {
    let started = false;
    const io = new IntersectionObserver(es => {
      es.forEach(e => { if (e.isIntersecting && !started) { started = true; start(); } });
    }, { threshold: 0.25 });
    io.observe(el);
  }

  /* ---------- WhatsApp chats ---------- */
  const CHATS = {
    enquiry: { day: 'TODAY', msgs: [
      ['in', 'Hi! I saw your ad on Instagram 👋', '10:02'],
      ['in', 'Is the free dental check-up still available this week?', '10:02'],
      ['out', 'Yes, it is! 😊 We have slots on Thursday and Saturday.', '10:03'],
      ['in', 'Saturday 11 AM please. Name: Priya', '10:04'],
      ['out', 'Booked ✅ See you Saturday at 11, Priya!', '10:04']
    ]},
    report: { day: 'MONDAY', msgs: [
      ['in', '📊 *Weekly update · 7–13 Dec*\n\n💰 Spent: ₹3,500\n💬 Enquiries: 38\n📉 Cost per enquiry: ₹92\n🏆 Best ad: "Free check-up" reel\n\n➡️ Next week: testing a new offer image for Saturday slots.', '9:30'],
      ['out', 'Super, thank you! 🙏', '9:41'],
      ['in', 'Anytime. Full numbers are in your Ads Manager too.', '9:42']
    ]},
    start: { day: 'DAY 1', msgs: [
      ['out', 'Hi, I run a coaching centre in Guntur. Need more admissions.', '6:10 pm'],
      ['in', 'Hi! Happy to help 🙂 Please send your Facebook Page or Instagram link.', '6:12 pm'],
      ['out', 'instagram.com/brightfuture_academy', '6:13 pm'],
      ['in', 'Got it. I\'ll send your free audit by tomorrow.', '6:13 pm']
    ]}
  };

  function bold(t) { return t.replace(/\*(.+?)\*/g, '<b>$1</b>'); }

  async function playChat(body) {
    const c = CHATS[body.dataset.chat];
    if (!c) return;
    for (;;) {
      body.innerHTML = '<div class="wa-day">' + c.day + '</div>';
      for (const [k, [side, text, time]] of c.msgs.entries()) {
        if (!reduce && k > 0) {
          const t = document.createElement('div');
          t.className = 'typing' + (side === 'out' ? ' me' : '');
          t.innerHTML = '<span></span><span></span><span></span>';
          body.appendChild(t);
          await wait(Math.min(700 + text.length * 12, 1800));
          t.remove();
        }
        const m = document.createElement('div');
        m.className = 'msg anim ' + side;
        m.innerHTML = bold(text) + '<span class="meta">' + time + '</span>';
        body.appendChild(m);
        while (body.scrollHeight > body.clientHeight && body.children.length > 2) body.children[1].remove();
        await wait(reduce ? 50 : 650);
      }
      await wait(4500);
    }
  }
  document.querySelectorAll('[data-chat]').forEach(b => whenVisible(b, () => playChat(b)));

  /* ---------- Map: people reached nearby ---------- */
  document.querySelectorAll('[data-map]').forEach(map => whenVisible(map, () => {
    const counter = map.closest('.scr-frame').querySelector('[data-reach]');
    let n = 0;
    const tick = () => {
      if (map.querySelectorAll('.person').length > 22) { map.querySelectorAll('.person').forEach(p => p.remove()); n = 0; }
      const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * 68;
      const p = document.createElement('div');
      p.className = 'person';
      p.style.left = 'calc(50% + ' + (Math.cos(a) * r - 5) + 'px)';
      p.style.top = 'calc(50% + ' + (Math.sin(a) * r - 5) + 'px)';
      map.appendChild(p);
      n += 37 + Math.floor(Math.random() * 40);
      counter.textContent = n.toLocaleString('en-IN');
    };
    tick(); setInterval(tick, 700);
  }));

  /* ---------- Shop ad: order toasts ---------- */
  document.querySelectorAll('[data-orders]').forEach(t => whenVisible(t, () => {
    const O = [['🛍️', 'New order · ₹349', 'Hyderabad'], ['🛍️', 'New order · ₹698', 'Pune'], ['🛒', 'Added to cart', 'Chennai'], ['🛍️', 'New order · ₹1,047', 'Bengaluru']];
    let i = 0;
    const show = () => {
      const [ic, a, b] = O[i++ % O.length];
      t.innerHTML = ic + ' <span><b>' + a + '</b><br>' + b + ' · just now</span>';
      t.classList.add('show');
      setTimeout(() => t.classList.remove('show'), 2200);
    };
    show(); setInterval(show, 3000);
  }));

  /* ---------- Instagram followers counting ---------- */
  document.querySelectorAll('[data-followers]').forEach(el => whenVisible(el, () => {
    const up = el.parentElement.querySelector('.up');
    let f = 1240, today = 0;
    setInterval(() => {
      const add = 1 + Math.floor(Math.random() * 4);
      f += add; today += add;
      el.textContent = f.toLocaleString('en-IN');
      up.textContent = '▲ ' + today + ' today';
      if (today > 160) { f = 1240; today = 0; }
    }, 900);
  }));

  /* ---------- Design editor: switch designs ---------- */
  document.querySelectorAll('[data-editor]').forEach(ed => whenVisible(ed, () => {
    const art = ed.querySelector('.art'), pages = ed.querySelectorAll('.ed-pages div');
    let i = 0;
    setInterval(() => {
      pages[i].classList.remove('on'); i = (i + 1) % pages.length; pages[i].classList.add('on');
      art.style.backgroundImage = pages[i].style.backgroundImage;
    }, 2200);
  }));

  /* ---------- Ads Manager: in review -> active ---------- */
  document.querySelectorAll('[data-ads]').forEach(am => whenVisible(am, async () => {
    const rows = am.querySelectorAll('.am-row');
    for (;;) {
      rows.forEach(r => { r.querySelector('.tog').classList.remove('on'); const s = r.querySelector('.status'); s.className = 'status review'; s.textContent = 'In review'; });
      await wait(1800);
      for (const r of rows) {
        await wait(1100);
        r.querySelector('.tog').classList.add('on');
        const s = r.querySelector('.status'); s.className = 'status active'; s.textContent = 'Active';
      }
      await wait(4000);
    }
  }));

  /* ---------- Audit doc: fixes appear ---------- */
  document.querySelectorAll('[data-audit]').forEach(doc => whenVisible(doc, async () => {
    const fixes = doc.querySelectorAll('.fix');
    for (;;) {
      fixes.forEach(f => f.classList.remove('show'));
      for (const f of fixes) { await wait(900); f.classList.add('show'); }
      await wait(4000);
    }
  }));

  /* ---------- Lock screen: first enquiries arrive ---------- */
  document.querySelectorAll('[data-lock]').forEach(box => whenVisible(box, () => {
    const N = [
      ['#25D366', 'W', 'WhatsApp', 'now', 'Hi, what are the fees for Class 10?'],
      ['#0866FF', 'f', 'New lead', '2m', 'Ravi K. · Inter MPC · Guntur'],
      ['#25D366', 'W', 'WhatsApp', '5m', 'Is there a demo class this Sunday?'],
      ['#0866FF', 'f', 'New lead', '9m', 'Sneha P. · Class 10 · Tenali']
    ];
    let i = 0;
    const add = () => {
      const [c, ic, t, w, m] = N[i++ % N.length];
      const el = document.createElement('div');
      el.className = 'lnotif';
      el.innerHTML = '<div class="ic" style="background:' + c + '">' + ic + '</div><b>' + t + '<i>' + w + '</i></b><p>' + m + '</p>';
      box.prepend(el);
      while (box.children.length > 3) box.lastChild.remove();
    };
    add(); setInterval(add, 2300);
  }));

  /* ---------- Goal picker: one phone, switching screens ---------- */
  document.querySelectorAll('[data-picker]').forEach(pk => {
    const btns = pk.querySelectorAll('.goal-btn'), screens = pk.querySelectorAll('.phone-stage .scr-frame');
    const DUR = 7000; let i = 0, timer = null, auto = true;
    const show = n => {
      i = n;
      btns.forEach((b, k) => { b.classList.toggle('on', k === n); b.classList.toggle('hold', !auto); b.setAttribute('aria-selected', k === n); });
      screens.forEach((s, k) => s.classList.toggle('on', k === n));
    };
    btns.forEach((b, k) => b.addEventListener('click', () => { auto = false; clearInterval(timer); show(k); }));
    pk.style.setProperty('--dur', DUR / 1000 + 's');
    show(0);
    whenVisible(pk, () => { timer = setInterval(() => { if (auto) show((i + 1) % btns.length); }, DUR); });
  });
})();
