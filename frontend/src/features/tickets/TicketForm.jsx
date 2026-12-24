import clsx from 'clsx';
import { FileText, Paperclip, X } from 'lucide-react';
import { useRef, useState } from 'react';
import Alert from '../../components/common/Alert.jsx';
import Button from '../../components/common/Button.jsx';
import FormField from '../../components/common/FormField.jsx';
import Input from '../../components/common/Input.jsx';
import Select from '../../components/common/Select.jsx';
import Textarea from '../../components/common/Textarea.jsx';
import { useCategories, useSettings } from '../../hooks/queries.js';
import { ATTACHMENT_MAX_MB, ATTACHMENT_TYPES, PRIORITIES, PRIORITY_DOT } from '../../utils/constants.js';
import { getErrorMessage, getFieldErrors, validateForm } from '../../utils/errors.js';
import { ticketSchema } from './schemas.js';
import { formatFileSize, formatHours } from '../../utils/format.js';

const PRIORITY_HELP = {
  Critical: 'Business stopped or many people affected',
  High: 'Key work blocked, no workaround',
  Medium: 'Work impaired, workaround exists',
  Low: 'Minor issue or request',
};

/** Create-ticket form: validates client-side, shows server errors, blocks double submit. */
export default function TicketForm({ onSubmit, submitting, onCancel }) {
  const { data: categories, isLoading: loadingCategories } = useCategories();
  const { data: settings } = useSettings();
  const [values, setValues] = useState({ title: '', description: '', category: '', priority: 'Medium' });
  const [file, setFile] = useState(null);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const fileInput = useRef(null);

  const update = (field, value) => {
    setValues((v) => ({ ...v, [field]: value }));
    setErrors((e) => ({ ...e, [field]: undefined }));
  };

  const pickFile = (selected) => {
    setErrors((e) => ({ ...e, attachment: undefined }));
    if (!selected) return;
    if (!ATTACHMENT_TYPES.includes(selected.type)) {
      setErrors((e) => ({ ...e, attachment: 'Unsupported file type. Allowed: PNG, JPG, GIF, WEBP, PDF, TXT.' }));
      return;
    }
    if (selected.size > ATTACHMENT_MAX_MB * 1024 * 1024) {
      setErrors((e) => ({ ...e, attachment: `File is too large. Maximum size is ${ATTACHMENT_MAX_MB} MB.` }));
      return;
    }
    setFile(selected);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;
    setFormError('');
    const { data, errors: validation } = validateForm(ticketSchema, values);
    setErrors(validation);
    if (!data) return;
    const formData = new FormData();
    Object.entries(data).forEach(([key, value]) => formData.append(key, value));
    if (file) formData.append('attachment', file);
    try {
      await onSubmit(formData);
    } catch (error) {
      setErrors(getFieldErrors(error));
      setFormError(getErrorMessage(error));
    }
  };

  const target = settings?.settings?.sla?.[values.priority];

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      {formError && <Alert variant="error">{formError}</Alert>}

      <FormField label="Subject" error={errors.title} hint="A short summary, e.g. “VPN not connecting from home”" required>
        <Input value={values.title} onChange={(e) => update('title', e.target.value)} maxLength={150} autoFocus />
      </FormField>

      <FormField label="Category" error={errors.category} required>
        <Select
          value={values.category}
          onChange={(e) => update('category', e.target.value)}
          placeholder={loadingCategories ? 'Loading categories…' : 'Select a category'}
          options={(categories?.items ?? []).map((c) => ({ value: c._id, label: c.name }))}
        />
      </FormField>

      <fieldset>
        <legend className="text-sm font-medium text-ink">
          Priority <span className="text-danger">*</span>
        </legend>
        <div className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {PRIORITIES.map((priority) => {
            const selected = values.priority === priority;
            return (
              <label
                key={priority}
                className={clsx(
                  'relative flex cursor-pointer flex-col rounded-panel border p-4 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-black',
                  selected ? 'border-transparent bg-ink text-white' : 'border-transparent bg-canvas hover:bg-white',
                )}
              >
                <input type="radio" name="priority" value={priority} checked={selected} onChange={() => update('priority', priority)} className="sr-only" />
                <span className={clsx('flex items-center gap-2 text-sm font-bold', selected ? 'text-white' : 'text-ink')}>
                  <span className={clsx('size-2 rounded-full', PRIORITY_DOT[priority])} aria-hidden />
                  {priority}
                </span>
                <span className={clsx('mt-1 text-xs', selected ? 'text-white/70' : 'text-ink/60')}>{PRIORITY_HELP[priority]}</span>
              </label>
            );
          })}
        </div>
        {target && (
          <p className="mt-2 text-xs text-ink/60">
            Target: first response within <strong className="text-ink/85">{formatHours(target.responseHours)}</strong>, resolution within{' '}
            <strong className="text-ink/85">{formatHours(target.resolutionHours)}</strong> (calendar hours).
          </p>
        )}
      </fieldset>

      <FormField label="Description" error={errors.description} required labelAction={<span className="text-xs text-ink/45 tabular-nums">{values.description.length}/5000</span>}>
        <Textarea
          rows={7}
          value={values.description}
          onChange={(e) => update('description', e.target.value)}
          maxLength={5000}
          placeholder="What happened? When did it start? What have you already tried? Include any error messages."
        />
      </FormField>

      <div>
        <p className="text-sm font-medium text-ink">
          Attachment <span className="font-normal text-ink/60">(optional)</span>
        </p>
        {file ? (
          <div className="mt-2 flex items-center gap-3 rounded-lg border border-black/10 bg-canvas px-3 py-2.5">
            <FileText className="size-5 text-ink/45" aria-hidden />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-ink">{file.name}</p>
              <p className="text-xs text-ink/60">{formatFileSize(file.size)}</p>
            </div>
            <Button variant="ghost" size="xs" icon={X} onClick={() => setFile(null)} aria-label="Remove attachment">
              Remove
            </Button>
          </div>
        ) : (
          <div
            className={clsx(
              'mt-2 flex flex-col items-center justify-center rounded-lg border-2 border-dashed px-4 py-6 text-center transition-colors',
              errors.attachment ? 'border-danger/50 bg-[#fbe4d8]/50' : 'border-black/15 bg-canvas/60 hover:border-black/40',
            )}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              pickFile(e.dataTransfer.files?.[0]);
            }}
          >
            <Paperclip className="size-5 text-ink/45" aria-hidden />
            <p className="mt-2 text-sm text-ink/70">
              Drag a file here or{' '}
              <button type="button" onClick={() => fileInput.current?.click()} className="font-bold text-ink underline underline-offset-4">
                browse
              </button>
            </p>
            <p className="mt-1 text-xs text-ink/60">PNG, JPG, GIF, WEBP, PDF or TXT · up to {ATTACHMENT_MAX_MB} MB</p>
            <input
              ref={fileInput}
              type="file"
              className="sr-only"
              accept={ATTACHMENT_TYPES.join(',')}
              onChange={(e) => pickFile(e.target.files?.[0])}
              aria-label="Attach a file"
              tabIndex={-1}
            />
          </div>
        )}
        {errors.attachment && (
          <p className="mt-1.5 text-xs font-medium text-danger" role="alert">
            {errors.attachment}
          </p>
        )}
      </div>

      <div className="flex flex-col-reverse gap-2 border-t border-black/[0.07] pt-5 sm:flex-row sm:justify-end">
        <Button variant="secondary" onClick={onCancel} disabled={submitting}>
          Cancel
        </Button>
        <Button type="submit" arrow loading={submitting}>
          {submitting ? 'Submitting…' : 'Submit ticket'}
        </Button>
      </div>
    </form>
  );
}
