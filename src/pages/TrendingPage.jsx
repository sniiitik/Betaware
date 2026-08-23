import { useState } from 'react';
import { LaunchCard } from '../components/LaunchCard';
import { useTrendingProducts } from '../features/catalog/useTrendingProducts';

const ranges = ['today', 'week', 'month'];

export function TrendingPage() {
  const [range, setRange] = useState('week');
  const { trending } = useTrendingProducts(range);

  return (
    <main className="stack-page">
      <section className="panel">
        <p className="eyebrow">TRENDING RANKING</p>
        <div className="heading-row">
          <h2>What is breaking out right now</h2>
          <span className="muted-label">Signals: votes, saves, momentum</span>
        </div>
        <div className="chip-row">
          {ranges.map((value) => (
            <button
              className={`tag ${range === value ? 'tag-active' : ''}`}
              key={value}
              onClick={() => setRange(value)}
              type="button"
            >
              {value}
            </button>
          ))}
        </div>
      </section>

      <section className="launch-grid">
        {trending.products.map((product) => (
          <LaunchCard key={product.id} product={product} />
        ))}
      </section>
    </main>
  );
}
