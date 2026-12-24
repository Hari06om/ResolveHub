import { ArrowRight, CircleCheck, Clock, Hourglass, PauseCircle, Plus, Ticket } from 'lucide-react';
import { Link } from 'react-router';
import { LinkButton } from '../../components/common/Button.jsx';
import Card, { CardHeader } from '../../components/common/Card.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import StatCard from '../../components/dashboard/StatCard.jsx';
import PageContainer, { PageHeader } from '../../components/layout/PageContainer.jsx';
import TicketTable from '../../components/tickets/TicketTable.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useDashboard } from '../../hooks/queries.js';
import { firstName, greeting } from '../../utils/format.js';

const STEPS = [
  { title: 'Raise a ticket', text: 'Describe the problem, pick a category and priority.' },
  { title: 'Automatic assignment', text: 'The least-busy available agent picks it up.' },
  { title: 'Track and reply', text: 'Follow progress and chat with support on the ticket.' },
  { title: 'Confirm the fix', text: 'Close the ticket once it works, or reopen it.' },
];

export default function EmployeeDashboard() {
  const { user } = useAuth();
  const { data, isLoading, error, refetch } = useDashboard('employee');
  const counts = data?.counts;

  return (
    <PageContainer>
      <PageHeader
        title={`${greeting()}, ${firstName(user.name)}`}
        description="Here is an overview of your IT requests."
        actions={
          <LinkButton to="/employee/tickets/new" icon={Plus}>
Create ticket
</LinkButton>
        }
      />

      {error ? (
        <Card>
          <ErrorState error={error} onRetry={refetch} />
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
            <StatCard label="Awaiting support" value={counts?.awaiting} icon={Hourglass} tone="violet" helper="Open or assigned" loading={isLoading} to="/employee/tickets?status=Open" />
            <StatCard label="In progress" value={counts?.inProgress} icon={Clock} tone="primary" helper="Being worked on" loading={isLoading} to="/employee/tickets?status=In+Progress" />
            <StatCard label="On hold" value={counts?.onHold} icon={PauseCircle} tone="warning" helper="Waiting on information" loading={isLoading} to="/employee/tickets?status=On+Hold" />
            <StatCard label="Resolved" value={counts?.resolved} icon={CircleCheck} tone="success" helper="Resolved or closed" loading={isLoading} to="/employee/tickets?status=Resolved" />
          </div>

          <div className="mt-6 grid gap-6 2xl:grid-cols-[minmax(0,1fr)_320px]">
            <Card className="overflow-hidden">
              <CardHeader
                title="Recent tickets"
                description="Your latest requests and their current status."
                action={
                  <Link to="/employee/tickets" className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
                    View all <ArrowRight className="size-4" />
                  </Link>
                }
              />
              <TicketTable
                tickets={data?.recent}
                isLoading={isLoading}
                columns={['reference', 'subject', 'priority', 'status', 'updated']}
                emptyState={
                  <EmptyState
                    icon={Ticket}
                    title="You have not raised any tickets yet"
                    description="When something is not working, create a ticket and the service desk will pick it up."
                    action={
                      <LinkButton to="/employee/tickets/new" icon={Plus}>
Create your first ticket
</LinkButton>
                    }
                  />
                }
              />
            </Card>

            <Card>
              <CardHeader title="How it works" />
              <ol className="space-y-4 px-5 py-4">
                {STEPS.map((step, index) => (
                  <li key={step.title} className="flex gap-3">
                    <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary-soft text-xs font-semibold text-primary">{index + 1}</span>
                    <div>
                      <p className="text-sm font-medium text-navy">{step.title}</p>
                      <p className="text-sm text-slate-500">{step.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </Card>
          </div>
        </>
      )}
    </PageContainer>
  );
}
