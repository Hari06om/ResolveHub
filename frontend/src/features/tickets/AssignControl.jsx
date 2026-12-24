import { Sparkles, UserCheck } from 'lucide-react';
import { useState } from 'react';
import Button from '../../components/common/Button.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';
import Select from '../../components/common/Select.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { useAgents, useAssignTicket } from '../../hooks/queries.js';
import { getErrorMessage } from '../../utils/errors.js';

/** Admin assignment: pick an agent (with live workload) or auto-assign by workload. */
export default function AssignControl({ ticket, compact = false }) {
  const toast = useToast();
  const { data, isLoading } = useAgents();
  const assign = useAssignTicket();
  const [agentId, setAgentId] = useState('');
  const [confirm, setConfirm] = useState(null);

  const agents = (data?.items ?? []).filter((a) => a.isActive);
  const currentId = ticket.assignedTo?._id;

  const run = async (payload) => {
    try {
      const result = await assign.mutateAsync({ id: ticket._id, ...payload });
      toast.success(`${ticket.reference} assigned to ${result.ticket.assignedTo?.name}.`);
      setAgentId('');
      setConfirm(null);
    } catch (error) {
      toast.error(getErrorMessage(error));
      setConfirm(null);
    }
  };

  const request = (payload) => {
    if (currentId) setConfirm(payload);
    else run(payload);
  };

  if (compact) {
    return (
      <>
        <Select
          aria-label={`Assigned agent for ${ticket.reference}`}
          size="sm"
          className="w-36"
          value={currentId ?? ''}
          disabled={assign.isPending || isLoading}
          onChange={(e) => e.target.value && request({ agentId: e.target.value })}
          options={[
            { value: '', label: 'Unassigned', disabled: Boolean(currentId) },
            ...agents.map((a) => ({ value: a._id, label: `${a.name} (${a.activeTickets})` })),
          ]}
        />
        <ConfirmDialog
          open={Boolean(confirm)}
          onClose={() => setConfirm(null)}
          onConfirm={() => run(confirm)}
          loading={assign.isPending}
          tone="primary"
          title="Reassign ticket?"
          confirmLabel="Reassign"
          message={`${ticket.reference} is currently assigned to ${ticket.assignedTo?.name}. The new agent and the requester will be notified.`}
        />
      </>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <Select
          aria-label={`Assign ${ticket.reference} to an agent`}
          size="sm"
          className="min-w-0 flex-1"
          value={agentId}
          onChange={(e) => setAgentId(e.target.value)}
          placeholder={isLoading ? 'Loading agents…' : currentId ? 'Reassign to…' : 'Choose an agent…'}
          options={agents
            .filter((a) => a._id !== currentId)
            .map((a) => ({ value: a._id, label: `${a.name} · ${a.activeTickets} active${a.isAvailable ? '' : ' (away)'}` }))}
        />
        <Button size="sm" icon={UserCheck} disabled={!agentId} loading={assign.isPending && !!agentId} onClick={() => request({ agentId })}>
          Assign
        </Button>
      </div>
      <Button variant="secondary" size="sm" icon={Sparkles} className="w-full" onClick={() => request({ auto: true })} disabled={assign.isPending}>
        Auto-assign by workload
      </Button>
      <ConfirmDialog
        open={Boolean(confirm)}
        onClose={() => setConfirm(null)}
        onConfirm={() => run(confirm)}
        loading={assign.isPending}
        tone="primary"
        title="Reassign ticket?"
        confirmLabel="Reassign"
        message={`${ticket.reference} is currently assigned to ${ticket.assignedTo?.name}. The new agent and the requester will be notified.`}
      />
    </div>
  );
}
