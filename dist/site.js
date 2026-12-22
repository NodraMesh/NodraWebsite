const menu=document.querySelector('.mobile-menu');
if(menu){
  menu.addEventListener('click',e=>{if(e.target.closest('a'))menu.open=false});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.open){menu.open=false;menu.querySelector('summary')?.focus()}});
  document.addEventListener('click',e=>{if(!menu.contains(e.target))menu.open=false});
}
const year=document.querySelector('#year');if(year)year.textContent=String(new Date().getFullYear());
const hardwarePreorderLink=document.getElementById('hardware-preorder-link');
if(hardwarePreorderLink){
  const isMobileDevice=window.matchMedia('(pointer: coarse)').matches||/Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
  if(isMobileDevice){hardwarePreorderLink.href=hardwarePreorderLink.dataset.mobileHref;hardwarePreorderLink.removeAttribute('target');hardwarePreorderLink.removeAttribute('rel')}
  else{hardwarePreorderLink.href=hardwarePreorderLink.dataset.desktopHref}
}
const downloadMenu=document.querySelector('.download-menu');
if(downloadMenu){
  document.addEventListener('click',e=>{
    if(downloadMenu.open&&!downloadMenu.contains(e.target)){
      downloadMenu.open=false;
    }
  });
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&downloadMenu.open){
      downloadMenu.open=false;
      downloadMenu.querySelector('summary')?.focus();
    }
  });
}

const newsTrack=document.getElementById('news-track');
const newsButtons=document.querySelectorAll('[data-news-direction]');
if(newsTrack&&newsButtons.length){
  const updateNewsArrows=()=>{
    const maxScroll=Math.max(0,newsTrack.scrollWidth-newsTrack.clientWidth);
    newsButtons.forEach(button=>{
      const direction=Number(button.dataset.newsDirection);
      button.disabled=direction<0?newsTrack.scrollLeft<=2:newsTrack.scrollLeft>=maxScroll-2;
    });
  };
  newsButtons.forEach(button=>{
    button.addEventListener('click',()=>{
      const card=newsTrack.querySelector('.news-card');
      if(!card)return;
      const gap=parseFloat(getComputedStyle(newsTrack).gap)||0;
      const step=card.getBoundingClientRect().width+gap;
      newsTrack.scrollBy({
        left:Number(button.dataset.newsDirection)*step,
        behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'
      });
    });
  });
  newsTrack.addEventListener('scroll',updateNewsArrows,{passive:true});
  window.addEventListener('resize',updateNewsArrows);
  updateNewsArrows();
}


// Featured news item: use the complete announcement artwork as the card.
if(newsTrack){
  const style=document.createElement('style');
  style.textContent=`.news-card--featured{padding:0!important;overflow:hidden;border:0!important;background:transparent!important}.news-card--featured>img{display:block;width:100%;height:100%;aspect-ratio:1/1;object-fit:cover;object-position:center;border:0;border-radius:12px}.news-card--featured>*:not(img){display:none!important}`;
  document.head.append(style);
  const card=document.createElement('article');
  card.className='news-card news-card--featured';
  card.setAttribute('aria-label','Nodra вошёл в ТОП-1000 университетских стартапов России 2026');
  card.innerHTML=`<img src="/news/top-1000-2026.webp" alt="Nodra вошёл в ТОП-1000 университетских стартапов России 2026">`;
  newsTrack.prepend(card);
}


