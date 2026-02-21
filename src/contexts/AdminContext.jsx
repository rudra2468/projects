import { createContext, useContext, useState, useEffect } from 'react';

const AdminContext = createContext();

export function AdminProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('airawat-admin');
    if (saved) {
      const adminData = JSON.parse(saved);
      setAdmin(adminData);
      setIsAdminAuthenticated(true);
    }
  }, []);

  const adminLogin = (credentials) => {
    if (credentials.email === 'admin@airawat.com' && credentials.password === 'admin123') {
      const adminUser = { id: 1, name: 'Airawat Admin', email: credentials.email };
      setAdmin(adminUser);
      setIsAdminAuthenticated(true);
      localStorage.setItem('airawat-admin', JSON.stringify(adminUser));
      return true;
    }
    return false;
  };

  const adminLogout = () => {
    setAdmin(null);
    setIsAdminAuthenticated(false);
    localStorage.removeItem('airawat-admin');
  };

  return (
    <AdminContext.Provider value={{
      admin,
      isAdminAuthenticated,
      adminLogin,
      adminLogout
    }}>
      {children}
    </AdminContext.Provider>
  );
}

// ✅ EXPORT useAdmin HOOK
export const useAdmin = () => {
  const context = useContext(AdminContext);
  if (!context) {
    throw new Error('useAdmin must be used within AdminProvider');
  }
  return context;
};
