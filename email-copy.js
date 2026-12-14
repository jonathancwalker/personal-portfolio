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

for (const button of document.querySelectorAll('button.email-copy[data-email]')) {
  button.hidden = false;
  const status = button.nextElementSibling;
  const address = button.dataset.email;
  let clearStatus;
  let copying = false;

  button.addEventListener('click', async () => {
    if (copying) return;

    clearTimeout(clearStatus);
    status.textContent = '';
    copying = true;
    const copied = await copyEmailAddress(address);
    copying = false;
    status.textContent = copied ? 'Copied!' : `Copy manually: ${address}`;
    if (copied) clearStatus = setTimeout(() => { status.textContent = ''; }, 2200);
  });
}
