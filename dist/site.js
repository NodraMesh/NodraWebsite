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
