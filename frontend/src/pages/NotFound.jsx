import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router';
import Logo from '../components/common/Logo.jsx';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-canvas px-6 text-center">
      <Logo className="mb-10" />
      <p className="text-sm font-semibold text-primary">404</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-navy">Page not found</h1>
      <p className="mt-2 max-w-sm text-slate-500">The page you are looking for does not exist or you do not have access to it.</p>
      <Link to="/" className="mt-8 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary-hover">
        <ArrowLeft className="size-4" /> Back to dashboard
      </Link>
    </div>
  );
}
