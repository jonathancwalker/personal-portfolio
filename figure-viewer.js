// Keep ordinary image links available without dialog support or on modified clicks.
if (typeof HTMLDialogElement !== 'undefined' && HTMLDialogElement.prototype.showModal) {
  const viewer = document.createElement('dialog');
  viewer.className = 'figure-viewer';
  viewer.setAttribute('aria-label', 'Enlarged figure');
  viewer.innerHTML = `
    <form method="dialog">
      <a target="_blank" rel="noopener">Open original in new tab</a>
      <button type="submit" autofocus>Close</button>
    </form>
    <img alt="">
    <p></p>`;
  document.body.append(viewer);

  viewer.addEventListener('click', event => {
    if (event.target === viewer) viewer.close();
  });

  for (const link of document.querySelectorAll('.visual-case figure a[href]')) {
    const thumbnail = link.querySelector('img');
    if (!thumbnail) continue;
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const image = viewer.querySelector('img');
      image.src = link.href;
      image.alt = thumbnail.alt;
      viewer.querySelector('a').href = link.href;
      viewer.querySelector('p').textContent = link.closest('figure').querySelector('figcaption')?.textContent || '';
      viewer.showModal();
    });
  }
}
