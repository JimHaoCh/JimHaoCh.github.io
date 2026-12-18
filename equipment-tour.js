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
    'tube-centrifuge': '桌上型離心機 桌上離心機 benchtop centrifuge',
    'digital-oscilloscope': '視波器 數位示波器 四通道示波器 digital oscilloscope DSO',
    'function-generator': '函數產生器 函數信號產生器 信號產生器 波形產生器 signal generator waveform generator',
    'microcentrifuge': '桌面行離心機 桌面型離心機 桌面離心機 桌上型離心機 桌上離心機 微量離心管離心機 benchtop centrifuge',
    'gel-electrophoresis': '水平電泳槽 核酸凝膠電泳槽 DNA電泳槽 gel tank',
    'mini-dry-bath': '恆溫反應槽 恆溫擴增 等溫擴增 乾式恆溫器 乾式恆溫槽 金屬浴 dry block heater',
    'loop-sterilizer': '接種環滅菌器 接種環滅菌爐 接種針滅菌器 loop steriliser'
  };
  const categories = [
    ['all', '全部', 'All', []],
    ['fabrication', '晶片製程', 'Fabrication', ['makera-carvera-cnc', 'bioprinter', 'resin-3d-printer',
      'fdm-3d-printer', 'uv-laser-marker', 'co2-laser-cutter']],
    ['fluidics', '流體與溫控', 'Flow & thermal', ['programmable-syringe-pumps', 'automated-pump-valve', 'transparent-heating-plate']],
    ['optics', '光學與影像', 'Optics & imaging', ['inverted-microscope', 'upright-microscope',
      'usb-digital-microscope', 'fiber-spectrometer']],
    ['materials', '材料處理', 'Materials', ['oxygen-plasma-system', 'materials-oven', 'freeze-dryer', 'ultrasonic-bath']],
    ['biology', '生物實驗', 'Biology', ['clean-bench', 'wet-bench', 'orbital-shaker', 'compact-incubator',
      'tube-centrifuge', 'microcentrifuge', 'gel-electrophoresis', 'mini-dry-bath', 'loop-sterilizer']],
    ['electronics', '電子量測', 'Electronics', ['digital-oscilloscope', 'function-generator']]
  ];
  const cards = [...document.querySelectorAll('.instruments-grid .managed-card')].map(node => {
    const category = categories.find(group => group[3].includes(node.id));
    const image = node.querySelector('img');
    const index = [node.textContent, image?.alt, aliases[node.id], category?.[1], category?.[2]].join(' ');
    return {node, image, category: category?.[0], text: normalize(index).replace(/\s+/g, '')};
  });
  if (!cards.length) return;
  const selectors = document.getElementById('eq-categories');
  const reel = document.getElementById('eq-reel');
  const track = document.getElementById('eq-reel-track');
  const play = document.getElementById('eq-play');
  const next = document.getElementById('eq-next');
  const prev = document.getElementById('eq-prev');
  const progress = reel.querySelector('.eq-time i');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const interval = 3000;
  let group = 'all', results = [], current = 0;
  let playing = !reduced.matches, inView = !('IntersectionObserver' in window);
  let timer, animation, gesture;

  for (const [key, title, en] of categories) {
    const size = key === 'all' ? cards.length : cards.filter(card => card.category === key).length;
    if (!size) continue;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'eq-category';
    button.dataset.category = key;
    button.setAttribute('aria-controls', 'eq-reel equipment-cards');
    const total = document.createElement('small');
    total.textContent = size;
    const label = document.createElement('span');
    label.lang = 'en';
    label.textContent = en;
    button.append(title, total, label);
    button.addEventListener('click', () => {
      group = key;
      filter();
      selectors.scrollTo({left: button.offsetLeft - (selectors.clientWidth - button.clientWidth) / 2,
        behavior: reduced.matches ? 'instant' : 'smooth'});
    });
    selectors.append(button);
  }

  // Keep two preloaded neighbours on each side so crossing the last item is a normal slide.
  function place(link, slot) {
    link.dataset.slot = slot;
    link.style.setProperty('--slot', slot);
    link.tabIndex = slot === 0 ? 0 : -1;
    link.setAttribute('aria-current', String(slot === 0));
    link.setAttribute('aria-hidden', String(slot !== 0));
  }
  function wrap(index) {
    return (index + results.length) % results.length;
  }
  function preview(slot) {
    const {node, image} = results[wrap(current + slot)];
    const link = document.createElement('a');
    link.className = 'eq-preview';
    link.href = '#' + node.id;
    link.draggable = false;
    link.classList.toggle('eq-wide', node.id === 'digital-oscilloscope' || node.id === 'function-generator');
    if (image) {
      const img = new Image();
      img.alt = '';
      img.src = image.src;
      img.draggable = false;
      link.append(img);
    }
    const caption = document.createElement('strong');
    caption.append(...node.querySelector('h2').cloneNode(true).childNodes);
    const action = document.createElement('span');
    action.className = 'eq-detail';
    action.textContent = '查看設備 / Details ↓';
    link.append(caption, action);
    place(link, slot);
    return link;
  }
  const digits = n => String(n).padStart(2, '0');
  function schedule() {
    clearTimeout(timer);
    animation?.cancel();
    const rolling = playing && results.length > 1;
    play.dataset.playing = rolling;
    play.querySelector('span').textContent = rolling ? '暫停' : '播放';
    play.setAttribute('aria-label', rolling ? '暫停輪播 / Pause' : '每 3 秒播放一台 / Play every 3 seconds');
    track.setAttribute('aria-live', rolling ? 'off' : 'polite');
    if (!rolling || !inView || document.hidden || gesture) return;
    if (!reduced.matches) {
      animation = progress.animate?.([{transform:'scaleX(0)'}, {transform:'scaleX(1)'}], interval);
    }
    timer = setTimeout(() => step(1), interval);
  }
  function step(direction) {
    if (results.length < 2) return;
    const refocus = track.contains(document.activeElement);
    current = wrap(current + direction);
    for (const slide of [...track.children]) {
      const slot = Number(slide.dataset.slot) - direction;
      if (Math.abs(slot) > 2) slide.remove();
      else place(slide, slot);
    }
    if (direction > 0) track.append(preview(2));
    else track.prepend(preview(-2));
    if (refocus) track.querySelector('[aria-current=true]').focus({preventScroll:true});
    document.getElementById('eq-current').textContent = digits(current + 1);
    schedule();
  }

  function filter() {
    const terms = normalize(field.value).split(/\s+/);
    results = cards.filter(card => {
      const match = (group === 'all' || card.category === group) && terms.every(word => card.text.includes(word));
      card.node.hidden = !match;
      return match;
    });
    // Open the unfiltered reel with this collection, preserving the directory's original order.
    if (group === 'all' && !field.value.trim()) {
      const start = results.findIndex(card => card.node.id === 'digital-oscilloscope');
      if (start > 0) results = results.slice(start).concat(results.slice(0, start));
    }
    const total = results.length;
    for (const button of selectors.children) {
      button.setAttribute('aria-pressed', String(button.dataset.category === group));
    }
    count.textContent = total ? '顯示 ' + total + ' / ' + cards.length + ' 項 · ' + total + ' of ' + cards.length :
      '沒有符合的設備，請換個關鍵字或清除條件。 / No results. Change or clear the search.';
    current = 0;
    reel.hidden = total === 0;
    reel.classList.toggle('eq-pair', total === 2);
    for (const control of [play, next, prev]) control.disabled = total < 2;
    document.getElementById('eq-total').textContent = digits(total);
    document.getElementById('eq-current').textContent = digits(1);
    const slots = total > 1 ? [-2, -1, 0, 1, 2] : total ? [0] : [];
    track.replaceChildren(...slots.map(preview));
    schedule();
  }
  prev.addEventListener('click', () => step(-1));
  next.addEventListener('click', () => step(1));
  play.addEventListener('click', () => {
    playing = !playing;
    schedule();
  });
  reel.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    step(event.key === 'ArrowLeft' ? -1 : 1);
  });
  reel.addEventListener('focusin', event => {
    if (event.target.matches(':focus-visible') && playing && results.length > 1) {
      playing = false;
      schedule();
    }
  });
  document.addEventListener('visibilitychange', schedule);
  reduced.addEventListener('change', () => {
    if (reduced.matches) playing = false;
    schedule();
  });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      schedule();
    }).observe(reel);
  }

  // Native vertical scrolling is left to the browser. A horizontal swipe never opens a card.
  let dragged = false;
  track.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    dragged = false;
    if (results.length < 2) return;
    gesture = {id:event.pointerId, x:event.clientX, y:event.clientY};
    event.target.setPointerCapture(event.pointerId);
    schedule();
  });
  function finishSwipe(event) {
    if (!gesture || event.pointerId !== gesture.id) return;
    const dx = event.clientX - gesture.x, dy = event.clientY - gesture.y;
    gesture = null;
    dragged = event.type === 'pointerup' && Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(dy);
    if (dragged && Math.abs(dx) >= 36) step(dx < 0 ? 1 : -1);
    else schedule();
  }
  track.addEventListener('pointerup', finishSwipe);
  track.addEventListener('pointercancel', finishSwipe);
  track.addEventListener('click', event => {
    if (dragged && event.detail) {
      dragged = false;
      event.preventDefault();
      return;
    }
    const link = event.target.closest('.eq-preview');
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const slot = Number(link.dataset.slot);
    if (slot !== 0) {
      event.preventDefault();
      step(Math.sign(slot));
    }
  });

  field.addEventListener('input', filter);
  function clearFilter() {
    field.value = '';
    group = 'all';
    selectors.scrollLeft = 0;
    filter();
  }
  document.getElementById('eq-clear').addEventListener('click', () => {
    clearFilter();
    field.focus();
  });
  // The lab guide and browser history can still open a card excluded by either filter.
  function revealCard(hash) {
    if (cards.some(({node}) => node.hidden && '#' + node.id === hash)) clearFilter();
  }
  window.addEventListener('hashchange', () => revealCard(location.hash));
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href]');
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || link.target === '_blank') return;
    if (link.origin === location.origin && link.pathname === location.pathname && link.search === location.search) revealCard(link.hash);
  });
  filter();
  selectors.hidden = false;
  field.closest('.eq-search').hidden = false;
})();
