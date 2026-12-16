(() => {
  'use strict';
  const page = document.querySelector('main.vl');
  if (!page) return;
  const byId = id => document.getElementById('vl-' + id);
  const all = selector => Array.from(page.querySelectorAll(selector));
  const board = byId('board');
  const marks = new Set();
  const errors = new Set(['A3', 'C4', 'B2', 'D3']);
  const gaps = new Set(['A1', 'B2', 'C3', 'D3']);
  const modes = all('[data-vl-mode]');
  const layers = all('[data-vl-layer]');
  let layer = 'b';
  let mode = 'student';
  let attempts = 0;

  // Each deliberately misplaced mark offsets one missed target in B.
  const cells = Array.from({length:16}, (_, i) => {
    const position = 'ABCD'[Math.floor(i / 4)] + (i % 4 + 1);
    const cell = document.createElement('button');
    cell.type = 'button';
    cell.dataset.pos = position;
    cell.tabIndex = i === 0 ? 0 : -1;
    cell.addEventListener('focus', () => {
      cells.forEach(item => { item.tabIndex = item === cell ? 0 : -1; });
    });
    const dot = document.createElement('span');
    dot.className = 'vl-point';
    dot.setAttribute('aria-hidden','true');
    dot.style.setProperty('--x', 41 + (i * 13 % 21) + '%');
    dot.style.setProperty('--y', 46 + (i * 7 % 18) + '%');
    dot.style.setProperty('--r', 20 + (i * 5 % 9) + '%');
    const label = document.createElement('span');
    label.className = 'vl-coord';
    label.textContent = position;
    cell.append(dot, label);
    cell.classList.toggle('vl-dot', !gaps.has(position));
    cell.addEventListener('click', () => {
      if (mode !== 'teacher') showKey(false);
      if (marks.has(position)) marks.delete(position);
      else marks.add(position);
      draw();
      if (mode === 'study') {
        const error = errors.has(position);
        const msg = !error ? '亮點和標記相符。 / Correctly matched.'
          : gaps.has(position) ? '只有圈，沒有亮點。 / Extra ring without a particle.'
          : '有亮點，但沒有圈。 / Missed particle without a ring.';
        feedback(position + ' · B · ' + msg);
      } else feedback('');
    });
    cell.addEventListener('keydown', event => {
      const delta = {ArrowUp:-4,ArrowDown:4,ArrowLeft:-1,ArrowRight:1}[event.key];
      if (!delta) return;
      event.preventDefault();
      if (Math.abs(delta) === 1 && Math.floor(i / 4) !== Math.floor((i + delta) / 4)) return;
      cells[i + delta]?.focus();
    });
    board.append(cell);
    return cell;
  });

  function draw() {
    layers.forEach(b => {
      b.disabled = mode === 'challenge' && b.dataset.vlLayer !== 'b';
      b.setAttribute('aria-pressed', String(b.dataset.vlLayer === layer));
    });
    cells.forEach(cell => {
      const id = cell.dataset.pos;
      const hasParticle = !gaps.has(id);
      const hasRing = layer === 'a' ? hasParticle : layer === 'b' && hasParticle !== errors.has(id);
      const particle = hasParticle ? '亮點 / particle' : '背景 / background';
      const ring = hasRing ? '有圈 / ring' : '無圈 / no ring';
      cell.classList.toggle('vl-ring', hasRing);
      cell.setAttribute('aria-label', id + ' · ' + particle + (layer === 'source' ? '' : ' · ' + ring));
      cell.setAttribute('aria-pressed', String(marks.has(id)));
    });
    byId('selected').textContent = '✓ ' + marks.size;
  }
  function feedback(message) { byId('feedback').textContent = message; }
  function showKey(open) {
    byId('answer').hidden = !open;
    cells.forEach(cell => {
      const isMismatch = open && errors.has(cell.dataset.pos);
      cell.classList.toggle('vl-mismatch', isMismatch);
      if (isMismatch) cell.setAttribute('aria-describedby', 'vl-answer');
      else cell.removeAttribute('aria-describedby');
    });
    if (open) {
      layer = 'b';
      draw();
    }
    byId('key').setAttribute('aria-expanded', String(open));
    byId('key').textContent = open ? '隱藏解答 / Hide key' : '顯示解答 / Reveal key';
  }
  function reset() {
    marks.clear();
    layer = 'b';
    attempts = 0;
    showKey(false);
    draw();
    feedback('');
  }
  function setMode(next) {
    if (next === mode) return;
    mode = next;
    modes.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.vlMode === mode)));
    all('[data-vl-help]').forEach(p => { p.hidden = p.dataset.vlHelp !== mode; });
    byId('check').hidden = mode === 'teacher';
    byId('key').hidden = mode !== 'teacher';
    // A projected lesson or a new challenge must start without any previous marks.
    reset();
    feedback('本題已重新開始，保留筆記。 / New attempt started. Notes retained.');
  }
  modes.forEach(b => b.addEventListener('click', () => setMode(b.dataset.vlMode)));
  layers.forEach(b => b.addEventListener('click', () => {
    layer = b.dataset.vlLayer;
    if (layer !== 'b') showKey(false);
    draw();
  }));
  byId('key').addEventListener('click', () => showKey(byId('answer').hidden));
  byId('reset').addEventListener('click', () => {
    reset();
    feedback('已清除勾選，保留筆記。 / Selections cleared. Notes retained.');
  });
  byId('check').addEventListener('click', () => {
    if (!marks.size) {
      feedback('請先選出 B 的錯誤位置。 / Select incorrect positions in B first.');
      return;
    }
    attempts += 1;
    const hit = [...marks].filter(id => errors.has(id)).length;
    const remaining = errors.size - hit + marks.size - hit;
    if (!remaining) {
      feedback('全部正確！ / All correct!　核對次數 / Attempts ' + attempts);
      showKey(true);
    } else if (mode === 'challenge') {
      feedback('再試一次 / Try again　核對次數 / Attempts ' + attempts);
    } else {
      feedback('還有 ' + remaining + ' 格需要改變勾選狀態。 / Reconsider ' + remaining + (remaining === 1 ? ' square.' : ' squares.'));
    }
  });
  byId('clear').addEventListener('click', () => {
    reset();
    byId('notes').value = '';
    byId('saved').textContent = '已清除本題的紀錄與筆記。 / Selections and notes cleared.';
  });
  byId('save').addEventListener('click', () => {
    const lines = ['MedTech Virtual Lab · Synthetic particles',
      'https://jimhaoch.github.io/virtual-lab.html#challenge',
      '模式 / Mode — ' + mode,
      '核對次數 / Checks — ' + attempts,
      '目前勾選 / Current selection — ' + ([...marks].sort().join(', ') || '—'),
      '筆記 / Notes', byId('notes').value];
    try {
      const href = URL.createObjectURL(new Blob(['\uFEFF' + lines.join('\n')], {type:'text/plain;charset=utf-8'}));
      const link = document.createElement('a');
      link.href = href;
      link.download = 'medtech-image-review.txt';
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(href), 30000);
      byId('saved').textContent = '已準備下載檔案。 / Download requested.';
    } catch {
      byId('notes').select();
      byId('saved').textContent = '無法下載，請複製筆記。 / Download unavailable. Please copy your notes.';
    }
  });
  byId('notes').addEventListener('input', () => { byId('saved').textContent = ''; });
  const lessons = all('.vl-lesson');
  const topic = byId('topic');
  const time = byId('time');
  function filter() {
    let n = 0;
    lessons.forEach(item => {
      item.hidden = (topic.value !== 'all' && topic.value !== item.dataset.topic)
        || (time.value !== 'all' && time.value !== item.dataset.mins);
      if (!item.hidden) n++;
    });
    byId('count').textContent = n ? n + ' 項練習 / ' + n + (n === 1 ? ' activity' : ' activities')
      : '沒有符合的練習，請調整條件。 / No match. Try another filter.';
  }
  function unfilter() {
    topic.value = time.value = 'all';
    filter();
  }
  [topic,time].forEach(control => control.addEventListener('change', filter));
  byId('all').addEventListener('click', unfilter);
  function revealLinkedLesson() {
    const linked = lessons.find(item => '#' + item.id === location.hash);
    if (!linked) return;
    if (linked.hidden) unfilter();
    linked.open = true;
  }
  window.addEventListener('hashchange', revealLinkedLesson);
  window.addEventListener('popstate', revealLinkedLesson);
  draw();
  filter();
  revealLinkedLesson();
  all('.vl-live').forEach(node => { node.hidden = false; });
})();
