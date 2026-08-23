export function getRoute(pathname) {
  if (pathname === '/login') {
    return { page: 'login' };
  }

  if (pathname === '/forgot-password') return { page: 'forgot-password' };
  if (pathname === '/reset-password') return { page: 'reset-password' };
  if (pathname === '/confirm-email-change') return { page: 'confirm-email-change' };

  if (pathname === '/profile') {
    return { page: 'profile' };
  }

  if (pathname === '/settings') return { page: 'settings' };
  if (pathname === '/privacy') return { page: 'privacy' };
  if (pathname === '/terms') return { page: 'terms' };

  if (pathname === '/verify-email') {
    return { page: 'verify-email' };
  }

  if (pathname === '/search') {
    return { page: 'search' };
  }

  if (pathname === '/browse') {
    return { page: 'browse' };
  }

  if (pathname === '/trending') {
    return { page: 'trending' };
  }

  if (pathname === '/admin' || pathname === '/admin/') {
    return { page: 'admin', section: 'overview' };
  }

  if (pathname === '/admin/submissions') {
    return { page: 'admin', section: 'submissions' };
  }

  if (pathname === '/admin/users') {
    return { page: 'admin', section: 'users' };
  }

  if (pathname === '/admin/reports') return { page: 'admin', section: 'reports' };

  if (pathname === '/submit') {
    return { page: 'submit' };
  }

  if (pathname.startsWith('/category/')) {
    const slug = pathname.replace('/category/', '').replace(/\/$/, '');
    return { page: 'category', slug };
  }

  if (pathname.startsWith('/archive/')) {
    const parts = pathname.replace('/archive/', '').split('/');
    if (parts.length >= 3) {
      return {
        page: 'archive',
        year: parts[0],
        month: parts[1],
        day: parts[2],
      };
    }
  }

  if (pathname.startsWith('/products/')) {
    const slug = pathname.replace('/products/', '').replace(/\/$/, '');
    return { page: 'product', slug };
  }

  return { page: 'home' };
}

export function navigate(to) {
  window.history.pushState({}, '', to);
  window.dispatchEvent(new PopStateEvent('popstate'));
}
