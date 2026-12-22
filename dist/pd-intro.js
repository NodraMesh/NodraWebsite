/* Prohster Development intro: isolated from the main site scripts. */
(() => {
  const init = () => {
    const overlay = document.getElementById('pd-intro');
    if (!overlay) return;
    const closeButton = overlay.querySelector('.pd-intro-close');
    const continueButton = overlay.querySelector('.pd-continue');
    const storageKey = 'pd-intro-seen-v2';
    const closeIntro = () => {
      overlay.hidden = true;
      document.body.classList.remove('pd-modal-open');
    };
    const dismiss = () => {
      try { sessionStorage.setItem(storageKey, '1'); } catch (_) {}
      closeIntro();
    };
    let alreadySeen = false;
    try { alreadySeen = sessionStorage.getItem(storageKey) === '1'; } catch (_) {}
    if (!alreadySeen) {
      overlay.hidden = false;
      document.body.classList.add('pd-modal-open');
    }
    closeButton?.addEventListener('click', dismiss);
    continueButton?.addEventListener('click', dismiss);
    overlay.addEventListener('click', event => {
      if (event.target === overlay) dismiss();
    });
    overlay.querySelector('.pd-cta')?.addEventListener('click', dismiss);
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !overlay.hidden) dismiss();
    });
  };
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
