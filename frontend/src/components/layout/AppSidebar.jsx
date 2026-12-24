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
                'group relative flex items-center gap-3 rounded-full px-4 py-2.5 text-sm font-medium transition-colors',
                collapsed && 'justify-center px-2',
                isActive ? 'bg-primary text-white' : 'text-ink/70 hover:bg-black/5 hover:text-ink',
              )
            }
          >
            <item.icon className="size-[18px] shrink-0" aria-hidden />
            {!collapsed && <span className="truncate">{item.label}</span>}
            {item.badge === 'notifications' && unread > 0 && (
              <span
                className={clsx(
                  'rounded-full bg-danger text-[10px] font-bold text-white tabular-nums',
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
      <div className="flex h-full flex-col bg-sand text-ink">
        <div className={clsx('flex h-20 items-center px-5', isCollapsed ? 'justify-center px-3' : 'justify-between')}>
          <Logo compact={isCollapsed} />
          {isDrawer && (
            <button type="button" onClick={onMobileClose} className="rounded-full p-2 text-ink/60 hover:bg-black/5" aria-label="Close navigation">
              <X className="size-5" />
            </button>
          )}
        </div>
        <nav className="scrollbar-thin flex-1 overflow-y-auto px-3 py-2" aria-label="Main navigation">
          {!isCollapsed && (
            <p className="mb-2 px-4 font-serif text-lg text-ink/60">{ROLE_LABELS[user.role]}</p>
          )}
          <NavItems items={items} collapsed={isCollapsed} unread={unread} onNavigate={isDrawer ? onMobileClose : undefined} />
        </nav>
        <div className="m-3 rounded-panel bg-canvas p-2">
          <div className={clsx('flex items-center gap-3 rounded-full px-2 py-2', isCollapsed && 'justify-center')}>
            <Avatar name={user.name} size="sm" />
            {!isCollapsed && (
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-ink">{user.name}</p>
                <p className="truncate text-xs text-ink/55">{user.email}</p>
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={logout}
            className={clsx(
              'mt-1 flex w-full items-center gap-3 rounded-full px-3 py-2 text-sm font-medium text-ink/70 hover:bg-black/5 hover:text-ink',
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
              className="mt-1 flex w-full items-center justify-center gap-2 rounded-full px-3 py-1.5 text-xs text-ink/50 hover:bg-black/5 hover:text-ink"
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
      <aside className={clsx('fixed inset-y-0 left-0 z-30 hidden transition-[width] duration-200 lg:block', collapsed ? 'w-[84px]' : 'w-68')}>
        {body(false)}
      </aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation">
          <div className="absolute inset-0 animate-fade-in bg-ink/40 backdrop-blur-[2px]" onClick={onMobileClose} aria-hidden />
          <div className="relative h-full w-72 max-w-[85vw] animate-slide-in-left shadow-pop">{body(true)}</div>
        </div>
      )}
    </>
  );
}
