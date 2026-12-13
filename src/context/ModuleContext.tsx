import { createContext, useContext, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';

export const MODULES = [
  { id: 'leads', label: 'Leads', desc: 'CRM & Pipeline Management', defaultPath: '/' },
  { id: 'billing', label: 'Billing Log', desc: 'Invoices, Revenue & Logs', defaultPath: '/billing' },
  { id: 'webapp', label: 'Fluid Stack', desc: 'App Suite & Project Hub', defaultPath: '/web-app' },
];

export const ModuleContext = createContext(null);

export function ModuleProvider({ children }) {
  const location = useLocation();
  const [currentModule, setCurrentModule] = useState('leads');

  // Synchronize active module with current URL route
  useEffect(() => {
    if (location.pathname.startsWith('/billing')) {
      setCurrentModule('billing');
    } else if (location.pathname.startsWith('/web-app')) {
      setCurrentModule('webapp');
    } else {
      setCurrentModule('leads');
    }
  }, [location.pathname]);

  return (
    <ModuleContext.Provider value={{ currentModule, setCurrentModule, modules: MODULES }}>
      {children}
    </ModuleContext.Provider>
  );
}

export function useModule() {
  const ctx = useContext(ModuleContext);
  if (!ctx) {
    throw new Error('useModule must be used within a ModuleProvider');
  }
  return ctx;
}
