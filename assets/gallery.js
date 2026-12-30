(() => {
  'use strict';
  const $ = (selector, parent = document) => parent.querySelector(selector);
  const gallery = $('#projects');
  const search = $('#search');
  const savedTab = $('.saved');
  const workTab = $('.work');
  const filters = $('.categories');
  const views = [...document.querySelectorAll('.views button')];
  const more = $('#more');
  const dialog = $('dialog');
  const browse = $('#browse');
  const jump = $('.jump');
  const toast = $('.toast');
  const perPage = 12;
  const storageKey = 'ayamil:portfolio:saved';
  const cards = [...gallery.children].map(node => ({
    node,
    ...node.dataset,
    name: $('.title', node).textContent,
    category: $('.category', node).textContent,
    link: $('.live', node).href,
    button: $('.bookmark', node)
  }));
  let activeCategory = '', savedOnly = false, limit = perPage;
  let current, matches, noticeTimer;
  let saved = new Set();
  let portfolioState, opener, restoreIndex;
  let pushedViewer = false;

  function revealResults() {
    if (browse.getBoundingClientRect().top < 0) browse.scrollIntoView({behavior:'instant'});
  }

  function announce(message) {
    clearTimeout(noticeTimer);
    const target = dialog.open ? (pager.hidden ? $('.copy') : pager) : document.body;
    target.append(toast);
    toast.textContent = message;
    toast.classList.add('show');
    noticeTimer = setTimeout(() => toast.classList.remove('show'), 2600);
  }

  function setPressed(button, value) {
    button.setAttribute('aria-pressed', value);
  }

  function readBookmarks() {
    try {
      const values = JSON.parse(localStorage.getItem(storageKey) || '[]');
      if (Array.isArray(values)) saved = new Set(cards.filter(c => values.includes(c.id)).map(c => c.id));
    } catch {
      // In private browsing the in-memory collection still works.
    }
  }

  function showBookmarks() {
    const count = $('span', savedTab);
    count.hidden = !saved.size;
    count.textContent = saved.size;
    for (const card of cards) {
      const selected = saved.has(card.id);
      setPressed(card.button, selected);
      card.button.title = selected ? 'Remove from saved' : 'Save project';
    }
    if (current) {
      setPressed($('.bookmark', dialog), saved.has(current.id));
      $('.bookmark', dialog).title = current.button.title;
    }
  }

  function toggleSave(card) {
    const removing = saved.has(card.id);
    if (removing) saved.delete(card.id);
    else saved.add(card.id);
    let message = removing ? 'Removed from saved projects' : 'Project saved';
    try {
      localStorage.setItem(storageKey, JSON.stringify([...saved]));
    } catch {
      message += ' for this session only';
    }
    showBookmarks();
    if (savedOnly) {
      const index = matches.indexOf(card);
      render();
      if (dialog.open) updatePager();
      if (!dialog.open && removing) {
        (matches[Math.min(index, matches.length - 1)]?.button || $('.empty button')).focus();
      }
    }
    announce(message);
  }

  const categories = ['', ...new Set(cards.map(c => c.category))];
  for (const name of categories) {
    const button = document.createElement('button');
    button.textContent = name || 'All projects';
    if (!name) button.append(document.createElement('span'));
    button.addEventListener('click', () => {
      revealResults();
      activeCategory = name;
      limit = perPage;
      render();
    });
    filters.append(button);
  }

  function watchArtwork(cover) {
    const img = $('img', cover);
    const ready = () => {
      cover.classList.remove('loading');
      cover.classList.toggle('unavailable', !img.naturalWidth);
    };
    if (img.complete) ready();
    else {
      cover.classList.add('loading');
      img.addEventListener('load', ready, {once:true});
      img.addEventListener('error', ready, {once:true});
    }
  }

  for (const card of cards) {
    watchArtwork($('.cover', card.node));
    card.button.hidden = false;
    card.button.addEventListener('click', () => toggleSave(card));
    const link = $('.title', card.node);
    const button = document.createElement('button');
    button.className = 'title';
    button.textContent = card.name;
    button.setAttribute('aria-haspopup', 'dialog');
    button.addEventListener('click', () => {
      pushedViewer = false;
      try {
        history.pushState({project:card.id}, '', '#project/' + card.id);
        pushedViewer = true;
      } catch { /* Embedded previews may restrict history. */ }
      openProject(card);
    });
    link.replaceWith(button);
    card.compactName = normalize(card.name).replaceAll(" ", "");
    card.terms = normalize([card.name, card.category, card.description].join(' '));
  }

  function normalize(text) {
    return text.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
      .replace(/\band\b/g, ' ').replace(/[^a-z0-9]+/g, ' ').trim();
  }

  function render() {
    const query = search.value.trim();
    const words = normalize(query).split(' ');
    matches = cards.filter(c =>
      (!savedOnly || saved.has(c.id)) &&
      (!activeCategory || c.category === activeCategory) &&
      (!query || (words[0] && words.every(word => c.terms.includes(word) || c.compactName.includes(word))))
    );
    const visible = matches.slice(0, limit);
    for (const card of cards) card.node.hidden = !visible.includes(card);
    [...filters.children].forEach((b, i) => setPressed(b, categories[i] === activeCategory));
    filters.firstElementChild.firstChild.textContent = savedOnly ? 'All saved' : 'All projects';
    $('span', filters).textContent = savedOnly ? saved.size : cards.length;
    savedTab.classList.toggle('active', savedOnly);
    workTab.classList.toggle('active', !savedOnly);
    setPressed(savedTab, savedOnly);
    $('.summary').hidden = !(query || savedOnly || activeCategory);
    const total = matches.length;
    const label = activeCategory || (savedOnly ? 'Saved' : query ? 'Search results' : 'All projects');
    $('.context', jump).textContent = label + ' · ' + total;
    const filtered = Boolean(query || activeCategory);
    $('#reset').firstChild.textContent = filtered ? 'Clear filters ' : 'View all projects ';
    $('.empty button').textContent = savedOnly && filtered && saved.size ? 'Show all saved' : 'Browse all projects';
    $('#reset').hidden = !total;
    $('#results').textContent = total + (savedOnly ? ' saved' : '') + (total === 1 ? ' project' : ' projects');
    $('.end').hidden = visible.length === total;
    more.firstChild.textContent = total - visible.length === 1 ? 'Show last project ' : 'Show more projects ';
    $('.end span').textContent = visible.length + ' of ' + total + ' projects';
    $('.empty').hidden = total > 0;
    if (!total) {
      const noneSaved = savedOnly && !saved.size;
      $('.empty use').setAttribute('href', noneSaved ? '#save' : '#magnify');
      $('.empty h2').textContent = noneSaved ? 'No saved projects yet' : 'No matching projects';
      $('.empty p').textContent = noneSaved ? 'Use the bookmark on a project to find it here later.' : 'Try a different name or clear your filters.';
    }
  }

  function reset(onlySaved = false) {
    savedOnly = onlySaved;
    activeCategory = search.value = '';
    limit = perPage;
    render();
  }

  function setView(isList) {
    gallery.classList.toggle('list', isList);
    views.forEach((button, i) => setPressed(button, Boolean(i) === isList));
  }

  views.forEach((button, i) => button.addEventListener('click', () => {
    revealResults();
    setView(Boolean(i));
    try { localStorage.setItem('ayamil:portfolio:view', i ? 'list' : 'grid'); } catch {}
  }));
  try { setView(localStorage.getItem('ayamil:portfolio:view') === 'list'); } catch {}

  search.addEventListener('input', () => { revealResults(); limit = perPage; render(); });
  more.addEventListener('click', () => {
    const nextCard = matches[limit];
    limit += perPage;
    render();
    $('.title', nextCard.node).focus({preventScroll:true});
    nextCard.node.scrollIntoView({block:'start'});
  });
  // A visit to Saved should not erase a search in progress.
  function returnToPortfolio() {
    if (savedOnly && portfolioState) {
      savedOnly = false;
      activeCategory = portfolioState.category;
      search.value = portfolioState.query;
      limit = portfolioState.limit;
      portfolioState = null;
      render();
    } else reset();
  }
  workTab.addEventListener('click', returnToPortfolio);
  savedTab.addEventListener('click', () => {
    if (savedOnly) returnToPortfolio();
    else {
      portfolioState = {category:activeCategory, query:search.value, limit};
      reset(true);
    }
    browse.scrollIntoView();
    filters.firstElementChild.focus({preventScroll:true});
  });
  for (const button of [$('#reset'), $('.empty button')]) {
    button.addEventListener('click', () => {
      if (savedOnly && saved.size && (activeCategory || search.value.trim())) reset(true);
      else reset();
      revealResults();
      filters.firstElementChild.focus({preventScroll:true});
    });
  }

  // Smaller screens show the current category and a shortcut back to filters.
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(() => {
      jump.hidden = $('.toolbar').getBoundingClientRect().bottom > 0 ||
        gallery.getBoundingClientRect().bottom < 0;
    });
    observer.observe($('.toolbar'));
    observer.observe(gallery);
  }
  jump.addEventListener('click', event => {
    event.preventDefault();
    browse.scrollIntoView();
    $('.categories [aria-pressed=true]').focus({preventScroll:true});
  });

  // Project links open the same detail view from a fresh static page.
  const pager = $('.pager');
  function updatePager() {
    pager.hidden = matches.length < 2 || !matches.includes(current);
    $('span', pager).textContent = (matches.indexOf(current) + 1) + ' / ' + matches.length;
  }

  function openProject(card) {
    if (!dialog.open) {
      opener = document.activeElement;
      restoreIndex = matches.indexOf(card);
    }
    current = card;
    $('.share-field').hidden = true;
    toast.classList.remove('show');
    const cover = $('.cover', card.node).cloneNode(true);
    $('img', cover).loading = 'eager';
    $('.visual', dialog).replaceChildren(cover);
    watchArtwork(cover);
    $('#project-name').textContent = card.name;
    $('#description').textContent = card.description;
    $('.eyebrow').textContent = card.category;
    $('.actions a').href = card.link;
    $('.collection').href = card.gallery;
    showBookmarks();
    updatePager();
    if (!dialog.open) dialog.showModal();
    else $('.close').focus({preventScroll:true});
    dialog.scrollTop = 0;
  }

  function step(change) {
    if (pager.hidden) return;
    const index = (matches.indexOf(current) + change + matches.length) % matches.length;
    if (location.hash.startsWith('#project/')) {
      history.replaceState({project:matches[index].id}, '', '#project/' + matches[index].id);
    }
    openProject(matches[index]);
    (change === 1 ? $('button:last-of-type', pager) : $('button:first-of-type', pager)).focus({preventScroll:true});
  }

  function closeProject() {
    if (pushedViewer && location.hash.startsWith('#project/')) {
      history.back();
    } else {
      if (location.hash.startsWith('#project/')) history.replaceState(null, '', location.pathname + location.search);
      dialog.close();
    }
  }
  $('.close').addEventListener('click', closeProject);
  dialog.addEventListener('cancel', event => {
    event.preventDefault();
    closeProject();
  });
  dialog.addEventListener('click', event => {
    if (event.target === dialog) closeProject();
  });
  dialog.addEventListener('close', () => {
    if (dialog.open) return;
    toast.classList.remove('show');
    pushedViewer = false;
    current = null;
    if (opener?.closest('.project') && !opener.closest('[hidden]')) {
      opener.focus({preventScroll:true});
    } else if (opener?.closest('.project')) {
      const next = matches[Math.min(restoreIndex, matches.length - 1, limit - 1)];
      (next ? $('.title', next.node) : $('.empty button')).focus();
    } else {
      $('.brand').focus({preventScroll:true});
    }
  });
  $('button:first-of-type', pager).addEventListener('click', () => step(-1));
  $('button:last-of-type', pager).addEventListener('click', () => step(1));
  $('.bookmark', dialog).addEventListener('click', () => toggleSave(current));
  $('.share').addEventListener('click', async () => {
    const url = new URL(location.href);
    url.hash = 'project/' + current.id;
    try {
      await navigator.clipboard.writeText(url.href);
      announce('Project link copied');
    } catch {
      toast.classList.remove('show');
      $('.share-field').hidden = false;
      const field = $('#share-url');
      field.value = url.href;
      field.focus();
      field.select();
    }
  });
  function checkLink() {
    if (!location.hash.startsWith('#project/')) {
      if (dialog.open) dialog.close();
      return;
    }
    const target = cards.find(c => c.id === location.hash.slice(9));
    if (!target) {
      if (dialog.open) dialog.close();
      history.replaceState(null, '', location.pathname + location.search);
      announce('Project unavailable. Browse the collection below.');
      return;
    }
    if (!matches.includes(target)) reset();
    openProject(target);
  }
  window.addEventListener('popstate', () => {
    pushedViewer = Boolean(history.state?.project);
    checkLink();
  });
  window.addEventListener('storage', event => {
    if (!event.key || event.key === storageKey) {
      readBookmarks();
      showBookmarks();
      render();
      if (current) updatePager();
    }
  });
  document.addEventListener('keydown', event => {
    if (event.ctrlKey || event.altKey || event.metaKey || event.shiftKey) return;
    if (dialog.open) {
      if (event.target.matches('input')) return;
      if (event.key === 'ArrowLeft') step(-1);
      if (event.key === 'ArrowRight') step(1);
    } else if (event.key === '/' && event.target !== search) {
      event.preventDefault();
      revealResults();
      search.focus();
      search.select();
    }
  });

  const art = $('.art');
  const motion = matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)');
  art.addEventListener('pointermove', e => {
    if (!motion.matches) return;
    const box = art.getBoundingClientRect();
    art.style.setProperty('--x', (0.5 - (e.clientY - box.top) / box.height) * 14 + 'deg');
    art.style.setProperty('--y', ((e.clientX - box.left) / box.width - 0.5) * 16 + 'deg');
  });
  art.addEventListener('pointerleave', () => art.removeAttribute('style'));

  readBookmarks();
  showBookmarks();
  render();
  savedTab.hidden = $('.toolbar').hidden = false;
  checkLink();
})();
