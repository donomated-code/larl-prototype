/* Small progressive enhancements only. The page works without JavaScript. */
(function () {
  var close = document.getElementById('banner-close');
  var banner = document.getElementById('concept-banner');
  if (close && banner) close.addEventListener('click', function () { banner.hidden = true; });

  var toggle = document.getElementById('nav-toggle');
  var nav = document.getElementById('primary-nav');
  function setMenu(open) {
    if (!toggle || !nav) return;
    nav.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  if (toggle && nav) {
    toggle.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenu(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); toggle.focus(); }
    });
  }

  // Reviewer notes panel
  var panel = document.getElementById('reviewer-panel');
  var lastOpener = null;
  function openPanel(btn) {
    if (!panel) return;
    lastOpener = btn;
    if (typeof panel.showModal === 'function') panel.showModal();
    else panel.setAttribute('open', '');
  }
  ['reviewer-open', 'reviewer-open-footer'].forEach(function (id) {
    var b = document.getElementById(id);
    if (b) b.addEventListener('click', function () { openPanel(b); });
  });
  var panelClose = document.getElementById('reviewer-close');
  if (panelClose && panel) panelClose.addEventListener('click', function () {
    if (typeof panel.close === 'function') panel.close(); else panel.removeAttribute('open');
  });
  if (panel) panel.addEventListener('close', function () { if (lastOpener) lastOpener.focus(); });

  // Unified search tabs: All, Catalog, Events, Website
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.search-tabs [role=tab]'));
  var body = document.getElementById('search-body');
  var form = document.getElementById('search-form');
  var input = document.getElementById('q');
  var submit = document.getElementById('search-submit');
  var hint = document.getElementById('search-hint');
  var label = document.getElementById('q-label');
  var results = document.getElementById('site-results');
  var scopes = {
    all: { action: 'https://larl.org/', name: 's', button: 'Search All', label: 'Search the catalog, events, and website', hint: 'Search everything at once, or switch to Catalog, Events, or Website. Website results on this page are a demo.' },
    catalog: { action: 'https://catalog.larl.org/Union/Search', name: 'lookfor', button: 'Search Catalog', label: 'Search the catalog', hint: 'Searching the catalog for books, eBooks, audiobooks, and more.' },
    events: { action: 'https://larl.libnet.info/events', name: 'search', button: 'Search Events', label: 'Search events', hint: 'Searching the event calendar for events, classes, and programs.' },
    website: { action: 'https://larl.org/', name: 's', button: 'Search Website', label: 'Search the website', hint: 'Website search demo: results below come from a small sample index of this concept site.' }
  };
  var current = 'all';
  function hidden(name, value) {
    var h = form.querySelector('input[type=hidden][data-k="' + name + '"]');
    if (!h) { h = document.createElement('input'); h.type = 'hidden'; h.setAttribute('data-k', name); form.appendChild(h); }
    h.name = name; h.value = value;
  }
  function clearHidden() { Array.prototype.forEach.call(form.querySelectorAll('input[type=hidden]'), function (h) { h.parentNode.removeChild(h); }); }
  function select(scope, focus) {
    current = scope;
    tabs.forEach(function (t) {
      var on = t.getAttribute('data-scope') === scope;
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
      if (on) { body.setAttribute('aria-labelledby', t.id); if (focus) t.focus(); }
    });
    var s = scopes[scope];
    form.action = s.action; input.name = s.name; input.placeholder = 'Search the library';
    submit.textContent = s.button; label.textContent = s.label; hint.textContent = s.hint;
    clearHidden();
    if (scope === 'catalog') { hidden('searchSource', 'local'); hidden('basicType', 'Keyword'); form.target = '_blank'; }
    else { form.removeAttribute('target'); }
    results.hidden = true;
    results.innerHTML = '';
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { select(t.getAttribute('data-scope')); });
    t.addEventListener('keydown', function (e) {
      var n = null;
      if (e.key === 'ArrowRight') n = (i + 1) % tabs.length;
      if (e.key === 'ArrowLeft') n = (i - 1 + tabs.length) % tabs.length;
      if (e.key === 'Home') n = 0;
      if (e.key === 'End') n = tabs.length - 1;
      if (n !== null) { e.preventDefault(); select(tabs[n].getAttribute('data-scope'), true); }
    });
  });

  function esc(s) { return s.replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function enc(s) { return encodeURIComponent(s); }

  // Website search demo index. Keywords include common patron terms such as hours.
  var index = [
    { t: 'Branch hours, addresses, and directions', h: 'https://larl.org/locations/', k: 'hours open opening closing location locations address directions branch library near me' },
    { t: 'Holiday hours and closures', h: 'https://larl.org/closures/', k: 'hours holiday closure closures closed weather' },
    { t: 'Branch and LINK Site directory', h: '#locations', k: 'branch branches link sites directory locations towns' },
    { t: 'Get a Library Card', h: 'https://larl.org/get-a-library-card/', k: 'card library card apply join sign up renew student card' },
    { t: 'Upcoming Events', h: '#events', k: 'events event calendar storytime program programs class classes workshop' },
    { t: 'Reserve a Meeting Room', h: 'https://larl.libnet.info/reserve', k: 'meeting room reserve reservation rooms' },
    { t: 'Featured Books and New & Notable', h: '#catalog', k: 'books book catalog new notable staff recommendations book club kits' },
    { t: 'Digital Library, Libby and OverDrive', h: 'https://larl.org/ebooks/', k: 'digital ebook ebooks audiobook libby overdrive emagazines download' },
    { t: 'Kids + Teens', h: 'https://larl.org/kids/', k: 'kids children teen teens youth summer reading storytime' },
    { t: 'LARL News', h: '#news', k: 'news announcements notices' },
    { t: 'Wireless Hotspots', h: 'https://larl.org/hotspots/', k: 'hotspot hotspots wifi wi-fi internet' },
    { t: 'Wireless Printing', h: 'https://larl.org/wirelessprinting/', k: 'print printing printer wireless printing copies' },
    { t: 'Homebound Delivery', h: 'https://larl.org/services/homebound-delivery/', k: 'homebound delivery home books by mail' },
    { t: 'Proctoring', h: 'https://larl.org/services/proctoring/', k: 'proctor proctoring exam test' },
    { t: 'Research databases and genealogy', h: 'https://larl.org/research/', k: 'research database databases genealogy ancestry' },
    { t: 'Contact LARL', h: 'https://larl.org/contact/', k: 'contact phone email call' },
    { t: 'Donate to the library', h: 'https://larl.org/donate/', k: 'donate donation gift support' },
    { t: 'My Account', h: 'https://catalog.larl.org/MyAccount/Login', k: 'account login log in renew holds fines fees' }
  ];
  function websiteHits(q) {
    var words = q.toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.length) return [];
    return index.filter(function (r) {
      var hay = (r.t + ' ' + r.k).toLowerCase();
      return words.every(function (w) { return hay.indexOf(w) !== -1; });
    });
  }
  function list(items) {
    return '<ul>' + items.map(function (r) { return '<li><a href="' + r.h + '"' + (r.h.charAt(0) === '#' ? '' : ' rel="noopener"') + '>' + r.t + '</a></li>'; }).join('') + '</ul>';
  }
  var demo = '<span class="demo-label">Demo</span>';
  function renderWebsite(q) {
    var hits = websiteHits(q);
    if (!hits.length) return '<p>No demo matches on this concept site for &ldquo;' + esc(q) + '&rdquo;. <a href="https://larl.org/?s=' + enc(q) + '" rel="noopener">Search larl.org for &ldquo;' + esc(q) + '&rdquo;</a></p>';
    return '<p><strong>' + hits.length + ' website result' + (hits.length > 1 ? 's' : '') + '</strong> ' + demo + '</p>' + list(hits);
  }
  if (form) form.addEventListener('submit', function (e) {
    if (current === 'catalog' || current === 'events') return;
    e.preventDefault();
    var q = input.value.trim();
    results.hidden = false;
    if (!q) { results.innerHTML = 'Type a word to search, such as hours, card, or storytime.'; return; }
    if (current === 'website') { results.innerHTML = renderWebsite(q); return; }
    var hits = websiteHits(q);
    var html = '<div class="result-group"><h3>Catalog</h3><ul><li><a href="https://catalog.larl.org/Union/Search?lookfor=' + enc(q) + '&amp;searchSource=local" rel="noopener" target="_blank">Search the catalog for &ldquo;' + esc(q) + '&rdquo;</a></li></ul></div>';
    html += '<div class="result-group"><h3>Events</h3><ul><li><a href="https://larl.libnet.info/events?search=' + enc(q) + '" rel="noopener">Search events for &ldquo;' + esc(q) + '&rdquo;</a></li></ul></div>';
    html += '<div class="result-group"><h3>Website ' + demo + '</h3>';
    html += hits.length ? list(hits.slice(0, 4)) : '<p>No demo website matches for &ldquo;' + esc(q) + '&rdquo;. <a href="https://larl.org/?s=' + enc(q) + '" rel="noopener">Search larl.org</a></p>';
    html += '</div>';
    results.innerHTML = html;
  });

  // Book carousel filters and arrows
  var track = document.getElementById('books-track');
  var prev = document.getElementById('books-prev'), next = document.getElementById('books-next');
  var bookStatus = document.getElementById('book-status');
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
  function updateArrows() {
    if (!track || !prev || !next) return;
    var max = track.scrollWidth - track.clientWidth;
    prev.disabled = track.scrollLeft <= 2;
    next.disabled = max <= 2 || track.scrollLeft >= max - 2;
  }
  function scrollByCards(dir) {
    if (!track) return;
    var smooth = !(reduceMotion && reduceMotion.matches);
    track.scrollBy({ left: dir * Math.max(180, track.clientWidth * 0.8), behavior: smooth ? 'smooth' : 'auto' });
  }
  if (prev) prev.addEventListener('click', function () { scrollByCards(-1); });
  if (next) next.addEventListener('click', function () { scrollByCards(1); });
  if (track) { track.addEventListener('scroll', updateArrows, { passive: true }); window.addEventListener('resize', updateArrows); }

  function pressOnly(group, chip) {
    Array.prototype.forEach.call(group.querySelectorAll('.chip'), function (o) { o.setAttribute('aria-pressed', o === chip ? 'true' : 'false'); });
  }
  var bookFilters = document.getElementById('book-filters');
  if (bookFilters && track) {
    bookFilters.addEventListener('click', function (e) {
      var chip = e.target.closest('.chip');
      if (!chip) return;
      pressOnly(bookFilters, chip);
      var listName = chip.getAttribute('data-list');
      var shown = 0;
      Array.prototype.forEach.call(track.querySelectorAll('.book'), function (b) {
        var on = b.getAttribute('data-list') === listName;
        b.hidden = !on;
        if (on) shown++;
      });
      track.scrollLeft = 0;
      if (bookStatus) bookStatus.textContent = shown + ' titles in ' + chip.textContent.trim();
      updateArrows();
    });
  }

  // Event filters
  var eventFilters = document.getElementById('event-filters');
  var eventGrid = document.getElementById('event-grid');
  var eventStatus = document.getElementById('event-status');
  if (eventFilters && eventGrid) {
    eventFilters.addEventListener('click', function (e) {
      var chip = e.target.closest('.chip');
      if (!chip) return;
      pressOnly(eventFilters, chip);
      var f = chip.getAttribute('data-filter');
      var shown = 0;
      Array.prototype.forEach.call(eventGrid.querySelectorAll('.event-card'), function (c) {
        var aud = (c.getAttribute('data-aud') || '').split(/\s+/);
        var on = f === 'all' || aud.indexOf(f) !== -1;
        c.hidden = !on;
        if (on) shown++;
      });
      if (eventStatus) eventStatus.textContent = 'Showing ' + shown + ' sample event' + (shown === 1 ? '' : 's') + (f === 'all' ? '' : ' for ' + chip.textContent.trim()) + '.';
    });
  }

  updateArrows();
})();
