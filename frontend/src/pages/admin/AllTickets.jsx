import AssignControl from '../../features/tickets/AssignControl.jsx';
import TicketListPage from '../../features/tickets/TicketListPage.jsx';

export default function AllTickets() {
  return (
    <TicketListPage
      title="All tickets"
      description="Search, filter and assign every ticket in the service desk."
      columns={['reference', 'subject', 'priority', 'status', 'sla', 'requester', 'assignee', 'created', 'actions']}
      filters={['status', 'priority', 'category', 'assignee', 'sla', 'sort']}
      renderActions={(ticket) =>
        ['Resolved', 'Closed'].includes(ticket.status) ? null : (
          <div className="w-56">
            <AssignControl ticket={ticket} compact />
          </div>
        )
      }
    />
  );
}
