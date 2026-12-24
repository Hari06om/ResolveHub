import clsx from 'clsx';
import { ArrowDown, ArrowUp, ArrowUpDown, Paperclip } from 'lucide-react';
import { Link, useNavigate } from 'react-router';
import Avatar from '../common/Avatar.jsx';
import EmptyState from '../common/EmptyState.jsx';
import ErrorState from '../common/ErrorState.jsx';
import { SkeletonRows } from '../common/Skeleton.jsx';
import { formatDate, formatRelative } from '../../utils/format.js';
import PriorityBadge from './PriorityBadge.jsx';
import SlaBadge from './SlaBadge.jsx';
import StatusBadge from './StatusBadge.jsx';

/** Column key -> sort values it toggles between (first is the default). */
const SORTABLE = {
  created: ['newest', 'oldest'],
  priority: ['priority'],
  sla: ['deadline'],
  updated: ['updated'],
};

const HEADERS = {
  reference: 'ID',
  subject: 'Subject',
  category: 'Category',
  priority: 'Priority',
  status: 'Status',
  sla: 'SLA',
  requester: 'Requester',
  assignee: 'Assigned agent',
  created: 'Created',
  updated: 'Updated',
  actions: <span className="sr-only">Actions</span>,
};

/** Lower-priority columns hide on smaller desktops so actions never get clipped. */
const RESPONSIVE = {
  category: 'hidden xl:table-cell',
  requester: 'hidden 2xl:table-cell',
  created: 'hidden xl:table-cell',
  updated: 'hidden 2xl:table-cell',
  assignee: 'hidden lg:table-cell',
};

function PersonCell({ person, emptyLabel = 'Unassigned' }) {
  if (!person) return <span className="text-sm text-ink/45 italic">{emptyLabel}</span>;
  return (
    <span className="flex items-center gap-2">
      <Avatar name={person.name} size="xs" />
      <span className="truncate text-sm text-ink/85">{person.name}</span>
    </span>
  );
}

function Cell({ column, ticket, renderActions, columns }) {
  switch (column) {
    case 'reference':
      return (
        <Link to={`/tickets/${ticket._id}`} className="font-mono text-xs font-bold whitespace-nowrap text-ink underline-offset-4 hover:underline" onClick={(e) => e.stopPropagation()}>
          {ticket.reference}
        </Link>
      );
    case 'subject':
      return (
        <div className="max-w-[15rem] min-w-0 2xl:max-w-sm">
          <p className="flex items-center gap-1.5 truncate text-sm font-medium text-ink">
            <span className="truncate">{ticket.title}</span>
            {ticket.attachments?.length > 0 && <Paperclip className="size-3.5 shrink-0 text-ink/45" aria-label="Has attachment" />}
          </p>
          <p className="truncate text-xs text-ink/60">
            {ticket.category?.name}
            {/* Requester moves here when its own column is hidden. */}
            {columns.includes('requester') && ticket.createdBy && <span className="2xl:hidden"> · {ticket.createdBy.name}</span>}
          </p>
        </div>
      );
    case 'category':
      return <span className="text-sm text-ink/70">{ticket.category?.name ?? '—'}</span>;
    case 'priority':
      return <PriorityBadge priority={ticket.priority} />;
    case 'status':
      return <StatusBadge status={ticket.status} />;
    case 'sla':
      return <SlaBadge clock={ticket.sla?.resolution} createdAt={ticket.createdAt} />;
    case 'requester':
      return <PersonCell person={ticket.createdBy} emptyLabel="—" />;
    case 'assignee':
      return <PersonCell person={ticket.assignedTo} />;
    case 'created':
      return (
        <span className="text-sm whitespace-nowrap text-ink/70" title={new Date(ticket.createdAt).toLocaleString()}>
          {formatDate(ticket.createdAt)}
        </span>
      );
    case 'updated':
      return <span className="text-sm whitespace-nowrap text-ink/70">{formatRelative(ticket.updatedAt)}</span>;
    case 'actions':
      return <div className="flex justify-end gap-2" onClick={(e) => e.stopPropagation()}>{renderActions?.(ticket)}</div>;
    default:
      return null;
  }
}

