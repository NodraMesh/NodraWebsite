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


// Featured news item: Nodra entered the Top 1000 university startups in Russia 2026.
if(newsTrack){
  const style=document.createElement('style');
  style.textContent=`.news-card--featured{padding:18px}.news-card--featured>img{display:block;width:100%;height:174px;object-fit:cover;object-position:center 34%;border-radius:7px;border:1px solid #30343a}.news-card--featured .news-card-content{margin-top:16px}.news-card--featured h3{font-size:clamp(20px,2.1vw,27px)}.news-card--featured .news-card-content>p:last-child{margin-top:10px;font-size:13px;line-height:1.5}@media(max-width:540px){.news-card--featured{padding:14px}.news-card--featured>img{height:150px}.news-card--featured h3{font-size:22px}}`;
  document.head.append(style);
  const card=document.createElement('article');
  card.className='news-card news-card--featured';
  card.setAttribute('aria-labelledby','news-card-top-1000');
  card.innerHTML=`
    <div class="news-card-meta"><time datetime="2026-12-11">11 декабря 2026</time><span>Достижение</span></div>
    <img src="./news/top-1000-2026.webp" alt="Основатель Nodra на новостном баннере о включении проекта в ТОП-1000 университетских стартапов России 2026">
    <div class="news-card-content">
      <p class="news-card-version">NODRA / RECOGNITION 2026</p>
      <h3 id="news-card-top-1000">Nodra вошёл в ТОП-1000 университетских стартапов России 2026</h3>
      <p>Проект Nodra включён в список ТОП-1000 университетских стартапов России 2026.</p>
    </div>`;
  newsTrack.prepend(card);
}
