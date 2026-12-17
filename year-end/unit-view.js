(() => {
  'use strict';
  const desk = document.getElementById('desk');
  const pages = Array.from(desk.querySelectorAll('.paper'));
  const controls = desk.querySelector('.pager');
  const back = desk.querySelector('[data-previous]');
  const next = desk.querySelector('[data-next]');
  const select = controls.querySelector('select');
  const expand = document.getElementById('expand');
  const movie = document.getElementById('movie');
  const print = document.getElementById('print');
  const status = controls.querySelector('[role="status"]');
  const legacy = desk.dataset.legacy.split(',').map(Number);
  const portrait = matchMedia('(max-width:720px) and (orientation:portrait)');
  let current = 0;
  for(const p of desk.querySelectorAll('.paper .topline p')){
    if(p.children.length)continue;
    p.replaceChildren(...p.textContent.split(/(　+)/).map(word=>{
      if(!word.trim())return word;
      const part=document.createElement('i');
      part.style.fontStyle='normal';
      part.textContent=word;
      return part;
    }));
  }
  const full = () => document.fullscreenElement === desk || desk.classList.contains('wide');
  function display(number, write, scroll) {
    current = Math.max(1,Math.min(pages.length,number||1));
    const page = pages[current-1];
    const focus = desk.querySelector('.paper:not([hidden])')?.contains(document.activeElement);
    pages.forEach((p,i)=>{p.hidden=i+1!==current});
    for (const upcoming of [page,pages[current]]) {
      upcoming?.querySelectorAll('img').forEach(img=>img.loading='eager');
    }
    select.value=String(current);
    back.disabled=current===1;
    next.disabled=current===pages.length;
    status.textContent=current+'枚目、全'+pages.length+'枚。'+page.querySelector('h2').textContent;
    const {lesson,at}=page.dataset;
    movie.href=page.querySelector('footer a[href*="player.html?"]')?.href||'../player.html?lesson='+lesson;
    movie.querySelector('span').textContent=current<=2?'動画を見る':lesson==='unit-summary'?'確認動画を見る':'この場面の動画';
    movie.title=(lesson==='torque'?'計算編':lesson==='unit-summary'?'総まとめ':lesson.startsWith('s')?'節末問題':'授業動画')+'　'+Math.floor(at/60)+'分'+Math.floor(at%60)+'秒から';
    if(page.hasAttribute('data-related')){
      movie.querySelector('span').textContent='関連動画';
      movie.title='関連する考え方を動画で復習';
    }else if(page.classList.contains('directory')){
      movie.querySelector('span').textContent='本編の動画';
      movie.title='この単元の本編を見る';
    }
    if (write) history.replaceState(null,'','#page-'+current);
    if (focus) desk.focus({preventScroll:true});
    if (scroll&&!full()) {
      if (portrait.matches&&desk.getBoundingClientRect().top < 0) {desk.scrollIntoView({block:'start',behavior:'instant'});return}
      const bounds=desk.getBoundingClientRect();
      if (bounds.top<0 || (!portrait.matches && bounds.bottom>innerHeight)) {
        desk.scrollIntoView({block:'start',behavior:'instant'});
      }
    }
  }
  function openAddress() {
    const m=location.hash.match(/^#(page|slide)-(\d+)$/);
    if(!m&&current>0)return;
    const old=m?.[1]==='slide', num=m?Number(m[2]):1;
    display(old?legacy[num-1]||1:num,old||num<1||num>pages.length,false);
  }
  function mode() {
    expand.setAttribute('aria-pressed',String(full()));
    expand.title=full()?'全画面を終了（Esc）':'全画面表示（F）';
    expand.setAttribute('aria-label',full()?'全画面を終了':'全画面表示');
    expand.querySelector('span').textContent=full()?'終了':'全画面';
  }
  async function fullscreen() {
    if (document.fullscreenElement===desk) {
      try {await document.exitFullscreen()} catch {}
    } else if (desk.classList.contains('wide')) {
      desk.classList.remove('wide');
    } else {
      try {await desk.requestFullscreen()} catch {desk.classList.add('wide')}
    }
    mode();
  }
  back.addEventListener('click',()=>display(current-1,true,true));
  next.addEventListener('click',()=>display(current+1,true,true));
  select.addEventListener('change',()=>display(Number(select.value),true,true));
  expand.addEventListener('click',fullscreen);
  document.addEventListener('fullscreenchange',mode);
  document.querySelector('.viewer').addEventListener('click',event=>{
    const link=event.target.closest('a[href^="#page-"]');
    if (!link||event.metaKey||event.ctrlKey||event.altKey||event.shiftKey)return;
    event.preventDefault();
    display(Number(link.hash.slice(6)),true,true);
  });
  document.addEventListener('keydown',event=>{
    if(event.defaultPrevented||event.metaKey||event.ctrlKey||event.altKey||event.target.closest('select,input,textarea,[contenteditable=true]'))return;
    if(['ArrowRight','PageDown','ArrowLeft','PageUp','Home','End'].includes(event.key)){
      event.preventDefault();
      display(event.key==='Home'?1:event.key==='End'?pages.length:current+(['ArrowRight','PageDown'].includes(event.key)?1:-1),true,true);
    } else if((event.key.toLowerCase()==='f'&&!event.repeat)||(event.key==='Escape'&&desk.classList.contains('wide'))){
      event.preventDefault();fullscreen();
    }
  });
  let swipe;
  const stack=desk.querySelector('.stack');
  stack.addEventListener('touchstart',e=>{
    const t=e.touches[0];
    swipe=e.touches.length===1&&t.clientX>24&&t.clientX<innerWidth-24?{x:t.clientX,y:t.clientY,time:Date.now()}:null;
  },{passive:true});
  stack.addEventListener('touchcancel',()=>{swipe=null});
  stack.addEventListener('touchend',e=>{
    if(!swipe)return;
    const start=swipe;swipe=null;
    if(e.touches.length||window.visualViewport?.scale>1.03||!getSelection().isCollapsed||Date.now()-start.time>850)return;
    const t=e.changedTouches[0],dx=t.clientX-start.x,dy=t.clientY-start.y;
    if(Math.abs(dx)>56&&Math.abs(dx)>1.85*Math.abs(dy))display(current+(dx<0?1:-1),true,true);
  },{passive:true});
  function loadPrint(){
    const imgs=Array.from(stack.querySelectorAll('img'));
    return Promise.allSettled(imgs.map(img=>{img.loading='eager';return img.decode()}));
  }
  print.addEventListener('click',async()=>{await loadPrint();window.print()});
  window.addEventListener('beforeprint',loadPrint);
  window.addEventListener('hashchange',openAddress);
  window.addEventListener('pageshow',openAddress);
  openAddress();mode();print.hidden=false;controls.hidden=false;
})();
