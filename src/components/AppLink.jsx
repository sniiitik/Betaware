import { navigate } from '../app/navigation';

export function AppLink({ className, href, children }) {
  const isExternal = href.startsWith('http');

  if (isExternal) {
    return (
      <a className={className} href={href} rel="noreferrer" target="_blank">
        {children}
      </a>
    );
  }

  return (
    <a
      className={className}
      href={href}
      onClick={(event) => {
        event.preventDefault();
        navigate(href);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }}
    >
      {children}
    </a>
  );
}
