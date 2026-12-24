import { Search, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import Button from '../../components/common/Button.jsx';
import Input from '../../components/common/Input.jsx';
import Select from '../../components/common/Select.jsx';
import { useAgents, useCategories } from '../../hooks/queries.js';
import { useDebounce } from '../../hooks/useDebounce.js';
import { PRIORITIES, SORT_OPTIONS, STATUSES } from '../../utils/constants.js';

/**
 * Search + filter bar. `show` selects which controls to render, e.g.
 * ['status', 'priority', 'category', 'assignee', 'sla', 'sort'].
 */
export default function TicketFilters({ params, setParam, reset, activeFilters, show = ['status', 'priority', 'sort'], statuses = STATUSES }) {
  const [search, setSearch] = useState(params.search);
  const debounced = useDebounce(search);
  const { data: categories } = useCategories();
  const { data: agents } = useAgents({ enabled: show.includes('assignee') });

  // Keep the box in sync when the URL changes externally (e.g. topbar search).
  const [syncedSearch, setSyncedSearch] = useState(params.search);
  if (syncedSearch !== params.search) {
    setSyncedSearch(params.search);
    setSearch(params.search);
  }
  // Push typed text to the URL once typing settles. The `debounced === search`
  // guard stops a stale debounced value from overwriting an external change.
  useEffect(() => {
    if (debounced === search && debounced.trim() !== params.search) setParam('search', debounced.trim());
  }, [debounced, search, params.search, setParam]);

  return (
    <div className="flex flex-col gap-3 border-b border-black/[0.07] p-4 lg:flex-row lg:flex-wrap lg:items-center">
      <div className="w-full shrink-0 lg:w-72">
        <label htmlFor="ticket-search" className="sr-only">
          Search this list
        </label>
        <Input id="ticket-search" type="search" icon={Search} placeholder="Search ID, subject or description" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>
      <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center lg:flex-1">
        {show.includes('status') && (
          <Select aria-label="Filter by status" size="sm" className="sm:w-40" placeholder="All statuses" options={statuses} value={params.status} onChange={(e) => setParam('status', e.target.value)} />
        )}
        {show.includes('priority') && (
          <Select aria-label="Filter by priority" size="sm" className="sm:w-36" placeholder="All priorities" options={PRIORITIES} value={params.priority} onChange={(e) => setParam('priority', e.target.value)} />
        )}
        {show.includes('category') && (
          <Select
            aria-label="Filter by category"
            size="sm"
            className="sm:w-44"
            placeholder="All categories"
            options={(categories?.items ?? []).map((c) => ({ value: c._id, label: c.name }))}
            value={params.category}
            onChange={(e) => setParam('category', e.target.value)}
          />
        )}
        {show.includes('assignee') && (
          <Select
            aria-label="Filter by assignee"
            size="sm"
            className="sm:w-44"
            placeholder="Any assignee"
            options={[{ value: 'unassigned', label: 'Unassigned' }, ...(agents?.items ?? []).map((a) => ({ value: a._id, label: a.name }))]}
            value={params.assignedTo}
            onChange={(e) => setParam('assignedTo', e.target.value)}
          />
        )}
        {show.includes('sla') && (
          <Select
            aria-label="Filter by SLA state"
            size="sm"
            className="sm:w-36"
            placeholder="Any SLA state"
            options={[
              { value: 'breached', label: 'Overdue' },
              { value: 'due_soon', label: 'Due soon' },
            ]}
            value={params.sla}
            onChange={(e) => setParam('sla', e.target.value)}
          />
        )}
        {show.includes('sort') && (
          <Select aria-label="Sort tickets" size="sm" className="sm:w-44" options={SORT_OPTIONS} value={params.sort} onChange={(e) => setParam('sort', e.target.value)} />
        )}
        {activeFilters > 0 && (
          <Button variant="ghost" size="sm" icon={X} onClick={reset}>
            Clear filters
          </Button>
        )}
      </div>
    </div>
  );
}
