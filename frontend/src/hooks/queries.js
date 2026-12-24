/**
 * TanStack Query hooks for server state. Components use these instead of
 * calling services directly so caching, loading and refetching stay consistent.
 */
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  categoryService,
  dashboardService,
  notificationService,
  reportService,
  settingsService,
  ticketService,
  userService,
} from '../services/index.js';

export const queryKeys = {
  tickets: (params) => ['tickets', params],
  ticket: (id) => ['ticket', id],
  dashboard: (role) => ['dashboard', role],
  notifications: (params) => ['notifications', params],
  categories: (params) => ['categories', params],
  users: (params) => ['users', params],
  agents: ['agents'],
  settings: ['settings'],
  reports: (params) => ['reports', params],
  sla: (params) => ['sla', params],
};

/** Everything derived from ticket data that must refresh after a change. */
function useInvalidateTicketData() {
  const queryClient = useQueryClient();
  return (ticketId) => {
    for (const key of ['tickets', 'dashboard', 'sla', 'agents', 'reports', 'notifications']) {
      queryClient.invalidateQueries({ queryKey: [key] });
    }
    if (ticketId) queryClient.invalidateQueries({ queryKey: queryKeys.ticket(ticketId) });
  };
}

/* Tickets ------------------------------------------------------------ */

export const useTickets = (params, options = {}) =>
  useQuery({
    queryKey: queryKeys.tickets(params),
    queryFn: () => ticketService.list(params),
    placeholderData: keepPreviousData,
    ...options,
  });

export const useTicket = (id) =>
  useQuery({ queryKey: queryKeys.ticket(id), queryFn: () => ticketService.get(id), enabled: Boolean(id), retry: false });

export function useCreateTicket() {
  const invalidate = useInvalidateTicketData();
  return useMutation({ mutationFn: ticketService.create, onSuccess: () => invalidate() });
}

export function useUpdateTicket(id) {
  const invalidate = useInvalidateTicketData();
  return useMutation({ mutationFn: (payload) => ticketService.update(id, payload), onSuccess: () => invalidate(id) });
}

export function useChangeStatus() {
  const invalidate = useInvalidateTicketData();
  return useMutation({
    mutationFn: ({ id, status }) => ticketService.changeStatus(id, status),
    onSuccess: (_data, { id }) => invalidate(id),
  });
}

export function useAssignTicket() {
  const invalidate = useInvalidateTicketData();
  return useMutation({
    mutationFn: ({ id, ...payload }) => ticketService.assign(id, payload),
    onSuccess: (_data, { id }) => invalidate(id),
  });
}

export function useClaimTicket() {
  const invalidate = useInvalidateTicketData();
  return useMutation({ mutationFn: (id) => ticketService.claim(id), onSuccess: (_data, id) => invalidate(id) });
}

export function useAddComment(id) {
  const invalidate = useInvalidateTicketData();
  return useMutation({ mutationFn: (payload) => ticketService.addComment(id, payload), onSuccess: () => invalidate(id) });
}

/* Dashboards, reports, SLA ------------------------------------------ */

export const useDashboard = (role) =>
  useQuery({ queryKey: queryKeys.dashboard(role), queryFn: () => dashboardService.get(role), enabled: Boolean(role), refetchInterval: 60_000 });

export const useReport = (params) =>
  useQuery({ queryKey: queryKeys.reports(params), queryFn: () => reportService.get(params), placeholderData: keepPreviousData });

export const useSlaMonitor = (params) =>
  useQuery({
    queryKey: queryKeys.sla(params),
    queryFn: () => reportService.sla(params),
    placeholderData: keepPreviousData,
    refetchInterval: 60_000,
  });

/* Notifications ------------------------------------------------------ */

export const useNotifications = (params, options = {}) =>
  useQuery({
    queryKey: queryKeys.notifications(params),
    queryFn: () => notificationService.list(params),
    placeholderData: keepPreviousData,
    refetchInterval: 30_000,
    ...options,
  });

export function useMarkNotificationRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: notificationService.markRead,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] }),
  });
}

export function useMarkAllNotificationsRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: notificationService.markAllRead,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] }),
  });
}

/* Categories --------------------------------------------------------- */

export const useCategories = (params = {}) =>
  useQuery({ queryKey: queryKeys.categories(params), queryFn: () => categoryService.list(params), staleTime: 5 * 60_000 });

export function useSaveCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...payload }) => (id ? categoryService.update(id, payload) : categoryService.create(payload)),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['categories'] }),
  });
}

/* Users -------------------------------------------------------------- */

export const useUsers = (params) =>
  useQuery({ queryKey: queryKeys.users(params), queryFn: () => userService.list(params), placeholderData: keepPreviousData });

export const useAgents = (options = {}) => useQuery({ queryKey: queryKeys.agents, queryFn: userService.agents, ...options });

export function useSaveUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...payload }) => (id ? userService.update(id, payload) : userService.create(payload)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      queryClient.invalidateQueries({ queryKey: queryKeys.agents });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}

/* Settings ----------------------------------------------------------- */

export const useSettings = () => useQuery({ queryKey: queryKeys.settings, queryFn: settingsService.get, staleTime: 5 * 60_000 });

export function useUpdateSettings() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: settingsService.update,
    onSuccess: (data) => queryClient.setQueryData(queryKeys.settings, data),
  });
}
