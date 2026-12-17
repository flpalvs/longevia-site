/* Longevia · interações da narrativa */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- WhatsApp com mensagem pronta ---------- */
  const msg = encodeURIComponent('Olá, Gabriela! Vim pelo site da Longevia e gostaria de agendar uma avaliação domiciliar.');
  $$('[data-wa]').forEach(a => { a.href = `https://wa.me/5561996111217?text=${msg}`; });

  /* ---------- Ano ---------- */
  $$('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });

  /* ---------- Menu mobile ---------- */
  const toggle = $('[data-menu-toggle]');
  const menu = $('[data-menu]');
  const setMenu = open => {
    toggle.setAttribute('aria-expanded', open);
    toggle.querySelector('.sr-only').textContent = open ? 'Fechar menu' : 'Abrir menu';
    document.body.classList.toggle('menu-open', open);
    if (open) $('[data-header]').classList.remove('is-hidden');
    if (open) { menu.hidden = false; requestAnimationFrame(() => menu.classList.add('is-open')); }
    else { menu.classList.remove('is-open'); setTimeout(() => { if (!menu.classList.contains('is-open')) menu.hidden = true; }, 700); }
    document.documentElement.style.overflow = open ? 'hidden' : '';
  };
  toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
  $$('a', menu).forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('menu-open')) setMenu(false); });

  /* ---------- Reveal ao rolar ---------- */
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -10% 0px', threshold: .08 });
  $$('.reveal').forEach(el => io.observe(el));

  /* ---------- História: passos com imagem fixa ---------- */
  const steps = $$('[data-step]');
  const stepImgs = $$('[data-step-img]');
  const caption = $('[data-step-caption]');
  let activeStep = 0;
  const setStep = i => {
    if (i === activeStep) return;
    activeStep = i;
    steps.forEach((s, k) => s.classList.toggle('is-active', k === i));
    stepImgs.forEach((img, k) => img.classList.toggle('is-active', k === i));
    if (caption) {
      caption.style.opacity = 0;
      setTimeout(() => { caption.textContent = steps[i].dataset.caption; caption.style.opacity = 1; }, 250);
    }
  };
  if (caption) caption.style.transition = 'opacity .4s';

  /* ---------- Pequenos momentos: rolagem horizontal ---------- */
  const hs = $('[data-hscroll]');
  const track = $('[data-hscroll-track]');
  const bar = $('[data-hscroll-bar]');
  let hsDistance = 0;
  const hsMQ = matchMedia('(min-width: 900px) and (min-height: 560px)');
  const sizeHS = () => {
    if (!hs) return;
    const isStatic = reduce || !hsMQ.matches;
    hs.classList.toggle('is-static', isStatic);
    if (isStatic) { hs.style.height = ''; track.style.transform = ''; return; }
    hsDistance = Math.max(0, track.scrollWidth - innerWidth);
    hs.style.height = `${innerHeight + hsDistance}px`;
  };

  /* ---------- Marquee: duplica para loop contínuo ---------- */
  if (!reduce) $$('.marquee__row').forEach(row => {
    [...row.children].forEach(img => { const c = img.cloneNode(true); c.alt = ''; c.setAttribute('aria-hidden', 'true'); row.append(c); });
  });

  /* ---------- Header + flutuante + menu ativo ---------- */
  const header = $('[data-header]');
  const waFloat = $('[data-wa-float]');
  const sections = $$('main section[id]');
  const darkSections = $$('.hero, .momentos, .recursos, .depoimentos, .agendar, .footer');
  const navLinks = $$('.nav a');
  const parallax = $('.agendar__media img');
  let lastY = scrollY;

  const tick = () => {
    const y = scrollY;
    const vh = innerHeight;

    // header
    header.classList.toggle('is-scrolled', y > 30);
    const goingDown = y > lastY + 4, goingUp = y < lastY - 4;
    if (!document.body.classList.contains('menu-open')) {
      if (goingDown && y > vh * .8) header.classList.add('is-hidden');
      else if (goingUp) header.classList.remove('is-hidden');
    }
    lastY = y;

    // seção atual (destaca o link do menu)
    let current = sections[0];
    for (const c of sections) if (c.getBoundingClientRect().top <= vh * .45) current = c;
    navLinks.forEach(a => a.classList.toggle('is-current', a.getAttribute('href') === `#${current.id}`));

    // fundo escuro sob elementos fixos
    const isDarkAt = py => darkSections.some(s => { const r = s.getBoundingClientRect(); return r.top <= py && r.bottom >= py; });
    waFloat.classList.toggle('on-dark', isDarkAt(vh - 40));
    waFloat.classList.toggle('is-visible', y > vh * .9);

    // história
    if (steps.length) {
      let idx = 0;
      steps.forEach((s, k) => { if (s.getBoundingClientRect().top < vh * .55) idx = k; });
      setStep(idx);
    }

    // scroll horizontal
    if (hs && !hs.classList.contains('is-static')) {
      const r = hs.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -r.top / hsDistance || 0));
      track.style.transform = `translate3d(${-p * hsDistance}px,0,0)`;
      bar.style.transform = `scaleX(${p})`;
    }

    // parallax suave
    if (parallax && !reduce) {
      const r = parallax.parentElement.getBoundingClientRect();
      if (r.bottom > 0 && r.top < vh) {
        const p = (r.top + r.height / 2 - vh / 2) / vh;
        parallax.style.transform = `translate3d(0, ${(-6 + p * 10).toFixed(2)}%, 0)`;
      }
    }
  };

  let ticking = false;
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { tick(); ticking = false; }); } };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', () => { sizeHS(); onScroll(); });
  hsMQ.addEventListener?.('change', () => { sizeHS(); onScroll(); });
  addEventListener('load', () => { sizeHS(); tick(); });
  sizeHS(); tick();

  /* ---------- Acordeão: um aberto por vez, com animação ---------- */
  const acc = $('[data-accordion]');
  if (acc) {
    const items = $$('details', acc);
    items.forEach(d => {
      const sum = $('summary', d);
      const body = $('.d', d);
      sum.addEventListener('click', e => {
        e.preventDefault();
        const opening = !d.open;
        const animate = (el, open) => {
          if (reduce) { el.parentElement.open = open; return; }
          if (open) {
            el.parentElement.open = true;
            const h = el.scrollHeight;
            el.animate([{ height: '0px', opacity: 0 }, { height: `${h}px`, opacity: 1 }], { duration: 450, easing: 'cubic-bezier(.22,.8,.24,1)' });
          } else {
            const h = el.scrollHeight;
            const a = el.animate([{ height: `${h}px`, opacity: 1 }, { height: '0px', opacity: 0 }], { duration: 350, easing: 'cubic-bezier(.22,.8,.24,1)' });
            a.onfinish = () => { el.parentElement.open = false; };
          }
        };
        if (opening) items.forEach(o => { if (o !== d && o.open) animate($('.d', o), false); });
        animate(body, opening);
      });
    });
  }
})();
