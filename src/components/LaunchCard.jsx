import { AppLink } from './AppLink';

export function LaunchCard({ compact = false, product }) {
  return (
    <article className={`launch-card ${compact ? 'launch-card-compact' : ''}`}>
      <div className="launch-vote">↑ {String(product.votes).padStart(3, '0')}</div>
      <div className="launch-body">
        <div className="launch-title-row">
          {product.logoUrl ? (
            <img alt="" className="launch-logo" src={product.logoUrl} />
          ) : (
            <span className="launch-logo launch-logo-fallback">{product.name.slice(0, 2).toUpperCase()}</span>
          )}
          <h3>{product.name}</h3>
        </div>
        <p>{product.tagline}</p>
      </div>
      <div className="launch-meta">
        <span>{product.category?.name || product.categorySlug}</span>
        <AppLink href={`/products/${product.slug}`}>OPEN</AppLink>
      </div>
    </article>
  );
}
