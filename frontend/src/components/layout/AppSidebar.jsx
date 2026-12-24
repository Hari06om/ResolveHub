import clsx from 'clsx';
import { ChevronLeft, LogOut, X } from 'lucide-react';
import { NavLink } from 'react-router';
import { useAuth } from '../../context/AuthContext.jsx';
import { useNotifications } from '../../hooks/queries.js';
import { NAVIGATION } from '../../layouts/navigation.js';
import { ROLE_LABELS } from '../../utils/constants.js';
import Avatar from '../common/Avatar.jsx';
import Logo from '../common/Logo.jsx';

function NavItems({ items, collapsed, unread, onNavigate }) {
  return (
    <ul className="space-y-0.5">
      {items.map((item) => (
        <li key={item.to}>
          <NavLink
            to={item.to}
            end={item.end}
            onClick={onNavigate}
            title={collapsed ? item.label : undefined}
            className={({ isActive }) =>
              clsx(
                'group relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                collapsed && 'justify-center px-2',
                isActive ? 'bg-primary text-white shadow-sm' : 'text-slate-300 hover:bg-white/[0.06] hover:text-white',
              )
            }
          >
            <item.icon className="size-[18px] shrink-0" aria-hidden />
            {!collapsed && <span className="truncate">{item.label}</span>}
            {item.badge === 'notifications' && unread > 0 && (
              <span
                className={clsx(
                  'rounded-full bg-red-500 text-[10px] font-semibold text-white tabular-nums',
                  collapsed ? 'absolute top-1 right-1 size-2' : 'ml-auto px-1.5 py-0.5',
                )}
              >
                {!collapsed && (unread > 99 ? '99+' : unread)}
                <span className="sr-only"> unread</span>
              </span>
            )}
          </NavLink>
        </li>
      ))}
    </ul>
  );
}

/** Role-aware navigation with active route state. Persistent on desktop, drawer on mobile/tablet. */
export default function AppSidebar({ mobileOpen, onMobileClose, collapsed, onToggleCollapsed }) {
  const { user, logout } = useAuth();
  const { data } = useNotifications({ limit: 1 });
  const items = NAVIGATION[user.role] ?? [];
  const unread = data?.unreadCount ?? 0;

  const body = (isDrawer) => {
    const isCollapsed = collapsed && !isDrawer;
    return (
      <div className="flex h-full flex-col bg-navy text-white">
        <div className={clsx('flex h-16 items-center border-b border-white/[0.08] px-4', isCollapsed ? 'justify-center' : 'justify-between')}>
          <Logo light compact={isCollapsed} />
          {isDrawer && (
            <button type="button" onClick={onMobileClose} className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10" aria-label="Close navigation">
              <X className="size-5" />
            </button>
          )}
        </div>
        <nav className="scrollbar-thin flex-1 overflow-y-auto px-3 py-4" aria-label="Main navigation">
          {!isCollapsed && (
            <p className="mb-2 px-3 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">{ROLE_LABELS[user.role]}</p>
          )}
          <NavItems items={items} collapsed={isCollapsed} unread={unread} onNavigate={isDrawer ? onMobileClose : undefined} />
        </nav>
        <div className="border-t border-white/[0.08] p-3">
          <div className={clsx('flex items-center gap-3 rounded-lg px-2 py-2', isCollapsed && 'justify-center')}>
            <Avatar name={user.name} size="sm" />
            {!isCollapsed && (
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-white">{user.name}</p>
                <p className="truncate text-xs text-slate-400">{user.email}</p>
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={logout}
            className={clsx(
              'mt-1 flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-slate-300 hover:bg-white/[0.06] hover:text-white',
              isCollapsed && 'justify-center px-2',
            )}
            title={isCollapsed ? 'Sign out' : undefined}
          >
            <LogOut className="size-[18px]" aria-hidden />
            {!isCollapsed && 'Sign out'}
          </button>
          {!isDrawer && (
            <button
              type="button"
              onClick={onToggleCollapsed}
              className="mt-1 flex w-full items-center justify-center gap-2 rounded-lg px-3 py-1.5 text-xs text-slate-400 hover:bg-white/[0.06] hover:text-white"
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              <ChevronLeft className={clsx('size-4 transition-transform', collapsed && 'rotate-180')} aria-hidden />
              {!collapsed && 'Collapse'}
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <>
      <aside className={clsx('fixed inset-y-0 left-0 z-30 hidden transition-[width] duration-200 lg:block', collapsed ? 'w-[76px]' : 'w-64')}>
        {body(false)}
      </aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation">
          <div className="absolute inset-0 animate-fade-in bg-navy/60" onClick={onMobileClose} aria-hidden />
          <div className="relative h-full w-72 max-w-[85vw] animate-slide-in-left shadow-pop">{body(true)}</div>
        </div>
      )}
    </>
  );
}
