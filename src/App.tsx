import { useState, useEffect, useCallback } from 'react';
import type { Lang, Theme, User } from '@/types/cv';
import { api } from '@/services/api';
import { t } from '@/i18n/translations';
import LandingPage from './components/landing/LandingPage';
import BuilderWorkspace from './components/builder/BuilderWorkspace';
import AuthModal from './components/modals/AuthModal';
import AdminModal from './components/modals/AdminModal';
import LogoutModal from './components/modals/LogoutModal';
import { ToastProvider, useToast } from './components/ui/Toast';
import { ErrorBoundary } from './components/ui/ErrorBoundary';

function Aurora() {
  return (
    <div className="aurora">
      <div className="aurora-blob" />
      <div className="aurora-blob" />
      <div className="aurora-blob" />
    </div>
  );
}

function AppContent() {
  const [lang, setLang] = useState<Lang>(() => {
    const saved = localStorage.getItem('novaLang');
    return saved === 'az' || saved === 'en' || saved === 'tr' ? saved : 'az';
  });
  const [theme, setTheme] = useState<Theme>(() => {
    const saved = localStorage.getItem('novaTheme');
    return saved === 'dark' || saved === 'light' ? saved : 'light';
  });
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [view, setView] = useState<'landing' | 'builder'>('landing');

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [adminModalOpen, setAdminModalOpen] = useState(false);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const [pendingAction, setPendingAction] = useState<'builder' | 'checkout' | null>(null);

  const { showToast } = useToast();

  useEffect(() => {
    document.body.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('novaTheme', theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = lang;
    localStorage.setItem('novaLang', lang);
  }, [lang]);

  useEffect(() => {
    const token = localStorage.getItem('novaToken');
    if (!token) {
      setAuthLoading(false);
      return;
    }
    api.auth.me()
      .then(userData => setUser(userData))
      .catch(() => localStorage.removeItem('novaToken'))
      .finally(() => setAuthLoading(false));
  }, []);

  useEffect(() => {
    const handleUnauthorized = () => {
      setUser(null);
      setView('landing');
      setAdminModalOpen(false);
      setLogoutModalOpen(false);
      showToast(t(lang, 'sessionExpired'));
    };
    window.addEventListener('nova:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('nova:unauthorized', handleUnauthorized);
  }, [lang, showToast]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const status = params.get('payment');
    if (status === 'success') {
      const sessionId = params.get('session_id');
      const refreshProfile = sessionId
        ? api.payments.verify(sessionId).then(result => result.user)
        : api.auth.me();

      refreshProfile
        .then(profile => {
          setUser(profile);
          showToast(t(lang, 'paymentSuccess'));
        })
        .catch(() => showToast(t(lang, 'paymentVerificationError')));
      window.history.replaceState({}, '', window.location.pathname);
    } else if (status === 'cancel') {
      showToast(t(lang, 'paymentCancel'));
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, [lang, showToast]);

  const handleThemeToggle = useCallback(() => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  }, []);

  const beginCheckout = useCallback(async () => {
    try {
      const res = await api.payments.checkout();
      if (!res.url) throw new Error(t(lang, 'paymentStartError'));
      window.location.assign(res.url);
    } catch (err) {
      showToast(err instanceof Error ? err.message : t(lang, 'paymentStartError'));
    }
  }, [lang, showToast]);

  const handleAuth = useCallback((token: string, loggedInUser: User) => {
    const action = pendingAction;
    localStorage.setItem('novaToken', token);
    setUser(loggedInUser);
    setAuthModalOpen(false);
    setPendingAction(null);
    showToast(t(lang, 'loggedIn'));
    if (action === 'builder') {
      setView('builder');
    } else if (action === 'checkout') {
      void beginCheckout();
    } else if (loggedInUser.role === 'admin') {
      setAdminModalOpen(true);
    }
  }, [pendingAction, lang, showToast, beginCheckout]);

  const handleLogout = useCallback(() => {
    localStorage.removeItem('novaToken');
    localStorage.removeItem('novaCvData');
    if (user) localStorage.removeItem(`novaCvData:${user.id}`);
    setUser(null);
    setLogoutModalOpen(false);
    setPendingAction(null);
    setView('landing');
    showToast(t(lang, 'loggedOut'));
  }, [user, lang, showToast]);

  const handleStartFree = useCallback(() => {
    if (!user) {
      setPendingAction('builder');
      setAuthModalOpen(true);
      return;
    }
    setView('builder');
  }, [user]);

  const handleGetPro = useCallback(async () => {
    if (!user) {
      setPendingAction('checkout');
      setAuthModalOpen(true);
      return;
    }
    if (user.is_pro || user.role === 'admin') {
      showToast(t(lang, 'alreadyPro'));
      return;
    }
    await beginCheckout();
  }, [user, lang, showToast, beginCheckout]);

  const handleLogin = useCallback(() => {
    if (user) {
      setLogoutModalOpen(true);
    } else {
      setPendingAction(null);
      setAuthModalOpen(true);
    }
  }, [user]);

  return (
    <>
      <Aurora />

      {view === 'landing' ? (
        <LandingPage
          lang={lang}
          theme={theme}
          user={user}
          authLoading={authLoading}
          onLangChange={(l: string) => setLang(l as Lang)}
          onThemeToggle={handleThemeToggle}
          onLogin={handleLogin}
          onStartFree={handleStartFree}
          onGetPro={handleGetPro}
        />
      ) : (
        <ErrorBoundary>
          <BuilderWorkspace
            user={user}
            lang={lang}
            onClose={() => setView('landing')}
            onLogout={() => setLogoutModalOpen(true)}
            onOpenAdmin={() => setAdminModalOpen(true)}
            onUserUpdate={setUser}
          />
        </ErrorBoundary>
      )}

      <AuthModal
        open={authModalOpen}
        lang={lang}
        onClose={() => {
          setAuthModalOpen(false);
          setPendingAction(null);
        }}
        onAuth={handleAuth}
      />

      <AdminModal
        open={adminModalOpen}
        lang={lang}
        onClose={() => setAdminModalOpen(false)}
      />

      <LogoutModal
        open={logoutModalOpen}
        lang={lang}
        onClose={() => setLogoutModalOpen(false)}
        onConfirm={handleLogout}
      />
    </>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <AppContent />
    </ToastProvider>
  );
}
