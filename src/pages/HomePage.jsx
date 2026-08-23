import { useState } from 'react';
import { navigate } from '../app/navigation';
import { AppLink } from '../components/AppLink';
import { CategoryGlyph } from '../components/CategoryGlyph';
import { LaunchCard } from '../components/LaunchCard';

function getLaunchDate(products) {
  const date = products[0]?.launchedAt ? new Date(products[0].launchedAt) : new Date();
  return {
    label: date.toLocaleDateString('en-US', { month: 'long', day: 'numeric' }),
    path: `/archive/${date.getUTCFullYear()}/${String(date.getUTCMonth() + 1).padStart(2, '0')}/${String(date.getUTCDate()).padStart(2, '0')}`,
  };
}

export function HomePage({ products, taxonomy, user }) {
  const [search, setSearch] = useState('');
  const spotlight = products[0] || null;
  const remainingLaunches = products.slice(1);
  const topics = taxonomy.trendingTopics.slice(0, 8);
  const groups = taxonomy.groups.slice(0, 6);
  const launchDate = getLaunchDate(products);
  const submitHref = user ? '/submit' : '/login';

  function runSearch(event) {
    event.preventDefault();
    const query = search.trim();
    navigate(query ? `/search?q=${encodeURIComponent(query)}` : '/search');
  }

  return (
    <main className="home-page">
      <section className="home-hero brutal-grid">
        <div className="home-hero-copy">
          <p className="eyebrow">CURATED STARTUP DISCOVERY</p>
          <h1>Find useful new products before everyone else.</h1>
          <p className="home-hero-text">
            Betaware is where curious people discover early products and founders
            launch what they are building. Every listing is reviewed before it goes live.
          </p>

          <form className="home-search" onSubmit={runSearch}>
            <label htmlFor="home-search">What are you looking for?</label>
            <div>
              <input
                id="home-search"
                onChange={(event) => setSearch(event.target.value)}
                placeholder="AI assistant, design tool, analytics..."
                type="search"
                value={search}
              />
              <button type="submit">SEARCH</button>
            </div>
          </form>

          <div className="home-hero-actions">
            <AppLink className="button button-primary" href={submitHref}>SUBMIT YOUR PRODUCT</AppLink>
            <a className="home-text-link" href="#today">Explore today&apos;s launches ↓</a>
          </div>
        </div>

        <aside className="home-guide" aria-label="How Betaware works">
          <div className="home-guide-head">
            <span>HOW IT WORKS</span>
            <strong>DISCOVER. REVIEW. LAUNCH.</strong>
          </div>
          <ol>
            <li><span>01</span><div><strong>Discover</strong><p>Search fresh products or browse hundreds of focused topics.</p></div></li>
            <li><span>02</span><div><strong>Understand</strong><p>See real screenshots, maker details, and a clear product story.</p></div></li>
            <li><span>03</span><div><strong>Launch</strong><p>Founders submit once and follow every step of editorial review.</p></div></li>
          </ol>
          <div className="home-live-count"><strong>{String(products.length).padStart(2, '0')}</strong><span>PRODUCTS LIVE TODAY</span></div>
        </aside>
      </section>

      <section className="home-topic-rail" aria-label="Popular topics">
        <span className="home-rail-label">EXPLORE:</span>
        {topics.map((topic) => (
          <AppLink href={`/category/${topic.slug}`} key={topic.slug}>
            <CategoryGlyph label={topic.group?.name} slug={topic.group?.slug} />
            {topic.name}
          </AppLink>
        ))}
        <AppLink className="home-all-topics" href="/browse">ALL TOPICS →</AppLink>
      </section>

      <section className="home-section-heading" id="today">
        <div>
          <p className="eyebrow">LATEST / {launchDate.label.toUpperCase()}</p>
          <h2>Today&apos;s launches</h2>
        </div>
        <AppLink href={launchDate.path}>{String(products.length).padStart(2, '0')} CURATED PRODUCTS →</AppLink>
      </section>

      {spotlight ? (
        <section className="home-launch-feed">
          <AppLink className="home-spotlight" href={`/products/${spotlight.slug}`}>
            <div className="home-spotlight-media">
              {spotlight.screenshots?.[0] ? (
                <img alt={`${spotlight.name} product preview`} src={spotlight.screenshots[0]} />
              ) : (
                <div className="home-media-fallback">PRODUCT PREVIEW</div>
              )}
              <span>EDITOR&apos;S FIRST PICK</span>
            </div>
            <div className="home-spotlight-copy">
              <div className="home-product-identity">
                {spotlight.logoUrl ? <img alt="" src={spotlight.logoUrl} /> : <span>{spotlight.name.slice(0, 2).toUpperCase()}</span>}
                <div><p>{spotlight.category?.name || spotlight.categorySlug}</p><h3>{spotlight.name}</h3></div>
              </div>
              <p className="home-spotlight-tagline">{spotlight.tagline}</p>
              <div className="home-spotlight-meta"><span>{spotlight.status}</span><span>↑ {spotlight.votes} VOTES</span><strong>VIEW PRODUCT →</strong></div>
            </div>
          </AppLink>

          {remainingLaunches.length > 0 && (
            <div className="home-launch-list">
              {remainingLaunches.map((product) => <LaunchCard compact key={product.slug} product={product} />)}
            </div>
          )}
        </section>
      ) : (
        <section className="panel empty-state">
          <p className="eyebrow">NO PUBLIC LAUNCHES YET</p>
          <h2>The first reviewed product will appear here.</h2>
          <p>Betaware is ready for real founder submissions, without filler or dummy listings.</p>
        </section>
      )}

      <section className="home-section-heading home-browse-heading">
        <div><p className="eyebrow">EXPLORE THE CATALOG</p><h2>Browse by category</h2></div>
        <AppLink href="/browse">OPEN FULL BROWSE →</AppLink>
      </section>

      <section className="home-group-grid">
        {groups.map((group) => (
          <AppLink className="home-group-card" href="/browse" key={group.slug}>
            <span><CategoryGlyph label={group.name} slug={group.slug} />{String(group.topicCount).padStart(2, '0')} TOPICS</span>
            <strong>{group.name}</strong>
            <p>{group.description}</p>
            <em>EXPLORE →</em>
          </AppLink>
        ))}
      </section>

      <section className="home-trust-strip">
        <strong>NO PAY-TO-WIN RANKING.</strong>
        <span>Real product visuals</span>
        <span>Editorial review</span>
        <span>Clear launch history</span>
      </section>
    </main>
  );
}
