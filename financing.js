/* DFL Specials: a single campaign chooser and a quiet, delayed homepage prompt. */
(() => {
  if (typeof HTMLDialogElement === 'undefined' || !HTMLDialogElement.prototype.showModal) return;
  const offers = [
    {id:'new-year', title:'New Year, New Yard', detail:'Save up to $100', src:'/images/new-year-2027.webp', cropTop:154, cropHeight:828, expires:Date.parse('2027-02-01T00:00:00-08:00'), alt:'2027 New Year, New Yard: $50 off projects of $500 or more; $100 off projects of $1,000 or more; free seasonal flower planting labor with qualifying plant purchase and installation; $25 off the third month for new maintenance customers. Valid through January 31, 2027. Discounts cannot be combined. Text Don at 702-241-9668.'},
    {id:'weed', title:'Weed Control Special', detail:'$149 · 3 visits', src:'/images/weed-control.webp', cropTop:88, cropHeight:960, expires:Infinity, alt:'Weed control special: $149, three visits including hand-pulling, weed treatment, repeat removal, bonus pre-emergent granular treatment and free landscape debris blowout. Text Don at 702-241-9668.'},
    {id:'financing', title:'In-House Financing', detail:'2027 financing options', src:'/images/financing-2027.png', cropTop:116, cropHeight:880, expires:Date.parse('2028-01-01T00:00:00-08:00'), alt:'2027 in-house financing from January 1 through December 31, 2027 for paver installations, artificial turf, landscape renovations and irrigation upgrades. Ask about financing. Text 702-241-9668.'}
  ];
  const activeOffers = () => offers.filter(o => Date.now() < o.expires);
  const isReview = () => /^\/review\/?$/.test(location.pathname) || new URLSearchParams(location.search).has('review') || document.body.classList.contains('review-modal-open');
  const isHome = () => location.pathname === '/' || location.pathname === '/index.html';
  const key = 'dfl-specials-prompt-seen-v1';
  let seen = false;
  try { seen = !!sessionStorage.getItem(key); } catch (_) {}
  function markSeen() { seen = true; try { sessionStorage.setItem(key,'1'); } catch (_) {} }

  const tab = document.createElement('button');
  tab.id = 'dfl-specials-tab'; tab.type = 'button'; tab.hidden = true;
  tab.setAttribute('aria-haspopup','dialog'); tab.setAttribute('aria-controls','dfl-financing-popup'); tab.setAttribute('aria-expanded','false');
  tab.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3h8l10 10-8 8L3 11z"/><circle cx="7.5" cy="7.5" r="1"/></svg><span>Specials</span>';
  const prompt = document.createElement('aside');
  prompt.id = 'dfl-specials-prompt'; prompt.hidden = true;
  prompt.setAttribute('aria-label', 'Current landscape specials');
  prompt.innerHTML = '<button class="dfl-prompt-close" type="button" aria-label="Dismiss specials">&times;</button><p class="dfl-specials-kicker">Desert Forest Landscape</p><h2>See Our Deals!</h2><p class="dfl-prompt-copy">Explore our latest specials and financing options.</p><button class="dfl-specials-view" type="button">View Specials <span aria-hidden="true">→</span></button>';

  const popup = document.createElement('dialog');
  popup.id = 'dfl-financing-popup';
  popup.setAttribute('aria-labelledby','dfl-specials-title');
  popup.innerHTML = '<div class="dfl-specials-header"><div><p class="dfl-specials-kicker">Desert Forest Landscape</p><h2 id="dfl-specials-title">Specials &amp; Financing</h2></div><button class="dfl-financing-close" type="button" aria-label="Close specials" autofocus>&times;</button></div><div class="dfl-specials-body"><div class="dfl-offer-list" aria-label="Choose an offer"></div><div class="dfl-offer-preview"><div class="dfl-promo-content"><img decoding="async" alt=""></div></div></div>';
  document.body.append(tab,prompt,popup);
  const list=popup.querySelector('.dfl-offer-list'), frame=popup.querySelector('.dfl-promo-content'), flyer=frame.querySelector('img');
  let selected = null;
  function select(offer) {
    selected = offer.id;
    frame.style.setProperty('--crop-height',offer.cropHeight);
    frame.style.setProperty('--crop-offset',(-100*offer.cropTop/offer.cropHeight)+'%');
    frame.style.setProperty('--flyer-ratio',640/offer.cropHeight);
    flyer.style.visibility='hidden'; flyer.alt=offer.alt;
    flyer.onload=()=>{if(selected===offer.id && flyer.currentSrc.endsWith(offer.src))flyer.style.visibility='visible';};
    flyer.src=offer.src;
    if(flyer.complete && flyer.naturalWidth && flyer.currentSrc.endsWith(offer.src))flyer.style.visibility='visible';
    list.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.offer===selected)));
  }
  function refreshOffers() {
    const current=activeOffers();
    list.replaceChildren(...current.map(offer=>{
      const b=document.createElement('button'); b.type='button'; b.dataset.offer=offer.id;
      const title=document.createElement('strong'); title.textContent=offer.title;
      const detail=document.createElement('small'); detail.textContent=offer.detail;
      b.append(title,detail); b.addEventListener('click',()=>select(offer)); return b;
    }));
    if(current.length) select(current.find(o=>o.id===selected)||current[0]);
  }
  const hidePrompt=()=>{prompt.hidden=true; markSeen();};
  function close() {if(popup.open) popup.close();}
  function open() {
    if (isReview() || !activeOffers().length || popup.open) return;
    hidePrompt(); refreshOffers(); popup.showModal();
    document.documentElement.classList.add('dfl-promo-open');
    tab.setAttribute('aria-expanded','true');
  }
  function updateVisibility() {
    tab.hidden=isReview() || !activeOffers().length;
    if(tab.hidden) {prompt.hidden=true; close();}
  }
  popup.querySelector('.dfl-financing-close').addEventListener('click',close);
  popup.addEventListener('click',e=>{if(e.target===popup)close();});
  popup.addEventListener('close',()=>{
    document.documentElement.classList.remove('dfl-promo-open');
    tab.setAttribute('aria-expanded','false');
    if(!tab.hidden)tab.focus({preventScroll:true});
  });
  tab.addEventListener('click',open);
  prompt.querySelector('.dfl-prompt-close').addEventListener('click',hidePrompt);
  prompt.querySelector('.dfl-specials-view').addEventListener('click',open);
  document.addEventListener('click',e=>{if(e.target.closest('.dfl-hiring-tab')&&!prompt.hidden)hidePrompt();});
  window.addEventListener('popstate',updateVisibility);
  new MutationObserver(updateVisibility).observe(document.body,{attributes:true,attributeFilter:['class']});
  updateVisibility();
  if(isHome()) setTimeout(()=>{
    const hiring = document.getElementById('dfl-hiring-panel');
    if(!seen && !tab.hidden && !popup.open && (!hiring || hiring.hidden)) {
      prompt.hidden=false; markSeen();
    }
  },10000);
})();