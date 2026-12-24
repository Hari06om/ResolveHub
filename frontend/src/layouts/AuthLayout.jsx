import { Link, Outlet } from 'react-router';
import Logo from '../components/common/Logo.jsx';

const POINTS = [
  { title: 'Workload-based assignment', text: 'New incidents go to the least-busy available agent.' },
  { title: 'Live SLA monitoring', text: 'Response and resolution deadlines with breach alerts.' },
  { title: 'Private internal notes', text: 'Staff-only notes are filtered out on the server.' },
  { title: 'Full activity history', text: 'Every assignment and status change is recorded.' },
];

/** Split auth screen in the reference style: olive feature panel, cream form side. */
export default function AuthLayout() {
  return (
    <div className="grid min-h-screen bg-canvas lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]">
      <aside className="relative m-3 hidden overflow-hidden rounded-card bg-olive p-12 text-white lg:flex lg:flex-col">
        <Link to="/" aria-label="ResolveHub home">
          <Logo light />
        </Link>
        <div className="my-auto max-w-xl py-10">
          <h1 className="text-5xl leading-[1.1] font-bold tracking-[-0.02em] text-white">
            <span className="serif">Resolve IT issues faster,</span>
            <br />
            keep your team moving
          </h1>
          <p className="mt-5 max-w-md text-lg text-white/70">One place to raise, assign, track and close every incident — with clear ownership and deadlines.</p>
          <ul className="mt-10 grid gap-4 sm:grid-cols-2">
            {POINTS.map((point) => (
              <li key={point.title} className="flex flex-col gap-4 rounded-card bg-mint p-6 text-olive">
                <span className="h-[5px] w-full rounded-full bg-sage" aria-hidden />
                <span>
                  <span className="block text-lg leading-snug font-bold tracking-[-0.02em]">{point.title}</span>
                  <span className="mt-1 block text-sm text-olive/80">{point.text}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
        <p className="text-xs text-white/50">ResolveHub · Smart IT Service Desk & Incident Management</p>
      </aside>
      <main className="surface-cream flex items-center justify-center px-4 py-12 sm:px-10">
        <div className="w-full max-w-md">
          <Link to="/" className="mb-10 inline-block lg:hidden" aria-label="ResolveHub home">
            <Logo />
          </Link>
          <Outlet />
        </div>
      </main>
    </div>
  );
}
