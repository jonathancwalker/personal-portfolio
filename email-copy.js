const emailCopyLink = document.querySelector('.email-copy');

async function copyEmailAddress(address) {
  try {
    await navigator.clipboard.writeText(address);
    return true;
  } catch {
    // Some browsers restrict clipboard access when the page is opened as a local file.
  }

  const field = document.createElement('textarea');
  const previousFocus = document.activeElement;
  field.value = address;
  field.readOnly = true;
  field.style.cssText = 'position:fixed;left:0;top:0;opacity:0;pointer-events:none';
  document.body.append(field);

  try {
    field.select();
    field.setSelectionRange(0, address.length);
    return document.execCommand('copy');
  } catch {
    return false;
  } finally {
    field.remove();
    previousFocus?.focus({ preventScroll: true });
  }
}

if (emailCopyLink) {
  const label = emailCopyLink.querySelector('span');
  const address = emailCopyLink.getAttribute('href').slice('mailto:'.length);
  let restoreLabel;
  let copying = false;

  emailCopyLink.addEventListener('click', async (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (copying) return;

    copying = true;
    const copied = await copyEmailAddress(address);
    copying = false;
    clearTimeout(restoreLabel);
    label.textContent = copied ? 'copied!' : address;
    if (copied) restoreLabel = setTimeout(() => { label.textContent = 'Email'; }, 1800);
  });
}
