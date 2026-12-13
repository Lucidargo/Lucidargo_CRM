import { createContext, useCallback, useMemo, useState } from 'react';

export const AuthContext = createContext<any>(null);

const read = () => {
  try {
    return JSON.parse(localStorage.getItem('lf_user') || 'null');
  } catch {
    return null;
  }
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState(read);

  // Authentication logic supporting Super Admin, Vino, Sara, Deepak, etc.
  const login = useCallback(async (identifier: string, password: string) => {
    await new Promise((r) => setTimeout(r, 350));
    const cleanId = String(identifier || '').trim();
    if (!cleanId || String(password || '').length < 3) {
      throw new Error('Please enter your Username / Staff ID and a valid password.');
    }

    const lower = cleanId.toLowerCase();
    let name = 'Deepak S';
    let role = 'Staff';

    if (lower.includes('admin') || lower === 'rajesh') {
      name = 'Rajesh D';
      role = 'Super Admin';
    } else if (lower.includes('vino')) {
      name = 'Vino';
      role = 'Creative Designer';
    } else if (lower.includes('sara')) {
      name = 'Sara';
      role = 'Creative Designer';
    } else if (lower.includes('deepak')) {
      name = 'Deepak S';
      role = 'Staff';
    } else {
      name = cleanId.charAt(0).toUpperCase() + cleanId.slice(1);
    }

    const u = {
      name,
      username: cleanId,
      email: cleanId.includes('@') ? cleanId : `${cleanId}@lucidrun.com`,
      role,
    };

    localStorage.setItem('lf_token', 'demo-token-active');
    localStorage.setItem('lf_user', JSON.stringify(u));
    setUser(u);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('lf_token');
    localStorage.removeItem('lf_user');
    setUser(null);
  }, []);

  const value = useMemo(() => ({ user, login, logout }), [user, login, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
