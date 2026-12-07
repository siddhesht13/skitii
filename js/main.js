/* Skitii – Option B: light hero + one-person story. Vanilla JS, no dependencies. */
{
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const seg = (p, a, b) => clamp((p - a) / (b - a));
  const ease = t => t * t * (3 - 2 * t);
  const easeOut = t => 1 - Math.pow(1 - t, 3);
  const easeBack = t => { const c = 1.6; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- nav ---------- */
  const nav = $('#nav'), toggle = $('#navToggle'), links = $('#navLinks');
  const closeMenu = () => { links.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); toggle.setAttribute('aria-label', 'Open menu'); };
  toggle.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') !== 'true';
    toggle.setAttribute('aria-expanded', open); toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    links.classList.toggle('open', open);
  });
  links.addEventListener('click', e => { if (e.target.closest('a')) closeMenu(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && links.classList.contains('open')) { closeMenu(); toggle.focus(); } });

  /* ---------- active section in the nav ---------- */
  const navAnchors = $$('#navLinks a[href^="#"]');
  const targets = navAnchors.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window && targets.length) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        navAnchors.forEach(a => { const on = a.getAttribute('href') === '#' + en.target.id; a.classList.toggle('is-current', on); on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    targets.forEach(t => io.observe(t));
  }

  /* ---------- statement words ---------- */
  const statement = $('#statement');
  statement.innerHTML = statement.textContent.trim().split(/\s+/).map(w => `<span class="w">${w}</span>`).join(' ');
  const words = $$('.w', statement);

  /* ---------- story elements ---------- */
  const story = $('#story'), fig = $('.story__fig');
  const strapImg = $('#strapImg'), pod = $('#pod'), hp = $('#hp'), hpShadow = $('#hpShadow'), arcs = $('#arcs'), link = $('#link');
  const rings = $$('#rings i');
  const sSteps = $$('.phase'), bars = $$('.rail b');

  const heroCopy = $('.hl__copy'), heroProd = $('.hl__product');
  const kitImg = $('.kit__img'), kitParts = $$('.kit__part'), kitSpots = $$('.kit__spot'), kitEl = $('.kit');

  const setStep = i => {
    if (story.dataset.step === String(i)) return;
    story.dataset.step = i;
    sSteps.forEach((li, k) => { li.classList.toggle('is-active', k === i); li.classList.toggle('is-past', k < i); });
  };

  const scenes = {
    heroLight(p) {
      const c = seg(p, 0.3, 0.7);
      heroCopy.style.opacity = 1 - c;
      heroCopy.style.transform = `translateY(${-c * 48}px)`;
      const t = ease(seg(p, 0, 0.65));
      heroProd.style.transform = `translate(-50%, ${(1 - t) * 10 - t * 16}vh) scale(${0.9 + 0.1 * t})`;
      heroProd.classList.toggle('chips-on', p > 0.4);
    },
    statement(p) {
      const n = Math.round(seg(p, 0.08, 0.85) * words.length);
      words.forEach((w, i) => w.classList.toggle('on', i < n));
    },
    story(p, vh, vw) {
      // intro
      const f = ease(seg(p, 0, 0.06));
      fig.style.opacity = f; fig.style.transform = `translateY(${(1 - f) * 30}px)`;
      // SENSE: the sensor is placed on the chest, then the strap spreads outwards round the body
      const st = seg(p, 0.08, 0.26), se = easeOut(st);
      // the strap is brought in from just below, slightly larger and soft, then settles snugly onto the chest
      const sc = 1.12 - 0.12 * se, ty = (1 - se) * 34;
      strapImg.style.opacity = clamp(st * 2.2);
      strapImg.style.filter = se < 0.999 ? `blur(${(1 - se) * 5}px)` : '';
      strapImg.setAttribute('transform', `translate(0 ${ty}) translate(300 548) scale(${sc}) translate(-300 -548)`);
      story.classList.toggle('pod-on', p > 0.26);
      // ADAPT: headphones settle on the same person, sound arcs + signal link
      const ht = seg(p, 0.38, 0.52);
      hp.setAttribute('transform', `translate(0 ${-(1 - easeOut(ht)) * 420})`);
      hp.style.opacity = clamp(ht * 3);
      hpShadow.style.opacity = ease(seg(p, 0.46, 0.52));
      story.classList.toggle('hp-on', p > 0.52);
      arcs.style.opacity = p > 0.52 ? 1 : 0;
      link.style.opacity = seg(p, 0.5, 0.6);
      // RECORD: pulse rings flood the background, signal line sweeps across
      const maxS = Math.hypot(vw, vh) * 2.2 / 120;
      rings.forEach((r, i) => {
        const t = seg(p, 0.66 + i * 0.05, 0.86 + i * 0.05);
        r.style.transform = `scale(${t * maxS})`;
        r.style.opacity = t > 0 && t < 1 ? (1 - t) * 0.9 : 0;
      });
      story.classList.toggle('rec-done', p > 0.88);
      // steps + progress
      setStep(p < 0.06 ? -1 : p < 0.36 ? 0 : p < 0.65 ? 1 : 2);
      [[0.06, 0.36], [0.36, 0.65], [0.65, 0.95]].forEach(([a, b], k) => bars[k].style.setProperty('--f', `${seg(p, a, b) * 100}%`));
    },
    product(p) {
      const t = easeOut(seg(p, 0, 0.3));
      kitImg.style.transform = `translateY(${(1 - t) * 40}px) scale(${1.12 - 0.12 * t})`;
      kitImg.style.opacity = t;
      const i = p < 0.3 ? -1 : p < 0.5 ? 0 : p < 0.7 ? 1 : 2;
      kitEl.dataset.i = i;
      kitParts.forEach((el, k) => { el.classList.toggle('is-active', k === i); el.classList.toggle('is-done', k < i); });
      kitSpots.forEach((el, k) => el.classList.toggle('is-active', k === i));
    }
  };

  const sceneEls = $$('[data-scene]');
  let ticking = false;
  const update = () => {
    ticking = false;
    const vh = window.innerHeight, vw = window.innerWidth;
    nav.classList.toggle('nav--solid', window.scrollY > 10);
    if (reduced) return;
    for (const el of sceneEls) {
      const r = el.getBoundingClientRect();
      if (r.bottom < -vh || r.top > vh * 2) continue;
      const p = clamp(-r.top / Math.max(1, el.offsetHeight - vh));
      scenes[el.dataset.scene]?.(p, vh, vw);
    }
  };
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  if (reduced) {
    heroProd.classList.add('chips-on'); words.forEach(w => w.classList.add('on')); kitParts.forEach(el => el.classList.add('is-done')); kitImg.style.opacity = 1;
    strapImg.style.opacity = 1; strapImg.style.filter = ''; fig.style.opacity = 1;
    story.classList.add('pod-on', 'hp-on', 'rec-done'); story.dataset.step = 2; sSteps.forEach(li => li.classList.add('is-active'));
    arcs.style.opacity = 1; link.style.opacity = 1; hpShadow.style.opacity = 1; hp.style.opacity = 1;
  }
  update();

  /* ---------- statistic count-up ---------- */
  const counters = $$('[data-count]');
  if (!reduced) counters.forEach(c => { c.textContent = '0'; });
  const countIO = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      countIO.unobserve(en.target);
      const el = en.target, end = +el.dataset.count;
      if (reduced) { el.textContent = end; return; }
      const t0 = performance.now();
      const tick = now => { const k = ease(clamp((now - t0) / 1400)); el.textContent = Math.round(end * k); if (k < 1) requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    });
  }, { threshold: 0.6 });
  counters.forEach(c => countIO.observe(c));

  /* ---------- gallery: continuous marquee (CSS animation; duplicate set for a seamless loop) ---------- */
  const track = $('#galTrack');
  if (track && !reduced) {
    const set = $$('.slide', track);
    set.forEach(s => { const c = s.cloneNode(true); c.setAttribute('aria-hidden', 'true'); c.querySelectorAll('img').forEach(i => i.alt = ''); track.appendChild(c); });
    track.classList.add('is-marquee');
  }

  /* ---------- demo form ---------- */
  const form = $('#form'), msg = $('#formMsg');
  form.addEventListener('submit', e => {
    e.preventDefault();
    let bad = null;
    $$('input[required], select[required]', form).forEach(f => {
      const ok = f.type === 'checkbox' ? f.checked : f.type === 'email' ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.value.trim()) : f.value.trim() !== '';
      f.classList.toggle('is-invalid', !ok); f.setAttribute('aria-invalid', String(!ok));
      if (!ok && !bad) bad = f;
    });
    if (bad) {
      msg.className = 'form__msg field--full err';
      msg.textContent = bad.type === 'email' ? 'Enter a valid work email, for example name@hospital.org.' : bad.type === 'checkbox' ? 'Tick the consent box so we can reply to you.' : 'Fill in the highlighted fields to continue.';
      bad.focus(); return;
    }
    const btn = form.querySelector('button[type=submit], .btn');
    btn.classList.add('is-sending'); btn.disabled = true; btn.dataset.label = btn.textContent; btn.textContent = 'Sending…';
    setTimeout(() => {
      btn.classList.remove('is-sending'); btn.classList.add('is-sent'); btn.textContent = 'Request sent';
      msg.className = 'form__msg field--full ok';
      msg.textContent = 'Thanks. This is a design preview, so nothing was sent. On the live site this request goes to the SKITII team.';
      form.reset();
      setTimeout(() => { btn.classList.remove('is-sent'); btn.disabled = false; btn.textContent = btn.dataset.label; }, 2600);
    }, reduced ? 0 : 900);
  });
  form.addEventListener('input', e => { if (e.target.classList.contains('is-invalid')) { e.target.classList.remove('is-invalid'); e.target.removeAttribute('aria-invalid'); } });

  /* ---------- micro-interactions ---------- */
  // 1. reading progress progBar
  const progBar = document.createElement('div'); progBar.className = 'progress'; progBar.setAttribute('aria-hidden', 'true'); document.body.appendChild(progBar);
  // 2. back-to-toTop button
  const toTop = document.createElement('a'); toTop.href = '#top'; toTop.className = 'to-top'; toTop.setAttribute('aria-label', 'Back to top');
  toTop.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>'; document.body.appendChild(toTop);
  let uiTicking = false;
  const onScrollUI = () => {
    const h = document.documentElement.scrollHeight - innerHeight;
    progBar.style.transform = `scaleX(${h > 0 ? scrollY / h : 0})`;
    toTop.classList.toggle('is-on', scrollY > innerHeight * 1.5);
    uiTicking = false;
  };
  addEventListener('scroll', () => { if (!uiTicking) { uiTicking = true; requestAnimationFrame(onScrollUI); } }, { passive: true });
  onScrollUI();
  // 3. reveal cards and headings once as they enter, with a small stagger
  if (!reduced && 'IntersectionObserver' in window) {
    const groups = ['.who__grid', '.founders__grid', '.trust__facts', '.founders__head', '.founders__quote', '.who h2', '.trust h2', '.contact', '.stat', '.clinical__intro', '.clinical__detail'];
    const items = [];
    groups.forEach(sel => $$(sel).forEach(g => {
      const kids = g.matches('.who__grid, .founders__grid, .trust__facts') ? [...g.children] : [g];
      kids.forEach((k, i) => { k.classList.add('reveal'); k.style.setProperty('--d', `${i * 90}ms`); items.push(k); });
    }));
    const rio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); rio.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
    items.forEach(i => rio.observe(i));
  }
  // 4. press ripple on buttons
  $$('.btn, .icon-btn, .nav__cta').forEach(b => b.addEventListener('pointerdown', e => {
    if (reduced) return;
    const r = b.getBoundingClientRect(), s = document.createElement('span');
    s.className = 'ripple'; s.style.left = `${e.clientX - r.left}px`; s.style.toTop = `${e.clientY - r.toTop}px`;
    b.appendChild(s); setTimeout(() => s.remove(), 650);
  }));
  // 5. spotlight that follows the pointer on cards (desktop only)
  if (matchMedia('(hover:hover)').matches && !reduced) {
    $$('.who article, .founder, .trust__facts > div, .kit__part').forEach(c => {
      c.classList.add('spot');
      c.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(); c.style.setProperty('--mx', `${e.clientX - r.left}px`); c.style.setProperty('--my', `${e.clientY - r.toTop}px`); });
    });
  }

  /* ---------- How the signal works: live RR playhead ---------- */
  const rrFig = $('.rr');
  if (rrFig) {
    const svg = $('svg', rrFig), W = svg.viewBox.baseVal.width;
    const beats = $$('.rr__beats line', rrFig), gaps = $$('.rr__gaps rect', rrFig);
    const head = $('.rr__head', rrFig), trail = $('.rr__trail', rrFig);
    const lastEl = $('#rrLast'), rmEl = $('#rrRmssd');
    const bx = beats.map(l => +l.getAttribute('x1'));
    const rr = gaps.map(g => Math.round(780 + (+g.getAttribute('width') - 58) * 9));
    if (reduced) { head.style.display = 'none'; }
    else {
      let on = false, t0 = performance.now(), lastIdx = -1;
      new IntersectionObserver(([e]) => { on = e.isIntersecting; }, { threshold: .2 }).observe(rrFig);
      const CYCLE = 7000;
      const tick = now => {
        if (on && !document.hidden) {
          const p = ((now - t0) % CYCLE) / CYCLE, x = p * W;
          head.setAttribute('x1', x); head.setAttribute('x2', x);
          trail.setAttribute('width', x);
          let idx = -1; bx.forEach((b, i) => { if (x >= b) idx = i; });
          if (idx !== lastIdx) {
            beats.forEach((l, i) => l.classList.toggle('is-hit', i === idx));
            gaps.forEach((g, i) => g.classList.toggle('is-done', i < idx));
            if (idx > 0) {
              const r = rr[idx - 1]; lastEl.textContent = r;
              const d = rr.slice(Math.max(0, idx - 8), idx).map((v, k, a) => k ? (v - a[k - 1]) ** 2 : null).filter(v => v !== null);
              if (d.length) rmEl.textContent = Math.round(Math.sqrt(d.reduce((a, b) => a + b, 0) / d.length) * .6);
              lastEl.parentElement.classList.remove('bump'); void lastEl.offsetWidth; lastEl.parentElement.classList.add('bump');
            }
            lastIdx = idx;
          }
        } else t0 += 16;
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }
  }
}
