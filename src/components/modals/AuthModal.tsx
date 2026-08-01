import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Mail, Lock, Eye, EyeOff } from 'lucide-react';
import type { Lang, User } from '@/types/cv';
import { t } from '@/i18n/translations';
import { api } from '@/services/api';
import { useModalA11y } from '@/hooks/useModalA11y';
import './modals.css';

interface AuthModalProps {
  open: boolean;
  lang: Lang;
  onClose: () => void;
  onAuth: (token: string, user: User) => void;
}

export default function AuthModal({ open, lang, onClose, onAuth }: AuthModalProps) {
  const [tab, setTab] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useModalA11y(open, onClose);

  useEffect(() => {
    if (open) return;
    setEmail('');
    setPassword('');
    setConfirmPassword('');
    setShowPassword(false);
    setError('');
    setLoading(false);
  }, [open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (tab === 'register') {
      if (password.length < 6) {
        setError(t(lang, 'passwordShort') || 'Password must be at least 6 characters');
        return;
      }
      if (password !== confirmPassword) {
        setError(t(lang, 'passwordsNoMatch'));
        return;
      }
    }

    setLoading(true);
    try {
      let res;
      if (tab === 'login') {
        res = await api.auth.login(email, password);
      } else {
        res = await api.auth.register(email, password);
      }
      onAuth(res.token, res.user);
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : t(lang, 'authenticationFailed'));
    } finally {
      setLoading(false);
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
            aria-label={tab === 'login' ? String(t(lang, 'login')) : String(t(lang, 'register'))}
            initial={{ scale: 0.95, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 20 }}
            onClick={(e) => e.stopPropagation()}
          >
            <button className="modal-close" onClick={onClose} aria-label={t(lang, 'closeModal') || 'Close'}>
              <X size={20} />
            </button>

            <div className="auth-tabs">
              <button
                className={`auth-tab ${tab === 'login' ? 'active' : ''}`}
                onClick={() => { setTab('login'); setError(''); }}
              >
                {t(lang, 'login')}
                {tab === 'login' && (
                  <motion.div layoutId="auth-tab-indicator" className="auth-tab-indicator" />
                )}
              </button>
              <button
                className={`auth-tab ${tab === 'register' ? 'active' : ''}`}
                onClick={() => { setTab('register'); setError(''); }}
              >
                {t(lang, 'register')}
                {tab === 'register' && (
                  <motion.div layoutId="auth-tab-indicator" className="auth-tab-indicator" />
                )}
              </button>
            </div>

            <form className="auth-form" onSubmit={handleSubmit}>
              <div>
                <label className="label" htmlFor="auth-email">{t(lang, 'email')}</label>
                <div style={{ position: 'relative' }}>
                  <Mail size={18} style={{ position: 'absolute', left: 12, top: 12, color: 'var(--text-tertiary)' }} />
                  <input
                    id="auth-email"
                    type="email"
                    className="input"
                    style={{ paddingLeft: 38 }}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    autoFocus
                    autoComplete="email"
                  />
                </div>
              </div>

              <div>
                <label className="label" htmlFor="auth-password">{t(lang, 'password')}</label>
                <div style={{ position: 'relative' }}>
                  <Lock size={18} style={{ position: 'absolute', left: 12, top: 12, color: 'var(--text-tertiary)' }} />
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    className="input"
                    style={{ paddingLeft: 38, paddingRight: 38 }}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={6}
                    maxLength={100}
                    autoComplete={tab === 'login' ? 'current-password' : 'new-password'}
                  />
                  <button
                    type="button"
                    className="input-icon-btn"
                    onClick={() => setShowPassword(v => !v)}
                    aria-label={showPassword ? (t(lang, 'hidePassword') || 'Hide password') : (t(lang, 'showPassword') || 'Show password')}
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </div>

              {tab === 'register' && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                >
                  <label className="label" htmlFor="auth-confirm-password">{t(lang, 'confirmPassword')}</label>
                  <div style={{ position: 'relative' }}>
                    <Lock size={18} style={{ position: 'absolute', left: 12, top: 12, color: 'var(--text-tertiary)' }} />
                    <input
                      id="auth-confirm-password"
                      type={showPassword ? 'text' : 'password'}
                      className="input"
                      style={{ paddingLeft: 38, paddingRight: 38 }}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                      minLength={6}
                      maxLength={100}
                      autoComplete="new-password"
                    />
                    <button
                      type="button"
                      className="input-icon-btn"
                      onClick={() => setShowPassword(v => !v)}
                      aria-label={showPassword ? (t(lang, 'hidePassword') || 'Hide password') : (t(lang, 'showPassword') || 'Show password')}
                    >
                      {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  </div>
                </motion.div>
              )}

              {error && <div className="auth-error" role="alert">{error}</div>}

              <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
                {loading ? '...' : tab === 'login' ? t(lang, 'login') : t(lang, 'register')}
              </button>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
