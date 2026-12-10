const section = window.location.hash;
if (section === '#experience' || section === '#education') {
  window.location.replace(`experience.html${section}`);
}

if ('showPopover' in HTMLElement.prototype) {
  const opening = document.querySelector('.opening-experience');
  let pinned = null;
  let pending;

  const cards = Array.from(opening.querySelectorAll('[data-card]'), (link) => {
    const card = document.getElementById(link.dataset.card);
    const button = document.createElement('button');
    button.type = 'button';
    button.className = link.className;
    button.append(...link.childNodes);
    button.setAttribute('popovertarget', card.id);
    button.setAttribute('aria-controls', card.id);
    button.setAttribute('aria-expanded', 'false');
    link.replaceWith(button);
    card.hidden = false;
    return { button, card };
  });

  function positionCard({ button, card }) {
    const trigger = button.getBoundingClientRect();
    const gap = 9;
    const gutter = 12;
    const anchorBottom = card.id === 'nba-card' ? trigger.bottom : opening.getBoundingClientRect().bottom;
    const below = anchorBottom + gap;
    const left = Math.min(trigger.left, window.innerWidth - card.offsetWidth - gutter);
    const top = below + card.offsetHeight <= window.innerHeight - gutter
      ? below
      : trigger.top - card.offsetHeight - gap;
    card.style.left = `${Math.max(gutter, left)}px`;
    card.style.top = `${Math.max(gutter, top)}px`;
  }

  function show(entry) {
    if (!entry.card.matches(':popover-open')) entry.card.showPopover({ source: entry.button });
    positionCard(entry);
  }

  function scheduleClose({ button, card }) {
    window.clearTimeout(pending);
    if (pinned === card) return;
    pending = window.setTimeout(() => {
      if (card.matches(':popover-open') && !button.matches(':hover') && !card.matches(':hover, :focus-within')) {
        card.hidePopover();
      }
    }, 240);
  }

  for (const entry of cards) {
    const { button, card } = entry;
    button.addEventListener('pointerenter', (event) => {
      if (event.pointerType !== 'mouse' || pinned) return;
      window.clearTimeout(pending);
      pending = window.setTimeout(() => show(entry), 130);
    });
    button.addEventListener('pointerleave', () => scheduleClose(entry));
    card.addEventListener('pointerenter', () => window.clearTimeout(pending));
    card.addEventListener('pointerleave', () => scheduleClose(entry));
    card.addEventListener('focusout', () => scheduleClose(entry));

    button.addEventListener('click', (event) => {
      event.preventDefault();
      window.clearTimeout(pending);
      if (pinned === card && card.matches(':popover-open')) {
        pinned = null;
        card.hidePopover();
      } else {
        pinned = card;
        show(entry);
      }
    });

    card.addEventListener('toggle', () => {
      const open = card.matches(':popover-open');
      button.setAttribute('aria-expanded', String(open));
      if (!open && pinned === card) pinned = null;
    });
  }

  function repositionOpenCard() {
    const entry = cards.find(({ card }) => card.matches(':popover-open'));
    if (entry) positionCard(entry);
  }

  window.addEventListener('resize', repositionOpenCard);
  window.addEventListener('scroll', repositionOpenCard, { passive: true });
}
