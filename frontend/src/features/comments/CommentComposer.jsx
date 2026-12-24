import clsx from 'clsx';
import { Lock, MessageSquare, Send } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router';
import Button from '../../components/common/Button.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { useAddComment } from '../../hooks/queries.js';
import { getErrorMessage } from '../../utils/errors.js';

/** Reply box with a clearly labelled internal-note toggle for support staff. */
export default function CommentComposer({ ticketId, allowInternal }) {
  const [message, setMessage] = useState('');
  const [internal, setInternal] = useState(false);
  const [error, setError] = useState('');
  const textarea = useRef(null);
  const location = useLocation();
  const toast = useToast();
  const addComment = useAddComment(ticketId);

  useEffect(() => {
    if (location.hash === '#reply') textarea.current?.focus();
  }, [location.hash]);

  const submit = async (event) => {
    event?.preventDefault();
    const text = message.trim();
    if (!text) {
      setError('Message cannot be empty.');
      return;
    }
    if (addComment.isPending) return;
    setError('');
    try {
      await addComment.mutateAsync({ message: text, isInternal: allowInternal && internal });
      setMessage('');
      toast.success(internal ? 'Internal note added.' : 'Reply sent.');
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <form onSubmit={submit} id="reply" className={clsx('rounded-xl border p-3 transition-colors', internal ? 'border-amber-300 bg-amber-50/60' : 'border-slate-200 bg-white')}>
      {allowInternal && (
        <div className="mb-3 inline-flex rounded-lg bg-slate-100 p-1" role="tablist" aria-label="Message visibility">
          <button
            type="button"
            role="tab"
            aria-selected={!internal}
            onClick={() => setInternal(false)}
            className={clsx('inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium', !internal ? 'bg-white text-navy shadow-xs' : 'text-slate-500 hover:text-slate-700')}
          >
            <MessageSquare className="size-3.5" aria-hidden /> Public reply
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={internal}
            onClick={() => setInternal(true)}
            className={clsx('inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium', internal ? 'bg-amber-200 text-amber-950 shadow-xs' : 'text-slate-500 hover:text-slate-700')}
          >
            <Lock className="size-3.5" aria-hidden /> Internal note
          </button>
        </div>
      )}
      <label htmlFor="comment-message" className="sr-only">
        {internal ? 'Internal note' : 'Reply'}
      </label>
      <textarea
        id="comment-message"
        ref={textarea}
        rows={4}
        value={message}
        maxLength={5000}
        onChange={(e) => {
          setMessage(e.target.value);
          if (error) setError('');
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) submit(e);
        }}
        placeholder={internal ? 'Add a note for the support team. The requester will not see this.' : 'Write a reply…'}
        className="block w-full resize-y rounded-lg border-0 bg-transparent p-1 text-sm leading-relaxed text-slate-800 placeholder:text-slate-400 focus:ring-0 focus:outline-none"
        aria-invalid={error ? true : undefined}
      />
      {error && (
        <p className="px-1 text-xs font-medium text-danger" role="alert">
          {error}
        </p>
      )}
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/70 pt-3">
        <p className={clsx('text-xs', internal ? 'font-medium text-amber-900' : 'text-slate-400')}>
          {internal ? 'Visible to support staff only' : 'Visible to the requester and support staff'}
          <span className="hidden text-slate-400 sm:inline"> · ⌘/Ctrl + Enter to send</span>
        </p>
        <Button type="submit" size="sm" icon={internal ? Lock : Send} loading={addComment.isPending} className={internal ? 'bg-amber-600 hover:bg-amber-700' : undefined}>
          {internal ? 'Add internal note' : 'Send reply'}
        </Button>
      </div>
    </form>
  );
}
