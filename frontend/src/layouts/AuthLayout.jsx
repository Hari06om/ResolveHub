import { CircleCheck } from 'lucide-react';
import { Outlet } from 'react-router';
import Logo from '../components/common/Logo.jsx';

const POINTS = [
  'Raise and track IT incidents in one place',
  'Automatic workload-based assignment to agents',
  'SLA deadlines with live breach monitoring',
  'Clear separation of public replies and internal notes',
];

export default function AuthLayout() {
  return (
    <div className="grid min-h-screen lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <aside className="relative hidden overflow-hidden bg-navy p-12 text-white lg:flex lg:flex-col">
        <div className="pointer-events-none absolute -top-24 -right-24 size-96 rounded-full bg-primary/25 blur-3xl" aria-hidden />
        <div className="pointer-events-none absolute -bottom-32 -left-16 size-80 rounded-full bg-primary/15 blur-3xl" aria-hidden />
        <Logo light />
        <div className="relative my-auto max-w-md">
          <p className="text-sm font-semibold tracking-wider text-blue-300 uppercase">IT Service Desk</p>
          <h1 className="mt-3 text-4xl leading-tight font-semibold text-white">Resolve incidents faster, with full visibility.</h1>
          <ul className="mt-8 space-y-3">
            {POINTS.map((point) => (
              <li key={point} className="flex items-start gap-3 text-slate-300">
                <CircleCheck className="mt-0.5 size-5 shrink-0 text-blue-400" aria-hidden />
                {point}
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-xs text-slate-400">ResolveHub · Smart IT Service Desk & Incident Management</p>
      </aside>
      <main className="flex items-center justify-center bg-white px-4 py-12 sm:px-8">
        <div className="w-full max-w-md">
          <Logo className="mb-10 lg:hidden" />
          <Outlet />
        </div>
      </main>
    </div>
  );
}
