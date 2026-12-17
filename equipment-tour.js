(() => {
  'use strict';
  const tour = document.getElementById('tour');
  if (!tour) return;
  const choices = tour.querySelector('.eq-choices');
  const stops = [...tour.querySelectorAll('.eq-stop')];
  const buttons = stops.map((stop, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-controls', stop.id);
    const label = stop.querySelector('.eq-tag');
    button.append(document.createTextNode('0' + (index + 1) + '　'));
    for (const part of label.children) button.append(part.cloneNode(true));
    label.hidden = true;
    button.addEventListener('click', () => select(index));
    choices.append(button);
    return button;
  });
  function select(selected) {
    stops.forEach((stop, index) => {
      stop.hidden = selected !== index;
      buttons[index].setAttribute('aria-pressed', String(index === selected));
    });
  }
  if (stops.length) {
    const linked = stops.findIndex(stop => '#' + stop.id === location.hash);
    select(linked < 0 ? 0 : linked);
    choices.hidden = false;
    window.addEventListener('hashchange', () => {
      const index = stops.findIndex(stop => '#' + stop.id === location.hash);
      if (index >= 0) select(index);
    });
  } else {
    tour.hidden = true;
  }

  const field = document.getElementById('eq-search');
  const count = document.getElementById('eq-count');
  const normalize = text => text.normalize('NFKC').toLowerCase().trim();
  const cards = [...document.querySelectorAll('.instruments-grid .managed-card')].map(node => ({
    node, text: normalize(node.textContent + ' ' + (node.querySelector('img')?.alt || '')).replace(/\s+/g, '')
  }));
  if (!cards.length) return;
  function filter() {
    const terms = normalize(field.value).split(/\s+/);
    let total = 0;
    for (const card of cards) {
      card.node.hidden = !terms.every(word => card.text.includes(word));
      if (!card.node.hidden) total++;
    }
    count.textContent = total ? '顯示 ' + total + ' / ' + cards.length + ' 項 · ' + total + ' of ' + cards.length :
      '沒有符合的設備，請換個關鍵字或清除條件。 / No results. Change or clear the search.';
  }
  field.addEventListener('input', filter);
  document.getElementById('eq-clear').addEventListener('click', () => {
    field.value = '';
    filter();
    field.focus();
  });
  filter();
  field.closest('.eq-search').hidden = false;
})();
