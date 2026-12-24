import { ChevronDown, LogOut, Menu, Search, UserRound } from 'lucide-react';
import { useCallback, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { useAuth } from '../../context/AuthContext.jsx';
import NotificationBell from '../../features/notifications/NotificationBell.jsx';
import { useClickOutside } from '../../hooks/useClickOutside.js';
import { titleForPath } from '../../layouts/navigation.js';
import { ROLE_LABELS, ROLE_TICKET_LIST } from '../../utils/constants.js';
import Avatar from '../common/Avatar.jsx';

function ProfileMenu() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const close = useCallback(() => setOpen(false), []);
  useClickOutside(ref, close, open);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 rounded-full bg-sand p-1 pr-3 hover:bg-black/[0.08]"
        aria-expanded={open}
        aria-haspopup="true"
        aria-label="Account menu"
      >
        <Avatar name={user.name} size="sm" />
        <span className="hidden text-left sm:block">
          <span className="block max-w-[10rem] truncate text-sm font-bold text-ink">{user.name}</span>
          <span className="block text-xs leading-tight text-ink/60">{ROLE_LABELS[user.role]}</span>
        </span>
        <ChevronDown className="hidden size-4 text-ink/45 sm:block" aria-hidden />
      </button>
      {open && (
        <div className="absolute right-0 z-40 mt-2 w-60 animate-slide-up overflow-hidden rounded-panel bg-canvas p-1.5 shadow-pop ring-1 ring-black/5" role="menu">
          <div className="px-3 py-2.5">
            <p className="truncate text-sm font-bold text-ink">{user.name}</p>
            <p className="truncate text-xs text-ink/60">{user.email}</p>
          </div>
          <Link to="/profile" onClick={close} role="menuitem" className="flex items-center gap-2 rounded-full px-3 py-2 text-sm text-ink/85 hover:bg-black/5">
            <UserRound className="size-4 text-ink/45" /> Profile & security
          </Link>
          <button type="button" onClick={logout} role="menuitem" className="flex w-full items-center gap-2 rounded-full px-3 py-2 text-sm text-ink/85 hover:bg-black/5">
            <LogOut className="size-4 text-ink/45" /> Sign out
          </button>
        </div>
      )}
    </div>
  );
}

/** Page title, global ticket search, notifications and profile menu. */
export default function AppTopbar({ onOpenMenu }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [query, setQuery] = useState('');

  const onSearch = (event) => {
    event.preventDefault();
    const term = query.trim();
    const target = ROLE_TICKET_LIST[user.role];
    navigate(term ? `${target}?search=${encodeURIComponent(term)}` : target);
  };

  return (
    <header className="sticky top-0 z-20 flex h-20 items-center gap-3 bg-canvas/85 px-4 backdrop-blur-md sm:px-8">
      <button type="button" onClick={onOpenMenu} className="-ml-1 rounded-full p-2.5 text-ink/70 hover:bg-black/5 lg:hidden" aria-label="Open navigation">
        <Menu className="size-5" />
      </button>
      <p className="hidden font-serif text-2xl text-ink md:block xl:min-w-44">{titleForPath(user.role, location.pathname)}</p>
      <form onSubmit={onSearch} className="ml-auto w-full max-w-md md:ml-6" role="search">
        <label htmlFor="global-search" className="sr-only">
          Search all tickets
        </label>
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-ink/50" aria-hidden />
          <input
            id="global-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tickets by ID, subject…"
            className="h-11 w-full rounded-full border-0 bg-sand pr-4 pl-10 text-sm placeholder:text-ink/50 focus:bg-canvas focus:ring-2 focus:ring-black focus:outline-none"
          />
        </div>
      </form>
      <div className="flex items-center gap-1 sm:gap-2 md:ml-auto">
        <NotificationBell />
        <ProfileMenu />
      </div>
    </header>
  );
}
