import { AppLink } from '../components/AppLink';
import { Icon } from '../components/Icon';
import { LaunchCard } from '../components/LaunchCard';
import { ProductReportForm } from '../components/ProductReportForm';

function ProductLogo({ product, large = false }) {
  if (product.logoUrl) {
    return <img alt={`${product.name} logo`} className={large ? 'product-logo product-logo-large' : 'product-logo'} src={product.logoUrl} />;
  }

  return (
    <span aria-label={`${product.name} logo placeholder`} className={large ? 'product-logo-fallback product-logo-large' : 'product-logo-fallback'}>
      {product.name.slice(0, 2).toUpperCase()}
    </span>
  );
}

export function ProductPage({ product, relatedProducts, user }) {
  const launchDate = new Date(product.launchedAt);
  const screenshots = product.screenshots || [];
  const makers = product.makers || [];
  const topics = product.tags?.length
    ? product.tags
    : [product.category?.name || product.categorySlug].filter(Boolean);
  const website = product.website.startsWith('http') ? product.website : `https://${product.website}`;
  const archivePath = `/archive/${launchDate.getUTCFullYear()}/${String(
    launchDate.getUTCMonth() + 1,
  ).padStart(2, '0')}/${String(launchDate.getUTCDate()).padStart(2, '0')}`;

  return (
    <main className="stack-page product-profile">
      <section className="product-intro">
        <div className="product-identity">
          <ProductLogo large product={product} />
          <div>
            <p className="eyebrow">CURATED PRODUCT / {product.status.toUpperCase()}</p>
            <h1>{product.name}</h1>
            <p className="detail-tagline">{product.tagline}</p>
          </div>
        </div>
        <div className="product-intro-score" title="Community votes">
          <Icon name="arrowUp" size={22} />
          <strong>{product.votes}</strong>
          <span>VOTES</span>
        </div>
      </section>

      <section className="product-detail-grid">
        <div className="product-content">
          <section className={`product-gallery ${screenshots.length === 1 ? 'product-gallery-single' : ''}`}>
            {screenshots.length > 0 ? screenshots.map((screenshot, index) => (
              <figure className={index === 0 ? 'product-shot product-shot-featured' : 'product-shot'} key={screenshot}>
                <a className="product-shot-link" href={screenshot} rel="noreferrer" target="_blank">
                  <img alt={`${product.name} product screenshot ${index + 1}`} loading={index === 0 ? 'eager' : 'lazy'} src={screenshot} />
                </a>
                <figcaption>
                  <span>{String(index + 1).padStart(2, '0')} / PRODUCT VIEW</span>
                  <span>OPEN FULL SIZE</span>
                </figcaption>
              </figure>
            )) : (
              <div className="product-media-empty">
                <Icon name="image" size={34} />
                <div>
                  <strong>Product media was not supplied.</strong>
                  <span>Older launches may not include screenshots yet.</span>
                </div>
              </div>
            )}
          </section>

          <article className="product-story">
            <p className="eyebrow">THE PRODUCT</p>
            <h2>What {product.name} is building</h2>
            <p>{product.description}</p>
          </article>
        </div>

        <aside className="product-sidebar">
          <AppLink className="product-visit-button" href={website}>
            <span>VISIT PRODUCT</span>
            <Icon name="external" size={21} />
          </AppLink>

          <div className="product-side-section">
            <p className="stat-label"><Icon name="user" size={18} /> MAKERS</p>
            <div className="maker-list">
              {makers.length > 0 ? makers.map((maker) => (
                <span className="maker-chip" key={maker}>
                  <span>{maker.slice(0, 1).toUpperCase()}</span>
                  {maker}
                </span>
              )) : <span className="sidebar-muted">Maker details unavailable</span>}
            </div>
          </div>

          <div className="product-side-section">
            <p className="stat-label"><Icon name="tag" size={18} /> TOPICS</p>
            <div className="product-topic-list">
              {topics.map((topic) => <span key={topic}>{topic}</span>)}
            </div>
          </div>

          <div className="product-side-section product-facts">
            <div><Icon name="calendar" size={19} /><span>Featured</span><AppLink href={archivePath}>{product.launchedLabel}</AppLink></div>
            <div><Icon name="link" size={19} /><span>Platform</span><strong>{product.platform}</strong></div>
            <div><Icon name="bookmark" size={19} /><span>Saved</span><strong>{product.bookmarks}</strong></div>
          </div>

          <ProductReportForm product={product} user={user} />
        </aside>
      </section>

      <section className="section-heading related-heading">
        <p className="eyebrow">KEEP EXPLORING</p>
        <div className="heading-row">
          <h2>Similar launches</h2>
          <AppLink href="/browse">OPEN BROWSE</AppLink>
        </div>
      </section>

      {relatedProducts.length > 0 ? (
        <section className="launch-grid compact-grid">
          {relatedProducts.map((item) => <LaunchCard key={item.slug} product={item} />)}
        </section>
      ) : (
        <section className="related-empty">
          <span>NO RELATED PRODUCTS YET</span>
          <AppLink href="/browse">EXPLORE THE CATALOG</AppLink>
        </section>
      )}
    </main>
  );
}
