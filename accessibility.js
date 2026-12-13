const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

class ModalFocusManager {
  constructor() {
    this.activeModal = null;
    this.previousFocus = null;
    this.onCloseCallback = null;
    this.handleKeyDown = this.handleKeyDown.bind(this);
  }

  open(modalEl, { displayStyle = 'flex', onClose = null } = {}) {
    if (!modalEl) return;
    if (this.activeModal && this.activeModal !== modalEl) {
      this.close(this.activeModal, { restoreFocus: false });
    }
    this.previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    this.activeModal = modalEl;
    this.onCloseCallback = typeof onClose === 'function' ? onClose : null;

    modalEl.classList.remove('hidden');
    modalEl.style.display = displayStyle;
    modalEl.setAttribute('aria-hidden', 'false');

    const focusables = this.getFocusableElements(modalEl);
    if (focusables.length > 0) {
      focusables[0].focus();
    } else {
      modalEl.setAttribute('tabindex', '-1');
      modalEl.focus();
    }

    document.addEventListener('keydown', this.handleKeyDown);
  }

  close(modalEl, { restoreFocus = true } = {}) {
    const target = modalEl || this.activeModal;
    if (!target) return;

    target.classList.add('hidden');
    target.style.display = 'none';
    target.setAttribute('aria-hidden', 'true');

    document.removeEventListener('keydown', this.handleKeyDown);
    const cb = this.onCloseCallback;
    this.activeModal = null;
    this.onCloseCallback = null;

    if (cb) cb();

    if (restoreFocus && this.previousFocus && typeof this.previousFocus.focus === 'function') {
      this.previousFocus.focus();
    }
    this.previousFocus = null;
  }

  getFocusableElements(container) {
    return Array.from(container.querySelectorAll(FOCUSABLE_SELECTOR)).filter(
      (el) => el.offsetParent !== null || el === document.activeElement
    );
  }

  handleKeyDown(e) {
    if (!this.activeModal) return;

    if (e.key === 'Escape') {
      e.preventDefault();
      this.close(this.activeModal);
      return;
    }

    if (e.key === 'Tab') {
      const focusables = this.getFocusableElements(this.activeModal);
      if (focusables.length === 0) {
        e.preventDefault();
        return;
      }
      const first = focusables[0];
      const last = focusables[focusables.length - 1];

      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  }
}

export const modalManager = new ModalFocusManager();
