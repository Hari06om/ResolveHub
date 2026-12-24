import { useToast } from '../../context/ToastContext.jsx';
import { useChangeStatus } from '../../hooks/queries.js';
import { STATUS_TRANSITIONS } from '../../utils/constants.js';
import { getErrorMessage } from '../../utils/errors.js';

/** Inline status change for queue rows (agents cannot close; the API enforces this too). */
export default function QuickStatusSelect({ ticket, excludeClosed = true }) {
  const toast = useToast();
  const changeStatus = useChangeStatus();
  const options = (STATUS_TRANSITIONS[ticket.status] ?? []).filter((s) => !(excludeClosed && s === 'Closed'));
  if (!options.length) return null;

  const onChange = async (event) => {
    const status = event.target.value;
    event.target.value = '';
    if (!status) return;
    try {
      await changeStatus.mutateAsync({ id: ticket._id, status });
      toast.success(`${ticket.reference} moved to ${status}.`);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  return (
    <select
      aria-label={`Change status of ${ticket.reference}`}
      defaultValue=""
      disabled={changeStatus.isPending}
      onChange={onChange}
      className="h-7 rounded-full border-0 bg-canvas px-3 text-xs font-medium text-ink ring-1 ring-black/10 ring-inset hover:bg-white focus:ring-2 focus:ring-black focus:outline-none disabled:opacity-50"
    >
      <option value="">Change status…</option>
      {options.map((s) => (
        <option key={s} value={s}>
          {s}
        </option>
      ))}
    </select>
  );
}
