import { useEffect } from 'react';

const openModalStack: symbol[] = [];
let originalBodyOverflow = '';

/**
 * Shared modal behavior: closes on Escape and locks page scroll while open.
 * Keeps all modals (Auth, Admin, Logout, Onboarding) consistent instead of
 * re-implementing the same effect in every component.
 */
export function useModalA11y(open: boolean, onClose: () => void) {
  useEffect(() => {
    if (!open) return;

    const modalId = Symbol('modal');
    if (openModalStack.length === 0) originalBodyOverflow = document.body.style.overflow;
    openModalStack.push(modalId);
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && openModalStack[openModalStack.length - 1] === modalId) onClose();
    };
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      const modalIndex = openModalStack.indexOf(modalId);
      if (modalIndex >= 0) openModalStack.splice(modalIndex, 1);
      if (openModalStack.length === 0) document.body.style.overflow = originalBodyOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);
}
