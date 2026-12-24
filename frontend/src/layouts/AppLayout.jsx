import clsx from 'clsx';
import { Suspense, useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router';
import { PageLoader } from '../components/common/Spinner.jsx';
import AppSidebar from '../components/layout/AppSidebar.jsx';
import AppTopbar from '../components/layout/AppTopbar.jsx';

const COLLAPSE_KEY = 'resolvehub_sidebar_collapsed';

/** Shared authenticated shell for every role (sidebar + topbar + content). */
export default function AppLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem(COLLAPSE_KEY) === '1');
  const location = useLocation();

  // Close the mobile drawer whenever the route changes (derived during render).
  const [lastPath, setLastPath] = useState(location.pathname);
  if (lastPath !== location.pathname) {
    setLastPath(location.pathname);
    setMobileOpen(false);
  }

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  const toggleCollapsed = () => {
    setCollapsed((value) => {
      localStorage.setItem(COLLAPSE_KEY, value ? '0' : '1');
      return !value;
    });
  };

  return (
    <div className="min-h-screen">
      <a href="#main" className="sr-only z-50 rounded-full bg-ink px-4 py-2 text-white focus:not-sr-only focus:fixed focus:top-2 focus:left-2">
        Skip to content
      </a>
      <AppSidebar mobileOpen={mobileOpen} onMobileClose={() => setMobileOpen(false)} collapsed={collapsed} onToggleCollapsed={toggleCollapsed} />
      <div className={clsx('flex min-h-screen flex-col transition-[padding] duration-200', collapsed ? 'lg:pl-[84px]' : 'lg:pl-68')}>
        <AppTopbar onOpenMenu={() => setMobileOpen(true)} />
        <main id="main" className="flex-1">
          <Suspense fallback={<PageLoader />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  );
}
