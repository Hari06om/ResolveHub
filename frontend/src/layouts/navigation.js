import {
  Bell,
  BookOpen,
  ChartColumn,
  ClipboardList,
  Inbox,
  LayoutDashboard,
  ListChecks,
  Plus,
  Settings,
  Tags,
  Ticket,
  Timer,
  UserCog,
  UserRound,
  Users,
} from 'lucide-react';

/** Role-specific navigation (UI guide §1). Hidden items are not a security boundary. */
export const NAVIGATION = {
  employee: [
    { to: '/employee/dashboard', label: 'Overview', icon: LayoutDashboard },
    { to: '/employee/tickets', label: 'My Tickets', icon: Ticket, end: true },
    { to: '/employee/tickets/new', label: 'Create Ticket', icon: Plus },
    { to: '/notifications', label: 'Notifications', icon: Bell, badge: 'notifications' },
    { to: '/profile', label: 'Profile', icon: UserRound },
  ],
  agent: [
    { to: '/agent/queue', label: 'My Queue', icon: ListChecks },
    { to: '/agent/tickets', label: 'Assigned Tickets', icon: ClipboardList },
    { to: '/agent/unassigned', label: 'Unassigned Queue', icon: Inbox },
    { to: '/agent/help', label: 'Knowledge / Help', icon: BookOpen },
    { to: '/notifications', label: 'Notifications', icon: Bell, badge: 'notifications' },
    { to: '/profile', label: 'Profile', icon: UserRound },
  ],
  admin: [
    { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/admin/tickets', label: 'All Tickets', icon: Ticket },
    { to: '/admin/agents', label: 'Agents', icon: Users },
    { to: '/admin/users', label: 'Users', icon: UserCog },
    { to: '/admin/categories', label: 'Categories', icon: Tags },
    { to: '/admin/sla', label: 'SLA Monitor', icon: Timer },
    { to: '/admin/reports', label: 'Reports', icon: ChartColumn },
    { to: '/admin/settings', label: 'Settings', icon: Settings },
    { to: '/notifications', label: 'Notifications', icon: Bell, badge: 'notifications' },
  ],
};

export function titleForPath(role, pathname) {
  if (pathname.startsWith('/tickets/')) return 'Ticket details';
  if (pathname === '/profile') return 'Profile';
  const items = NAVIGATION[role] ?? [];
  const match = [...items].sort((a, b) => b.to.length - a.to.length).find((item) => pathname.startsWith(item.to));
  return match?.label ?? 'ResolveHub';
}
