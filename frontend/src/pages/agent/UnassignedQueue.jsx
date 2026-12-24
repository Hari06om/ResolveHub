import { Hand, Inbox } from 'lucide-react';
import Button from '../../components/common/Button.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import TicketListPage from '../../features/tickets/TicketListPage.jsx';
import { useClaimTicket } from '../../hooks/queries.js';
import { getErrorMessage } from '../../utils/errors.js';

export default function UnassignedQueue() {
  const toast = useToast();
  const claim = useClaimTicket();

  const onClaim = async (ticket) => {
    try {
      await claim.mutateAsync(ticket._id);
      toast.success(`${ticket.reference} is now assigned to you.`);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  return (
    <TicketListPage
      title="Unassigned queue"
      description="Open tickets nobody has picked up yet. Claim one to take ownership."
      baseParams={{ scope: 'unassigned' }}
      columns={['reference', 'subject', 'priority', 'sla', 'requester', 'created', 'actions']}
      filters={['priority', 'category', 'sort']}
      defaultSort="priority"
      renderActions={(ticket) => (
        <Button size="xs" icon={Hand} onClick={() => onClaim(ticket)} loading={claim.isPending && claim.variables === ticket._id}>
          Claim
        </Button>
      )}
      emptyState={<EmptyState icon={Inbox} title="Nothing waiting" description="Every open ticket has an owner. Nice work, team." />}
    />
  );
}
