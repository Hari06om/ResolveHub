import clsx from 'clsx';
import { CalendarRange, CircleCheck, Download, Gauge, Inbox, MessageSquare, TriangleAlert } from 'lucide-react';
import { useState } from 'react';
import Button from '../../components/common/Button.jsx';
import Card, { CardBody, CardHeader } from '../../components/common/Card.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import FormField from '../../components/common/FormField.jsx';
import Input from '../../components/common/Input.jsx';
import { PageLoader } from '../../components/common/Spinner.jsx';
import StatCard from '../../components/dashboard/StatCard.jsx';
import { CategoryBarChart, HorizontalBarChart, TrendChart } from '../../components/dashboard/charts.jsx';
import PageContainer, { PageHeader } from '../../components/layout/PageContainer.jsx';
import PriorityBadge from '../../components/tickets/PriorityBadge.jsx';
import { useReport } from '../../hooks/queries.js';
import { PRIORITY_CHART_COLORS } from '../../utils/constants.js';
import { formatHours, formatPercent } from '../../utils/format.js';

const DAY = 24 * 60 * 60 * 1000;
const isoDay = (date) => date.toISOString().slice(0, 10);
const rangeFor = (days) => ({ from: isoDay(new Date(Date.now() - (days - 1) * DAY)), to: isoDay(new Date()) });
const PRESETS = [7, 30, 90];
const formatDay = (iso) => new Date(`${iso}T00:00:00Z`).toLocaleDateString(undefined, { dateStyle: 'medium', timeZone: 'UTC' });

