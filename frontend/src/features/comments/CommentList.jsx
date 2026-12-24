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
                'min-w-0 flex-1 rounded-panel border px-4 py-3',
                comment.isInternal ? 'border-transparent bg-[#fbeccd]' : isRequester ? 'border-transparent bg-canvas' : 'border-transparent bg-mint',
              )}
            >
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="text-sm font-semibold text-ink">{comment.author?.name ?? 'Unknown user'}</span>
                {ROLE_TAG[comment.author?.role] && (
                  <span className="rounded-full bg-black/[0.06] px-2 py-0.5 text-[11px] font-medium text-ink/70">{ROLE_TAG[comment.author.role]}</span>
                )}
                {comment.isInternal && (
                  <span className="inline-flex items-center gap-1 rounded bg-amber-100 px-1.5 py-0.5 text-[11px] font-semibold text-amber-900">
                    <Lock className="size-3" aria-hidden /> Internal note · staff only
                  </span>
                )}
                <time className="ml-auto text-xs text-ink/45" dateTime={comment.createdAt} title={formatDateTime(comment.createdAt)}>
                  {formatRelative(comment.createdAt)}
                </time>
              </div>
              <p className="mt-1.5 text-sm leading-relaxed break-words whitespace-pre-wrap text-ink/85">{comment.message}</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
