import { useState } from 'react';
import { useNavigate } from 'react-router';
import Alert from '../../components/common/Alert.jsx';
import Button from '../../components/common/Button.jsx';
import FormField from '../../components/common/FormField.jsx';
import Input from '../../components/common/Input.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { ROLE_HOME } from '../../utils/constants.js';
import { getErrorMessage, getFieldErrors, validateForm } from '../../utils/errors.js';
import PasswordInput from './PasswordInput.jsx';
import { registerSchema } from './schemas.js';

export default function RegisterForm() {
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [values, setValues] = useState({ name: '', email: '', department: '', password: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const update = (field) => (event) => {
    setValues((v) => ({ ...v, [field]: event.target.value }));
    setErrors((e) => ({ ...e, [field]: undefined }));
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    setFormError('');
    const { data, errors: validation } = validateForm(registerSchema, values);
    setErrors(validation);
    if (!data) return;
    setSubmitting(true);
    try {
      const { confirmPassword: _ignored, ...payload } = data;
      const user = await register(payload);
      toast.success(`Welcome to ResolveHub, ${user.name.split(' ')[0]}!`);
      navigate(ROLE_HOME[user.role], { replace: true });
    } catch (error) {
      setErrors(getFieldErrors(error));
      setFormError(getErrorMessage(error));
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      {formError && <Alert variant="error">{formError}</Alert>}
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Full name" error={errors.name} required>
          <Input autoComplete="name" placeholder="Alex Carter" value={values.name} onChange={update('name')} autoFocus />
        </FormField>
        <FormField label="Department" error={errors.department} hint="Optional">
          <Input autoComplete="organization-title" placeholder="Finance" value={values.department} onChange={update('department')} />
        </FormField>
      </div>
      <FormField label="Work email" error={errors.email} required>
        <Input type="email" autoComplete="email" placeholder="you@company.com" value={values.email} onChange={update('email')} />
      </FormField>
      <FormField label="Password" error={errors.password} hint="At least 8 characters, including a letter and a number." required>
        <PasswordInput autoComplete="new-password" value={values.password} onChange={update('password')} />
      </FormField>
      <FormField label="Confirm password" error={errors.confirmPassword} required>
        <PasswordInput autoComplete="new-password" value={values.confirmPassword} onChange={update('confirmPassword')} />
      </FormField>
      <Button type="submit" size="lg" className="w-full" arrow loading={submitting}>
        {submitting ? 'Creating account…' : 'Create account'}
      </Button>
      <p className="text-center text-xs text-ink/60">
        New accounts are created with the Employee role. Support agents and administrators are provisioned by an admin.
      </p>
    </form>
  );
}
