import clsx from 'clsx';
import { Lock, MessagesSquare } from 'lucide-react';
import Avatar from '../../components/common/Avatar.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import { formatDateTime, formatRelative } from '../../utils/format.js';

const ROLE_TAG = { agent: 'Support agent', admin: 'Administrator' };

/** Conversation history. Internal notes (staff only — never sent to employees) are visually distinct. */
export default function CommentList({ comments = [], requesterId }) {
  if (!comments.length) {
    return <EmptyState icon={MessagesSquare} title="No messages yet" description="Replies between the requester and support will appear here." compact />;
  }
  return (
    <ul className="space-y-4">
      {comments.map((comment) => {
        const isRequester = comment.author?._id === requesterId;
        return (
          <li key={comment._id} className="flex gap-3">
            <Avatar name={comment.author?.name} size="sm" className="mt-0.5" />
            <div
              className={clsx(
                'min-w-0 flex-1 rounded-xl border px-4 py-3',
                comment.isInternal ? 'border-amber-200 bg-amber-50' : isRequester ? 'border-slate-200 bg-white' : 'border-blue-100 bg-primary-soft/60',
              )}
            >
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="text-sm font-semibold text-navy">{comment.author?.name ?? 'Unknown user'}</span>
                {ROLE_TAG[comment.author?.role] && (
                  <span className="rounded bg-white/80 px-1.5 py-0.5 text-[11px] font-medium text-slate-600 ring-1 ring-slate-200">{ROLE_TAG[comment.author.role]}</span>
                )}
                {comment.isInternal && (
                  <span className="inline-flex items-center gap-1 rounded bg-amber-100 px-1.5 py-0.5 text-[11px] font-semibold text-amber-900">
                    <Lock className="size-3" aria-hidden /> Internal note · staff only
                  </span>
                )}
                <time className="ml-auto text-xs text-slate-400" dateTime={comment.createdAt} title={formatDateTime(comment.createdAt)}>
                  {formatRelative(comment.createdAt)}
                </time>
              </div>
              <p className="mt-1.5 text-sm leading-relaxed break-words whitespace-pre-wrap text-slate-700">{comment.message}</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
