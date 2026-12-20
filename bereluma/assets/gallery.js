(() => {
  const dialog = document.querySelector('dialog');
  if (!dialog || typeof dialog.showModal !== 'function') return;
  const large = dialog.querySelector('img');
  const caption = document.getElementById('gallery-caption');
  const count = document.getElementById('gallery-count');
  let images = [], index = 0, opener = null, start = null;
  const show = next => {
    index = (next + images.length) % images.length;
    const img = images[index];
    large.src = img.src;
    large.alt = img.alt;
    caption.textContent = img.alt;
    count.textContent = `${index + 1} of ${images.length}`;
  };
  document.querySelectorAll('[data-gallery]').forEach(group => {
    const buttons = [...group.querySelectorAll('.shot')];
    buttons.forEach((button, i) => button.addEventListener('click', () => {
      images = buttons.map(b => b.querySelector('img'));
      opener = button;
      document.getElementById('gallery-title').textContent = group.dataset.gallery;
      show(i);
      dialog.showModal();
    }));
  });
  document.getElementById('gallery-prev').onclick = () => show(index - 1);
  document.getElementById('gallery-next').onclick = () => show(index + 1);
  document.getElementById('gallery-close').onclick = () => dialog.close();
  dialog.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      show(index + (event.key === 'ArrowRight' ? 1 : -1));
    }
  });
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => { if (opener) opener.focus(); });
  large.addEventListener('touchstart', event => { start = event.touches[0].clientX; }, {passive:true});
  large.addEventListener('touchend', event => {
    if (start === null) return;
    const delta = event.changedTouches[0].clientX - start;
    if (Math.abs(delta) > 45) show(index - Math.sign(delta));
    start = null;
  }, {passive:true});
})();
