import { LaunchCard } from '../components/LaunchCard';
import { CategoryGlyph } from '../components/CategoryGlyph';

export function CategoryPage({ categoryCatalog }) {
  return (
    <main className="stack-page">
      <section className="panel">
        <p className="eyebrow">CATEGORY VIEW</p>
        <h2>{categoryCatalog.category?.name || 'Unknown category'}</h2>
        {categoryCatalog.category?.group && (
          <p className="muted-label">
            <CategoryGlyph
              label={categoryCatalog.category.group.name}
              slug={categoryCatalog.category.group.slug}
            />
            {categoryCatalog.category.group.name}
          </p>
        )}
        <p>{categoryCatalog.category?.description}</p>
      </section>

      <section className="launch-grid">
        {categoryCatalog.products.map((product) => (
          <LaunchCard key={product.id} product={product} />
        ))}
      </section>

      {categoryCatalog.products.length === 0 && (
        <section className="panel empty-state">
          <p className="eyebrow">QUIET CATEGORY</p>
          <h2>No public launches are filed here yet.</h2>
        </section>
      )}
    </main>
  );
}
