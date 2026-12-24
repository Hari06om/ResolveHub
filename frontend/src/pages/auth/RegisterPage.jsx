import { Link } from 'react-router';
import RegisterForm from '../../features/auth/RegisterForm.jsx';

export default function RegisterPage() {
  return (
    <>
      <h1 className="text-4xl leading-tight font-bold tracking-[-0.02em] text-ink">
        Create your <span className="serif">account</span>
      </h1>
      <p className="mt-2 mb-8 text-base text-ink/60">Report IT issues and follow their progress in one place.</p>
      <RegisterForm />
      <p className="mt-8 text-center text-sm text-ink/60">
        Already have an account?{' '}
        <Link to="/login" className="font-bold text-ink underline underline-offset-4 hover:text-olive">
          Sign in
        </Link>
      </p>
    </>
  );
}
