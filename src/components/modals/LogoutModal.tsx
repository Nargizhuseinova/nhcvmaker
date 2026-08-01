import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LogOut } from 'lucide-react';
import type { Lang } from '@/types/cv';
import { t } from '@/i18n/translations';
import { useModalA11y } from '@/hooks/useModalA11y';
import './modals.css';

interface LogoutModalProps {
  open: boolean;
  lang: Lang;
  onClose: () => void;
  onConfirm: () => void;
}

export default function LogoutModal({ open, lang, onClose, onConfirm }: LogoutModalProps) {
  useModalA11y(open, onClose);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="modal-backdrop open"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-label={t(lang, 'logoutTitle')}
            style={{ width: 'min(90vw, 360px)' }}
            initial={{ scale: 0.95, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 20 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="logout-content">
              <div className="logout-icon">
                <LogOut size={24} />
              </div>
              <h2 className="logout-title">{t(lang, 'logoutTitle')}</h2>
              <p className="logout-text">{t(lang, 'logoutText')}</p>
              
              <div className="logout-actions">
                <button className="btn btn-secondary" onClick={onClose}>
                  {t(lang, 'cancel')}
                </button>
                <button className="btn btn-danger" onClick={onConfirm}>
                  {t(lang, 'confirmLogout')}
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
