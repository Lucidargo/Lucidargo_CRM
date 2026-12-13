import { useContext } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import { SidebarContext } from '../../context/SidebarContext';
import { cx } from '../../utils/helpers';

export default function MainLayout() {
  const { collapsed } = useContext(SidebarContext);
  const location = useLocation();

  // Full view when on /leads, /billing/bill-log (Bills Hub), or /billing/projection-log (Projection Hub)
  const isFullScreenView =
    location.pathname.startsWith('/leads') ||
    location.pathname.startsWith('/billing/bill-log') ||
    location.pathname.startsWith('/billing/projection-log');

  return (
    <div className={cx('min-h-full bg-transparent', isFullScreenView && 'h-screen overflow-hidden')}>
      {/* Sidebar is always mounted so it can smoothly slide off and on with CSS transforms */}
      <Sidebar isHidden={isFullScreenView} />

      <div
        className={cx(
          'transition-all duration-300 ease-in-out flex flex-col bg-transparent',
          !isFullScreenView
            ? (collapsed ? 'lg:pl-[76px] min-h-screen' : 'lg:pl-64 min-h-screen')
            : 'pl-0 h-screen overflow-hidden'
        )}
      >
        <div
          className={cx(
            'transition-all duration-300 ease-in-out shrink-0 relative z-30',
            isFullScreenView ? 'max-h-0 opacity-0 pointer-events-none overflow-hidden' : 'max-h-16 opacity-100 overflow-visible'
          )}
        >
          <Header />
        </div>
        <main
          className={cx(
            'flex-1 flex flex-col min-h-0 transition-all duration-300 ease-in-out',
            isFullScreenView ? 'p-0 w-full h-full overflow-hidden' : 'p-4 sm:p-6 lg:px-8 w-full'
          )}
        >
          <Outlet />
        </main>
      </div>
    </div>
  );
}
