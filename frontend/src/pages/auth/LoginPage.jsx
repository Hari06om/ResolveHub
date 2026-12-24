import { Link } from 'react-router';
import LoginForm from '../../features/auth/LoginForm.jsx';

export default function LoginPage() {
  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight text-navy">Sign in to ResolveHub</h1>
      <p className="mt-1.5 mb-8 text-sm text-slate-500">Welcome back. Enter your credentials to continue.</p>
      <LoginForm />
      <p className="mt-8 text-center text-sm text-slate-500">
        New to ResolveHub?{' '}
        <Link to="/register" className="font-medium text-primary hover:underline">
          Create an employee account
        </Link>
      </p>
    </>
  );
}
