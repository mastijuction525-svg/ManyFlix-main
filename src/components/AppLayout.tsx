import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { NavbarSearchProvider } from '@/context/NavbarSearchContext';
import { RouteSeo } from '@/components/RouteSeo';
import { syncHeapIdentity } from '@/lib/heap';

export default function AppLayout() {
  const location = useLocation();
  const hideChrome = location.pathname === '/ai-search' || location.pathname === '/wrapped';

  useEffect(() => {
    syncHeapIdentity();
  }, []);

  return (
    <NavbarSearchProvider>
      <RouteSeo />
      <div className="relative min-h-dvh min-h-dvh-fallback bg-background">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[80] focus:rounded-full focus:bg-cinema-red focus:px-5 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-white focus:shadow-glow-red"
        >
          Skip to main content
        </a>
        {!hideChrome && <Navbar />}
        <main id="main-content" className={hideChrome ? '' : 'pt-nav-offset'} tabIndex={-1}>
          <Outlet />
        </main>
        {!hideChrome && <Footer />}
      </div>
    </NavbarSearchProvider>
  );
}
