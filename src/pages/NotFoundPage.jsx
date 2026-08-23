import { AppLink } from '../components/AppLink';

export function NotFoundPage() {
  return (
    <main className="stack-page">
      <section className="panel not-found">
        <p className="eyebrow">404 / LOST IN THE GRID</p>
        <h2>That page does not exist yet.</h2>
        <AppLink className="button button-primary" href="/">
          RETURN HOME
        </AppLink>
      </section>
    </main>
  );
}
