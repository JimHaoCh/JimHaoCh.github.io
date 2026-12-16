(() => {
  'use strict';
  const source = document.getElementById('inquiry-topics');
  if (!source) return;
  let topicRows;
  try { topicRows = JSON.parse(source.textContent); } catch { return; }
  if (!Array.isArray(topicRows)) return;
  const topics = new Map(topicRows.filter(item => item && /^[a-z-]+$/.test(item.id) && ['student', 'industry'].includes(item.audience) && typeof item.zh === 'string' && typeof item.en === 'string').map(item => [item.id, item]));
  const presets = {
    industry: { value: '產學合作 / Industry–academia collaboration', placeholder: '請提供用途、已有圖面或裝置、希望討論的部分及預計時程；未定項目可寫待討論。 / Application, existing drawings or equipment, scope and timeline; undecided details are welcome.' },
    join: { value: '加入實驗室 / Joining the lab', placeholder: '請介紹目前學校與系所、學位階段、研究興趣及預計參與期間。 / Institution, department, study stage, research interests and intended research period.' },
    student: { value: '學生專題 / Student project', placeholder: '請介紹學校與系所、年級、感興趣的專題及可投入的期間。 / Institution, department, year of study, project interests and available research period.' }
  };
  const hasPreset = key => Object.prototype.hasOwnProperty.call(presets, key);
  const storageKey = 'bioflumen.inquiry.v1';
  const lifetime = 12 * 60 * 60 * 1000;
  const cleanText = (value, limit = 4000) => typeof value === 'string' ? value.slice(0, limit) : '';
  function readState() {
    try {
      const value = JSON.parse(sessionStorage.getItem(storageKey) || 'null');
      if (value?.version === 1 && Number.isFinite(value.updated) && Date.now() - value.updated < lifetime && value.updated <= Date.now() + 60000) return value;
    } catch {}
    return { version: 1 };
  }
  function writeState(patch) {
    try {
      sessionStorage.setItem(storageKey, JSON.stringify({ ...readState(), ...patch, version: 1, updated: Date.now() }));
      return true;
    } catch { return false; }
  }
  function showStatus(element, text) { if (element) element.textContent = text; }
  function focusSection(element) {
    for (let parent = element.parentElement; parent; parent = parent.parentElement) {
      if (parent.tagName === 'DETAILS') parent.open = true;
    }
    if (typeof scrollToAnchor === 'function') scrollToAnchor(element, true, true);
    else {
      element.setAttribute('tabindex', '-1');
      element.focus({ preventScroll: true });
      element.scrollIntoView?.({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }
  }

  document.querySelectorAll('[data-inquiry-builder]').forEach(builder => {
    const audience = builder.dataset.inquiryBuilder;
    const topic = builder.querySelector('[data-draft-topic]');
    const type = builder.querySelector('[data-draft-type]');
    const language = builder.querySelector('[data-draft-language]');
    const fields = [...builder.querySelectorAll('[data-draft-field]')];
    const preview = builder.querySelector('[data-draft-preview]');
    const previewRegion = builder.querySelector('[data-draft-preview-region]');
    const transfer = builder.querySelector('[data-transfer-draft]');
    const status = builder.querySelector('[data-builder-status]');
    if (!topic || !language || !preview || !transfer || !previewRegion) return;
    let stale = false;
    const getType = () => audience === 'industry' ? 'industry' : (type?.value === 'student' ? 'student' : 'join');
    const stateName = audience === 'industry' ? 'industryBuilder' : 'studentBuilder';
    function updateTransfer() {
      const url = new URL('/', location.href);
      url.searchParams.set('inquiry', getType());
      if (topics.get(topic.value)?.audience === audience) url.searchParams.set('topic', topic.value);
      url.hash = 'contact-form';
      transfer.href = url.pathname + url.search + url.hash;
      transfer.setAttribute('aria-disabled', String(stale || !preview.value.trim()));
    }
    function saveBuilder() {
      updateTransfer();
      const saved = { topic: topic.value, type: getType(), language: language.value, fields: Object.fromEntries(fields.map(field => [field.dataset.draftField, field.value])), preview: preview.value, stale };
      if (!writeState({ [stateName]: saved })) showStatus(status, '此瀏覽器無法暫存草稿，請複製預覽文字後自行貼入表單。 / This browser cannot save drafts. Copy the preview and paste it into the form.');
    }
    function markChanged() {
      if (preview.value.trim()) {
        stale = true;
        showStatus(status, '欄位已調整，請更新預覽後再繼續；原預覽文字仍保留。 / Fields changed. Update the preview before continuing; your current preview is preserved.');
      }
      saveBuilder();
    }
    const saved = readState()[stateName];
    if (saved && typeof saved === 'object') {
      if (topics.get(saved.topic)?.audience === audience) topic.value = saved.topic;
      if (type && ['join', 'student'].includes(saved.type)) type.value = saved.type;
      if (['zh-Hant', 'en'].includes(saved.language)) language.value = saved.language;
      fields.forEach(field => { if (!field.value) field.value = cleanText(saved.fields?.[field.dataset.draftField], field.maxLength); });
      preview.value = cleanText(saved.preview, preview.maxLength);
      stale = saved.stale === true;
      previewRegion.hidden = !preview.value;
    }
    builder.querySelector('[data-builder-controls]').hidden = false;
    builder.querySelector('[data-builder-fallback]').hidden = true;
    updateTransfer();
    [...fields, topic, language].forEach(field => field.addEventListener(field.tagName === 'SELECT' ? 'change' : 'input', markChanged));
    // The inquiry type changes routing, not the visitor's edited draft text.
    type?.addEventListener('change', saveBuilder);
    preview.addEventListener('input', () => {
      stale = false;
      showStatus(status, '已採用您編輯的預覽文字。 / Your edited preview will be used.');
      saveBuilder();
    });
    builder.querySelector('[data-build-preview]').addEventListener('click', () => {
      const en = language.value === 'en';
      const selected = topics.get(topic.value);
      const lines = [];
      if (selected?.audience === audience) lines.push((en ? 'Topic: ' : '洽詢主題：') + selected[en ? 'en' : 'zh']);
      fields.forEach(field => {
        const label = field.dataset[en ? 'labelEn' : 'labelZh'];
        lines.push(label + (en ? ': ' : '：') + (field.value.trim() || (en ? 'To discuss' : '待討論')));
      });
      preview.value = lines.join('\n\n');
      stale = false;
      previewRegion.hidden = false;
      showStatus(status, '預覽已更新，可直接修改文字，再帶到聯絡表單。 / Preview updated. Edit the text before continuing to the contact form.');
      saveBuilder();
      preview.focus();
    });
    builder.querySelector('[data-builder-clear]').addEventListener('click', () => {
      fields.forEach(field => { field.value = ''; });
      topic.value = '';
      if (type) type.value = 'join';
      language.value = 'zh-Hant';
      preview.value = '';
      stale = false;
      previewRegion.hidden = true;
      writeState({ [stateName]: null, pending: null });
      updateTransfer();
      showStatus(status, '這份草稿已清除。 / This draft has been cleared.');
    });
    builder.querySelector('[data-copy-draft]').addEventListener('click', async () => {
      try {
        if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
        await navigator.clipboard.writeText(preview.value);
        showStatus(status, '文字已複製。 / Text copied.');
      } catch {
        preview.focus();
        preview.select();
        showStatus(status, '請使用複製指令複製已選取的文字。 / Use your device’s Copy command for the selected text.');
      }
    });
    transfer.addEventListener('click', event => {
      if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      if (stale || !preview.value.trim()) {
        event.preventDefault();
        showStatus(status, '請先產生或更新預覽。 / Build or update the preview first.');
        return;
      }
      const ok = writeState({ pending: { text: preview.value, type: getType(), topic: topics.get(topic.value)?.audience === audience ? topic.value : '' } });
      if (!ok) {
        event.preventDefault();
        builder.querySelector('[data-builder-fallback]').hidden = false;
        showStatus(status, '無法跨頁保留草稿。請先複製文字，再使用「直接填寫聯絡表單」連結。 / The draft cannot be transferred. Copy it, then use the direct contact-form link.');
      }
    });
    document.querySelectorAll('[data-inquiry-topic]').forEach(link => {
      const id = link.dataset.inquiryTopic;
      if (topics.get(id)?.audience !== audience) return;
      link.addEventListener('click', event => {
        if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || link.target === '_blank') return;
        event.preventDefault();
        topic.value = id;
        markChanged();
        if (!stale) showStatus(status, '已選擇：' + topics.get(id).zh + ' / Selected: ' + topics.get(id).en);
        if (location.hash !== '#inquiry-preparation') history.pushState(null, '', '#inquiry-preparation');
        focusSection(builder);
      });
    });
  });

  const form = document.getElementById('contact-form');
  if (!form) return;
  const message = document.getElementById('contact-message');
  const type = document.getElementById('contact-type');
  const topic = document.getElementById('contact-topic');
  const topicLabel = document.getElementById('contact-topic-label');
  const context = document.getElementById('contact-inquiry-context');
  const note = document.getElementById('contact-topic-note');
  const status = document.getElementById('contact-draft-status');
  const pendingPanel = document.getElementById('incoming-inquiry');
  const pendingText = document.getElementById('incoming-inquiry-text');
  if (!message || !type || !topic || !context || !pendingPanel || !pendingText) return;
  const contactFields = ['contact-name', 'contact-email', 'contact-org', 'contact-type', 'contact-source', 'contact-message'].map(id => document.getElementById(id)).filter(Boolean);
  const defaultPlaceholder = message.placeholder;
  const saved = readState().contact;
  if (saved && typeof saved === 'object') {
    contactFields.forEach(field => {
      if (field.value) return;
      const value = cleanText(saved[field.id], field.maxLength > 0 ? field.maxLength : 4000);
      if (field.tagName !== 'SELECT' || [...field.options].some(option => option.value === value)) field.value = value;
    });
    if (topics.has(saved.topic)) topic.value = saved.topic;
  }
  const params = new URLSearchParams(location.search);
  const queryType = params.get('inquiry');
  if (!type.value && hasPreset(queryType)) type.value = presets[queryType].value;
  const queryTopic = params.get('topic');
  const queryAudience = queryType === 'industry' ? 'industry' : 'student';
  const selectedType = Object.entries(presets).find(([, preset]) => preset.value === type.value)?.[0];
  const selectedAudience = selectedType === 'industry' ? 'industry' : (selectedType ? 'student' : null);
  if (!message.value.trim() && !topic.value && hasPreset(queryType) && topics.get(queryTopic)?.audience === queryAudience && selectedAudience === queryAudience) topic.value = queryTopic;
  function updateContext() {
    const preset = Object.values(presets).find(item => item.value === type.value);
    message.placeholder = preset?.placeholder || defaultPlaceholder;
    const selected = topics.get(topic.value);
    topicLabel.value = selected ? selected.zh + ' / ' + selected.en : '';
    context.hidden = !(type.value || selected);
    showStatus(note, selected ? '主題可更換；留言內容不會因此改寫。 / You may change the topic without changing your message.' : '可選擇主題，或直接在留言中描述。 / Select a topic or describe it in your message.');
  }
  function saveContact() {
    const values = Object.fromEntries(contactFields.map(field => [field.id, field.value]));
    if (!writeState({ contact: { ...values, topic: topic.value } })) showStatus(status, '此瀏覽器無法暫存表單。離開前請自行保留留言。 / This browser cannot save the form. Keep a copy before leaving.');
  }
  function messageChanged() {
    message.dispatchEvent(new Event('input', { bubbles: true }));
  }
  function dismissPending() { pendingPanel.hidden = true; pendingText.value = ''; writeState({ pending: null }); }
  function receivePending() {
    const pending = readState().pending;
    if (!pending || !hasPreset(pending.type) || typeof pending.text !== 'string' || !pending.text.trim() || pending.text.length > 3200) return;
    if (!message.value.trim()) {
      message.value = pending.text;
      // An explicit new draft replaces metadata left over from an empty form.
      type.value = presets[pending.type].value;
      const pendingAudience = pending.type === 'industry' ? 'industry' : 'student';
      topic.value = topics.get(pending.topic)?.audience === pendingAudience ? pending.topic : '';
      dismissPending();
      showStatus(status, '草稿、類型與主題已帶入，請確認並補齊聯絡資料後再送出。 / Your draft, inquiry type and topic are ready. Review them and add your contact details before sending.');
      messageChanged();
    } else if (message.value === pending.text) dismissPending();
    else {
      pendingText.value = pending.text;
      pendingPanel.hidden = false;
      showStatus(status, '已保留您原本的洽詢類型與留言。 / Your existing inquiry type and message have been preserved.');
    }
    updateContext();
  }
  form.addEventListener('input', saveContact);
  type.addEventListener('change', () => { updateContext(); saveContact(); });
  topic.addEventListener('change', () => { updateContext(); saveContact(); });
  document.getElementById('inquiry-append').addEventListener('click', () => {
    const addition = pendingText.value.trim();
    if (!addition) return;
    const merged = message.value.trimEnd() + (message.value.trim() ? '\n\n' : '') + addition;
    if (merged.length > message.maxLength) {
      showStatus(status, '合併後會超過 4000 字，請先縮短留言，或手動選取需要的草稿內容。 / The combined message exceeds 4000 characters. Shorten it or copy only the part you need.');
      return;
    }
    message.value = merged;
    dismissPending();
    messageChanged();
    showStatus(status, '新草稿已加在原留言後，請確認內容。 / The new draft has been appended. Please review your message.');
    message.focus();
  });
  document.getElementById('inquiry-keep').addEventListener('click', () => { dismissPending(); showStatus(status, '已保留原留言。 / Your original message has been kept.'); saveContact(); });
  const clearButton = document.getElementById('contact-clear-draft');
  if (clearButton) {
    clearButton.closest('.contact-draft-tools').hidden = false;
    clearButton.addEventListener('click', () => {
      contactFields.forEach(field => { field.value = ''; });
      topic.value = '';
      pendingPanel.hidden = true;
      pendingText.value = '';
      try { sessionStorage.removeItem(storageKey); } catch {}
      updateContext();
      document.getElementById('message-count').textContent = '0 / 4000';
      showStatus(status, '表單與此分頁的詢問草稿已清除。 / The form and inquiry drafts in this tab have been cleared.');
    });
  }
  updateContext();
  receivePending();
  saveContact();
  messageChanged();
  window.addEventListener('pageshow', () => { receivePending(); updateContext(); });
})();
