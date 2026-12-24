import { ArrowRight, CircleCheck, Hourglass, Inbox, ListChecks, MessageSquareReply, TriangleAlert } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import Alert from '../../components/common/Alert.jsx';
import { LinkButton } from '../../components/common/Button.jsx';
import Card, { CardHeader } from '../../components/common/Card.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import Switch from '../../components/common/Switch.jsx';
import StatCard from '../../components/dashboard/StatCard.jsx';
import PageContainer, { PageHeader } from '../../components/layout/PageContainer.jsx';
import TicketTable from '../../components/tickets/TicketTable.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import QuickStatusSelect from '../../features/tickets/QuickStatusSelect.jsx';
import { useDashboard } from '../../hooks/queries.js';
import { authService } from '../../services/index.js';
import { getErrorMessage } from '../../utils/errors.js';

function AvailabilityToggle() {
  const { user, setUser } = useAuth();
  const toast = useToast();
  const [saving, setSaving] = useState(false);

  const toggle = async (value) => {
    setSaving(true);
    try {
      const { user: updated } = await authService.updateProfile({ isAvailable: value });
      setUser(updated);
      toast.success(value ? 'You are available for new assignments.' : 'Auto-assignment paused for you.');
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="card px-4 py-2.5">
      <Switch id="availability" checked={user.isAvailable} onChange={toggle} disabled={saving} label={user.isAvailable ? 'Available' : 'Away'} description="Receive auto-assigned tickets" />
    </div>
  );
}

export default function AgentQueue() {
  const { data, isLoading, error, refetch } = useDashboard('agent');
  const counts = data?.counts;

  return (
    <PageContainer>
      <PageHeader title="My Queue" description="Tickets assigned to you, ordered by SLA deadline." actions={<AvailabilityToggle />} />

      {error ? (
        <Card>
          <ErrorState error={error} onRetry={refetch} />
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
            <StatCard label="Assigned to me" value={counts?.active} icon={ListChecks} tone="primary" helper="Active tickets" loading={isLoading} to="/agent/tickets" />
            <StatCard label="Due soon" value={counts?.dueSoon} icon={Hourglass} tone="warning" helper="Final 25% of SLA window" loading={isLoading} to="/agent/tickets?sla=due_soon" />
            <StatCard label="Overdue" value={counts?.overdue} icon={TriangleAlert} tone="danger" helper="Resolution SLA breached" loading={isLoading} emphasize to="/agent/tickets?sla=breached" />
            <StatCard label="Resolved" value={counts?.resolved} icon={CircleCheck} tone="success" helper="Resolved or closed by you" loading={isLoading} to="/agent/tickets?status=Resolved" />
          </div>

          {counts?.unassigned > 0 && (
            <Alert
              variant="info"
              className="mt-6"
              title={`${counts.unassigned} unassigned ticket${counts.unassigned === 1 ? '' : 's'} waiting`}
              action={
                <LinkButton to="/agent/unassigned" size="sm" variant="secondary" icon={Inbox}>
                  View queue
                </LinkButton>
              }
            >
              Claim a ticket from the unassigned queue if you have capacity.
            </Alert>
          )}

          <Card className="mt-6 overflow-hidden">
            <CardHeader
              title="Work queue"
              description="Quick actions: open · change status · add reply. Internal notes are visible to support staff only."
              action={
                <Link to="/agent/tickets" className="inline-flex items-center gap-1 text-sm font-bold text-ink underline-offset-4 hover:underline">
                  All assigned <ArrowRight className="size-4" />
                </Link>
              }
            />
            <TicketTable
              tickets={data?.queue}
              isLoading={isLoading}
              columns={['reference', 'subject', 'priority', 'status', 'sla', 'requester', 'actions']}
              renderActions={(ticket) => (
                <>
                  <QuickStatusSelect ticket={ticket} />
                  <LinkButton to={`/tickets/${ticket._id}#reply`} size="xs" variant="secondary" icon={MessageSquareReply} aria-label={`Reply to ${ticket.reference}`}>
                    <span className="hidden 2xl:inline">Reply</span>
                  </LinkButton>
                </>
              )}
              emptyState={<EmptyState icon={CircleCheck} title="Your queue is clear" description="New tickets will appear here as they are assigned to you." />}
            />
          </Card>
        </>
      )}
    </PageContainer>
  );
}
