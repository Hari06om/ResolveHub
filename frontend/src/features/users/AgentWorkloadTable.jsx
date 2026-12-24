import clsx from 'clsx';
import Avatar from '../../components/common/Avatar.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import { SkeletonRows } from '../../components/common/Skeleton.jsx';
import { Users } from 'lucide-react';

export function AvailabilityBadge({ agent }) {
  if (!agent.isActive) return <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-500">Deactivated</span>;
  return (
    <span className={clsx('inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium', agent.isAvailable ? 'bg-green-50 text-green-700' : 'bg-amber-50 text-amber-800')}>
      <span className={clsx('size-1.5 rounded-full', agent.isAvailable ? 'bg-green-600' : 'bg-amber-500')} aria-hidden />
      {agent.isAvailable ? 'Available' : 'Away'}
    </span>
  );
}

/** Active tickets per agent with a proportional bar. */
export function AgentWorkloadTable({ agents, isLoading }) {
  if (isLoading) return <SkeletonRows rows={3} />;
  if (!agents?.length) return <EmptyState icon={Users} title="No support agents yet" description="Provision agents from the Agents page." compact />;
  const max = Math.max(1, ...agents.map((a) => a.activeTickets));
  return (
    <div className="scrollbar-thin overflow-x-auto">
      <table className="min-w-full divide-y divide-slate-100 text-sm">
        <thead className="bg-slate-50/70 text-left text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
          <tr>
            <th className="px-5 py-2.5">Agent</th>
            <th className="px-4 py-2.5">Active tickets</th>
            <th className="px-4 py-2.5">Resolved</th>
            <th className="px-5 py-2.5">Availability</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {agents.map((agent) => (
            <tr key={agent._id}>
              <td className="px-5 py-3">
                <span className="flex items-center gap-2.5">
                  <Avatar name={agent.name} size="sm" />
                  <span className="font-medium text-navy">{agent.name}</span>
                </span>
              </td>
              <td className="px-4 py-3">
                <span className="flex items-center gap-2">
                  <span className="w-6 text-right font-semibold text-navy tabular-nums">{String(agent.activeTickets).padStart(2, '0')}</span>
                  <span className="h-1.5 w-24 overflow-hidden rounded-full bg-slate-100">
                    <span className="block h-full rounded-full bg-primary" style={{ width: `${(agent.activeTickets / max) * 100}%` }} />
                  </span>
                </span>
              </td>
              <td className="px-4 py-3 text-slate-600 tabular-nums">{agent.resolvedTickets}</td>
              <td className="px-5 py-3">
                <AvailabilityBadge agent={agent} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
