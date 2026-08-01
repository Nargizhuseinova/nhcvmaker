import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import type { Lang, AdminStats, AdminUser } from '@/types/cv';
import { t } from '@/i18n/translations';
import { api } from '@/services/api';
import { useModalA11y } from '@/hooks/useModalA11y';
import './modals.css';

interface AdminModalProps {
  open: boolean;
  lang: Lang;
  onClose: () => void;
}

export default function AdminModal({ open, lang, onClose }: AdminModalProps) {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useModalA11y(open, onClose);

  useEffect(() => {
    if (open) {
      fetchData();
    }
  }, [open]);

  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      const [statsData, usersData] = await Promise.all([
        api.admin.stats(),
        api.admin.users()
      ]);
      setStats(statsData);
      setUsers(usersData);
    } catch (err) {
      console.error('Failed to fetch admin data', err);
      setError(t(lang, 'adminLoadError'));
    } finally {
      setLoading(false);
    }
  };

  const handleTogglePro = async (userId: number, currentIsPro: number) => {
    try {
      const newIsPro = currentIsPro ? 0 : 1;
      await api.admin.togglePro(userId, !!newIsPro);
      setUsers(current => current.map(u => u.id === userId ? { ...u, is_pro: newIsPro } : u));
      fetchData(); // Refresh stats
    } catch (err) {
      console.error('Failed to toggle pro status', err);
      setError(t(lang, 'adminUpdateError'));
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
            aria-label="Admin Dashboard"
            style={{ width: 'min(90vw, 800px)', maxWidth: 'none' }}
            initial={{ scale: 0.95, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 20 }}
            onClick={(e) => e.stopPropagation()}
          >
            <button className="modal-close" onClick={onClose} aria-label={t(lang, 'closeModal') || 'Close'}>
              <X size={20} />
            </button>

            <h2 style={{ marginBottom: 24, fontSize: '1.5rem' }}>Admin Dashboard</h2>

            {error && <div className="auth-error" role="alert" style={{ marginBottom: 16 }}>{error}</div>}

            {loading && !stats ? (
              <div>Loading...</div>
            ) : (
              <>
                {stats && (
                  <div className="admin-header">
                    <div className="admin-stat-card">
                      <div className="admin-stat-title">{t(lang, 'totalUsers')}</div>
                      <div className="admin-stat-value">{stats.totalUsers}</div>
                    </div>
                    <div className="admin-stat-card">
                      <div className="admin-stat-title">{t(lang, 'proUsers')}</div>
                      <div className="admin-stat-value">{stats.proUsers}</div>
                    </div>
                  </div>
                )}

                <div className="admin-table-container">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Email</th>
                        <th>Role</th>
                        <th>Exports Left</th>
                        <th>Created At</th>
                        <th>PRO</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map(user => (
                        <tr key={user.id}>
                          <td>{user.id}</td>
                          <td>{user.email}</td>
                          <td>
                            <span className={`role-badge ${user.role}`}>
                              {user.role}
                            </span>
                          </td>
                          <td>{user.exports_left}</td>
                          <td>{new Date(user.created_at).toLocaleDateString()}</td>
                          <td>
                            <label className="switch">
                              <input
                                type="checkbox"
                                checked={!!user.is_pro}
                                onChange={() => handleTogglePro(user.id, user.is_pro)}
                                aria-label={`${t(lang, 'proUsers') || 'PRO'}: ${user.email}`}
                              />
                              <span className="switch-track"></span>
                            </label>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
