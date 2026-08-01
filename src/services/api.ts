import type { AuthResponse, User, AdminStats, AdminUser } from '@/types/cv';

const API_BASE = '';

function getToken(): string | null {
  return localStorage.getItem('novaToken');
}

async function apiFetch<T>(url: string, options: RequestInit = {}): Promise<T> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 15000);

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {}),
  };

  const token = getToken();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  try {
    const res = await fetch(`${API_BASE}${url}`, {
      ...options,
      headers,
      signal: controller.signal
    });

    const text = await res.text();
    let json: any = {};
    if (text) {
      try {
        json = JSON.parse(text);
      } catch (e) {
        json = { error: null };
      }
    }

    if (!res.ok) {
      if (res.status === 401 && token) {
        localStorage.removeItem('novaToken');
        window.dispatchEvent(new Event('nova:unauthorized'));
      }
      let errMsg = json.error;
      if (!errMsg || typeof errMsg !== 'string' || errMsg.trim().startsWith('<') || errMsg.includes('<!DOCTYPE')) {
        if (res.status === 413) {
          errMsg = 'Şəkil və ya CV məlumatı icazə verilən ölçüdən böyükdür.';
        } else {
          errMsg = `Server error (${res.status})`;
        }
      }
      throw new Error(errMsg);
    }

    return json as T;
  } catch (err: unknown) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new Error('Network request timed out');
    }
    throw err;
  } finally {
    clearTimeout(timeoutId);
  }
}

export const api = {
  auth: {
    login: (email: string, password: string) =>
      apiFetch<AuthResponse>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      }),
    register: (email: string, password: string) =>
      apiFetch<AuthResponse>('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      }),
    me: () => apiFetch<User>('/api/auth/me'),
  },
  cv: {
    save: (data: string) =>
      apiFetch<{ success: boolean }>('/api/cv/save', {
        method: 'POST',
        body: JSON.stringify({ data }),
      }),
    load: () => apiFetch<{ data: string | null }>('/api/cv/load'),
    exportDecrement: () =>
      apiFetch<{ success: boolean; user: User }>('/api/cv/export-decrement', {
        method: 'POST',
      }),
  },
  admin: {
    stats: () => apiFetch<AdminStats>('/api/admin/stats'),
    users: () => apiFetch<AdminUser[]>('/api/admin/users'),
    togglePro: (userId: number, isPro: boolean) =>
      apiFetch<{ success: boolean }>('/api/admin/toggle-pro', {
        method: 'POST',
        body: JSON.stringify({ userId, isPro }),
      }),
  },
  payments: {
    checkout: () =>
      apiFetch<{ url: string }>('/api/payments/checkout', { method: 'POST' }),
    verify: (sessionId: string) =>
      apiFetch<{ success: boolean; user: User }>('/api/payments/verify', {
        method: 'POST',
        body: JSON.stringify({ sessionId }),
      }),
  },
};
