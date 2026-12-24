import { ArrowLeft, CircleCheck, Download, FileText, Lock, Pencil, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { Link, useParams } from 'react-router';
import Alert from '../../components/common/Alert.jsx';
import Button from '../../components/common/Button.jsx';
import Card, { CardBody, CardHeader } from '../../components/common/Card.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import { PageLoader } from '../../components/common/Spinner.jsx';
import PageContainer from '../../components/layout/PageContainer.jsx';
import PriorityBadge from '../../components/tickets/PriorityBadge.jsx';
import StatusBadge from '../../components/tickets/StatusBadge.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import CommentComposer from '../../features/comments/CommentComposer.jsx';
import CommentList from '../../features/comments/CommentList.jsx';
import EditTicketModal from '../../features/tickets/EditTicketModal.jsx';
import TicketSidePanel from '../../features/tickets/TicketSidePanel.jsx';
import TicketTimeline from '../../features/tickets/TicketTimeline.jsx';
import { useChangeStatus, useTicket } from '../../hooks/queries.js';
import { ticketService } from '../../services/index.js';
import { ROLE_TICKET_LIST } from '../../utils/constants.js';
import { getErrorMessage } from '../../utils/errors.js';
import { formatFileSize, formatRelative } from '../../utils/format.js';

function Attachments({ ticket }) {
  const toast = useToast();
  const [downloading, setDownloading] = useState(null);
  if (!ticket.attachments?.length) return null;

  const download = async (attachment) => {
    setDownloading(attachment._id);
    try {
      const blob = await ticketService.downloadAttachment(ticket._id, attachment._id);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = attachment.originalName;
      link.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not download the attachment.'));
    } finally {
      setDownloading(null);
    }
  };

  return (
    <div className="mt-5 border-t border-slate-100 pt-4">
      <p className="mb-2 text-xs font-medium tracking-wide text-slate-500 uppercase">Attachments</p>
      <ul className="space-y-2">
        {ticket.attachments.map((a) => (
          <li key={a._id} className="flex items-center gap-3 rounded-lg border border-slate-200 px-3 py-2">
            <FileText className="size-5 text-slate-400" aria-hidden />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-slate-800">{a.originalName}</p>
              <p className="text-xs text-slate-500">{formatFileSize(a.size)}</p>
            </div>
            <Button variant="secondary" size="xs" icon={Download} loading={downloading === a._id} onClick={() => download(a)}>
              Download
            </Button>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Lets the requester confirm a resolution (close) or reopen the incident. */
function ResolutionPrompt({ ticket }) {
  const toast = useToast();
  const changeStatus = useChangeStatus();
  const [action, setAction] = useState(null);

  const run = async () => {
    try {
      await changeStatus.mutateAsync({ id: ticket._id, status: action });
      toast.success(action === 'Closed' ? 'Thanks for confirming — ticket closed.' : 'Ticket reopened. Your agent has been notified.');
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setAction(null);
    }
  };

  return (
    <>
      <Alert
        variant="success"
        title="Support marked this ticket as resolved"
        action={
          <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
            <Button size="sm" variant="success" icon={CircleCheck} onClick={() => setAction('Closed')}>
              Yes, it&apos;s fixed
            </Button>
            <Button size="sm" variant="secondary" icon={RotateCcw} onClick={() => setAction('In Progress')}>
              Reopen
            </Button>
          </div>
        }
      >
        Please confirm the issue is fixed, or reopen the ticket if it still happens.
      </Alert>
      <ConfirmDialog
        open={Boolean(action)}
        onClose={() => setAction(null)}
        onConfirm={run}
        loading={changeStatus.isPending}
        tone={action === 'Closed' ? 'primary' : 'danger'}
        title={action === 'Closed' ? 'Close this ticket?' : 'Reopen this ticket?'}
        confirmLabel={action === 'Closed' ? 'Close ticket' : 'Reopen ticket'}
        message={
          action === 'Closed'
            ? 'Closing confirms the issue is resolved. Closed tickets cannot receive new replies.'
            : 'The ticket returns to In Progress and the assigned agent is notified. Add a reply explaining what is still wrong.'
        }
      />
    </>
  );
}

export default function TicketDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { data, isLoading, error, refetch } = useTicket(id);
  const [editing, setEditing] = useState(false);
  const backTo = ROLE_TICKET_LIST[user.role];

  if (isLoading) return <PageLoader label="Loading ticket…" />;
  if (error) {
    const status = error.response?.status;
    return (
      <PageContainer>
        <Card>
          <ErrorState
            error={error}
            title={status === 403 ? 'You do not have access to this ticket' : status === 404 || status === 400 ? 'Ticket not found' : 'Could not load ticket'}
            onRetry={status >= 500 || !status ? refetch : undefined}
          />
          <div className="pb-8 text-center">
            <Link to={backTo} className="text-sm font-medium text-primary hover:underline">
              Back to tickets
            </Link>
          </div>
        </Card>
      </PageContainer>
    );
  }

  const { ticket, comments, activity, permissions } = data;
  const isStaff = user.role !== 'employee';
  const canEditDetails = permissions.editableFields.some((f) => f === 'title' || f === 'description');

  return (
    <PageContainer>
      <Link to={backTo} className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-navy">
        <ArrowLeft className="size-4" /> Back to tickets
      </Link>

      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-sm font-semibold text-primary">{ticket.reference}</span>
            <PriorityBadge priority={ticket.priority} />
            <StatusBadge status={ticket.status} />
          </div>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight break-words text-navy">{ticket.title}</h1>
          <p className="mt-1 text-sm text-slate-500">
            Opened by <span className="font-medium text-slate-700">{ticket.createdBy?.name}</span> {formatRelative(ticket.createdAt)} · {ticket.category?.name}
          </p>
        </div>
        {canEditDetails && (
          <Button variant="secondary" icon={Pencil} onClick={() => setEditing(true)}>
            Edit ticket
          </Button>
        )}
      </div>

      {user.role === 'employee' && ticket.status === 'Resolved' && permissions.allowedStatuses.includes('Closed') && (
        <div className="mb-6">
          <ResolutionPrompt ticket={ticket} />
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0 space-y-6">
          <Card>
            <CardHeader title="Description" />
            <CardBody>
              <p className="text-sm leading-relaxed break-words whitespace-pre-wrap text-slate-700">{ticket.description}</p>
              <Attachments ticket={ticket} />
            </CardBody>
          </Card>

          <Card>
            <CardHeader
              title="Conversation"
              description={isStaff ? 'Public replies are visible to the requester. Internal notes are visible to support staff only.' : 'Messages between you and the support team.'}
            />
            <CardBody className="space-y-5">
              <CommentList comments={comments} requesterId={ticket.createdBy?._id} />
              {permissions.canComment ? (
                <CommentComposer ticketId={ticket._id} allowInternal={permissions.canAddInternalNote} />
              ) : (
                <p className="flex items-center gap-2 rounded-lg bg-slate-50 px-4 py-3 text-sm text-slate-500">
                  <Lock className="size-4" aria-hidden />
                  {ticket.status === 'Closed'
                    ? 'This ticket is closed and no longer accepts replies.'
                    : permissions.canClaim
                      ? 'Claim this ticket to reply to the requester.'
                      : 'You cannot reply to this ticket.'}
                </p>
              )}
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Activity" description="A chronological record of changes to this ticket." />
            <CardBody>
              <TicketTimeline activity={activity} />
            </CardBody>
          </Card>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <TicketSidePanel ticket={ticket} permissions={permissions} />
        </aside>
      </div>

      {editing && <EditTicketModal ticket={ticket} editableFields={permissions.editableFields} open={editing} onClose={() => setEditing(false)} />}
    </PageContainer>
  );
}