function downloadCsv(report) {
  const rows = [['date', 'created', 'resolved', 'avg_resolution_hours'], ...report.daily.map((d) => [d.date, d.created, d.resolved, d.avgResolutionHours ?? ''])];
  const blob = new Blob([rows.map((r) => r.join(',')).join('\n')], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `resolvehub-report-${report.range.from}-to-${report.range.to}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

function ComplianceBar({ value }) {
  if (value === null || value === undefined) return <span className="text-slate-400">—</span>;
  return (
    <span className="flex items-center gap-2">
      <span className="h-1.5 w-20 overflow-hidden rounded-full bg-slate-100">
        <span className={clsx('block h-full rounded-full', value >= 90 ? 'bg-success' : value >= 70 ? 'bg-amber-500' : 'bg-danger')} style={{ width: `${value}%` }} />
      </span>
      <span className="tabular-nums">{value}%</span>
    </span>
  );
}

export default function ReportsPage() {
  const [range, setRange] = useState(() => rangeFor(30));
  const [draft, setDraft] = useState(range);
  const [rangeError, setRangeError] = useState('');
  const { data, isLoading, isFetching, error, refetch } = useReport(range);

  const applyDraft = (event) => {
    event.preventDefault();
    if (!draft.from || !draft.to) return setRangeError('Choose both dates.');
    if (draft.from > draft.to) return setRangeError('"From" must be on or before "To".');
    setRangeError('');
    setRange(draft);
  };
  const applyPreset = (days) => {
    const next = rangeFor(days);
    setDraft(next);
    setRange(next);
    setRangeError('');
  };

  return (
    <PageContainer>
      <PageHeader
        title="Reports"
        description="Ticket volume, resolution trend, agent workload and SLA compliance."
        actions={
          data && (
            <Button variant="secondary" icon={Download} onClick={() => downloadCsv(data)}>
              Export CSV
            </Button>
          )
        }
      />

      <Card className="mb-6">
        <CardBody>
          <form onSubmit={applyDraft} className="flex flex-col gap-4 lg:flex-row lg:items-end">
            <div className="flex flex-wrap gap-2">
              {PRESETS.map((days) => (
                <Button key={days} variant="secondary" size="sm" onClick={() => applyPreset(days)}>
                  Last {days} days
                </Button>
              ))}
            </div>
            <div className="grid flex-1 grid-cols-2 gap-3 sm:flex sm:items-end lg:justify-end">
              <FormField label="From" className="sm:w-44">
                <Input type="date" value={draft.from} max={draft.to} onChange={(e) => setDraft((d) => ({ ...d, from: e.target.value }))} />
              </FormField>
              <FormField label="To" className="sm:w-44">
                <Input type="date" value={draft.to} min={draft.from} onChange={(e) => setDraft((d) => ({ ...d, to: e.target.value }))} />
              </FormField>
              <Button type="submit" className="col-span-2" loading={isFetching}>
                Apply
              </Button>
            </div>
          </form>
          {rangeError && <p className="mt-2 text-sm font-medium text-danger">{rangeError}</p>}
          {data && (
            <p className="mt-4 flex items-center gap-2 rounded-lg bg-primary-soft px-3 py-2 text-sm text-blue-900">
              <CalendarRange className="size-4 text-primary" aria-hidden />
              Showing <strong>{formatDay(data.range.from)}</strong> – <strong>{formatDay(data.range.to)}</strong> ({data.range.days} days, {data.range.timezone})
            </p>
          )}
        </CardBody>
      </Card>

      {isLoading ? (
        <PageLoader label="Building report…" />
      ) : error ? (
        <Card>
          <ErrorState error={error} onRetry={refetch} />
        </Card>
      ) : (
        <div className={clsx('space-y-6 transition-opacity', isFetching && 'opacity-60')}>
          <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-5">
            <StatCard label="Tickets created" value={data.summary.created} icon={Inbox} tone="primary" />
            <StatCard label="Tickets resolved" value={data.summary.resolved} icon={CircleCheck} tone="success" />
            <StatCard label="Avg. resolution" value={formatHours(data.summary.avgResolutionHours)} icon={Gauge} tone="neutral" helper="Resolved in range" />
            <StatCard label="Resolution SLA met" value={formatPercent(data.summary.slaCompliance)} icon={CircleCheck} tone="success" helper={`Response SLA: ${formatPercent(data.summary.responseCompliance)}`} />
            <StatCard label="Breached right now" value={data.summary.breachedNow} icon={TriangleAlert} tone="danger" emphasize helper="Active, past deadline" />
          </div>

          <Card>
            <CardHeader title="Ticket volume" description="Tickets created vs. resolved per day" icon={MessageSquare} />
            <CardBody>
              <TrendChart
                data={data.daily}
                series={[
                  { key: 'created', name: 'Created', color: '#2563eb' },
                  { key: 'resolved', name: 'Resolved', color: '#16a34a' },
                ]}
              />
            </CardBody>
          </Card>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader title="Resolution trend" description="Average hours to resolve, by resolution date" icon={Gauge} />
              <CardBody>
                <TrendChart data={data.daily} series={[{ key: 'avgResolutionHours', name: 'Avg. hours', color: '#7c3aed' }]} valueSuffix=" h" height={240} />
              </CardBody>
            </Card>
            <Card>
              <CardHeader title="Created by priority" description="Tickets created in range" />
              <CardBody>
                <CategoryBarChart data={data.byPriority} xKey="priority" colors={PRIORITY_CHART_COLORS} height={240} />
              </CardBody>
            </Card>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card className="overflow-hidden">
              <CardHeader title="Workload per agent" description="Resolved in range; active is current" />
              <div className="scrollbar-thin overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-100 text-sm">
                  <thead className="bg-slate-50/70 text-left text-[11px] font-semibold tracking-wide whitespace-nowrap text-slate-500 uppercase">
                    <tr>
                      <th className="px-5 py-2.5">Agent</th>
                      <th className="px-4 py-2.5">Active</th>
                      <th className="px-4 py-2.5">Resolved</th>
                      <th className="px-4 py-2.5">Avg. time</th>
                      <th className="px-5 py-2.5">SLA met</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.agents.map((a) => (
                      <tr key={a._id}>
                        <td className="px-5 py-3 font-medium text-navy">
                          {a.name}
                          {!a.isActive && <span className="ml-2 text-xs font-normal text-slate-400">(deactivated)</span>}
                        </td>
                        <td className="px-4 py-3 tabular-nums">{a.activeTickets}</td>
                        <td className="px-4 py-3 tabular-nums">{a.resolved}</td>
                        <td className="px-4 py-3 whitespace-nowrap">{formatHours(a.avgResolutionHours)}</td>
                        <td className="px-5 py-3">
                          <ComplianceBar value={a.slaCompliance} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
            <Card className="overflow-hidden">
              <CardHeader title="SLA compliance by priority" description="Tickets resolved in range" />
              <table className="min-w-full divide-y divide-slate-100 text-sm">
                <thead className="bg-slate-50/70 text-left text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
                  <tr>
                    <th className="px-5 py-2.5">Priority</th>
                    <th className="px-4 py-2.5">Resolved</th>
                    <th className="px-4 py-2.5">Avg. time</th>
                    <th className="px-5 py-2.5">Met</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.slaByPriority.map((row) => (
                    <tr key={row.priority}>
                      <td className="px-5 py-3">
                        <PriorityBadge priority={row.priority} />
                      </td>
                      <td className="px-4 py-3 tabular-nums">{row.resolved}</td>
                      <td className="px-4 py-3 whitespace-nowrap">{formatHours(row.avgResolutionHours)}</td>
                      <td className="px-5 py-3">
                        <ComplianceBar value={row.compliance} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
          </div>

          <Card>
            <CardHeader title="Tickets by category" description="Tickets created in range" />
            <CardBody>
              <HorizontalBarChart data={data.byCategory} />
            </CardBody>
          </Card>
        </div>
      )}
    </PageContainer>
  );
}
