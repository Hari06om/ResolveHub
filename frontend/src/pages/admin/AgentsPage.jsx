import { Power, UserPlus, Users } from 'lucide-react';
import { useState } from 'react';
import Avatar from '../../components/common/Avatar.jsx';
import Button, { LinkButton } from '../../components/common/Button.jsx';
import Card from '../../components/common/Card.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import { SkeletonRows } from '../../components/common/Skeleton.jsx';
import Switch from '../../components/common/Switch.jsx';
import PageContainer, { PageHeader } from '../../components/layout/PageContainer.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { AvailabilityBadge } from '../../features/users/AgentWorkloadTable.jsx';
import UserFormModal from '../../features/users/UserFormModal.jsx';
import { useAgents, useSaveUser } from '../../hooks/queries.js';
import { getErrorMessage } from '../../utils/errors.js';
import { formatRelative } from '../../utils/format.js';

export default function AgentsPage() {
  const toast = useToast();
  const { data, isLoading, error, refetch } = useAgents();
  const save = useSaveUser();
  const [creating, setCreating] = useState(false);
  const [confirm, setConfirm] = useState(null);

  const agents = data?.items ?? [];

  const update = async (agent, payload, message) => {
    try {
      await save.mutateAsync({ id: agent._id, ...payload });
      toast.success(message);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setConfirm(null);
    }
  };

  return (
    <PageContainer>
      <PageHeader
        title="Agents"
        description="Support agents, their current workload and availability for auto-assignment."
        actions={
          <Button icon={UserPlus} onClick={() => setCreating(true)}>
            Add agent
          </Button>
        }
      />

      <Card className="overflow-hidden">
        {isLoading ? (
          <SkeletonRows rows={4} />
        ) : error ? (
          <ErrorState error={error} onRetry={refetch} />
        ) : agents.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No agents yet"
            description="Add your first support agent to start assigning tickets."
            action={
              <Button icon={UserPlus} onClick={() => setCreating(true)}>
                Add agent
              </Button>
            }
          />
        ) : (
          <div className="scrollbar-thin overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-100 text-sm">
              <thead className="bg-slate-50/70 text-left text-[11px] font-semibold tracking-wide whitespace-nowrap text-slate-500 uppercase">
                <tr>
                  <th className="px-5 py-2.5">Agent</th>
                  <th className="px-4 py-2.5">Open tickets</th>
                  <th className="px-4 py-2.5">Resolved</th>
                  <th className="px-4 py-2.5">Status</th>
                  <th className="px-4 py-2.5">Accepting new work</th>
                  <th className="px-5 py-2.5 text-right">Account</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {agents.map((agent) => (
                  <tr key={agent._id} className={agent.isActive ? undefined : 'bg-slate-50/60'}>
                    <td className="px-5 py-3">
                      <span className="flex items-center gap-3">
                        <Avatar name={agent.name} size="sm" />
                        <span className="min-w-0">
                          <span className="block font-medium text-navy">{agent.name}</span>
                          <span className="block text-xs text-slate-500">
                            {agent.email} · last assigned {agent.lastAssignedAt ? formatRelative(agent.lastAssignedAt) : 'never'}
                          </span>
                        </span>
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <LinkButton to={`/admin/tickets?assignedTo=${agent._id}`} variant="ghost" size="xs" className="font-semibold tabular-nums">
                        {agent.activeTickets}
                      </LinkButton>
                    </td>
                    <td className="px-4 py-3 text-slate-600 tabular-nums">{agent.resolvedTickets}</td>
                    <td className="px-4 py-3">
                      <AvailabilityBadge agent={agent} />
                    </td>
                    <td className="px-4 py-3">
                      <Switch
                        id={`available-${agent._id}`}
                        checked={agent.isAvailable}
                        disabled={!agent.isActive || save.isPending}
                        onChange={(value) => update(agent, { isAvailable: value }, `${agent.name} is now ${value ? 'available' : 'away'}.`)}
                        label={<span className="sr-only">Toggle availability for {agent.name}</span>}
                      />
                    </td>
                    <td className="px-5 py-3 text-right">
                      <Button
                        size="xs"
                        variant={agent.isActive ? 'danger-soft' : 'secondary'}
                        icon={Power}
                        onClick={() => setConfirm(agent)}
                      >
                        {agent.isActive ? 'Deactivate' : 'Activate'}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {creating && <UserFormModal open onClose={() => setCreating(false)} defaultRole="agent" lockRole />}

      <ConfirmDialog
        open={Boolean(confirm)}
        onClose={() => setConfirm(null)}
        loading={save.isPending}
        tone={confirm?.isActive ? 'danger' : 'primary'}
        title={confirm?.isActive ? `Deactivate ${confirm?.name}?` : `Activate ${confirm?.name}?`}
        confirmLabel={confirm?.isActive ? 'Deactivate' : 'Activate'}
        onConfirm={() =>
          update(confirm, { isActive: !confirm.isActive }, confirm.isActive ? `${confirm.name} has been deactivated.` : `${confirm.name} has been reactivated.`)
        }
        message={
          confirm?.isActive
            ? 'They will be signed out immediately and will no longer receive auto-assigned tickets.'
            : 'They will be able to sign in and receive assignments again.'
        }
      >
        {confirm?.isActive && confirm.activeTickets > 0 && (
          <p className="rounded-lg bg-amber-50 px-3 py-2 font-medium text-amber-900">
            {confirm.name} still has {confirm.activeTickets} active ticket{confirm.activeTickets === 1 ? '' : 's'}. Reassign them from All Tickets.
          </p>
        )}
      </ConfirmDialog>
    </PageContainer>
  );
}
