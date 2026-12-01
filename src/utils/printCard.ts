/**
 * Prints a specific Official Healthcare Card cleanly in full rich blue & gold color,
 * isolating it from surrounding modals and website sections.
 */
export function printOfficialCard(cardElementId?: string): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  // Clear previous print markers
  document.querySelectorAll('[data-printing-card="true"]').forEach((el) => {
    el.removeAttribute('data-printing-card');
  });
  document.querySelectorAll('[data-print-ancestor="true"]').forEach((el) => {
    el.removeAttribute('data-print-ancestor');
  });

  let target: HTMLElement | null = null;
  if (cardElementId) {
    target = document.getElementById(cardElementId);
  }
  if (!target) {
    const allCards = document.querySelectorAll<HTMLElement>('[data-official-card="true"]');
    if (allCards.length > 0) {
      target = allCards[allCards.length - 1];
    }
  }

  if (!target) {
    window.print();
    return;
  }

  // Mark all ancestor elements so print CSS removes overflow-hidden/backdrop-filter/transform clipping
  const markedAncestors: HTMLElement[] = [];
  let parent = target.parentElement;
  while (parent && parent !== document.body) {
    parent.setAttribute('data-print-ancestor', 'true');
    markedAncestors.push(parent);
    parent = parent.parentElement;
  }

  target.setAttribute('data-printing-card', 'true');
  document.body.classList.add('is-printing-card');

  const cleanup = () => {
    target?.removeAttribute('data-printing-card');
    markedAncestors.forEach((el) => el.removeAttribute('data-print-ancestor'));
    document.body.classList.remove('is-printing-card');
    window.removeEventListener('afterprint', cleanup);
  };

  window.addEventListener('afterprint', cleanup);

  // Allow browser one frame to apply print classes cleanly
  requestAnimationFrame(() => {
    window.print();
    // Safety cleanup for browsers that do not reliably fire afterprint
    setTimeout(cleanup, 1500);
  });
}

/**
 * Prints a specific document container (such as the 2-Page Patient Survey Form or Agent ID Card).
 */
export function printDocumentById(elementId: string): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  document.querySelectorAll('[data-printing-document="true"]').forEach((el) => {
    el.removeAttribute('data-printing-document');
  });

  const target = document.getElementById(elementId);
  if (!target) {
    window.print();
    return;
  }

  target.setAttribute('data-printing-document', 'true');
  document.body.classList.add('is-printing-document');

  const cleanup = () => {
    target.removeAttribute('data-printing-document');
    document.body.classList.remove('is-printing-document');
    window.removeEventListener('afterprint', cleanup);
  };

  window.addEventListener('afterprint', cleanup);

  requestAnimationFrame(() => {
    window.print();
    setTimeout(cleanup, 1500);
  });
}
