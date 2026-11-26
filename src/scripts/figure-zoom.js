// @ts-check
const dialog = document.querySelector('[data-zoom-dialog]');
const image = dialog?.querySelector('[data-zoom-image]');

if (dialog instanceof HTMLDialogElement && image instanceof HTMLImageElement) {
  const pans = window.matchMedia('(max-width: 899px), (pointer: coarse)');

  document.addEventListener('click', (event) => {
    const link = event.target instanceof Element && event.target.closest('a[data-zoom]');
    if (!(link instanceof HTMLAnchorElement) || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    event.preventDefault();
    const { w = '', h = '' } = link.dataset;
    image.width = Number(w);
    image.height = Number(h);
    image.style.setProperty('--w', w);
    image.style.setProperty('--ratio', String(Number(w) / Number(h)));
    image.src = link.href;
    image.alt = link.querySelector('img')?.alt ?? '';
    dialog.showModal();
    dialog.scrollTo(0, 0);
  });

  dialog.addEventListener('click', (event) => {
    // A touch on the enlarged image leaves it open for panning.
    if (!pans.matches || event.target !== image) dialog.close();
  });
}
