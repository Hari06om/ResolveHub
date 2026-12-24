import { Headset, ShieldCheck, UserRound } from 'lucide-react';
import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import Alert from '../../components/common/Alert.jsx';
import Button from '../../components/common/Button.jsx';
import FormField from '../../components/common/FormField.jsx';
import Input from '../../components/common/Input.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { ROLE_HOME } from '../../utils/constants.js';
import { getErrorMessage, getFieldErrors, validateForm } from '../../utils/errors.js';
import PasswordInput from './PasswordInput.jsx';
import { loginSchema } from './schemas.js';

const DEMO_ACCOUNTS = [
  { label: 'Employee', icon: UserRound, email: 'alex@resolvehub.dev', password: 'Employee@123' },
  { label: 'Agent', icon: Headset, email: 'jordan@resolvehub.dev', password: 'Agent@123' },
  { label: 'Admin', icon: ShieldCheck, email: 'admin@resolvehub.dev', password: 'Admin@123' },
];

const showDemo = import.meta.env.VITE_SHOW_DEMO_ACCOUNTS === 'true';

export default function LoginForm() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [values, setValues] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const update = (field) => (event) => {
    setValues((v) => ({ ...v, [field]: event.target.value }));
    setErrors((e) => ({ ...e, [field]: undefined }));
  };

  const submit = async (credentials) => {
    setFormError('');
    const { data, errors: validation } = validateForm(loginSchema, credentials);
    setErrors(validation);
    if (!data) return;
    setSubmitting(true);
    try {
      const user = await login(data);
      const from = location.state?.from?.pathname;
      navigate(from && from !== '/' ? from : ROLE_HOME[user.role], { replace: true });
    } catch (error) {
      setErrors(getFieldErrors(error));
      setFormError(getErrorMessage(error));
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit(values);
        }}
        className="space-y-5"
        noValidate
      >
        {formError && <Alert variant="error">{formError}</Alert>}
        <FormField label="Work email" error={errors.email} required>
          <Input type="email" autoComplete="email" placeholder="you@company.com" value={values.email} onChange={update('email')} autoFocus />
        </FormField>
        <FormField label="Password" error={errors.password} required>
          <PasswordInput autoComplete="current-password" placeholder="Enter your password" value={values.password} onChange={update('password')} />
        </FormField>
        <Button type="submit" size="lg" className="w-full" loading={submitting}>
          {submitting ? 'Signing in…' : 'Sign in'}
        </Button>
      </form>

      {showDemo && (
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4">
          <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">Demo accounts</p>
          <p className="mt-1 text-xs text-slate-500">Seeded test users for local review — one click signs you in.</p>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {DEMO_ACCOUNTS.map((account) => (
              <button
                key={account.label}
                type="button"
                disabled={submitting}
                onClick={() => {
                  setValues({ email: account.email, password: account.password });
                  submit({ email: account.email, password: account.password });
                }}
                className="flex flex-col items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-2.5 text-xs font-medium text-slate-700 shadow-xs hover:border-primary hover:text-primary disabled:opacity-50"
              >
                <account.icon className="size-4" aria-hidden />
                {account.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
