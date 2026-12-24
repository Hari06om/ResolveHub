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
        className="flex items-center gap-2 rounded-lg p-1 pr-2 hover:bg-slate-100"
        aria-expanded={open}
        aria-haspopup="true"
        aria-label="Account menu"
      >
        <Avatar name={user.name} size="sm" />
        <span className="hidden text-left sm:block">
          <span className="block max-w-[10rem] truncate text-sm font-medium text-navy">{user.name}</span>
          <span className="block text-xs text-slate-500">{ROLE_LABELS[user.role]}</span>
        </span>
        <ChevronDown className="hidden size-4 text-slate-400 sm:block" aria-hidden />
      </button>
      {open && (
        <div className="absolute right-0 z-40 mt-2 w-56 animate-slide-up overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-pop" role="menu">
          <div className="border-b border-slate-100 px-4 py-3">
            <p className="truncate text-sm font-medium text-navy">{user.name}</p>
            <p className="truncate text-xs text-slate-500">{user.email}</p>
          </div>
          <Link to="/profile" onClick={close} role="menuitem" className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50">
            <UserRound className="size-4 text-slate-400" /> Profile & security
          </Link>
          <button type="button" onClick={logout} role="menuitem" className="flex w-full items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50">
            <LogOut className="size-4 text-slate-400" /> Sign out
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
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-6">
      <button type="button" onClick={onOpenMenu} className="-ml-1 rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden" aria-label="Open navigation">
        <Menu className="size-5" />
      </button>
      <p className="hidden text-sm font-semibold text-navy md:block xl:min-w-40">{titleForPath(user.role, location.pathname)}</p>
      <form onSubmit={onSearch} className="ml-auto w-full max-w-md md:ml-6" role="search">
        <label htmlFor="global-search" className="sr-only">
          Search all tickets
        </label>
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" aria-hidden />
          <input
            id="global-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tickets by ID, subject…"
            className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 pr-3 pl-9 text-sm placeholder:text-slate-400 focus:border-primary focus:bg-white focus:ring-3 focus:ring-primary/15 focus:outline-none"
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
