const glyphs = {
  ai: (
    <>
      <circle cx="9" cy="9" r="2.2" />
      <circle cx="15" cy="9" r="2.2" />
      <rect x="8" y="13" width="8" height="5" rx="1.2" />
      <path d="M12 3.5v2.5M6 8.5H3.5M20.5 8.5H18M7 5.5 5.3 4M17 5.5 18.7 4" />
    </>
  ),
  commerce: (
    <>
      <path d="M4 6h15l-1.5 8H7L5.5 8H3" />
      <circle cx="8.5" cy="18" r="1.6" />
      <circle cx="16" cy="18" r="1.6" />
    </>
  ),
  'customer-support': (
    <>
      <path d="M6 13a6 6 0 1 1 12 0" />
      <rect x="4" y="12" width="3" height="6" rx="1" />
      <rect x="17" y="12" width="3" height="6" rx="1" />
      <path d="M12 19h3" />
    </>
  ),
  'data-analytics': (
    <>
      <rect x="4" y="11" width="3" height="8" />
      <rect x="10" y="7" width="3" height="12" />
      <rect x="16" y="4" width="3" height="15" />
    </>
  ),
  'design-creative': (
    <>
      <path d="M12 4c4.4 0 8 3 8 7 0 3-2 5-4.3 5h-1.2a1.8 1.8 0 0 0-1.8 1.8c0 1-.8 1.7-1.8 1.7C7.2 19.5 4 15.8 4 11.6 4 7.3 7.6 4 12 4Z" />
      <circle cx="8" cy="10" r="1" />
      <circle cx="11" cy="8" r="1" />
      <circle cx="15" cy="9" r="1" />
      <circle cx="16" cy="13" r="1" />
    </>
  ),
  'dev-tools': (
    <>
      <path d="M8 5 5 8l4 4-2 2-4-4-2 2v7h7l2-2-4-4 2-2 4 4 3-3" />
      <path d="m14 5 5 5" />
    </>
  ),
  education: (
    <>
      <path d="M3 8 12 4l9 4-9 4-9-4Z" />
      <path d="M6 10.5V15c0 1.5 3 3 6 3s6-1.5 6-3v-4.5" />
    </>
  ),
  'energy-environment': (
    <>
      <path d="M12 3c-3 3.2-5 5.8-5 8.8A5 5 0 0 0 12 17a5 5 0 0 0 5-5.2C17 8.8 15 6.2 12 3Z" />
      <path d="M12 17v4M9 19h6" />
    </>
  ),
  finance: (
    <>
      <rect x="4" y="6" width="16" height="12" rx="1.5" />
      <circle cx="12" cy="12" r="2.3" />
      <path d="M7 9h1M16 15h1" />
    </>
  ),
  'government-defense': (
    <>
      <path d="M5 19h14M7 19V9m5 10V9m5 10V9M4 9h16M6 6h12L12 3 6 6Z" />
    </>
  ),
  hardware: (
    <>
      <rect x="7" y="7" width="10" height="10" rx="1.5" />
      <path d="M10 4v3M14 4v3M10 17v3M14 17v3M4 10h3M17 10h3M4 14h3M17 14h3" />
    </>
  ),
  health: (
    <>
      <path d="M12 20s-6-3.8-8-8.5C2.7 8 4.8 5 8.2 5c1.8 0 3 .8 3.8 2 0 0 .9-2 3.8-2C19.2 5 21.3 8 20 11.5 18 16.2 12 20 12 20Z" />
    </>
  ),
  'hr-recruiting': (
    <>
      <circle cx="9" cy="9" r="2.4" />
      <circle cx="15.5" cy="10" r="2" />
      <path d="M5.5 18a4 4 0 0 1 7 0M13 18a3.4 3.4 0 0 1 5.5-2" />
    </>
  ),
  industrial: (
    <>
      <path d="M4 19V9l6-3v4l5-2v3l5-2v10Z" />
      <path d="M8 14h2M8 17h2M14 14h2M14 17h2" />
    </>
  ),
  legal: (
    <>
      <path d="M12 5v12M7 8h10M7 8l-3 5h6L7 8Zm10 0-3 5h6l-3-5ZM5 19h14" />
    </>
  ),
  marketing: (
    <>
      <path d="M5 14V9l9-4v13l-9-4Z" />
      <path d="M14 9h3l2 2v2l-2 2h-3" />
      <path d="M7 14v3a2 2 0 0 0 2 2h1" />
    </>
  ),
  'media-content': (
    <>
      <rect x="4" y="6" width="16" height="12" rx="1.5" />
      <path d="m10 9 5 3-5 3Z" />
    </>
  ),
  productivity: (
    <>
      <path d="M13 3 6 13h5l-1 8 7-10h-5l1-8Z" />
    </>
  ),
  sales: (
    <>
      <path d="M5 18h14M7 18V9l4-2 3 2 3-1v10" />
      <path d="M9 13h2M13 13h2" />
    </>
  ),
  'security-privacy': (
    <>
      <path d="M7 10V7a5 5 0 0 1 10 0v3" />
      <rect x="5" y="10" width="14" height="10" rx="1.5" />
      <circle cx="12" cy="15" r="1.4" />
    </>
  ),
  'social-community': (
    <>
      <circle cx="8" cy="10" r="2.2" />
      <circle cx="16" cy="10" r="2.2" />
      <path d="M4.5 18a4 4 0 0 1 7 0M12.5 18a4 4 0 0 1 7 0" />
    </>
  ),
  'travel-hospitality': (
    <>
      <path d="M4 14h7l9-5 1 2-7 5H9l-3 2H4l2-3-2-1Z" />
    </>
  ),
  general: (
    <>
      <rect x="5" y="5" width="14" height="14" rx="2" />
      <path d="M8 12h8M12 8v8" />
    </>
  ),
};

export function CategoryGlyph({ slug, label, className = '' }) {
  const glyph = glyphs[slug] || glyphs.general;

  return (
    <span aria-hidden="true" className={`category-glyph ${className}`.trim()} title={label}>
      <svg fill="none" viewBox="0 0 24 24">
        {glyph}
      </svg>
    </span>
  );
}
