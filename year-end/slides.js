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

  function showPage(index, updateAddress) {
    current = Math.min(Math.max(index, 0), pages.length - 1);
    pages.forEach((page, i) => { page.hidden = i !== current; });
    select.selectedIndex = current;
    previous.disabled = current === 0;
    next.disabled = current === pages.length - 1;
    status.textContent = (current + 1) + '枚目、全' + pages.length + '枚';
    if (movie) {
      const at = pages[current].dataset.at;
      movie.href = movie.dataset.source + (at ? '&t=' + at : '');
      movie.querySelector('span').textContent = at ? 'この問題の動画を見る' : '解説動画を見る';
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
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    showPage(current + (event.key === 'ArrowRight' ? 1 : -1), true);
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
