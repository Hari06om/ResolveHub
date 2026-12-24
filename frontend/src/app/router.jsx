import { lazy } from 'react';
import { createBrowserRouter } from 'react-router';
import AppLayout from '../layouts/AppLayout.jsx';
import AuthLayout from '../layouts/AuthLayout.jsx';
import LoginPage from '../pages/auth/LoginPage.jsx';
import RegisterPage from '../pages/auth/RegisterPage.jsx';
import NotFound from '../pages/NotFound.jsx';
import { GuestOnly, HomeRoute, RequireAuth, RequireRole } from './guards.jsx';

// Pages are code-split so each role only downloads what it uses.
const LandingPage = lazy(() => import('../pages/public/LandingPage.jsx'));
const EmployeeDashboard = lazy(() => import('../pages/employee/EmployeeDashboard.jsx'));
const MyTickets = lazy(() => import('../pages/employee/MyTickets.jsx'));
const CreateTicket = lazy(() => import('../pages/employee/CreateTicket.jsx'));
const AgentQueue = lazy(() => import('../pages/agent/AgentQueue.jsx'));
const AssignedTickets = lazy(() => import('../pages/agent/AssignedTickets.jsx'));
const UnassignedQueue = lazy(() => import('../pages/agent/UnassignedQueue.jsx'));
const KnowledgeBase = lazy(() => import('../pages/agent/KnowledgeBase.jsx'));
const AdminDashboard = lazy(() => import('../pages/admin/AdminDashboard.jsx'));
const AllTickets = lazy(() => import('../pages/admin/AllTickets.jsx'));
const AgentsPage = lazy(() => import('../pages/admin/AgentsPage.jsx'));
const UsersPage = lazy(() => import('../pages/admin/UsersPage.jsx'));
const CategoriesPage = lazy(() => import('../pages/admin/CategoriesPage.jsx'));
const SlaMonitor = lazy(() => import('../pages/admin/SlaMonitor.jsx'));
const ReportsPage = lazy(() => import('../pages/admin/ReportsPage.jsx'));
const SettingsPage = lazy(() => import('../pages/admin/SettingsPage.jsx'));
const TicketDetailPage = lazy(() => import('../pages/shared/TicketDetailPage.jsx'));
const NotificationsPage = lazy(() => import('../pages/shared/NotificationsPage.jsx'));
const ProfilePage = lazy(() => import('../pages/shared/ProfilePage.jsx'));

export const router = createBrowserRouter([
  { path: '/', element: <HomeRoute landing={<LandingPage />} /> },
  {
    element: <GuestOnly />,
    children: [
      {
        element: <AuthLayout />,
        children: [
          { path: '/login', element: <LoginPage /> },
          { path: '/register', element: <RegisterPage /> },
        ],
      },
    ],
  },
  {
    element: <RequireAuth />,
    children: [
      {
        element: <AppLayout />,
        children: [
          {
            element: <RequireRole roles={['employee']} />,
            children: [
              { path: '/employee/dashboard', element: <EmployeeDashboard /> },
              { path: '/employee/tickets', element: <MyTickets /> },
              { path: '/employee/tickets/new', element: <CreateTicket /> },
            ],
          },
          {
            element: <RequireRole roles={['agent']} />,
            children: [
              { path: '/agent/queue', element: <AgentQueue /> },
              { path: '/agent/tickets', element: <AssignedTickets /> },
              { path: '/agent/unassigned', element: <UnassignedQueue /> },
              { path: '/agent/help', element: <KnowledgeBase /> },
            ],
          },
          {
            element: <RequireRole roles={['admin']} />,
            children: [
              { path: '/admin/dashboard', element: <AdminDashboard /> },
              { path: '/admin/tickets', element: <AllTickets /> },
              { path: '/admin/agents', element: <AgentsPage /> },
              { path: '/admin/users', element: <UsersPage /> },
              { path: '/admin/categories', element: <CategoriesPage /> },
              { path: '/admin/sla', element: <SlaMonitor /> },
              { path: '/admin/reports', element: <ReportsPage /> },
              { path: '/admin/settings', element: <SettingsPage /> },
            ],
          },
          // Role-checked by the API: the server decides who may see each ticket.
          { path: '/tickets/:id', element: <TicketDetailPage /> },
          { path: '/notifications', element: <NotificationsPage /> },
          { path: '/profile', element: <ProfilePage /> },
        ],
      },
    ],
  },
  { path: '*', element: <NotFound /> },
]);
