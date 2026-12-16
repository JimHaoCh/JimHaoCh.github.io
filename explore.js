(() => {
  'use strict';
  const get = id => document.getElementById('ex-' + id);
  if (!get('layers')) return;

  function selectButton(group, selected) {
    for (const button of group.querySelectorAll('button')) {
      button.setAttribute('aria-pressed', String(button === selected));
    }
  }
  function choice(groupId, onChange) {
    const group = get(groupId);
    const choose = button => {
      selectButton(group, button);
      onChange(button);
    };
    group.querySelectorAll('button').forEach(button => {
      button.addEventListener('click', () => choose(button));
    });
    const initial = group.querySelector('[aria-pressed="true"]');
    if (initial) choose(initial);
    group.hidden = false;
  }

  choice('layers', button => {
    const layer = button.dataset.layer;
    document.querySelectorAll('[data-layer-note]').forEach(item => {
      item.hidden = item.dataset.layerNote !== layer;
    });
    document.querySelectorAll('[data-glass]').forEach(glass => {
      glass.classList.toggle('ex-selected', glass.dataset.glass === layer);
    });
  });
  // The labeled buttons are the keyboard and screen-reader controls for the same SVG parts.
  document.querySelectorAll('[data-glass]').forEach(glass => {
    glass.addEventListener('click', () => {
      get('layers').querySelector('[data-layer="' + glass.dataset.glass + '"]').click();
    });
  });
  choice('interests', button => {
    const interest = button.dataset.interest;
    document.querySelectorAll('[data-path]').forEach(card => {
      card.hidden = interest !== 'all' && card.dataset.path !== interest;
    });
  });

  function trace(points) {
    return points.map(([x, y], i) => (i ? 'L' : 'M') + x.toFixed(2) + ' ' + y.toFixed(2)).join('');
  }
  function bilingual(node, zh, en) {
    const sub = document.createElement('span');
    sub.lang = 'en';
    sub.textContent = en;
    node.replaceChildren(document.createTextNode(zh), sub);
  }
  function renderOptics() {
    const amplitude = +get('signal').value;
    const background = +get('bg').value;
    const noise = +get('noise').value;
    get('s').value = amplitude;
    get('b').value = background;
    get('n').value = noise;

    // A fixed pattern isolates the effect of each control across the same set of positions.
    const profile = Array.from({ length: 121 }, (_, i) => {
      const x = (i - 60) / 12;
      const disturbance = 0.48 * Math.sin(i * 13.3) + 0.32 * Math.cos(i * 17.7) + 0.2 * Math.sin(i * 4.1);
      return background + amplitude * Math.exp(-0.5 * x * x) + noise * disturbance;
    });
    const y = value => 204 - 1.8 * value;
    get('baseline').setAttribute('d', 'M46 ' + y(background) + 'H400');
    get('profile').setAttribute('d', trace(profile.map((value, i) => [46 + 354 * i / 120, y(value)])));
    get('center').setAttribute('cy', y(profile[60]));
    get('raw').textContent = profile[60].toFixed(1);
    get('corrected').textContent = (profile[60] - background).toFixed(1);
  }
  get('reset-light').addEventListener('click', () => {
    get('light').querySelectorAll('input').forEach(input => { input.value = input.defaultValue; });
    renderOptics();
  });
  get('light').addEventListener('input', renderOptics);
  renderOptics();
  get('light').hidden = get('light-plate').hidden = false;

  const calculator = window.MicrofluidicPhysics;
  if (!calculator || typeof calculator.calculate !== 'function') {
    bilingual(get('feedback'), '未能載入模型。請重新整理，或查看下方模型解釋。', 'Model unavailable. Reload the page or read the explanation below.');
    return;
  }
  const input = get('height');
  const min = +input.min;
  const max = +input.max;
  const reference = +input.defaultValue;
  const model = heightUm => calculator.calculate({
    heightUm, widthUm: 200, lengthMm: 20, flowUlMin: 5,
    viscosityMpas: 1, densityKgM3: 997, diffusionUm2S: 500
  });
  const refPressure = model(reference).pressureKPa;
  const xAt = height => 44 + 353 * (height - min) / (max - min);
  const yAt = pressure => 228 - pressure * 25;
  const pressureCurve = Array.from({length: max - min + 1}, (_, i) => {
    const height = min + i;
    return [xAt(height), yAt(model(height).pressureKPa)];
  });
  get('pressure-line').setAttribute('d', trace(pressureCurve));
  function renderFlow() {
    const h = +input.value;
    const { meanVelocityMmS, pressureKPa } = model(h);
    const x = xAt(h);
    const y = yAt(pressureKPa);
    const ratio = (pressureKPa / refPressure).toFixed(2);
    get('h').value = h + ' µm';
    input.setAttribute('aria-valuetext', h + ' µm');
    get('point').setAttribute('cx', x);
    get('point').setAttribute('cy', y);
    get('guide').setAttribute('d', 'M44 ' + y + 'H' + x + 'V228');
    get('section').setAttribute('height', h * 0.56);
    get('section').setAttribute('y', 82 - h * 0.56);
    get('velocity').textContent = meanVelocityMmS.toFixed(2);
    get('pressure').textContent = pressureKPa.toFixed(3);
    bilingual(get('ratio'), '高度 ' + h + ' µm 時，壓降為 50 µm 基準的 ' + ratio + ' 倍。',
      'At ' + h + ' µm the pressure drop is ' + ratio + '× the 50 µm reference.');
  }
  function clearPrediction() {
    get('feedback').replaceChildren();
    selectButton(get('predict'), null);
  }
  choice('predict', button => {
    input.value = reference / 2;
    renderFlow();
    const prefix = button.dataset.choice === 'more' ? ['答對了！', 'Correct. '] :
      button.dataset.choice === 'double' ? ['變成兩倍的是流速。', 'The speed doubles. '] :
      ['流道變淺，流阻會增加。', 'A shallower channel increases resistance. '];
    const ratio = (model(reference / 2).pressureKPa / refPressure).toFixed(2);
    bilingual(get('feedback'), prefix[0] + '高度減半時，壓降約為原本的 ' + ratio + ' 倍。',
      prefix[1] + 'Halving the height gives about ' + ratio + '× the original pressure drop.');
  });
  input.addEventListener('input', () => { clearPrediction(); renderFlow(); });
  get('reset-flow').addEventListener('click', () => {
    input.value = reference;
    clearPrediction();
    renderFlow();
  });
  renderFlow();
  get('controls').hidden = get('flow-plate').hidden = false;
})();
