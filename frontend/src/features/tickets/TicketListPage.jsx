import { RefreshCw } from 'lucide-react';
import Button from '../../components/common/Button.jsx';
import Card from '../../components/common/Card.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import PageContainer, { PageHeader } from '../../components/layout/PageContainer.jsx';
import TicketTable from '../../components/tickets/TicketTable.jsx';
import { useTickets } from '../../hooks/queries.js';
import TicketFilters from './TicketFilters.jsx';
import { useTicketListParams } from './useTicketListParams.js';

/** Shared list screen used by My Tickets, Assigned/Unassigned queues and All Tickets. */
export default function TicketListPage({
  title,
  description,
  actions,
  baseParams = {},
  columns,
  filters,
  statuses,
  renderActions,
  actionsLabel,
  emptyState,
  defaultSort,
}) {
  const { params, setParam, reset, activeFilters } = useTicketListParams({ defaultSort });
  const { data, isLoading, isFetching, error, refetch } = useTickets({ ...params, ...baseParams });

  return (
    <PageContainer>
      <PageHeader
        title={title}
        description={description}
        actions={
          <>
            <Button variant="secondary" size="md" icon={RefreshCw} onClick={() => refetch()} loading={isFetching && !isLoading} aria-label="Refresh list">
              <span className="hidden sm:inline">Refresh</span>
            </Button>
            {actions}
          </>
        }
      />
      <Card className="overflow-hidden">
        <TicketFilters params={params} setParam={setParam} reset={reset} activeFilters={activeFilters} show={filters} statuses={statuses} />
        <TicketTable
          tickets={data?.items}
          isLoading={isLoading}
          error={error}
          onRetry={refetch}
          columns={columns}
          sort={params.sort}
          onSortChange={(sort) => setParam('sort', sort)}
          renderActions={renderActions}
          actionsLabel={actionsLabel}
          emptyState={activeFilters ? undefined : emptyState}
        />
        <Pagination pagination={data?.pagination} onPageChange={(page) => setParam('page', String(page))} />
      </Card>
    </PageContainer>
  );
}
