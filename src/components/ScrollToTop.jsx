import { useLayoutEffect } from 'react';
import { useLocation } from 'react-router-dom';

export const ScrollToTop = () => {
  const { pathname, search, hash, key } = useLocation();
  const isAdmin = pathname === '/admin' || pathname.startsWith('/admin/');

  useLayoutEffect(() => {
    if (!isAdmin) return;
    const previous = window.history.scrollRestoration;
    window.history.scrollRestoration = 'manual';
    return () => { window.history.scrollRestoration = previous; };
  }, [isAdmin]);

  useLayoutEffect(() => {
    // Links para seções continuam usando a âncora indicada na URL.
    if (isAdmin && !hash) window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [isAdmin, pathname, search, hash, key]);

  return null;
};
