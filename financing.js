/* DFL financing: one automatic homepage opening per visit, plus a permanent reopen tab. */
(() => {
  const expiry = Date.parse('2028-01-01T00:00:00-08:00');
  if (Date.now() >= expiry || typeof HTMLDialogElement === 'undefined' ||
      typeof HTMLDialogElement.prototype.showModal !== 'function') return;

  const popup = document.createElement('dialog');
  popup.id = 'dfl-financing-popup';
  popup.setAttribute('aria-label', '2027 in-house financing');
  popup.innerHTML = '<div class="dfl-promo-content">' +
    '<button class="dfl-financing-close" type="button" aria-label="Close financing flyer" autofocus>&times;</button>' +
    '<img src="/images/financing-2027.png" alt="Desert Forest Landscape: 2027 in-house financing, January 1–December 31, for paver installations, artificial turf, landscape renovations and irrigation upgrades. Ask about financing. Text 702-241-9668.">' +
    '</div>';
  const tab = document.createElement('button');
  tab.type = 'button';
  tab.id = 'dfl-financing-tab';
  tab.hidden = true;
  tab.setAttribute('aria-label', 'Open in-house financing flyer');
  tab.setAttribute('aria-haspopup', 'dialog');
  tab.setAttribute('aria-controls', popup.id);
  tab.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M2.5 10h19M6 15h4"/></svg><span>In-House Financing</span>';
  document.body.append(tab, popup);

  const flyer = popup.querySelector('img');
  const storageKey = 'dfl-financing-popup-2027-dismissed-v2';
  const isReview = () => /^\/review\/?$/.test(location.pathname) ||
    new URLSearchParams(location.search).has('review') ||
    document.body.classList.contains('review-modal-open');
  const isHome = () => location.pathname === '/' || location.pathname === '/index.html';
  let dismissed = false;
  try { dismissed = !!sessionStorage.getItem(storageKey); } catch (_) {}
  const close = () => { if (popup.open) popup.close(); };

  function open(manual = false) {
    if (isReview() || Date.now() >= expiry || popup.open || !flyer.naturalWidth ||
        (!manual && (dismissed || !isHome()))) return;
    popup.showModal();
    document.documentElement.classList.add('dfl-promo-open');
    tab.setAttribute('aria-expanded', 'true');
  }
  function updateTab() {
    tab.hidden = isReview() || Date.now() >= expiry || !flyer.naturalWidth;
    if (tab.hidden) close();
  }
  function onReady() {
    updateTab();
    if (!tab.hidden) open();
  }
  popup.querySelector('.dfl-financing-close').addEventListener('click', close);
  popup.addEventListener('click', e => { if (e.target === popup) close(); });
  popup.addEventListener('close', () => {
    dismissed = true;
    document.documentElement.classList.remove('dfl-promo-open');
    tab.setAttribute('aria-expanded', 'false');
    try { sessionStorage.setItem(storageKey, '1'); } catch (_) {}
  });
  tab.setAttribute('aria-expanded', 'false');
  tab.addEventListener('click', () => open(true));
  window.addEventListener('popstate', updateTab);
  new MutationObserver(updateTab).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  if (flyer.complete) onReady();
  else flyer.addEventListener('load', onReady, { once: true });
})();
