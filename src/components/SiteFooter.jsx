import { AppLink } from './AppLink';

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div><strong>BETAWARE.</strong><span>Curated startup discovery without pay-to-win ranking.</span></div>
      <nav aria-label="Legal and support">
        <AppLink href="/privacy">Privacy</AppLink>
        <AppLink href="/terms">Terms</AppLink>
        <a href="mailto:hello@betaware.com">Contact</a>
      </nav>
      <span>© 2026 BETAWARE</span>
    </footer>
  );
}
