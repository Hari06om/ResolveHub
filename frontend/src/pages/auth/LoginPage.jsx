import { Link } from 'react-router';
import LoginForm from '../../features/auth/LoginForm.jsx';

export default function LoginPage() {
  return (
    <>
      <h1 className="text-4xl leading-tight font-bold tracking-[-0.02em] text-ink">
        Welcome <span className="serif">back</span>
      </h1>
      <p className="mt-2 mb-8 text-base text-ink/60">Sign in to ResolveHub to continue.</p>
      <LoginForm />
      <p className="mt-8 text-center text-sm text-ink/60">
        New to ResolveHub?{' '}
        <Link to="/register" className="font-bold text-ink underline underline-offset-4 hover:text-olive">
          Create an employee account
        </Link>
      </p>
    </>
  );
}
