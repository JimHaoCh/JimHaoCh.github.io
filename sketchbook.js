(() => {
  const group = document.querySelector('.folio-toggle');
  if (!group) return;
  const buttons = [...group.querySelectorAll('button')];
  const pages = buttons.map(b => document.getElementById(b.getAttribute('aria-controls')));
  if (pages.some(page => !page)) return;
  function choose(index) {
    buttons.forEach((b, i) => {
      b.setAttribute('aria-pressed', String(index === i));
      pages[i].hidden = i !== index;
    });
  }
  buttons.forEach((b,i) => b.addEventListener('click', () => choose(i)));
  function syncDraft() { choose(location.hash === '#draft-b' ? 1 : 0); }
  window.addEventListener('hashchange',syncDraft);
  syncDraft();
  group.hidden = false;
})();
