import { createContext, useContext, useMemo, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => {
    try { return JSON.parse(localStorage.getItem('medislot-session')) || null; }
    catch { return null; }
  });

  function login(data) {
    const next = { user: data.user, token: data.token, role: data.user.role };
    setSession(next);
    localStorage.setItem('medislot-session', JSON.stringify(next));
  }

  function logout() {
    setSession(null);
    localStorage.removeItem('medislot-session');
  }

  const value = useMemo(() => ({
    user: session?.user || null,
    token: session?.token || null,
    role: session?.role || null,
    login, logout
  }), [session]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}
