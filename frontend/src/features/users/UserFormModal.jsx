import { useState } from 'react';
import { z } from 'zod';
import Alert from '../../components/common/Alert.jsx';
import Button from '../../components/common/Button.jsx';
import FormField from '../../components/common/FormField.jsx';
import Input from '../../components/common/Input.jsx';
import Modal from '../../components/common/Modal.jsx';
import Select from '../../components/common/Select.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { useSaveUser } from '../../hooks/queries.js';
import { ROLE_LABELS } from '../../utils/constants.js';
import { getErrorMessage, getFieldErrors, validateForm } from '../../utils/errors.js';
import PasswordInput from '../auth/PasswordInput.jsx';
import { passwordRule } from '../auth/schemas.js';

const base = {
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  department: z.string().trim().max(80),
  role: z.enum(['employee', 'agent', 'admin']),
};
const createSchema = z.object({ ...base, email: z.string().trim().pipe(z.email('Enter a valid email address')), password: passwordRule });
const editSchema = z.object(base);

const ROLE_OPTIONS = Object.entries(ROLE_LABELS).map(([value, label]) => ({ value, label }));

/** Create a user (controlled admin provisioning) or edit name/department/role. */
export default function UserFormModal({ open, onClose, user, defaultRole = 'employee', lockRole = false }) {
  const toast = useToast();
  const save = useSaveUser();
  const isEdit = Boolean(user);
  const [values, setValues] = useState({
    name: user?.name ?? '',
    email: user?.email ?? '',
    department: user?.department ?? '',
    role: user?.role ?? defaultRole,
    password: '',
  });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');

  const set = (field) => (e) => {
    setValues((v) => ({ ...v, [field]: e.target.value }));
    setErrors((er) => ({ ...er, [field]: undefined }));
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    setFormError('');
    const { data, errors: validation } = validateForm(isEdit ? editSchema : createSchema, values);
    setErrors(validation);
    if (!data) return;
    try {
      const payload = isEdit ? { id: user._id, ...data } : data;
      if (isEdit && data.role === user.role) delete payload.role;
      await save.mutateAsync(payload);
      toast.success(isEdit ? 'User updated.' : `${ROLE_LABELS[data.role]} account created for ${data.name}.`);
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
      title={isEdit ? `Edit ${user.name}` : lockRole ? `Add ${ROLE_LABELS[defaultRole].toLowerCase()}` : 'Add user'}
      description={isEdit ? undefined : 'Share the temporary password securely; the user can change it from their profile.'}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={save.isPending}>
            Cancel
          </Button>
          <Button type="submit" form="user-form" loading={save.isPending}>
            {isEdit ? 'Save changes' : 'Create account'}
          </Button>
        </>
      }
    >
      <form id="user-form" onSubmit={onSubmit} className="space-y-4" noValidate>
        {formError && <Alert variant="error">{formError}</Alert>}
        <FormField label="Full name" error={errors.name} required>
          <Input value={values.name} onChange={set('name')} autoComplete="off" />
        </FormField>
        {!isEdit && (
          <FormField label="Email" error={errors.email} required>
            <Input type="email" value={values.email} onChange={set('email')} autoComplete="off" />
          </FormField>
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Department" error={errors.department}>
            <Input value={values.department} onChange={set('department')} />
          </FormField>
          {!lockRole && (
            <FormField label="Role" error={errors.role} required>
              <Select value={values.role} onChange={set('role')} options={ROLE_OPTIONS} />
            </FormField>
          )}
        </div>
        {!isEdit && (
          <FormField label="Temporary password" error={errors.password} hint="At least 8 characters, including a letter and a number." required>
            <PasswordInput value={values.password} onChange={set('password')} autoComplete="new-password" />
          </FormField>
        )}
      </form>
    </Modal>
  );
}
