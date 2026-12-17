(() => {
  'use strict';
  const gallery = document.querySelector('.stage-gallery');
  if (!gallery) return;
  const slides = Array.from(gallery.querySelectorAll('.stage-slide'));
  const controls = gallery.querySelector('.stage-controls');
  const strip = gallery.querySelector('.stage-slides');
  const toggle = gallery.querySelector('.stage-toggle');
  if (!controls || !strip || !toggle || slides.length < 2) return;

  const interval = 6000;
  const ring = toggle.querySelector('.stage-clock');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const motionBlocked = () => reduced.matches || document.body.classList.contains('motion-paused');
  let position = 0, timer, progress, start;
  let automatic = true, hovered = false, inView = !('IntersectionObserver' in window);

  function show(index) {
    position = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => slide.setAttribute('aria-hidden', String(i !== position)));
  }

  // Only an explicit Play can undo a manual stop. Background/hover pauses are temporary.
  function sync() {
    clearTimeout(timer);
    progress?.cancel();
    const blocked = motionBlocked();
    const enabled = automatic && !blocked;
    const label = automatic ? '暫停輪播 / Pause slideshow' : '播放輪播 / Play slideshow';
    toggle.hidden = blocked;
    toggle.classList.toggle('is-paused', !automatic);
    toggle.setAttribute('aria-label', label);
    toggle.title = label;
    strip.setAttribute('aria-live', enabled ? 'off' : 'polite');
    if (!enabled || !inView || hovered || start || document.hidden) return;
    progress = ring?.animate?.([{strokeDashoffset: '100'}, {strokeDashoffset: '0'}], interval);
    timer = setTimeout(() => {
      show(position + 1);
      sync();
    }, interval);
  }

  function choose(step) {
    automatic = false;
    sync();
    show(position + step);
  }
  toggle.addEventListener('click', () => {
    automatic = !automatic;
    hovered = false;
    sync();
  });
  for (const button of controls.querySelectorAll('button[data-step]')) {
    button.addEventListener('click', () => choose(Number(button.dataset.step)));
  }
  controls.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    choose(event.key === 'ArrowLeft' ? -1 : 1);
  });
  controls.addEventListener('focusin', event => {
    if (!controls.contains(event.relatedTarget) && event.target.matches(':focus-visible')) {
      automatic = false;
      sync();
    }
  });
  gallery.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse') { hovered = true; sync(); }
  });
  gallery.addEventListener('pointerleave', () => {
    if (hovered) { hovered = false; sync(); }
  });

  // Allow normal page scrolling and pinch zoom. Only a clear horizontal swipe selects an image.
  strip.addEventListener('touchstart', event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
    sync();
  }, { passive: true });
  strip.addEventListener('touchcancel', () => { start = null; sync(); }, { passive: true });
  strip.addEventListener('touchend', event => {
    const first = start, end = event.changedTouches[0];
    start = null;
    if (first && end && !event.touches.length) {
      const dx = end.clientX - first.clientX;
      const dy = end.clientY - first.clientY;
      if (Math.abs(dx) > Math.max(48, 2 * Math.abs(dy))) return choose(dx < 0 ? 1 : -1);
    }
    sync();
  }, { passive: true });

  slides.forEach((slide, index) => {
    slide.setAttribute('role', 'group');
    slide.setAttribute('aria-label', (index + 1) + ' / ' + slides.length);
    const count = document.createElement('small');
    count.textContent = ' / ' + String(slides.length).padStart(2, '0');
    slide.querySelector('figcaption b')?.append(count);
    slide.hidden = false;
  });
  show(0);
  gallery.classList.add('stage-ready');
  controls.hidden = false;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => {
      const entry = entries[entries.length - 1];
      inView = entry.isIntersecting && entry.intersectionRatio >= .25;
      sync();
    }, { threshold: [0, .25] }).observe(gallery);
  }
  reduced.addEventListener('change', sync);
  new MutationObserver(sync).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('pageshow', sync);
  sync();
})();
