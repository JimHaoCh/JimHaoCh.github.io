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
  const normalize = text => text.normalize('NFKC').toLowerCase().trim()
    .replace(/泵浦/g, '幫浦').replace(/振盪|震蕩|振蕩/g, '震盪').replace(/[-‐‑–]/g, '');
  // Alternate equipment names are searchable without cluttering captions or alt text.
  const aliases = {
    'transparent-heating-plate': '透明加熱板 溫控板 透明溫控板 溫度控制器 heated stage',
    'automated-pump-valve': '自組幫浦 自動幫浦 泵閥 流路切換 多通道切換閥 pump valve system',
    'materials-oven': '材料用烘箱 材料烘烤箱 循環烘箱 drying oven circulator oven',
    'freeze-dryer': '凍乾機 凍乾 lyophilization lyophiliser',
    'usb-digital-microscope': '數位顯微鏡 USB數位顯微鏡 數位式顯微鏡 desktop digital microscope',
    'ultrasonic-bath': '超音波清洗槽 超音波水槽 ultrasonic cleaning bath',
    'compact-incubator': '微型培養箱 小型培養箱 微生物恆溫培養箱 microbial incubator mini incubator',
    'orbital-shaker': '迴旋式震盪機 迴旋震盪機 旋轉式震盪機 搖床',
    'tube-centrifuge': '桌上型離心機 桌上離心機 benchtop centrifuge'
  };
  const cards = [...document.querySelectorAll('.instruments-grid .managed-card')].map(node => ({
    node, text: normalize([node.textContent, node.querySelector('img')?.alt, aliases[node.id]].join(' ')).replace(/\s+/g, '')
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
  function clearFilter() {
    field.value = '';
    filter();
  }
  document.getElementById('eq-clear').addEventListener('click', () => {
    clearFilter();
    field.focus();
  });
  // The lab guide can link directly to a card excluded by the current search.
  function revealCard(hash) {
    if (field.value && cards.some(({node}) => node.hidden && '#' + node.id === hash)) clearFilter();
  }
  window.addEventListener('hashchange', () => revealCard(location.hash));
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href]');
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || link.target === '_blank') return;
    if (link.origin === location.origin && link.pathname === location.pathname && link.search === location.search) revealCard(link.hash);
  });
  filter();
  field.closest('.eq-search').hidden = false;
})();
