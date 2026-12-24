import { Lightbulb } from 'lucide-react';
import { useNavigate } from 'react-router';
import Card, { CardBody } from '../../components/common/Card.jsx';
import PageContainer, { PageHeader } from '../../components/layout/PageContainer.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import TicketForm from '../../features/tickets/TicketForm.jsx';
import { useCreateTicket } from '../../hooks/queries.js';

const TIPS = [
  'Include exact error messages or a screenshot.',
  'Say when it started and what changed recently.',
  'Mention who else is affected — it helps us prioritise.',
  'List what you already tried (restart, other network…).',
];

export default function CreateTicket() {
  const navigate = useNavigate();
  const toast = useToast();
  const createTicket = useCreateTicket();

  const submit = async (formData) => {
    const { ticket } = await createTicket.mutateAsync(formData);
    toast.success(
      ticket.assignedTo ? `${ticket.reference} created and assigned to ${ticket.assignedTo.name}.` : `${ticket.reference} created. An agent will pick it up shortly.`,
      { title: 'Ticket submitted' },
    );
    navigate(`/tickets/${ticket._id}`);
  };

  return (
    <PageContainer>
      <PageHeader title="Create a ticket" description="Tell us what is wrong and we will route it to the right agent." />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <Card>
          <CardBody className="p-5 sm:p-6">
            <TicketForm onSubmit={submit} submitting={createTicket.isPending} onCancel={() => navigate('/employee/tickets')} />
          </CardBody>
        </Card>
        <aside>
          <Card className="bg-primary-soft/40">
            <CardBody>
              <p className="flex items-center gap-2 text-sm font-semibold text-navy">
                <Lightbulb className="size-4 text-primary" aria-hidden /> Tips for a faster fix
              </p>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-slate-600">
                {TIPS.map((tip) => (
                  <li key={tip}>{tip}</li>
                ))}
              </ul>
            </CardBody>
          </Card>
        </aside>
      </div>
    </PageContainer>
  );
}
