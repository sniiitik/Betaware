import { AppLink } from './AppLink';

export function Topbar({ onLogout, user }) {
  const hasEditorialAccess = ['reviewer', 'admin', 'owner'].includes(user?.role);

  return (
    <header className="topbar">
      <AppLink className="brand" href="/">
        <span className="brand-mark">BW</span>
        <span className="brand-name">Betaware</span>
      </AppLink>

      <nav className="topnav" aria-label="Primary">
        <AppLink href="/">Home</AppLink>
        <AppLink href="/browse">Browse</AppLink>
        <AppLink href="/search">Search</AppLink>
        <AppLink href="/trending">Trending</AppLink>
        <AppLink href="/submit">Submit</AppLink>
        {hasEditorialAccess && <AppLink href="/admin">Admin</AppLink>}
        {user ? (
          <>
            <AppLink href="/profile">{user.name}</AppLink>
            <AppLink href="/settings">Settings</AppLink>
            <button className="nav-button" onClick={onLogout} type="button">
              Logout
            </button>
          </>
        ) : (
          <AppLink href="/login">Login</AppLink>
        )}
      </nav>
    </header>
  );
}
