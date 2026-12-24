import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router';
import Logo from '../components/common/Logo.jsx';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-canvas px-6 text-center">
      <Logo className="mb-10" />
      <p className="font-serif text-7xl text-olive">404</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink">Page not found</h1>
      <p className="mt-2 max-w-sm text-ink/60">The page you are looking for does not exist or you do not have access to it.</p>
      <Link to="/" className="mt-8 inline-flex h-[50px] items-center gap-2 rounded-full bg-primary px-7 text-[15px] font-medium text-white hover:bg-primary-hover">
        <ArrowLeft className="size-4" /> Back to dashboard
      </Link>
    </div>
  );
}
