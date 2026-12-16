(() => {
  'use strict';
  const gallery = document.querySelector('.stage-gallery');
  if (!gallery) return;
  const slides = Array.from(gallery.querySelectorAll('.stage-slide'));
  const controls = gallery.querySelector('.stage-controls');
  const strip = gallery.querySelector('.stage-slides');
  if (!controls || !strip || slides.length < 2) return;
  let position = 0;
  function change(step) {
    position = (position + step + slides.length) % slides.length;
    slides.forEach((slide, index) => { slide.hidden = position !== index; });
  }
  for (const button of controls.querySelectorAll('button[data-step]')) {
    button.addEventListener('click', () => change(Number(button.dataset.step)));
  }
  controls.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    change(event.key === 'ArrowLeft' ? -1 : 1);
  });
  // No timer. Only a deliberate horizontal swipe switches figures.
  let start;
  strip.addEventListener('touchstart', event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });
  strip.addEventListener('touchcancel', () => { start = null; }, { passive: true });
  strip.addEventListener('touchend', event => {
    const end = event.changedTouches[0];
    if (start && end && !event.touches.length) {
      const dx = end.clientX - start.clientX;
      const dy = end.clientY - start.clientY;
      if (Math.abs(dx) > Math.max(48, 2 * Math.abs(dy))) change(dx < 0 ? 1 : -1);
    }
    start = null;
  }, { passive: true });
  controls.hidden = false;
})();
