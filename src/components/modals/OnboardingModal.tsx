import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GripVertical, Pencil, FileText } from 'lucide-react';
import type { Lang } from '@/types/cv';
import { t } from '@/i18n/translations';
import { useModalA11y } from '@/hooks/useModalA11y';
import './modals.css';

interface OnboardingModalProps {
  open: boolean;
  lang: Lang;
  onClose: () => void;
}

export default function OnboardingModal({ open, lang, onClose }: OnboardingModalProps) {
  const [step, setStep] = useState(0);

  useModalA11y(open, onClose);

  const steps = [
    {
      icon: <GripVertical />,
      title: t(lang, 'onboardingTitle'),
      text: t(lang, 'onboardingStep1'),
    },
    {
      icon: <Pencil />,
      title: t(lang, 'onboardingTitle'),
      text: t(lang, 'onboardingStep2'),
    },
    {
      icon: <FileText />,
      title: t(lang, 'onboardingTitle'),
      text: t(lang, 'onboardingStep3'),
    }
  ];

  const handleNext = () => {
    if (step < steps.length - 1) {
      setStep(step + 1);
    } else {
      localStorage.setItem('novaOnboarded', 'true');
      onClose();
    }
  };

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
            aria-label={t(lang, 'onboardingTitle')}
            style={{ width: 'min(90vw, 400px)' }}
            initial={{ scale: 0.95, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 20 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="onboarding-content">
              <AnimatePresence mode="wait">
                <motion.div
                  key={step}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="onboarding-icon">
                    {steps[step].icon}
                  </div>
                  <h2 className="onboarding-title">{steps[step].title}</h2>
                  <p className="onboarding-text">{steps[step].text}</p>
                </motion.div>
              </AnimatePresence>

              <div className="onboarding-dots" role="tablist" aria-label={t(lang, 'onboardingTitle')}>
                {steps.map((_, i) => (
                  <div
                    key={i}
                    className={`onboarding-dot ${i === step ? 'active' : ''}`}
                    role="tab"
                    aria-selected={i === step}
                    aria-label={`${i + 1}/${steps.length}`}
                  />
                ))}
              </div>

              <button className="btn btn-primary btn-full" onClick={handleNext}>
                {step < steps.length - 1 ? (t(lang, 'next') || 'Next') : t(lang, 'onboardingDone')}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
