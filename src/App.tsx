import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { SidebarProvider } from './context/SidebarContext';
import { LeadsProvider } from './context/LeadsContext';
import { ModuleProvider } from './context/ModuleContext';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import AppRoutes from './routes/AppRoutes';

function ThemedToaster() {
  const { isDark } = useTheme();
  return (
    <Toaster
      position="top-right"
      toastOptions={{
        style: isDark
          ? {
            fontSize: 13,
            background: '#1A1833',
            color: '#F8FAFC',
            border: '1px solid #2E2B52',
            borderRadius: '5px',
          }
          : {
            fontSize: 13,
            background: '#FFFFFF',
            color: '#1E1B4B',
            border: '1px solid #EAEEF6',
            borderRadius: '5px',
          },
      }}
    />
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <SidebarProvider>
          <ModuleProvider>
            <LeadsProvider>
              <AppRoutes />
              <ThemedToaster />
            </LeadsProvider>
          </ModuleProvider>
        </SidebarProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
