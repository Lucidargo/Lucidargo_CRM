import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { SidebarProvider } from './context/SidebarContext';
import { LeadsProvider } from './context/LeadsContext';
import { ModuleProvider } from './context/ModuleContext';
import AppRoutes from './routes/AppRoutes';

export default function App() {
  return (
    <AuthProvider>
      <SidebarProvider>
        <ModuleProvider>
          <LeadsProvider>
            <AppRoutes />
            <Toaster position="top-right" toastOptions={{ style: { fontSize: 14, border: '1px solid #E5E7EB' } }} />
          </LeadsProvider>
        </ModuleProvider>
      </SidebarProvider>
    </AuthProvider>
  );
}
