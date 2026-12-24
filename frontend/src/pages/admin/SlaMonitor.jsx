import { CircleCheck, Hourglass, MessageSquareWarning, TriangleAlert, X } from 'lucide-react';
import { useSearchParams } from 'react-router';
import Button from '../../components/common/Button.jsx';
import Card from '../../components/common/Card.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import Select from '../../components/common/Select.jsx';
import { SkeletonRows } from '../../components/common/Skeleton.jsx';
import StatCard from '../../components/dashboard/StatCard.jsx';
import PageContainer, { PageHeader } from '../../components/layout/PageContainer.jsx';
import PriorityBadge from '../../components/tickets/PriorityBadge.jsx';
import SlaBadge from '../../components/tickets/SlaBadge.jsx';
import StatusBadge from '../../components/tickets/StatusBadge.jsx';
import { useAgents, useSlaMonitor } from '../../hooks/queries.js';
import { useNavigate } from 'react-router';
import { PRIORITIES } from '../../utils/constants.js';
import { formatDateTime, formatHours } from '../../utils/format.js';

const STATE_OPTIONS = [
  { value: 'breached', label: 'Breached' },
  { value: 'due_soon', label: 'Due soon' },
  { value: 'on_track', label: 'On track' },
];

export default function SlaMonitor() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const filters = {
    priority: searchParams.get('priority') || '',
    agent: searchParams.get('agent') || '',
    state: searchParams.get('state') || '',
    page: Number(searchParams.get('page')) || 1,
    limit: 15,
  };
  const { data, isLoading, error, refetch } = useSlaMonitor(filters);
  const { data: agents } = useAgents();

  const set = (key, value) =>
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (value) next.set(key, value);
        else next.delete(key);
        if (key !== 'page') next.delete('page');
        return next;
      },
      { replace: true },
    );

  const summary = data?.summary;
  const hasFilters = filters.priority || filters.agent || filters.state;

  return (
    <PageContainer>
      <PageHeader
        title="SLA Monitor"
        description="Live response and resolution deadlines for every active ticket. Refreshes every minute."
      />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard label="Resolution breached" value={summary?.breached} icon={TriangleAlert} tone="danger" emphasize loading={isLoading} helper="Past resolution deadline" />
        <StatCard label="Due soon" value={summary?.due_soon} icon={Hourglass} tone="warning" loading={isLoading} helper="Final 25% of the SLA window" />
        <StatCard label="On track" value={summary?.on_track} icon={CircleCheck} tone="success" loading={isLoading} helper={`of ${summary?.total ?? 0} active tickets`} />
        <StatCard label="Response breached" value={summary?.responseBreached} icon={MessageSquareWarning} tone="neutral" loading={isLoading} helper="No first response in time" />
      </div>

      {data?.targets && (
        <div className="mt-4 flex flex-wrap gap-2 text-xs text-slate-600">
          <span className="font-medium text-slate-500">Targets (response / resolution):</span>
          {PRIORITIES.map((p) => (
            <span key={p} className="rounded-md bg-white px-2 py-1 ring-1 ring-slate-200">
              {p}: {formatHours(data.targets[p].responseHours)} / {formatHours(data.targets[p].resolutionHours)}
            </span>
          ))}
        </div>
      )}

      <Card className="mt-6 overflow-hidden">
        <div className="grid grid-cols-2 gap-2 border-b border-slate-100 p-4 sm:flex sm:flex-wrap">
          <Select aria-label="Filter by SLA state" size="sm" className="sm:w-40" placeholder="Any state" options={STATE_OPTIONS} value={filters.state} onChange={(e) => set('state', e.target.value)} />
          <Select aria-label="Filter by priority" size="sm" className="sm:w-40" placeholder="All priorities" options={PRIORITIES} value={filters.priority} onChange={(e) => set('priority', e.target.value)} />
          <Select
            aria-label="Filter by agent"
            size="sm"
            className="sm:w-48"
            placeholder="All agents"
            options={[{ value: 'unassigned', label: 'Unassigned' }, ...(agents?.items ?? []).map((a) => ({ value: a._id, label: a.name }))]}
            value={filters.agent}
            onChange={(e) => set('agent', e.target.value)}
          />
          {hasFilters && (
            <Button variant="ghost" size="sm" icon={X} onClick={() => setSearchParams({}, { replace: true })}>
              Clear
            </Button>
          )}
        </div>

        {isLoading ? (
          <SkeletonRows />
        ) : error ? (
          <ErrorState error={error} onRetry={refetch} />
        ) : !data.items.length ? (
          <EmptyState icon={CircleCheck} title={hasFilters ? 'No tickets match these filters' : 'No active tickets'} description="Nothing needs attention right now." />
        ) : (
          <div className="scrollbar-thin overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-100 text-sm">
              <thead className="bg-slate-50/70 text-left text-[11px] font-semibold tracking-wide whitespace-nowrap text-slate-500 uppercase">
                <tr>
                  <th className="px-5 py-2.5">Ticket</th>
                  <th className="px-4 py-2.5">Priority</th>
                  <th className="hidden px-4 py-2.5 2xl:table-cell">Status</th>
                  <th className="px-4 py-2.5">Agent</th>
                  <th className="px-4 py-2.5">Response deadline</th>
                  <th className="px-5 py-2.5">Resolution deadline</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.items.map((t) => (
                  <tr key={t._id} onClick={() => navigate(`/tickets/${t._id}`)} className="cursor-pointer hover:bg-slate-50/80">
                    <td className="max-w-xs px-5 py-3">
                      <span className="font-mono text-xs font-semibold text-primary">{t.reference}</span>
                      <p className="truncate font-medium text-navy">{t.title}</p>
                    </td>
                    <td className="px-4 py-3">
                      <PriorityBadge priority={t.priority} />
                    </td>
                    <td className="hidden px-4 py-3 2xl:table-cell">
                      <StatusBadge status={t.status} />
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-slate-600">{t.assignedTo?.name ?? <span className="text-slate-400 italic">Unassigned</span>}</td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <SlaBadge clock={t.sla.response} createdAt={t.createdAt} />
                      <p className="mt-1 text-xs text-slate-500">{formatDateTime(t.responseDeadline)}</p>
                    </td>
                    <td className="px-5 py-3 whitespace-nowrap">
                      <SlaBadge clock={t.sla.resolution} createdAt={t.createdAt} />
                      <p className="mt-1 text-xs text-slate-500">{formatDateTime(t.resolutionDeadline)}</p>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Pagination pagination={data?.pagination} onPageChange={(p) => set('page', String(p))} />
      </Card>
    </PageContainer>
  );
}
