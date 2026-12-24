import { MessageSquareReply } from 'lucide-react';
import { LinkButton } from '../../components/common/Button.jsx';
import TicketListPage from '../../features/tickets/TicketListPage.jsx';
import QuickStatusSelect from '../../features/tickets/QuickStatusSelect.jsx';

export default function AssignedTickets() {
  return (
    <TicketListPage
      title="Assigned tickets"
      description="Every ticket assigned to you, including resolved and closed history."
      columns={['reference', 'subject', 'priority', 'status', 'sla', 'requester', 'updated', 'actions']}
      filters={['status', 'priority', 'category', 'sla', 'sort']}
      defaultSort="deadline"
      renderActions={(ticket) =>
        ['Resolved', 'Closed'].includes(ticket.status) ? null : (
          <>
            <QuickStatusSelect ticket={ticket} />
            <LinkButton to={`/tickets/${ticket._id}#reply`} size="xs" variant="secondary" icon={MessageSquareReply} aria-label={`Reply to ${ticket.reference}`}>
              <span className="hidden 2xl:inline">Reply</span>
            </LinkButton>
          </>
        )
      }
    />
  );
}
