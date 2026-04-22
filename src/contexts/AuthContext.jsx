import { createContext, useContext, useState, useEffect } from 'react';
import api from '../utils/api';

const Ctx = createContext();
export const useAuth = () => useContext(Ctx);

const ROLE_LEVEL = { employee: 1, supervisor: 2, hr: 3, company_admin: 4, super_admin: 5 };

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('hrms_user')); } catch { return null; }
  });
  const [branding, setBranding] = useState(null);
  const [modules, setModules] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      api.get('/auth/me').then(({ data }) => {
        setUser(prev => ({ ...prev, ...data.user, mustChangePassword: data.user?.must_change_password }));
        setBranding(data.branding);
        setModules(data.modules || []);
      }).catch(() => {}).finally(() => setLoading(false));
    } else { setLoading(false); }
  }, []);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('hrms_token', data.token);
    localStorage.setItem('hrms_user', JSON.stringify(data.user));
    setUser(data.user);
    setBranding(data.branding);
    setModules(data.modules || []);
    return data;
  };

  const logout = () => {
    localStorage.removeItem('hrms_token');
    localStorage.removeItem('hrms_user');
    setUser(null); setBranding(null); setModules([]);
  };

  const changePassword = async (current, newPw) => {
    await api.post('/auth/change-password', { current_password: current, new_password: newPw });
    const u = { ...user, mustChangePassword: false };
    setUser(u);
    localStorage.setItem('hrms_user', JSON.stringify(u));
  };

  const isMinRole = (min) => ROLE_LEVEL[user?.role] >= ROLE_LEVEL[min];
  const hasModule = (key) => user?.role === 'super_admin' || modules.includes(key);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 border-2 border-gray-300 border-t-gray-800 rounded-full animate-spin" />
        <p className="text-sm text-gray-400">Loading...</p>
      </div>
    </div>
  );

  return (
    <Ctx.Provider value={{ user, branding, modules, login, logout, changePassword, isMinRole, hasModule }}>
      {children}
    </Ctx.Provider>
  );
}
