import { ArrowRightLeft, Hand, Info } from 'lucide-react';
import { useState } from 'react';
import Avatar from '../../components/common/Avatar.jsx';
import Button from '../../components/common/Button.jsx';
import Card, { CardBody } from '../../components/common/Card.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';
import Select from '../../components/common/Select.jsx';
import PriorityBadge from '../../components/tickets/PriorityBadge.jsx';
import SlaBadge from '../../components/tickets/SlaBadge.jsx';
import StatusBadge from '../../components/tickets/StatusBadge.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { useCategories, useChangeStatus, useClaimTicket, useUpdateTicket } from '../../hooks/queries.js';
import { PRIORITIES } from '../../utils/constants.js';
import { getErrorMessage } from '../../utils/errors.js';
import { formatDateTime } from '../../utils/format.js';
import AssignControl from './AssignControl.jsx';

function Row({ label, children }) {
  return (
    <div className="py-3 first:pt-0 last:pb-0">
      <dt className="mb-1.5 text-xs font-medium tracking-wide text-slate-500 uppercase">{label}</dt>
      <dd className="text-sm text-slate-800">{children}</dd>
    </div>
  );
}

function Person({ person, detail }) {
  if (!person) return <span className="text-slate-400 italic">Unassigned</span>;
  return (
    <span className="flex items-center gap-2.5">
      <Avatar name={person.name} size="sm" />
      <span className="min-w-0">
        <span className="block truncate font-medium text-navy">{person.name}</span>
        <span className="block truncate text-xs text-slate-500">{detail ?? person.email}</span>
      </span>
    </span>
  );
}

const CONFIRM = {
  Closed: { title: 'Close this ticket?', label: 'Close ticket', message: 'Closed tickets are locked: no further replies or changes are possible.' },
  Resolved: { title: 'Mark as resolved?', label: 'Mark resolved', message: 'The requester will be notified and can confirm the fix or reopen the ticket.' },
};

/** Right panel: status, priority, category, requester, assignee and SLA deadlines. */
export default function TicketSidePanel({ ticket, permissions }) {
  const toast = useToast();
  const changeStatus = useChangeStatus();
  const update = useUpdateTicket(ticket._id);
  const claim = useClaimTicket();
  const { data: categories } = useCategories();
  const [nextStatus, setNextStatus] = useState('');
  const [confirmStatus, setConfirmStatus] = useState(null);
  const canEdit = (field) => permissions.editableFields.includes(field);

  const applyStatus = async (status) => {
    try {
      await changeStatus.mutateAsync({ id: ticket._id, status });
      toast.success(`Status changed to ${status}.`);
      setNextStatus('');
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setConfirmStatus(null);
    }
  };

  const requestStatus = () => {
    if (!nextStatus) return;
    if (CONFIRM[nextStatus]) setConfirmStatus(nextStatus);
    else applyStatus(nextStatus);
  };

  const saveField = async (field, value) => {
    try {
      await update.mutateAsync({ [field]: value });
      toast.success(field === 'priority' ? 'Priority updated — SLA deadlines recalculated.' : 'Category updated.');
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const onClaim = async () => {
    try {
      await claim.mutateAsync(ticket._id);
      toast.success(`You are now working on ${ticket.reference}.`);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardBody>
          <dl className="divide-y divide-slate-100">
            <Row label="Status">
              <div className="space-y-2">
                <StatusBadge status={ticket.status} />
                {permissions.allowedStatuses.length > 0 && (
                  <div className="flex gap-2">
                    <Select
                      aria-label="New status"
                      size="sm"
                      className="min-w-0 flex-1"
                      value={nextStatus}
                      onChange={(e) => setNextStatus(e.target.value)}
                      placeholder="Change status…"
                      options={permissions.allowedStatuses}
                    />
                    <Button size="sm" icon={ArrowRightLeft} disabled={!nextStatus} loading={changeStatus.isPending} onClick={requestStatus}>
                      Update
                    </Button>
                  </div>
                )}
              </div>
            </Row>
            <Row label="Priority">
              {canEdit('priority') ? (
                <Select aria-label="Priority" size="sm" value={ticket.priority} disabled={update.isPending} onChange={(e) => saveField('priority', e.target.value)} options={PRIORITIES} />
              ) : (
                <PriorityBadge priority={ticket.priority} />
              )}
            </Row>
            <Row label="Category">
              {canEdit('category') ? (
                <Select
                  aria-label="Category"
                  size="sm"
                  value={ticket.category?._id ?? ''}
                  disabled={update.isPending}
                  onChange={(e) => saveField('category', e.target.value)}
                  options={(categories?.items ?? []).map((c) => ({ value: c._id, label: c.name }))}
                />
              ) : (
                ticket.category?.name ?? '—'
              )}
            </Row>
            <Row label="Requester">
              <Person person={ticket.createdBy} detail={[ticket.createdBy?.department, ticket.createdBy?.email].filter(Boolean).join(' · ')} />
            </Row>
            <Row label="Assigned agent">
              <div className="space-y-3">
                <Person person={ticket.assignedTo} />
                {permissions.canAssign && <AssignControl ticket={ticket} />}
                {permissions.canClaim && (
                  <Button size="sm" icon={Hand} className="w-full" onClick={onClaim} loading={claim.isPending}>
                    Claim this ticket
                  </Button>
                )}
              </div>
            </Row>
          </dl>
        </CardBody>
      </Card>

      <Card>
        <CardBody>
          <h3 className="mb-3 flex items-center gap-1.5 text-sm font-semibold text-navy">
            SLA deadlines
            <span title="Calendar hours from ticket creation. The clock is not paused while On Hold.">
              <Info className="size-3.5 text-slate-400" aria-label="SLA uses calendar hours" />
            </span>
          </h3>
          <dl className="space-y-3 text-sm">
            {[
              ['First response', ticket.sla?.response, ticket.responseDeadline],
              ['Resolution', ticket.sla?.resolution, ticket.resolutionDeadline],
            ].map(([label, clock, deadline]) => (
              <div key={label} className="flex items-start justify-between gap-3">
                <div>
                  <dt className="font-medium text-slate-700">{label}</dt>
                  <dd className="text-xs text-slate-500">Due {formatDateTime(deadline)}</dd>
                </div>
                <SlaBadge clock={clock} createdAt={ticket.createdAt} />
              </div>
            ))}
          </dl>
        </CardBody>
      </Card>

      <Card>
        <CardBody>
          <dl className="space-y-2 text-sm">
            {[
              ['Created', ticket.createdAt],
              ['Last updated', ticket.updatedAt],
              ['Assigned', ticket.assignedAt],
              ['First response', ticket.firstResponseAt],
              ['Resolved', ticket.resolvedAt],
              ['Closed', ticket.closedAt],
            ]
              .filter(([, value]) => value)
              .map(([label, value]) => (
                <div key={label} className="flex justify-between gap-3">
                  <dt className="text-slate-500">{label}</dt>
                  <dd className="text-right text-slate-700">{formatDateTime(value)}</dd>
                </div>
              ))}
          </dl>
        </CardBody>
      </Card>

      <ConfirmDialog
        open={Boolean(confirmStatus)}
        onClose={() => setConfirmStatus(null)}
        onConfirm={() => applyStatus(confirmStatus)}
        loading={changeStatus.isPending}
        tone={confirmStatus === 'Closed' ? 'danger' : 'primary'}
        title={CONFIRM[confirmStatus]?.title}
        confirmLabel={CONFIRM[confirmStatus]?.label}
        message={CONFIRM[confirmStatus]?.message}
      />
    </div>
  );
}
