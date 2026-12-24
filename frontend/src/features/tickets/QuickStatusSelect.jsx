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
      className="h-7 rounded-md border border-slate-300 bg-white px-2 text-xs font-medium text-slate-700 shadow-xs hover:bg-slate-50 focus:border-primary focus:ring-2 focus:ring-primary/15 focus:outline-none disabled:opacity-50"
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
