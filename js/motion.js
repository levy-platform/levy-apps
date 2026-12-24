// The movement of levy-platform.com (js/main.js there), with the same numbers.
// `animate(page)` runs after every page is drawn and cleans up after the last one.
// Without the libraries, or with reduced motion, the page is still and complete.
const animate = (() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const narrow = matchMedia('(max-width: 900px)');
  const EASE = 'expo.out';
  const moves = !still && window.gsap && window.ScrollTrigger;
  let clean = () => {};
  let lenis = null;

  if (moves) {
    document.documentElement.classList.add('anim');
    gsap.registerPlugin(ScrollTrigger);
    // Smooth scrolling for a mouse or a trackpad; a finger scrolls as usual.
    if (window.Lenis && matchMedia('(pointer: fine)').matches) {
      lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((t) => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    }
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
  }

  // The dark section: the phone stays, and the step next to it picks its screen.
  function story(page) {
    const steps = [...page.querySelectorAll('.sstep')];
    const screens = [...page.querySelectorAll('.scr')];
    if (!steps.length) return () => {};
    let current = 0, timer = null, waiting = false;
    const show = (i) => {
      current = i;
      steps.forEach((s, k) => s.classList.toggle('is-on', k === i));
      screens.forEach((s, k) => s.classList.toggle('is-on', k === i));
    };
    const sync = () => {
      waiting = false;
      if (narrow.matches) return;
      let active = 0;
      steps.forEach((s, k) => { if (s.getBoundingClientRect().top < innerHeight * 0.55) active = k; });
      if (active !== current) show(active);
    };
    const queue = () => { if (!waiting) { waiting = true; requestAnimationFrame(sync); } };
    // On a phone nothing stays in place: the screens take turns.
    const seen = new IntersectionObserver(([entry]) => {
      clearInterval(timer);
      if (entry.isIntersecting && narrow.matches && !still) timer = setInterval(() => show((current + 1) % steps.length), 3200);
    });
    seen.observe(page.querySelector('.story'));
    addEventListener('scroll', queue, { passive: true });
    addEventListener('resize', queue);
    sync();
    return () => {
      clearInterval(timer);
      seen.disconnect();
      removeEventListener('scroll', queue);
      removeEventListener('resize', queue);
    };
  }

  function run(page) {
    clean();
    const stopStory = story(page);
    if (!moves) { clean = stopStory; return; }

    const all = (s, from = page) => [...from.querySelectorAll(s)];
    const hero = page.querySelector('.hero');
    const drift = { trigger: hero, start: 'top top', end: 'bottom top', scrub: true };
    const context = gsap.context(() => {
      gsap.timeline({ delay: 0.15 })
        .to(all('[data-split] .wi', hero), { y: 0, duration: 1.1, ease: EASE, stagger: 0.07 })
        .to(all('[data-reveal]', hero), { opacity: 1, y: 0, duration: 1, ease: EASE, stagger: 0.1 }, '-=0.8');
      if (page.querySelector('.hv')) {
        gsap.to('.hv', { y: -10, duration: 3.2, ease: 'sine.inOut', yoyo: true, repeat: -1 });
        gsap.to('.ph-back', { y: -70, rotate: -9, ease: 'none', scrollTrigger: drift });
        gsap.to('.ph-front', { y: -25, ease: 'none', scrollTrigger: drift });
      }
      for (const h of all('[data-split]')) {
        if (!hero.contains(h)) gsap.to(all('.wi', h), { y: 0, duration: 1.1, ease: EASE, stagger: 0.06,
          scrollTrigger: { trigger: h, start: 'top 86%', once: true } });
      }
      ScrollTrigger.batch(all('[data-reveal]').filter((el) => !hero.contains(el)), {
        start: 'top 90%', once: true,
        onEnter: (batch) => gsap.to(batch, { opacity: 1, y: 0, duration: 1, ease: EASE, stagger: 0.08, overwrite: true }),
      });
      gsap.fromTo('.progress', { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });
    });
    clean = () => { stopStory(); context.revert(); };
  }

  run.toTop = () => (lenis ? lenis.scrollTo(0, { immediate: true, force: true }) : scrollTo(0, 0));
  // The page behind an open window stays where it is.
  run.hold = (on) => lenis?.[on ? 'stop' : 'start']();
  return run;
})();
