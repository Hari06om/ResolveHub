import { Plus, Ticket } from 'lucide-react';
import { LinkButton } from '../../components/common/Button.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import TicketListPage from '../../features/tickets/TicketListPage.jsx';

export default function MyTickets() {
  const createButton = (
    <LinkButton to="/employee/tickets/new" icon={Plus}>
Create ticket
</LinkButton>
  );
  return (
    <TicketListPage
      title="My tickets"
      description="Every request you have raised with the service desk."
      actions={createButton}
      columns={['reference', 'subject', 'priority', 'status', 'assignee', 'created', 'updated']}
      filters={['status', 'priority', 'category', 'sort']}
      emptyState={<EmptyState icon={Ticket} title="No tickets yet" description="Raise a ticket whenever you need help from IT." action={createButton} />}
    />
  );
}
