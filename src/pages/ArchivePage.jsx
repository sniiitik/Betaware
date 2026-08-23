import { LaunchCard } from '../components/LaunchCard';

export function ArchivePage({ archive }) {
  return (
    <main className="stack-page">
      <section className="panel">
        <p className="eyebrow">DATE ARCHIVE</p>
        <h2>{archive.dateKey}</h2>
        <p>Explore every product launched on this day.</p>
      </section>

      <section className="launch-grid">
        {archive.products.map((product) => (
          <LaunchCard key={product.id} product={product} />
        ))}
      </section>

      {archive.products.length === 0 && (
        <section className="panel empty-state">
          <p className="eyebrow">EMPTY DAY</p>
          <h2>Nothing launched on this date in the current catalog.</h2>
        </section>
      )}
    </main>
  );
}
