import { CircleCheck, Gauge, Inbox, ListTodo, Ticket, Timer, TriangleAlert, Users } from 'lucide-react';
import { LinkButton } from '../../components/common/Button.jsx';
import Card, { CardBody, CardHeader } from '../../components/common/Card.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import StatCard from '../../components/dashboard/StatCard.jsx';
import { CategoryBarChart, DonutChart } from '../../components/dashboard/charts.jsx';
import PageContainer, { PageHeader } from '../../components/layout/PageContainer.jsx';
import TicketTable from '../../components/tickets/TicketTable.jsx';
import { AgentWorkloadTable } from '../../features/users/AgentWorkloadTable.jsx';
import { useDashboard } from '../../hooks/queries.js';
import { PRIORITY_CHART_COLORS, STATUS_CHART_COLORS } from '../../utils/constants.js';
import { formatHours, formatPercent } from '../../utils/format.js';

export default function AdminDashboard() {
  const { data, isLoading, error, refetch } = useDashboard('admin');
  const counts = data?.counts;

  if (error) {
    return (
      <PageContainer>
        <PageHeader title="Service Desk Overview" />
        <Card>
          <ErrorState error={error} onRetry={refetch} />
        </Card>
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <PageHeader
        title="Service Desk Overview"
        description="Monitor incident volume and team performance. Figures refresh every minute."
        actions={
          <>
            <LinkButton to="/admin/tickets" variant="secondary" icon={Ticket}>
              View all tickets
            </LinkButton>
            <LinkButton to="/admin/agents" variant="secondary" icon={Users}>
              Manage agents
            </LinkButton>
            <LinkButton to="/admin/sla?state=breached" icon={Timer}>
              Review SLA breaches
            </LinkButton>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-5">
        <StatCard label="Total tickets" value={counts?.total} icon={Ticket} tone="neutral" helper="All time" loading={isLoading} to="/admin/tickets" />
        <StatCard label="Open" value={counts?.active} icon={ListTodo} tone="primary" helper="Not yet resolved" loading={isLoading} to="/admin/tickets?status=In+Progress" />
        <StatCard label="Unassigned" value={counts?.unassigned} icon={Inbox} tone="violet" helper="Need an owner" loading={isLoading} to="/admin/tickets?assignedTo=unassigned" />
        <StatCard label="Overdue" value={counts?.overdue} icon={TriangleAlert} tone="danger" helper={`${counts?.dueSoon ?? 0} more due soon`} loading={isLoading} emphasize to="/admin/sla?state=breached" />
        <StatCard label="Resolved" value={counts?.resolved} icon={CircleCheck} tone="success" helper="Resolved or closed" loading={isLoading} to="/admin/tickets?status=Resolved" />
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div className="card flex items-center gap-4 p-5">
          <span className="flex size-11 items-center justify-center rounded-xl bg-primary-soft text-primary">
            <Gauge className="size-5" aria-hidden />
          </span>
          <div>
            <p className="text-sm text-slate-500">Average resolution time</p>
            <p className="text-xl font-semibold text-navy">{isLoading ? '…' : formatHours(data?.avgResolutionHours)}</p>
          </div>
        </div>
        <div className="card flex items-center gap-4 p-5">
          <span className="flex size-11 items-center justify-center rounded-xl bg-green-50 text-success">
            <CircleCheck className="size-5" aria-hidden />
          </span>
          <div>
            <p className="text-sm text-slate-500">Resolution SLA compliance</p>
            <p className="text-xl font-semibold text-navy">{isLoading ? '…' : formatPercent(data?.slaCompliance)}</p>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader title="Ticket volume by status" description="All tickets, current status" />
          <CardBody>{!isLoading && <CategoryBarChart data={data.byStatus} xKey="status" colors={STATUS_CHART_COLORS} />}</CardBody>
        </Card>
        <Card className="lg:col-span-2">
          <CardHeader title="Priority distribution" description="Active tickets only" />
          <CardBody>{!isLoading && <DonutChart data={data.byPriority} nameKey="priority" colors={PRIORITY_CHART_COLORS} />}</CardBody>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 2xl:grid-cols-2">
        <Card className="overflow-hidden">
          <CardHeader
            title="Agent workload"
            description="Active = Open, Assigned, In Progress or On Hold"
            action={
              <LinkButton to="/admin/agents" size="sm" variant="ghost">
                Manage
              </LinkButton>
            }
          />
          <AgentWorkloadTable agents={data?.agentWorkload} isLoading={isLoading} />
        </Card>
        <Card className="overflow-hidden">
          <CardHeader
            title="Latest tickets"
            action={
              <LinkButton to="/admin/tickets" size="sm" variant="ghost">
                View all
              </LinkButton>
            }
          />
          <TicketTable tickets={data?.recent} isLoading={isLoading} columns={['reference', 'subject', 'status']} />
        </Card>
      </div>
    </PageContainer>
  );
}