function SortHeader({ column, sort, onSortChange }) {
  const options = SORTABLE[column];
  if (!options || !onSortChange) return HEADERS[column];
  const activeIndex = options.indexOf(sort);
  const active = activeIndex !== -1;
  const next = active ? options[(activeIndex + 1) % options.length] : options[0];
  const Icon = !active ? ArrowUpDown : sort === 'oldest' ? ArrowUp : ArrowDown;
  return (
    <button
      type="button"
      onClick={() => onSortChange(active && options.length === 1 ? 'newest' : next)}
      className={clsx('inline-flex items-center gap-1 hover:text-ink', active && 'font-bold text-ink')}
    >
      {HEADERS[column]}
      <Icon className="size-3.5" aria-hidden />
    </button>
  );
}

/**
 * Ticket list with loading, error, empty and populated states.
 * Renders a table on md+ screens and stacked cards on mobile.
 */
export default function TicketTable({
  tickets = [],
  isLoading,
  error,
  onRetry,
  columns = ['reference', 'subject', 'priority', 'status', 'assignee', 'created'],
  sort,
  onSortChange,
  renderActions,
  actionsLabel,
  emptyState,
  footer,
}) {
  const navigate = useNavigate();

  if (isLoading) return <SkeletonRows rows={6} />;
  if (error) return <ErrorState error={error} onRetry={onRetry} compact />;
  if (!tickets.length) {
    return emptyState ?? <EmptyState title="No tickets found" description="Try adjusting your search or filters." compact />;
  }

  return (
    <>
      {/* Desktop / tablet table */}
      <div className="scrollbar-thin hidden overflow-x-auto md:block">
        <table className="min-w-full divide-y divide-black/[0.07]">
          <thead className="bg-black/[0.03]">
            <tr>
              {columns.map((column) => (
                <th
                  key={column}
                  scope="col"
                  className={clsx(
                    'px-4 py-2.5 text-left text-xs font-medium whitespace-nowrap text-ink/55 first:pl-5 last:pr-5',
                    column === 'actions' && 'text-right',
                    RESPONSIVE[column],
                  )}
                  aria-sort={SORTABLE[column]?.includes(sort) ? (sort === 'oldest' ? 'ascending' : 'descending') : undefined}
                >
                  {column === 'actions' && actionsLabel ? actionsLabel : <SortHeader column={column} sort={sort} onSortChange={onSortChange} />}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-black/[0.07]">
            {tickets.map((ticket) => (
              <tr
                key={ticket._id}
                onClick={() => navigate(`/tickets/${ticket._id}`)}
                className="cursor-pointer transition-colors hover:bg-black/[0.03]"
              >
                {columns.map((column) => (
                  <td key={column} className={clsx('px-4 py-3 align-middle first:pl-5 last:pr-5', RESPONSIVE[column])}>
                    <Cell column={column} ticket={ticket} renderActions={renderActions} columns={columns} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <ul className="divide-y divide-black/[0.07] md:hidden">
        {tickets.map((ticket) => (
          <li key={ticket._id}>
            <div
              role="link"
              tabIndex={0}
              onClick={() => navigate(`/tickets/${ticket._id}`)}
              onKeyDown={(e) => e.key === 'Enter' && navigate(`/tickets/${ticket._id}`)}
              className="block space-y-2 px-4 py-3.5 active:bg-black/[0.03]"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-bold text-ink">{ticket.reference}</span>
                <StatusBadge status={ticket.status} />
              </div>
              <p className="text-sm font-medium text-ink">{ticket.title}</p>
              <div className="flex flex-wrap items-center gap-2 text-xs text-ink/60">
                <PriorityBadge priority={ticket.priority} />
                {columns.includes('sla') && <SlaBadge clock={ticket.sla?.resolution} createdAt={ticket.createdAt} />}
                <span>{ticket.category?.name}</span>
                <span aria-hidden>·</span>
                <span>{formatRelative(ticket.createdAt)}</span>
              </div>
              {(columns.includes('assignee') || columns.includes('requester')) && (
                <p className="text-xs text-ink/60">
                  {columns.includes('requester') && <>Requester: {ticket.createdBy?.name} · </>}
                  {ticket.assignedTo ? `Agent: ${ticket.assignedTo.name}` : 'Unassigned'}
                </p>
              )}
              {renderActions && (
                <div className="flex flex-wrap gap-2 pt-1" onClick={(e) => e.stopPropagation()}>
                  {renderActions(ticket)}
                </div>
              )}
            </div>
          </li>
        ))}
      </ul>
      {footer}
    </>
  );
}
