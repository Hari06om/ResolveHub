import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import { LinkButton } from '../../components/common/Button.jsx';
import Logo from '../../components/common/Logo.jsx';

const LINKS = [
  { href: '#features', label: 'Features' },
  { href: '#workflow', label: 'How it works' },
  { href: '#roles', label: 'Roles' },
  { href: '#faq', label: 'FAQ' },
];

/** Reference navigation: links left, wordmark centred, actions right; collapses to a menu on mobile. */
export default function LandingNav() {
  const [open, setOpen] = useState(false);
  const linkClass = 'text-[15px] font-medium text-ink transition-colors hover:text-ink/60';

  return (
    <nav className="relative z-30 px-5 py-5 sm:px-10" aria-label="Main">
      <div className="mx-auto flex max-w-[1200px] items-center gap-5">
        <div className="hidden flex-1 items-center gap-6 lg:flex">
          {LINKS.map((link) => (
            <a key={link.href} href={link.href} className={linkClass}>
              {link.label}
            </a>
          ))}
        </div>
        <Link to="/" className="flex-1 lg:flex-none" aria-label="ResolveHub home">
          <Logo />
        </Link>
        <div className="hidden flex-1 items-center justify-end gap-5 lg:flex">
          <Link to="/login" className={linkClass}>
            Sign in
          </Link>
          <LinkButton to="/register" size="md" arrow>
            Get started
          </LinkButton>
        </div>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="rounded-full bg-sand p-3 text-ink lg:hidden"
          aria-expanded={open}
          aria-controls="landing-menu"
          aria-label={open ? 'Close menu' : 'Open menu'}
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>
      {open && (
        <div id="landing-menu" className="absolute inset-x-5 top-full animate-slide-up rounded-card bg-sand p-6 shadow-pop lg:hidden">
          <ul className="space-y-1">
            {LINKS.map((link) => (
              <li key={link.href}>
                <a href={link.href} onClick={() => setOpen(false)} className="block rounded-full px-4 py-2.5 text-base font-medium text-ink hover:bg-black/5">
                  {link.label}
                </a>
              </li>
            ))}
            <li>
              <Link to="/login" className="block rounded-full px-4 py-2.5 text-base font-medium text-ink hover:bg-black/5">
                Sign in
              </Link>
            </li>
          </ul>
          <LinkButton to="/register" size="lg" arrow className="mt-4 w-full">
            Get started
          </LinkButton>
        </div>
      )}
    </nav>
  );
}
