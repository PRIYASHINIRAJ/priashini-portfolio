(function () {
  const hasGsap = typeof gsap !== 'undefined';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ---------- split helpers ---------- */
  $$('[data-split]').forEach(el => {
    el.innerHTML = [...el.textContent].map(c => `<span class="ch chrome">${c}</span>`).join('');
  });
  $$('[data-words]').forEach(el => {
    const walk = node => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(w => {
            if (!w) return;
            if (/^\s+$/.test(w)) frag.appendChild(document.createTextNode(w));
            else { const s = document.createElement('span'); s.className = 'w'; s.textContent = w; frag.appendChild(s); }
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) walk(n);
      });
    };
    walk(el);
  });

  if (!hasGsap) { // graceful fallback if CDN fails
    document.body.classList.remove('is-loading');
    $('#loader').remove();
    window.Portrait && Portrait.assemble();
    $$('.lead .w').forEach(w => (w.style.opacity = 1));
    return;
  }
  gsap.registerPlugin(ScrollTrigger);

  /* ---------- smooth scroll ---------- */
  let lenis = null;
  ScrollTrigger.config({ ignoreMobileResize: true });
  if (!reduce && typeof Lenis !== 'undefined') {
    lenis = new Lenis({ lerp: 0.09, smoothWheel: true, syncTouch: false });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    lenis.stop();
  }
  window.__lenis = lenis;
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const t = $(a.getAttribute('href'));
    if (!t) return;
    e.preventDefault();
    $('.nav').classList.remove('open');
    lenis ? lenis.scrollTo(t, { offset: 0, duration: 1.6 }) : t.scrollIntoView({ behavior: 'smooth' });
  }));

  /* ---------- loader ---------- */
  const word = $('.ld-word');
  const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ!<>/\\#%&*01';
  function scramble(el, target, dur) {
    return new Promise(res => {
      const start = performance.now();
      (function tick(now) {
        const p = Math.min(1, (now - start) / dur);
        const n = Math.floor(p * target.length);
        let out = target.slice(0, n);
        for (let i = n; i < target.length; i++) out += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        el.textContent = out;
        p < 1 ? requestAnimationFrame(tick) : res();
      })(start);
    });
  }

  function heroIn() {
    document.body.classList.remove('is-loading');
    lenis && lenis.start();
    window.Portrait && Portrait.assemble();
    gsap.from('.hero-title .ch', { yPercent: 110, rotateX: -80, opacity: 0, duration: 1.2, stagger: 0.05, ease: 'expo.out' });
    gsap.from('.hero-sub, .hero-meta, .scroll-cue', { opacity: 0, y: 20, duration: 1, delay: .6, stagger: .1 });
    gsap.from('.nav', { y: -40, opacity: 0, duration: 1, delay: .3, ease: 'power3.out' });
  }

  const seen = sessionStorage.getItem('pr-intro');
  const tl = gsap.timeline({ paused: true, onComplete: () => { $('#loader').remove(); } });
  tl.to('.ld-glow', { opacity: 1, scale: 1.2, duration: 1.2, ease: 'sine.inOut' })
    .to('.ld-dot', { opacity: 1, duration: .5 }, '<.2')
    .to('.ld-dot', { scaleX: .7, scaleY: 1.3, duration: .35, yoyo: true, repeat: 1, ease: 'sine.inOut' })
    .to('.ld-dot', { opacity: 0, duration: .15 })
    .fromTo('.ld-bang', { opacity: 0, scaleY: .2 }, { opacity: 1, scaleY: 1, duration: .45, ease: 'back.out(2)' }, '<')
    .to('.ld-bang', { opacity: 0, scale: 1.4, filter: 'blur(8px)', duration: .3, delay: .35 })
    .add(() => { gsap.set(word, { opacity: 1 }); scramble(word, 'PRIASHINI', 900); }, '<')
    .to('.ld-glow', { scale: 2.4, opacity: .5, duration: 1.2 }, '<')
    .to({}, { duration: 1.05 })
    .add(() => scramble(word, 'PORTFOLIO', 500))
    .to({}, { duration: .65 })
    .to(word, { scale: 1.6, opacity: 0, filter: 'blur(10px)', duration: .6, ease: 'power2.in' })
    .add(heroIn, '-=.15')
    .to('#loader', { opacity: 0, duration: .6 }, '<');

  function skip() { tl.progress(1); }
  $('.ld-skip').addEventListener('click', skip);
  if (seen || reduce) { tl.timeScale(3); }
  sessionStorage.setItem('pr-intro', '1');
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => tl.play());

  /* ---------- nav ---------- */
  const nav = $('.nav');
  ScrollTrigger.create({
    start: 0, end: 'max',
    onUpdate: s => {
      nav.classList.toggle('scrolled', s.scroll() > 40);
      gsap.set('.nav-progress span', { scaleX: s.progress });
    }
  });
  $('.burger').addEventListener('click', () => nav.classList.toggle('open'));
  const links = $$('.nav nav a');
  ['home', 'about', 'services', 'skills', 'work', 'play', 'contact'].forEach(id => {
    const sec = document.getElementById(id);
    if (!sec) return;
    ScrollTrigger.create({
      trigger: sec, start: 'top 50%', end: 'bottom 50%',
      onToggle: s => s.isActive && links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + id))
    });
  });
  // sections between nav entries keep the nearest one active
  [['journey', 'services']].forEach(([id, map]) => {
    const sec = document.getElementById(id);
    sec && ScrollTrigger.create({ trigger: sec, start: 'top 50%', end: 'bottom 50%',
      onToggle: s => s.isActive && links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + map)) });
  });

  /* ---------- hero scroll: dissolve portrait ---------- */
  ScrollTrigger.create({
    trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true,
    onUpdate: s => window.Portrait && Portrait.setDissolve(s.progress)
  });
  gsap.to('.hero-title', { yPercent: -60, scale: .85, opacity: 0, ease: 'none',
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

  /* ---------- generic reveals ---------- */
  $$('.reveal-up').forEach(el => gsap.from(el, {
    y: 90, opacity: 0, duration: 1.2, ease: 'expo.out',
    scrollTrigger: { trigger: el, start: 'top 88%' }
  }));
  $$('.sec-label').forEach(el => gsap.from(el, { x: -30, opacity: 0, duration: .9, scrollTrigger: { trigger: el, start: 'top 90%' } }));

  gsap.to('.lead .w', {
    opacity: 1, stagger: .05, ease: 'none',
    scrollTrigger: { trigger: '.intro-card', start: 'top 80%', end: 'bottom 45%', scrub: true }
  });

  $$('[data-count]').forEach(el => {
    const to = parseFloat(el.dataset.count), dec = +(el.dataset.dec || 0), suf = el.dataset.suffix || '';
    const o = { v: 0 };
    gsap.to(o, { v: to, duration: 2, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 90%' },
      onUpdate: () => (el.textContent = o.v.toFixed(dec) + suf) });
  });

  gsap.from('.svc', { y: 60, opacity: 0, stagger: .1, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '.svc-list', start: 'top 80%' } });

  gsap.to('.tl-line span', { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '.timeline', start: 'top 70%', end: 'bottom 70%', scrub: true } });
  $$('.tl-item').forEach(el => gsap.from(el, { x: innerWidth > 700 ? 60 : 0, y: innerWidth > 700 ? 0 : 40, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 82%' } }));

  ScrollTrigger.batch('.by-col', {
    start: 'top 90%',
    onEnter: b => gsap.from(b, { y: 70, opacity: 0, stagger: .1, duration: 1.1, ease: 'expo.out', overwrite: true })
  });

  /* ---------- big headings: wipe up from below ---------- */
  $$('.huge, .serif-title').forEach(h => {
    gsap.fromTo(h, { clipPath: 'inset(100% 0 0 0)', y: 40 }, { clipPath: 'inset(0% 0 0 0)', y: 0, duration: 1.3, ease: 'expo.out',
      scrollTrigger: { trigger: h, start: 'top 90%' } });
  });

  gsap.from('.ct-title .ln > span', { yPercent: 110, duration: 1.2, stagger: .12, ease: 'expo.out',
    scrollTrigger: { trigger: '.contact', start: 'top 70%' } });
  gsap.from('.ct-card', { y: 80, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.contact', start: 'top 60%' } });
  gsap.from('.foot-big', { yPercent: 40, opacity: 0, ease: 'none', scrollTrigger: { trigger: '.foot', start: 'top bottom', end: 'bottom bottom', scrub: true } });
  gsap.from('.play-stage', { scale: .9, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.play-stage', start: 'top 85%' } });

  /* ---------- cursor ---------- */
  const cur = $('.cursor'), dot = $('.c-dot'), ring = $('.c-ring');
  if (cur && matchMedia('(hover:hover)').matches) {
    const xD = gsap.quickTo(dot, 'x', { duration: .1 }), yD = gsap.quickTo(dot, 'y', { duration: .1 });
    const xR = gsap.quickTo(ring, 'x', { duration: .45, ease: 'power3' }), yR = gsap.quickTo(ring, 'y', { duration: .45, ease: 'power3' });
    window.addEventListener('pointermove', e => { cur.classList.add('on'); xD(e.clientX); yD(e.clientY); xR(e.clientX); yR(e.clientY); });
    $$('a, button, .svc, .ring-card').forEach(el => {
      el.addEventListener('pointerenter', () => cur.classList.add('hover'));
      el.addEventListener('pointerleave', () => cur.classList.remove('hover'));
    });
  }

  /* ---------- magnetic buttons ---------- */
  $$('.btn-fill, .btn-ghost, .socials a, .nav-cv').forEach(b => {
    b.addEventListener('pointermove', e => {
      const r = b.getBoundingClientRect();
      gsap.to(b, { x: (e.clientX - r.left - r.width / 2) * .25, y: (e.clientY - r.top - r.height / 2) * .35, duration: .4 });
    });
    b.addEventListener('pointerleave', () => gsap.to(b, { x: 0, y: 0, duration: .6, ease: 'elastic.out(1,.4)' }));
  });

  /* ---------- copy email ---------- */
  $('#copyMail').addEventListener('click', () => {
    navigator.clipboard && navigator.clipboard.writeText('priyashiniraj15@gmail.com');
    const t = $('#toast'); t.classList.add('show'); setTimeout(() => t.classList.remove('show'), 1800);
  });

  window.addEventListener('load', () => ScrollTrigger.refresh());

  /* QA mode (?qa): jump every animation to its end state for static review */
  if (/[?&]qa\b/.test(location.search)) {
    tl.progress(1);
    ScrollTrigger.getAll().forEach(st => { if (st.animation) st.animation.progress(st.vars.scrub ? 0.999 : 1); st.kill(false); });
    gsap.set('.lead .w', { opacity: 1 });
    gsap.set('.hero-title', { clearProps: 'all' });
    window.Portrait && Portrait.setDissolve(0);
    window.__lenis = lenis; const y = +new URLSearchParams(location.search).get('qa') || 0;
    setTimeout(() => { lenis ? lenis.scrollTo(y, { immediate: true, force: true }) : scrollTo(0, y); }, 300);
  }
})();
