(() => {
  'use strict';
  const $ = q => document.querySelector(q);
  const input = $('#filter'), results = $('.results'), rows = [...document.querySelectorAll('.lesson')];
  const nav = [...document.querySelectorAll('.topics a')];
  const sections = [...document.querySelectorAll('.topic')];
  const normalize = value => value.normalize('NFKC').toLowerCase()
    .replace(/[ぁ-ゖ]/g, s => String.fromCharCode(s.charCodeAt(0) + 0x60))
    .replace(/モータ(?!ー)/g,'モーター')
    .replace(/[・　\s.,、（）「」\-〜～]/g,'');
  function keywords(row) {
    const pages = row.dataset.pages.split('・').flatMap(part => {
      const [start,end] = part.split('〜').map(Number);
      return Array.from({length:(end || start)-start+1},(_,i) => 'p'+(start+i));
    });
    return normalize([row.dataset.q,row.querySelector('.info').textContent,...pages].join(' '));
  }
  const texts = rows.map(keywords);
  function filter() {
    const query = input.value.trim().normalize('NFKC').replace(/(例題|問|単元)\s+(\d)/g,'$1$2').replace(/(\d{3})\s*ページ/g,'p$1')
      .replace(/p\s*\.?\s*(\d{3})/gi,'p$1');
    const terms = query.split(/[\s　、,]+/).filter(Boolean).map(normalize);
    const searching = terms.some(Boolean);
    let n = 0;
    rows.forEach((row,i) => {
      const general = row.dataset.id === 'unit-0' || row.dataset.id === 'unit-summary';
      const numberSearch = terms.some(t=>/^p?\d{3}$/.test(t));
      const show = (i!==0 || searching) && !(general && numberSearch) && terms.every(t => {
        if (/^\d{3}$/.test(t)) return texts[i].includes('p'+t);
        if (/^(問|例題|節末問題|単元)\d+$/.test(t)) return new RegExp(t+'(?!\\d)').test(texts[i]);
        return texts[i].includes(t);
      });
      row.hidden = !show;
      if (show) n++;
    });
    const matches=window.Textbook.home(input.value);
    n += matches+(window.exerciseSearch?.home(input.value)||0);
    $('.library').classList.toggle('filtering',searching);
    $('.guide-hit').hidden = rows[0].hidden;
    sections.forEach(s => {s.hidden = !s.querySelector('.lesson:not([hidden])')});
    results.hidden = !searching;
    $('#found').textContent = searching ? n + '件の教材が見つかりました' : '';
    $('#none').hidden = n !== 0;
    $('.library-end').hidden = searching;
    activeSection();
  }
  function activeSection() {
    let active = sections.find(s=> !s.hidden);
    for (const section of sections) {
      if (section.hidden) continue;
      if (section.getBoundingClientRect().top < Math.min(window.innerHeight*.4,260)) active = section;
    }
    if ((window.innerHeight + window.scrollY) >= document.documentElement.scrollHeight - 4) active = sections.filter(s=> !s.hidden).pop();
    for(const a of nav) {
      if (active && a.hash.slice(1) === active.id) a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
    }
  }
  function clear() { input.value = ''; filter(); remember() }
  const initial=new URLSearchParams(location.search).get('q');
  input.value=history.state?.studySearch ?? initial ?? input.value;
  function remember(){
    try{history.replaceState({...history.state,studySearch:input.value},'')}catch{}
  }
  input.addEventListener('input',()=>{filter();remember()});
  $('#reset').addEventListener('click',()=>{clear();input.focus()});
  input.addEventListener('input',()=>{
    const box=$('.library');
    const y=box.getBoundingClientRect().top;
    if(y<-36 || innerWidth<=900 && input.value && y>64)box.scrollIntoView();
  });
  input.addEventListener('keydown', event => {
    if (event.key === 'Escape') clear();
    if (event.key === 'Enter' && !event.isComposing) {
      const visible = rows.filter(row => !row.hidden);
      const direct=$('#textbook li a') || $('#matches li a');
      if(direct) direct.focus();
      else if (visible.length === 1) visible[0].querySelector('.watch').focus();
      else input.blur();
    }
  });
  nav.forEach(a=>a.addEventListener('click',clear));
  let running = false;
  window.addEventListener('scroll',()=>{
    if (!running) requestAnimationFrame(()=>{activeSection();running=false});
    running=true;
  },{passive:true});
  window.addEventListener('hashchange',()=>{
    if (input.value) {
      clear();
      document.getElementById(location.hash.slice(1))?.scrollIntoView();
    }
  });
  function progress() {
    const last=$('#last');
    last.hidden=true;
    try {
      const exercise=window.exerciseSearch?.previous();
      if(exercise){
        last.href='year-end/'+exercise.href;
        last.querySelector('b').textContent=exercise.label;
        last.querySelector('time').textContent=exercise.time;
        last.hidden=false;return;
      }
      const item = JSON.parse(localStorage.getItem('circuit-b:last'));
      const row = rows.find(r=>r.dataset.id === item?.id);
      const link = row?.querySelector(item.old ? '.older' : '.watch');
      if (!link || !Number.isFinite(item.time) || item.time<4) return;
      const record=item.old?row.dataset.oldMedia:row.dataset.media;
      const duration=Number(item.old?row.dataset.oldSeconds:row.dataset.seconds);
      const changed=(item.old?['unit-0','end2','review']:['end2','end3','review','unit-6']).includes(item.id);
      if (item.time>=duration-1 || (item.media?item.media!==record:changed)) return;
      last.href = link.href + '&t=' + Math.floor(item.time);
      last.querySelector('b').textContent = (item.old ? '旧版　' : '') + row.querySelector('h3').textContent;
      last.querySelector('time').textContent = Math.floor(item.time/60) + ':' + String(Math.floor(item.time%60)).padStart(2,'0');
      last.hidden=false;
    } catch { /* The course works with browser storage disabled. */ }
  }
  window.addEventListener('pageshow',()=>{filter();progress()});
  progress();filter();
})();
