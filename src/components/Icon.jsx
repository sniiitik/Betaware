const paths = {
  arrowUp: <path d="m7 11 5-5 5 5M12 6v12" />,
  bookmark: <path d="M6 4h12v16l-6-4-6 4V4Z" />,
  calendar: <><rect x="4" y="6" width="16" height="14" rx="1" /><path d="M8 3v6M16 3v6M4 11h16" /></>,
  check: <path d="m5 12 4 4L19 6" />,
  external: <><path d="M13 5h6v6M11 13l8-8" /><path d="M18 14v5H5V6h5" /></>,
  image: <><rect x="3" y="4" width="18" height="16" rx="1" /><circle cx="9" cy="10" r="2" /><path d="m4 18 5-5 3 3 3-3 5 5" /></>,
  link: <><path d="m10 14 4-4" /><path d="M8 17H6a4 4 0 0 1 0-8h4M14 7h4a4 4 0 0 1 0 8h-4" /></>,
  report: <><path d="M5 21V4M6 5h12l-2 4 2 4H6" /></>,
  tag: <><path d="M3 12V5h7l10 10-7 7L3 12Z" /><circle cx="8" cy="9" r="1.2" /></>,
  trash: <><path d="M4 7h16M9 3h6l1 4H8l1-4ZM7 7l1 14h8l1-14M10 11v6M14 11v6" /></>,
  upload: <><path d="m7 9 5-5 5 5M12 4v12" /><path d="M5 15v5h14v-5" /></>,
  user: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
};

export function Icon({ name, size = 20, className = '' }) {
  return (
    <svg
      aria-hidden="true"
      className={`icon ${className}`.trim()}
      fill="none"
      height={size}
      viewBox="0 0 24 24"
      width={size}
    >
      {paths[name]}
    </svg>
  );
}