// SubTracking comeback announcement: featured as the first news card.
if(newsTrack){
  const style=document.createElement('style');
  style.textContent=`
    .news-card--announcement{
      border-color:rgba(255,200,61,.62)!important;
      background:linear-gradient(145deg,rgba(255,200,61,.12),rgba(255,255,255,.025) 58%),#0d0d0d!important;
      box-shadow:inset 0 1px 0 rgba(255,220,130,.12),0 18px 48px -30px rgba(255,200,61,.28);
    }
    .news-card--announcement .news-card-meta span{
      border-color:rgba(255,200,61,.58);color:#ffc83d;
    }
    .news-card--announcement .news-card-version{color:#ffc83d}
    .news-card--announcement h3{
      max-width:390px;font-size:clamp(29px,3vw,40px);font-weight:800;line-height:1.04;letter-spacing:-.055em;color:#fff;
    }
    .news-card--announcement .news-card-content>p:last-of-type{color:#c3c3c3}
    .news-card--announcement .news-card-link{
      display:inline-flex;align-items:center;gap:9px;align-self:flex-start;margin-top:22px;
      padding:11px 15px;border:1px solid rgba(255,200,61,.58);border-radius:7px;
      color:#ffc83d;font-size:13px;font-weight:750;text-decoration:none;
      transition:background .2s ease,color .2s ease;
    }
    .news-card--announcement .news-card-link:hover{background:#ffc83d;color:#090909}
    @media(max-width:540px){
      .news-card--announcement h3{font-size:clamp(27px,7vw,34px)}
      .news-card--announcement .news-card-link{margin-top:16px}
    }`;
  document.head.append(style);
  const card=document.createElement('article');
  card.className='news-card news-card--announcement';
  card.setAttribute('aria-labelledby','news-subtracking-title');
  card.innerHTML=`
    <div class="news-card-meta"><time datetime="2026-12-16">16 декабря 2026</time><span>ВАЖНОЕ ОБЪЯВЛЕНИЕ</span></div>
    <div class="news-card-content">
      <p class="news-card-version">SUBTRACK / COMEBACK</p>
      <h3 id="news-subtracking-title">SUBTRACKING ВОЗВРАЩАЕТСЯ.</h3>
      <p>Мы возобновляем развитие SubTracking — Telegram Mini App для учёта и контроля подписок. Проект возвращается с новым этапом развития в экосистеме NodraMesh.</p>
      <a class="news-card-link" href="https://t.me/SubTracking_app" target="_blank" rel="noopener noreferrer">ОТКРЫТЬ МИНИ-ПРИЛОЖЕНИЕ <span aria-hidden="true">↗</span></a>
    </div>`;
  newsTrack.prepend(card);

  // NodraTech → NodraMesh rebrand announcement, displayed after the SubTracking comeback.
  const rebrand=document.createElement('article');
  rebrand.className='news-card news-card--rebrand';
  rebrand.setAttribute('aria-labelledby','news-nodramesh-title');
  rebrand.innerHTML=`
    <div class="news-card-meta"><time datetime="2026-12-16">16 декабря 2026</time><span>ОБНОВЛЕНИЕ БРЕНДА</span></div>
    <div class="news-card-content">
      <p class="news-card-version">NODRA / BRAND UPDATE</p>
      <h3 id="news-nodramesh-title">NODRATECH СТАНОВИТСЯ NODRAMESH.</h3>
      <p>Мы обновляем название экосистемы: вместо NodraTech — NodraMesh. Новое имя точнее отражает направление проекта — mesh-технологии и независимые коммуникации.</p>
      <p>Меняется название бренда. Проект Nodra, его разработки и направление развития продолжаются.</p>
    </div>`;
  const rebrandStyle=document.createElement('style');
  rebrandStyle.textContent=`
    .news-card--rebrand{border-color:rgba(255,200,61,.2)!important}
    .news-card--rebrand .news-card-meta span{color:#d8b64e;border-color:rgba(255,200,61,.25)}
    .news-card--rebrand .news-card-version{color:#d8b64e}
    .news-card--rebrand h3{font-weight:700}
  `;
  document.head.append(rebrandStyle);
  card.after(rebrand);
}

// Always open the news carousel at its newest item.
if(newsTrack){
  const showLatestNews=()=>{
    newsTrack.scrollLeft=0;
    updateNewsArrows();
  };
  showLatestNews();
  window.addEventListener('pageshow',showLatestNews);
  window.addEventListener('load',showLatestNews,{once:true});
}


// Glass highlight follows the pointer on devices with a fine hover pointer.
(() => {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const selector = [
    '.feature',
    '.steps-grid article',
    '.status-panel',
    '.news-card:not(.news-card--featured)',
    '.app-guide-setup',
    '.app-guide-card',
    '.hardware-range-callout',
    '.playground-shell',
    '.playground-legend'
  ].join(',');
  document.querySelectorAll(selector).forEach((panel) => {
    panel.addEventListener('pointermove', (event) => {
      const rect = panel.getBoundingClientRect();
      panel.style.setProperty('--mx', (event.clientX - rect.left) + 'px');
      panel.style.setProperty('--my', (event.clientY - rect.top) + 'px');
    }, { passive: true });
  });
})();


/* Pause decorative SVG CSS animations while their diagrams are off-screen. */
(() => {
  const diagrams=document.querySelectorAll('.neon-map svg,.hardware-pause-visual svg');
  if(!diagrams.length||!('IntersectionObserver' in window))return;
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries) entry.target.classList.toggle('is-paused',!entry.isIntersecting);
  },{rootMargin:'120px'});
  diagrams.forEach(svg=>observer.observe(svg));
})();

/* Prohster Development intro: session-scoped, lightweight and keyboard dismissible. */
(() => {
  const overlay=document.getElementById('pd-intro');
  if(!overlay)return;
  const close=overlay.querySelector('.pd-intro-close');
  const continueButton=overlay.querySelector('.pd-continue');
  const closeIntro=()=>{overlay.hidden=true;document.body.classList.remove('pd-modal-open');};
  const openIntro=()=>{overlay.hidden=false;document.body.classList.add('pd-modal-open');close?.focus();};
  if(!sessionStorage.getItem('pd-intro-seen'))openIntro();
  const dismiss=()=>{sessionStorage.setItem('pd-intro-seen','1');closeIntro();};
  close?.addEventListener('click',dismiss);
  continueButton?.addEventListener('click',dismiss);
  overlay.addEventListener('click',event=>{if(event.target===overlay)dismiss();});
  overlay.querySelector('.pd-cta')?.addEventListener('click',dismiss);
  document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!overlay.hidden)dismiss();});
})();
