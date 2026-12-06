(() => {
  const dialog = document.querySelector('#video-dialog');
  if (!dialog || typeof dialog.showModal !== 'function') return;
  const player = dialog.querySelector('.player');
  const title = dialog.querySelector('h2');
  const direct = dialog.querySelector('.dialog-foot a');
  let opener = null;

  document.addEventListener('click', event => {
    const link = event.target.closest('a[data-video]');
    if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey ||
        event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    opener = link;
    title.textContent = link.dataset.video;
    direct.href = link.href;
    const video = document.createElement('video');
    video.controls = true;
    video.playsInline = true;
    video.preload = 'metadata';
    video.setAttribute('aria-label', title.textContent);
    video.src = link.href;
    player.replaceChildren(video);
    dialog.showModal();
    video.play().catch(() => { /* The built-in play control remains available. */ });
  });
  dialog.querySelector('button').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) {
      const box = dialog.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right ||
          event.clientY < box.top || event.clientY > box.bottom) dialog.close();
    }
  });
  dialog.addEventListener('close', () => {
    const video = player.querySelector('video');
    if (video) {
      video.pause();
      video.removeAttribute('src');
      video.load();
    }
    player.replaceChildren();
    opener?.focus({ preventScroll: true });
  });
})();
