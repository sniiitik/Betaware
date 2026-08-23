import { useState } from 'react';
import { AppLink } from '../components/AppLink';
import { LaunchCard } from '../components/LaunchCard';
import { useBrowseProducts } from '../features/catalog/useBrowseProducts';

export function SearchPage() {
  const [term, setTerm] = useState(() => new URLSearchParams(window.location.search).get('q') || '');
  const hasQuery = term.trim().length > 0;
  const { catalog, isLoading } = useBrowseProducts({
    search: term,
    sort: 'trending',
  });

  return (
    <main className="stack-page">
      <section className="search-hero panel">
        <p className="eyebrow">CATALOG SEARCH</p>
        <div className="heading-row search-heading">
          <h2>Search Betaware</h2>
          <span className="muted-label">Products, tags, ideas, and niches</span>
        </div>
        <label className="search-field">
          <span>Query</span>
          <input
            onChange={(event) => setTerm(event.target.value)}
            placeholder="Search AI tools, analytics, founder CRM, design..."
            type="search"
            value={term}
          />
        </label>
      </section>

      {hasQuery && (
        <section className="section-heading">
          <p className="eyebrow">SEARCH RESULTS</p>
          <div className="heading-row">
            <h2>{catalog.total} matches</h2>
            <AppLink href="/browse">OPEN ADVANCED BROWSE</AppLink>
          </div>
        </section>
      )}

      {hasQuery && (
        <section className="search-results-grid">
          {catalog.products.map((product) => (
            <LaunchCard key={product.id} product={product} />
          ))}
        </section>
      )}

      {!isLoading && hasQuery && catalog.products.length === 0 && (
        <section className="panel empty-state">
          <p className="eyebrow">NO RESULTS</p>
          <h2>Nothing matched that search yet.</h2>
          <p>Try broader terms or switch to the browse page for category filtering.</p>
        </section>
      )}
    </main>
  );
}
