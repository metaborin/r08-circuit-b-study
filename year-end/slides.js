(() => {
  const pages = [...document.querySelectorAll('.slide-frame')];
  const controls = document.querySelector('.pager');
  if (!pages.length || !controls) return;
  const previous = controls.querySelector('[data-previous]');
  const next = controls.querySelector('[data-next]');
  const select = controls.querySelector('select');
  const status = controls.querySelector('[role="status"]');
  let current = 0;
  const movie = document.querySelector('.to-movie');
  const desk = document.querySelector('#desk');
  const expand = document.querySelector('#expand');
  const portrait = matchMedia('(max-width:760px) and (orientation:portrait)');
  const allQuestions = movie?.dataset.source?.includes('exercises.html');
  let reader = document.querySelector('.read-slide');
  const practice=!!reader;
  if (!reader && desk) {
    reader=document.createElement('details');
    reader.className='read-slide';
    reader.append(document.createElement('summary'),document.createElement('div'));
    desk.after(reader);
  }
  if(reader){
    reader.querySelector('summary').textContent=practice?'問題と式を文字で読む':'スライドの文字を読む';
    reader.open=practice&&portrait.matches;
  }
  const retry=document.createElement('button');
  retry.className='retry-image';
  retry.hidden=true;
  retry.type='button';
  retry.textContent='画像を再読み込み';
  retry.addEventListener('click',()=>{
    const img=pages[current].querySelector('img');
    img.src=img.src;
    loadImage(img);
  });
  controls.after(retry);
  function loadImage(img){
    retry.hidden=true;
    img.loading='eager';
    img.fetchPriority='high';
    if(img.complete&&img.naturalWidth){img.removeAttribute('aria-busy');return}
    img.setAttribute('aria-busy','true');
    const done=()=>{
      img.removeAttribute('aria-busy');
      if(!img.naturalWidth && !pages[current].hidden && pages[current].contains(img))retry.hidden=false;
    };
    if(img.complete)done();
    else if(img.decode)img.decode().then(done,done);
    else {img.onload=img.onerror=()=>{img.onload=img.onerror=null;done()}}
  }
  function syncReader(frame){
    const img=frame.querySelector('img');
    loadImage(img);
    const upcoming=pages[current+1]?.querySelector('img');
    if(upcoming){upcoming.fetchPriority='low';upcoming.loading='eager'}
    if(!reader)return;
    const directory=frame.querySelector('.touch-index');
    if(directory&&portrait.matches)directory.open=true;
    reader.hidden=!!directory||!img.alt||(practice&&current<2);
    const lines=img.alt.split('。').filter(Boolean);
    reader.querySelector('div').replaceChildren(...lines.map((line,i)=>{
      const p=document.createElement('p');
      p.textContent=line;
      if(!i&&practice&&line.includes('　')){
        const parts=line.split('　');
        const tag=document.createElement('strong');
        tag.textContent=parts.shift();
        p.replaceChildren(tag,parts.join('　'));
      }else if(i>0 && /[＝=≈≒]/.test(line))p.className='equation';
      else if(practice&&i===lines.length-1&&i>1)p.className='hint-line';
      return p;
    }));
  }

  function showPage(index, updateAddress) {
    current = Math.min(Math.max(index, 0), pages.length - 1);
    pages.forEach((page, i) => { page.hidden = i !== current; });
    select.selectedIndex = current;
    previous.disabled = current === 0;
    next.disabled = current === pages.length - 1;
    status.textContent = (current + 1) + '枚目、全' + pages.length + '枚';
    if (movie) {
      const {at,lesson} = pages[current].dataset;
      const source = lesson ? '../player.html?lesson=' + lesson : movie.dataset.source;
      movie.href = source + (Number(at) > 0 ? '&t=' + at : '');
      movie.querySelector('span').textContent = lesson ? (Number(at)>0 ? 'この場面から動画を見る' : 'この問題の動画を見る') : allQuestions ? '問題別の動画を選ぶ' : at ? 'この問題の動画を見る' : '解説動画を見る';
      const indexLink = document.querySelector('.question-deck .viewer-links a');
      if (indexLink) indexLink.href = movie.dataset.source.includes('lesson=final') ? '../check.html'+(lesson?'#q'+pages[current].dataset.exercise:'') : lesson ? '../exercises.html#' + lesson : movie.dataset.source;
    }
    syncReader(pages[current]);
    if(updateAddress && desk && !desk.matches('.wide,:fullscreen') && desk.getBoundingClientRect().top<-8){
      desk.scrollIntoView({block:'start'});
    }
    if (updateAddress) history.replaceState(null, '', '#slide-' + (current + 1));
  }
  function readAddress() {
    const match = location.hash.match(/^#slide-(\d+)$/);
    showPage(match ? Number(match[1]) - 1 : 0, false);
  }
  previous.addEventListener('click', () => showPage(current - 1, true));
  next.addEventListener('click', () => showPage(current + 1, true));
  select.addEventListener('change', () => showPage(select.selectedIndex, true));
  window.addEventListener('hashchange', readAddress);
  document.addEventListener('keydown', event => {
    if (event.target.closest('select,input,textarea') || event.altKey || event.ctrlKey || event.metaKey) return;
    if (!['ArrowLeft','ArrowRight','Home','End','PageUp','PageDown'].includes(event.key)) return;
    event.preventDefault();
    showPage(event.key==='Home'?0:event.key==='End'?pages.length-1:current+(['ArrowRight','PageDown'].includes(event.key)?1:-1),true);
  });
  window.addEventListener('beforeprint',()=>{
    pages.forEach(page=>page.querySelector('img').loading='eager');
  });
  readAddress();
  controls.hidden = false;
  if (!desk || !expand) return;
  const shrink = document.createElement('button');
  shrink.id = 'shrink';
  shrink.type = 'button';
  shrink.textContent = '全画面を終了';
  controls.append(shrink);
  expand.hidden = false;
  async function fullscreen() {
    if (desk.classList.contains('wide')) {
      desk.classList.remove('wide');
      expand.focus();
    } else if (document.fullscreenElement) {
      await document.exitFullscreen();
    } else {
      try { await desk.requestFullscreen(); }
      catch { desk.classList.add('wide'); }
      shrink.focus();
    }
  }
  expand.addEventListener('click', fullscreen);
  shrink.addEventListener('click', fullscreen);
  document.addEventListener('keydown', event => {
    if (event.target.closest('select,input,textarea') || event.altKey || event.ctrlKey || event.metaKey) return;
    if ((event.key === 'Escape' && desk.classList.contains('wide')) || event.key.toLowerCase() === 'f') {
      event.preventDefault();
      if (!event.repeat) fullscreen();
    }
  });
  let touch = null;
  desk.addEventListener('touchstart', e => {
    touch = e.touches.length === 1 && !e.target.closest('a,button,select,summary') ? e.touches[0] : null;
  }, {passive:true});
  desk.addEventListener('touchend', e => {
    if(!touch || e.touches.length || window.visualViewport?.scale > 1.03) return;
    const dx = e.changedTouches[0].clientX - touch.clientX;
    const dy = e.changedTouches[0].clientY - touch.clientY;
    if(Math.abs(dx) > 65 && Math.abs(dx) > Math.abs(dy)*2.2) showPage(current+(dx < 0 ? 1 : -1), true);
    touch = null;
  }, {passive:true});
  desk.addEventListener('touchcancel', () => {touch = null}, {passive:true});
})();
