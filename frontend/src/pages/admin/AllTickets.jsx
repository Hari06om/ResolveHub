import AssignControl from '../../features/tickets/AssignControl.jsx';
import TicketListPage from '../../features/tickets/TicketListPage.jsx';

export default function AllTickets() {
  return (
    <TicketListPage
      title="All tickets"
      description="Search, filter and assign every ticket in the service desk. The agent count in brackets is their active workload."
      columns={['reference', 'subject', 'priority', 'status', 'sla', 'requester', 'actions']}
      filters={['status', 'priority', 'category', 'assignee', 'sla', 'sort']}
      actionsLabel="Assigned agent"
      renderActions={(ticket) =>
        ['Resolved', 'Closed'].includes(ticket.status) ? (
          <span className="text-sm whitespace-nowrap text-slate-500">{ticket.assignedTo?.name ?? '—'}</span>
        ) : (
          <AssignControl ticket={ticket} compact />
        )
      }
    />
  );
}
