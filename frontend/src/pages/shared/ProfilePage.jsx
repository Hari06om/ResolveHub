import { KeyRound, Save } from 'lucide-react';
import { useState } from 'react';
import { z } from 'zod';
import Alert from '../../components/common/Alert.jsx';
import Avatar from '../../components/common/Avatar.jsx';
import Button from '../../components/common/Button.jsx';
import Card, { CardBody, CardHeader } from '../../components/common/Card.jsx';
import FormField from '../../components/common/FormField.jsx';
import Input from '../../components/common/Input.jsx';
import Switch from '../../components/common/Switch.jsx';
import PageContainer, { PageHeader } from '../../components/layout/PageContainer.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import PasswordInput from '../../features/auth/PasswordInput.jsx';
import { passwordRule } from '../../features/auth/schemas.js';
import { authService } from '../../services/index.js';
import { ROLE_LABELS } from '../../utils/constants.js';
import { getErrorMessage, getFieldErrors, validateForm } from '../../utils/errors.js';
import { formatDate } from '../../utils/format.js';

const profileSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  department: z.string().trim().max(80),
});

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: passwordRule,
    confirmPassword: z.string().min(1, 'Please confirm the new password'),
  })
  .refine((v) => v.newPassword === v.confirmPassword, { message: 'Passwords do not match', path: ['confirmPassword'] });

function ProfileForm() {
  const { user, setUser } = useAuth();
  const toast = useToast();
  const [values, setValues] = useState({ name: user.name, department: user.department ?? '' });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const onSubmit = async (event) => {
    event.preventDefault();
    const { data, errors: validation } = validateForm(profileSchema, values);
    setErrors(validation);
    if (!data) return;
    setSaving(true);
    try {
      const { user: updated } = await authService.updateProfile(data);
      setUser(updated);
      toast.success('Profile updated.');
    } catch (error) {
      setErrors(getFieldErrors(error));
      toast.error(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  const onAvailability = async (value) => {
    try {
      const { user: updated } = await authService.updateProfile({ isAvailable: value });
      setUser(updated);
      toast.success(value ? 'You are available for new assignments.' : 'Auto-assignment paused for you.');
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  return (
    <Card>
      <CardHeader title="Profile" description="Your name and department are visible on tickets." />
      <CardBody>
        <form onSubmit={onSubmit} className="space-y-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Full name" error={errors.name} required>
              <Input value={values.name} onChange={(e) => setValues((v) => ({ ...v, name: e.target.value }))} autoComplete="name" />
            </FormField>
            <FormField label="Department" error={errors.department}>
              <Input value={values.department} onChange={(e) => setValues((v) => ({ ...v, department: e.target.value }))} />
            </FormField>
          </div>
          <FormField label="Email" hint="Contact an administrator to change your email address.">
            <Input value={user.email} disabled readOnly />
          </FormField>
          {user.role === 'agent' && (
            <div className="rounded-lg border border-slate-200 p-4">
              <Switch id="profile-availability" checked={user.isAvailable} onChange={onAvailability} label="Available for auto-assignment" description="Turn off while on leave or at full capacity." />
            </div>
          )}
          <div className="flex justify-end">
            <Button type="submit" icon={Save} loading={saving}>
              Save profile
            </Button>
          </div>
        </form>
      </CardBody>
    </Card>
  );
}

function PasswordForm() {
  const toast = useToast();
  const empty = { currentPassword: '', newPassword: '', confirmPassword: '' };
  const [values, setValues] = useState(empty);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const set = (field) => (e) => {
    setValues((v) => ({ ...v, [field]: e.target.value }));
    setErrors((er) => ({ ...er, [field]: undefined }));
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    setFormError('');
    const { data, errors: validation } = validateForm(passwordSchema, values);
    setErrors(validation);
    if (!data) return;
    setSaving(true);
    try {
      await authService.changePassword({ currentPassword: data.currentPassword, newPassword: data.newPassword });
      setValues(empty);
      toast.success('Password changed.');
    } catch (error) {
      setErrors(getFieldErrors(error));
      setFormError(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card>
      <CardHeader title="Change password" icon={KeyRound} />
      <CardBody>
        <form onSubmit={onSubmit} className="space-y-4" noValidate>
          {formError && <Alert variant="error">{formError}</Alert>}
          <FormField label="Current password" error={errors.currentPassword} required>
            <PasswordInput value={values.currentPassword} onChange={set('currentPassword')} autoComplete="current-password" />
          </FormField>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="New password" error={errors.newPassword} hint="8+ characters with a letter and a number." required>
              <PasswordInput value={values.newPassword} onChange={set('newPassword')} autoComplete="new-password" />
            </FormField>
            <FormField label="Confirm new password" error={errors.confirmPassword} required>
              <PasswordInput value={values.confirmPassword} onChange={set('confirmPassword')} autoComplete="new-password" />
            </FormField>
          </div>
          <div className="flex justify-end">
            <Button type="submit" loading={saving}>
              Update password
            </Button>
          </div>
        </form>
      </CardBody>
    </Card>
  );
}

export default function ProfilePage() {
  const { user } = useAuth();
  return (
    <PageContainer size="md">
      <PageHeader title="Profile & security" description="Manage your account details and password." />
      <div className="card mb-6 flex items-center gap-4 p-5">
        <Avatar name={user.name} size="lg" />
        <div className="min-w-0">
          <p className="truncate text-lg font-semibold text-navy">{user.name}</p>
          <p className="truncate text-sm text-slate-500">
            {ROLE_LABELS[user.role]} · {user.email} · member since {formatDate(user.createdAt)}
          </p>
        </div>
      </div>
      <div className="space-y-6">
        <ProfileForm />
        <PasswordForm />
      </div>
    </PageContainer>
  );
}
