/* Cabaña del Primo · interações com Motion (motion.dev)
   - Entradas ao rolar no padrão do AnimateOnScroll da PrimeVue: o elemento declara
     o efeito em data-enter (fade-up, fade-in, zoom-in, slide-left, slide-right)
     e o inView do Motion aplica quando ele aparece.
   - Botões com resposta de mola ao pressionar, botão magnético e cartões com hover.
   Respeita "reduzir movimento" (do sistema ou do botão do rodapé). */
(() => {
  if (!window.Motion) return;
  const { animate, inView, hover, press, stagger } = Motion;
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  const reduced = () => {
    try { if (localStorage.getItem('cdp-motion') === 'reduce') return true; } catch (e) { /* sem storage */ }
    return matchMedia('(prefers-reduced-motion: reduce)').matches;
  };
  if (reduced()) return;

  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const spring = { type: 'spring', stiffness: 380, damping: 26 };
  const soft = { type: 'spring', stiffness: 160, damping: 20 };

  // ---------- Entradas ao rolar (estilo AnimateOnScroll) ----------
  const ENTER = {
    'fade-up': { from: { opacity: 0, y: 32 }, to: { opacity: 1, y: 0 } },
    'fade-in': { from: { opacity: 0 }, to: { opacity: 1 } },
    'zoom-in': { from: { opacity: 0, scale: 0.92 }, to: { opacity: 1, scale: 1 } },
    'slide-left': { from: { opacity: 0, x: 48 }, to: { opacity: 1, x: 0 } },
    'slide-right': { from: { opacity: 0, x: -48 }, to: { opacity: 1, x: 0 } },
  };
  const groups = new Map();
  $$('[data-enter]').forEach((el) => {
    const fx = ENTER[el.dataset.enter] || ENTER['fade-up'];
    animate(el, fx.from, { duration: 0 });
    // elementos irmãos com data-enter entram em sequência
    const key = el.parentElement;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(el);
  });
  groups.forEach((els) => {
    inView(els[0].parentElement, () => {
      els.forEach((el, i) => {
        const fx = ENTER[el.dataset.enter] || ENTER['fade-up'];
        animate(el, fx.to, { ...soft, delay: i * 0.09 });
      });
    }, { amount: 0.25 });
  });

  // ---------- Pressionar: todos os botões respondem com mola ----------
  press('.hd__book, .hero__cta, .bk__go, .story__nav, .stepper button, .to-top, .cta, .bk__close, .chip > span, .opt-unit__box', (el) => {
    animate(el, { scale: 0.94 }, spring);
    return () => animate(el, { scale: 1 }, spring);
  });

  if (!fine) return; // os efeitos abaixo dependem de mouse

  // ---------- Botões magnéticos: seguem o cursor quando ele se aproxima ----------
  $$('.hero__cta, .hd__book').forEach((btn) => {
    const zone = btn.parentElement;
    zone.addEventListener('pointermove', (e) => {
      const r = btn.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      const near = Math.hypot(dx, dy) < Math.max(r.width, 120);
      animate(btn, near ? { x: dx * 0.25, y: dy * 0.35 } : { x: 0, y: 0 }, soft);
    });
    zone.addEventListener('pointerleave', () => animate(btn, { x: 0, y: 0 }, soft));
  });

  // ---------- Cartões das unidades: sobem com mola no hover ----------
  hover('.unit', (card) => {
    const img = card.querySelector('.unit__media'); // a foto já tem parallax do GSAP: o zoom vai na moldura
    animate(card, { y: -8 }, soft);
    if (img) animate(img, { scale: 1.06 }, soft);
    return () => {
      animate(card, { y: 0 }, soft);
      if (img) animate(img, { scale: 1 }, soft);
    };
  });

  // ---------- Links do rodapé e do menu: leve deslocamento ----------
  hover('.ft__social a, .hd__nav a', (a) => {
    animate(a, { y: -2 }, spring);
    return () => animate(a, { y: 0 }, spring);
  });
})();
