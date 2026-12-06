(() => {
  const pages = [...document.querySelectorAll('.slide-frame')];
  const controls = document.querySelector('.pager');
  if (!pages.length || !controls) return;
  const previous = controls.querySelector('[data-previous]');
  const next = controls.querySelector('[data-next]');
  const select = controls.querySelector('select');
  const status = controls.querySelector('[role="status"]');
  let current = 0;

  function showPage(index, updateAddress) {
    current = Math.min(Math.max(index, 0), pages.length - 1);
    pages.forEach((page, i) => { page.hidden = i !== current; });
    select.selectedIndex = current;
    previous.disabled = current === 0;
    next.disabled = current === pages.length - 1;
    status.textContent = (current + 1) + '枚目、全' + pages.length + '枚';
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
})();
