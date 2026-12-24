import { Link } from 'react-router';
import RegisterForm from '../../features/auth/RegisterForm.jsx';

export default function RegisterPage() {
  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight text-navy">Create your account</h1>
      <p className="mt-1.5 mb-8 text-sm text-slate-500">Report IT issues and follow their progress in one place.</p>
      <RegisterForm />
      <p className="mt-8 text-center text-sm text-slate-500">
        Already have an account?{' '}
        <Link to="/login" className="font-medium text-primary hover:underline">
          Sign in
        </Link>
      </p>
    </>
  );
}
