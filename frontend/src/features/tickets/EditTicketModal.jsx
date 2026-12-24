import { useState } from 'react';
import Alert from '../../components/common/Alert.jsx';
import Button from '../../components/common/Button.jsx';
import FormField from '../../components/common/FormField.jsx';
import Input from '../../components/common/Input.jsx';
import Modal from '../../components/common/Modal.jsx';
import Select from '../../components/common/Select.jsx';
import Textarea from '../../components/common/Textarea.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { useCategories, useUpdateTicket } from '../../hooks/queries.js';
import { PRIORITIES } from '../../utils/constants.js';
import { getErrorMessage, getFieldErrors, validateForm } from '../../utils/errors.js';
import { ticketSchema } from './schemas.js';

export default function EditTicketModal({ ticket, editableFields, open, onClose }) {
  const toast = useToast();
  const update = useUpdateTicket(ticket._id);
  const { data: categories } = useCategories();
  const [values, setValues] = useState({
    title: ticket.title,
    description: ticket.description,
    category: ticket.category?._id ?? '',
    priority: ticket.priority,
  });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const can = (field) => editableFields.includes(field);

  const set = (field) => (e) => {
    setValues((v) => ({ ...v, [field]: e.target.value }));
    setErrors((er) => ({ ...er, [field]: undefined }));
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    const { data, errors: validation } = validateForm(ticketSchema, values);
    setErrors(validation);
    if (!data) return;
    // Send only fields this user may edit that actually changed.
    const original = { title: ticket.title, description: ticket.description, category: ticket.category?._id, priority: ticket.priority };
    const payload = Object.fromEntries(Object.entries(data).filter(([k, v]) => can(k) && v !== original[k]));
    if (!Object.keys(payload).length) {
      onClose();
      return;
    }
    try {
      await update.mutateAsync(payload);
      toast.success('Ticket updated.');
      onClose();
    } catch (error) {
      setErrors(getFieldErrors(error));
      setFormError(getErrorMessage(error));
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Edit ${ticket.reference}`}
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={update.isPending}>
            Cancel
          </Button>
          <Button type="submit" form="edit-ticket-form" loading={update.isPending}>
            Save changes
          </Button>
        </>
      }
    >
      <form id="edit-ticket-form" onSubmit={onSubmit} className="space-y-4" noValidate>
        {formError && <Alert variant="error">{formError}</Alert>}
        {can('title') && (
          <FormField label="Subject" error={errors.title} required>
            <Input value={values.title} onChange={set('title')} maxLength={150} />
          </FormField>
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          {can('category') && (
            <FormField label="Category" error={errors.category} required>
              <Select value={values.category} onChange={set('category')} options={(categories?.items ?? []).map((c) => ({ value: c._id, label: c.name }))} />
            </FormField>
          )}
          {can('priority') && (
            <FormField label="Priority" error={errors.priority} hint="Changing priority recalculates SLA deadlines." required>
              <Select value={values.priority} onChange={set('priority')} options={PRIORITIES} />
            </FormField>
          )}
        </div>
        {can('description') && (
          <FormField label="Description" error={errors.description} required>
            <Textarea rows={6} value={values.description} onChange={set('description')} maxLength={5000} />
          </FormField>
        )}
      </form>
    </Modal>
  );
}
