(() => {
  'use strict';
  const desk = document.querySelector('.lab-desk');
  if (!desk) return;
  const posts = [...desk.querySelectorAll('.desk-item')];
  const toolbar = desk.querySelector('.desk-toolbar');
  const filters = toolbar.querySelector('.desk-filters');
  const count = toolbar.querySelector('.desk-count');
  const topics = new Map();
  for (const post of posts) {
    const topic = post.dataset.category;
    if (!topics.has(topic)) {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.deskCategory = topic;
      button.append(post.querySelector('.desk-topic').cloneNode(true));
      topics.set(topic, button);
      filters.append(button);
    }
    const copy = post.querySelector('.desk-copy');
    const status = post.querySelector('.desk-feedback');
    const permalink = post.querySelector('.desk-permalink');
    copy.hidden = false;
    copy.addEventListener('click', async () => {
      const url = new URL(permalink.href);
      url.search = '';
      status.replaceChildren();
      try {
        await navigator.clipboard.writeText(url.href);
        status.textContent = '已複製 / Copied';
      } catch {
        const input = document.createElement('input');
        input.readOnly = true;
        input.value = url.href;
        input.setAttribute('aria-label', '本則消息網址 / News link');
        status.append('請手動複製 / Copy manually ', input);
        input.focus();
        input.select();
      }
    });
  }
  function linkedPost() {
    let id;
    try { id = decodeURIComponent(location.hash.slice(1)); } catch { return null; }
    return posts.find(post => post.id === id);
  }
  function select(category) {
    for (const button of filters.querySelectorAll('button')) {
      button.setAttribute('aria-pressed', String(button.dataset.deskCategory === category));
    }
    let matches = 0;
    for (const post of posts) {
      post.hidden = category !== 'all' && post.dataset.category !== category;
      if (!post.hidden) matches++;
    }
    count.textContent = matches + ' 則消息 / ' + matches + (matches === 1 ? ' post' : ' posts');
  }
  filters.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    select(button.dataset.deskCategory);
    if (linkedPost()?.hidden) {
      history.replaceState(null, '', location.pathname + location.search);
    }
  });
  function showLinkedPost() {
    if (linkedPost()?.hidden) select('all');
  }
  select('all');
  toolbar.hidden = topics.size < 2;
  window.addEventListener('hashchange', showLinkedPost);
  window.addEventListener('popstate', showLinkedPost);
})();
