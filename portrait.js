const portraitLink = document.querySelector('.home-portrait');
const portraitDialog = document.querySelector('.portrait-dialog');

if (portraitLink && typeof portraitDialog?.showModal === 'function') {
  portraitLink.setAttribute('aria-haspopup', 'dialog');
  portraitLink.addEventListener('click', (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    portraitDialog.showModal();
  });

  portraitDialog.addEventListener('click', (event) => {
    if (event.target === portraitDialog) portraitDialog.close();
  });
  portraitDialog.addEventListener('close', () => portraitLink.focus());
}
