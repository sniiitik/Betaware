import { useState } from 'react';
import { AppLink } from '../components/AppLink';
import { CategoryGlyph } from '../components/CategoryGlyph';
import { LaunchCard } from '../components/LaunchCard';
import { useBrowseProducts } from '../features/catalog/useBrowseProducts';

const defaultFilters = {
  search: '',
  category: '',
  sort: 'newest',
};

export function BrowsePage({ categories, taxonomy }) {
  const [filters, setFilters] = useState(defaultFilters);
  const { catalog, isLoading } = useBrowseProducts(filters);

  function updateFilter(key, value) {
    setFilters((current) => ({
      ...current,
      [key]: value,
    }));
  }

  return (
    <main className="stack-page">
      <section className="browse-hero panel">
        <p className="eyebrow">DISCOVERY ENGINE</p>
        <h2>Browse the full Betaware taxonomy.</h2>
        <p>
          Jump across topic groups, drill into leaf topics, and then switch into
          product search when you want launches instead of taxonomy.
        </p>
      </section>

      <section className="panel browse-summary">
        <div>
          <p className="eyebrow">TRENDING TOPICS</p>
          <h2>{String(taxonomy.trendingTopics.length).padStart(2, '0')} featured topics</h2>
        </div>
        <div>
          <p className="eyebrow">BROWSE BY CATEGORY</p>
          <h2>
            {String(taxonomy.totalGroups).padStart(2, '0')} groups /{' '}
            {String(taxonomy.totalTopics).padStart(3, '0')} topics
          </h2>
        </div>
      </section>

      <section className="panel browse-topic-panel">
        <div className="heading-row browse-heading-row">
          <div>
            <p className="eyebrow">TRENDING TOPICS</p>
            <h2>Popular lanes to explore first</h2>
          </div>
          <span className="muted-label">Curated from the taxonomy layer</span>
        </div>
        <div className="topic-chip-grid">
          {taxonomy.trendingTopics.map((topic) => (
            <AppLink className="browse-topic-chip" href={`/category/${topic.slug}`} key={topic.slug}>
              <span>{topic.name}</span>
              <small>
                <CategoryGlyph label={topic.group?.name} slug={topic.group?.slug} />
                {topic.group?.name}
              </small>
            </AppLink>
          ))}
        </div>
      </section>

      <section className="browse-group-stack">
        {taxonomy.groups.map((group) => (
          <article className="panel browse-group-panel" id={`browse-${group.slug}`} key={group.slug}>
            <div className="browse-group-header">
              <div>
                <p className="eyebrow">BROWSE BY CATEGORY</p>
                <h2>
                  <CategoryGlyph className="category-glyph-heading" label={group.name} slug={group.slug} />
                  {group.name} ({group.topicCount})
                </h2>
              </div>
              <span className="muted-label">View all {group.topicCount} topics</span>
            </div>
            <p className="browse-group-copy">{group.description}</p>
            <div className="browse-topic-grid">
              {group.topics.map((topic) => (
                <AppLink className="browse-topic-card" href={`/category/${topic.slug}`} key={topic.slug}>
                  <span className="topic-icon">{topic.icon}</span>
                  <strong>{topic.name}</strong>
                  <span>{topic.description}</span>
                </AppLink>
              ))}
            </div>
          </article>
        ))}
      </section>

      <section className="filter-panel panel">
        <div className="heading-row browse-heading-row">
          <div>
            <p className="eyebrow">LAUNCH EXPLORER</p>
            <h2>Filter actual launches</h2>
          </div>
          <span className="muted-label">This is separate from the taxonomy browser above</span>
        </div>
        <div className="filter-toolbar">
          <label className="filter-field">
            Search
            <input
              onChange={(event) => updateFilter('search', event.target.value)}
              placeholder="Search products, tags, or ideas"
              type="search"
              value={filters.search}
            />
          </label>
          <label className="filter-field">
            Sort
            <select
              onChange={(event) => updateFilter('sort', event.target.value)}
              value={filters.sort}
            >
              <option value="newest">Newest</option>
              <option value="trending">Trending</option>
              <option value="votes">Most Voted</option>
              <option value="bookmarks">Most Saved</option>
              <option value="oldest">Oldest</option>
            </select>
          </label>
        </div>

        <div className="chip-row">
          <button
            className={`tag ${filters.category === '' ? 'tag-active' : ''}`}
            onClick={() => updateFilter('category', '')}
            type="button"
          >
            All
          </button>
          {categories.map((category) => (
            <button
              className={`tag ${filters.category === category.slug ? 'tag-active' : ''}`}
              key={category.slug}
              onClick={() => updateFilter('category', category.slug)}
              type="button"
            >
              {category.name}
            </button>
          ))}
        </div>
      </section>

      <section className="section-heading">
        <p className="eyebrow">CATALOG RESULTS</p>
        <div className="heading-row">
          <h2>{String(catalog.total || 0).padStart(2, '0')} launches</h2>
          <span className="muted-label">{isLoading ? 'Refreshing...' : 'Live filters applied'}</span>
        </div>
      </section>

      <section className="launch-grid">
        {catalog.products.map((product) => (
          <LaunchCard key={product.id} product={product} />
        ))}
      </section>

      {!isLoading && catalog.products.length === 0 && (
        <section className="panel empty-state">
          <p className="eyebrow">NO MATCHES</p>
          <h2>No launches match those filters yet.</h2>
          <p>Try a broader category, clear your search, or check the trending view.</p>
        </section>
      )}
    </main>
  );
}
