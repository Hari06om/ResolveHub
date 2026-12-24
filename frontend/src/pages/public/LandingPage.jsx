import { ArrowRightLeft, BellRing, ChartColumn, Lock, ShieldCheck, Timer } from 'lucide-react';
import { Link } from 'react-router';
import { LinkButton } from '../../components/common/Button.jsx';
import Logo from '../../components/common/Logo.jsx';
import FaqAccordion from '../../features/landing/FaqAccordion.jsx';
import LandingNav from '../../features/landing/LandingNav.jsx';

const HIGHLIGHTS = [
  { title: 'Workload-Based Assignment', text: 'New incidents go straight to the available agent with the fewest active tickets — no manual triage.' },
  { title: 'Live SLA Monitoring', text: 'Response and resolution deadlines for every ticket, with due-soon and breach alerts.' },
  { title: 'Private Internal Notes', text: 'Agents collaborate in staff-only notes that requesters never see — enforced by the server.' },
];

const STEPS = [
  { n: '01', title: 'Raise', text: 'Employees describe the issue, pick a category and priority, and attach a screenshot.', tone: 'bg-sand text-ink', muted: 'text-ink/60' },
  { n: '02', title: 'Assign & resolve', text: 'The least-busy agent picks it up, replies, adds internal notes and resolves it.', tone: 'bg-olive text-white', muted: 'text-white/70' },
  { n: '03', title: 'Confirm', text: 'The requester confirms the fix and closes the ticket — or reopens it if it is still broken.', tone: 'bg-tan text-white', muted: 'text-white/75' },
];

const ROLES = [
  { title: 'Employees', text: 'Raise tickets in seconds, follow progress, reply to support and confirm fixes from one simple overview.' },
  { title: 'Support Agents', text: 'Work a queue ordered by SLA deadline, claim unassigned tickets and keep notes private to the team.' },
  { title: 'Administrators', text: 'Assign and reassign work, manage users and categories, and tune SLA targets for each priority.' },
  { title: 'Service Owners', text: 'Track volume, resolution time, agent workload and SLA compliance across any date range.' },
];

const FAQ = [
  { question: 'What is ResolveHub used for?', answer: 'ResolveHub is an IT service desk: employees report incidents, support agents investigate and resolve them, and administrators manage assignment, users and service performance.' },
  { question: 'How are tickets assigned to agents?', answer: 'When auto-assignment is on, each new ticket goes to the active, available agent with the fewest active tickets. Ties go to whoever has waited longest since their last assignment. Admins can also assign or reassign manually.' },
  { question: 'How are SLA deadlines calculated?', answer: 'Each priority has a first-response and a resolution target, set by administrators. Deadlines use calendar hours from when the ticket is created and are recalculated if the priority changes.' },
  { question: 'Can employees see internal notes?', answer: 'No. Internal notes are filtered out by the server before any response reaches an employee, so they cannot be seen in the app or through the API.' },
  { question: 'Does it work on mobile?', answer: 'Yes. Every screen adapts to phones and tablets, with drawer navigation and ticket cards on small screens.' },
  { question: 'Can I try it without an account?', answer: 'In the demo setup the sign-in page offers one-click employee, agent and admin accounts with sample data, so you can explore every role.' },
];

const COPYRIGHT_YEAR = new Date().getFullYear();

function SectionHeading({ title, text, align = 'center', light = false }) {
  return (
    <div className={align === 'center' ? 'mx-auto max-w-[720px] text-center' : 'max-w-xl'}>
      <h2 className={`text-4xl leading-[1.15] font-bold tracking-[-0.02em] sm:text-[50px] ${light ? 'text-white' : 'text-ink'}`}>{title}</h2>
      {text && <p className={`mt-5 text-base ${light ? 'text-white/60' : 'text-ink/60'}`}>{text}</p>}
    </div>
  );
}

function ScreenFrame({ src, alt, className = '' }) {
  return (
    <div className={`overflow-hidden rounded-[20px] bg-sand shadow-pop ring-1 ring-black/5 ${className}`}>
      <img src={src} alt={alt} loading="lazy" className="block h-full w-full object-cover object-top-left" />
    </div>
  );
}

/** Public marketing page in the reference layout, with ResolveHub's own content and product screenshots. */
export default function LandingPage() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-canvas text-ink">
      <LandingNav />

      {/* Hero */}
      <header className="px-5 pt-14 pb-20 sm:px-10 sm:pt-20">
        <div className="mx-auto flex max-w-[800px] flex-col items-center gap-5 text-center">
          <h1 className="text-[42px] leading-[1.1] font-bold tracking-[-0.02em] sm:text-6xl">
            <span className="serif">Resolve IT Issues Faster,</span>
            <br />
            Keep Every Team Moving
          </h1>
          <p className="max-w-xl text-lg text-ink/60 sm:text-xl">One service desk to raise, assign, track and close incidents — with clear ownership and live SLA deadlines.</p>
          <div className="mt-2 flex flex-col items-center gap-3 sm:flex-row">
            <LinkButton to="/register" size="lg" arrow>
              Get started for free
            </LinkButton>
            <LinkButton to="/login" size="lg" variant="secondary">
              Explore the demo
            </LinkButton>
          </div>
        </div>

        {/* Product preview: fanned screenshots, faded at the edges like the reference carousel */}
        <div
          className="relative mx-auto mt-16 max-w-[1400px] [perspective:1600px] md:[mask-image:linear-gradient(90deg,transparent_0%,#000_18%,#000_82%,transparent_100%)]"
        >
          <div className="flex items-center justify-center gap-6">
            <ScreenFrame src="/landing/queue.jpg" alt="Agent work queue ordered by SLA deadline" className="hidden aspect-[16/10] w-[34%] shrink-0 [transform:rotateY(28deg)] md:block" />
            <ScreenFrame src="/landing/admin.jpg" alt="Admin service desk overview with charts" className="aspect-[16/10] w-full max-w-[720px] shrink-0 md:w-[46%]" />
            <ScreenFrame src="/landing/ticket.jpg" alt="Ticket workspace with conversation and internal notes" className="hidden aspect-[16/10] w-[34%] shrink-0 [transform:rotateY(-28deg)] md:block" />
          </div>
        </div>

        <div className="mx-auto mt-16 grid max-w-[960px] gap-8 md:grid-cols-3 md:gap-0">
          {HIGHLIGHTS.map((item, index) => (
            <div key={item.title} className={`px-0 text-center md:px-8 ${index === 1 ? 'md:border-x md:border-black/10' : ''}`}>
              <h3 className="text-xl font-bold tracking-[-0.02em]">{item.title}</h3>
              <p className="mt-2.5 text-sm text-ink/60">{item.text}</p>
            </div>
          ))}
        </div>
      </header>

      {/* Features bento */}
      <section id="features" className="scroll-mt-6 px-5 py-24 sm:px-10">
        <div className="mx-auto max-w-[1200px]">
          <SectionHeading
            title="Everything Your Service Desk Needs"
            text="From the first report to the final confirmation, every step of an incident lives in one place — visible to the right people and nobody else."
          />
          <div className="mt-16 grid gap-5 md:grid-cols-3 md:grid-rows-[400px_400px]">
            <article className="relative flex min-h-[360px] flex-col justify-end overflow-hidden rounded-card p-8 md:col-span-2">
              <img src="/landing/ticket.jpg" alt="" className="absolute inset-0 h-full w-full object-cover object-top-left" loading="lazy" />
              <div className="absolute inset-x-0 bottom-0 h-3/4 bg-gradient-to-b from-transparent via-black/55 to-black/85" aria-hidden />
              <div className="relative max-w-md">
                <h3 className="text-3xl font-bold tracking-[-0.02em] text-white">One Workspace per Ticket</h3>
                <p className="mt-2 text-white/75">Conversation, internal notes, status, priority and SLA deadlines side by side.</p>
              </div>
            </article>
            <article className="flex min-h-[300px] flex-col justify-end rounded-card bg-sand p-8">
              <ArrowRightLeft className="mb-auto size-8 text-ink/70" aria-hidden />
              <h3 className="text-3xl font-bold tracking-[-0.02em]">Guided Workflow</h3>
              <p className="mt-2 text-ink/60">Validated status changes from Open to Closed, so nothing skips a step.</p>
            </article>
            <article className="flex min-h-[300px] flex-col justify-end rounded-card bg-tan p-8 text-white">
              <BellRing className="mb-auto size-8 text-white/80" aria-hidden />
              <h3 className="text-3xl font-bold tracking-[-0.02em] text-white">Instant Notifications</h3>
              <p className="mt-2 text-white/80">Assignments, replies and status changes reach the right people in the app.</p>
            </article>
            <article className="relative flex min-h-[360px] flex-col overflow-hidden rounded-card bg-olive p-8 text-white md:col-span-2">
              <div className="relative z-10 sm:max-w-[38%]">
                <ChartColumn className="mb-6 size-8 text-mint" aria-hidden />
                <h3 className="text-3xl font-bold tracking-[-0.02em] text-white">Reports That Answer Questions</h3>
                <p className="mt-2 text-white/75">Volume, resolution time, agent workload and SLA compliance for any date range — exportable to CSV.</p>
              </div>
              <ScreenFrame src="/landing/reports.jpg" alt="Reports page with trends and compliance" className="absolute -right-16 -bottom-14 hidden aspect-[16/10] w-[54%] sm:block" />
            </article>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="workflow" className="scroll-mt-6 px-5 py-24 sm:px-10">
        <div className="mx-auto max-w-[1200px]">
          <SectionHeading title="From Report to Resolution in Three Steps" text="A clear path for every incident, with ownership and deadlines at each stage." />
          <div className="mt-16 grid gap-5 md:grid-cols-3">
            {STEPS.map((step) => (
              <article key={step.n} className={`flex min-h-[340px] flex-col justify-between rounded-card p-8 ${step.tone}`}>
                <p className="font-serif text-6xl leading-none">{step.n}</p>
                <div>
                  <h3 className="text-2xl font-bold tracking-[-0.02em] text-current">{step.title}</h3>
                  <p className={`mt-2 ${step.muted}`}>{step.text}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Roles */}
      <section id="roles" className="scroll-mt-6 bg-olive px-5 py-28 sm:px-10">
        <div className="mx-auto grid max-w-[1200px] items-center gap-14 lg:grid-cols-2">
          <div>
            <SectionHeading
              align="left"
              light
              title="Built for Every Role on the Service Desk"
              text="Each person sees exactly what they need — and the server makes sure they see nothing more."
            />
            <ul className="mt-8 space-y-3 text-white/80">
              {[
                [ShieldCheck, 'Role checks on every API request'],
                [Lock, 'Internal notes filtered server-side'],
                [Timer, 'SLA deadlines stored on every ticket'],
              ].map(([Icon, text]) => (
                <li key={text} className="flex items-center gap-3">
                  <span className="flex size-9 items-center justify-center rounded-full bg-white/10">
                    <Icon className="size-4 text-mint" aria-hidden />
                  </span>
                  {text}
                </li>
              ))}
            </ul>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            {ROLES.map((role) => (
              <article key={role.title} className="flex flex-col gap-7 rounded-card bg-mint p-7 text-olive">
                <span className="h-[5px] w-full rounded-full bg-sage" aria-hidden />
                <div>
                  <h3 className="text-2xl font-bold tracking-[-0.02em] text-olive">{role.title}</h3>
                  <p className="mt-2 text-olive/85">{role.text}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="scroll-mt-6 px-5 pt-32 pb-16 sm:px-10">
        <div className="mx-auto grid max-w-[1200px] gap-12 lg:grid-cols-2 lg:gap-24">
          <div>
            <h2 className="text-4xl leading-[1.15] font-bold tracking-[-0.02em] sm:text-[50px]">Frequently Asked Questions</h2>
            <p className="mt-5 text-ink/60">
              Still curious? <Link to="/login" className="font-bold text-ink underline underline-offset-4">Try the demo accounts</Link> and see every role for yourself.
            </p>
          </div>
          <FaqAccordion items={FAQ} />
        </div>
      </section>

      {/* Call to action */}
      <section className="px-5 pt-24 pb-32 sm:px-10">
        <div className="mx-auto flex max-w-[720px] flex-col items-center gap-5 text-center">
          <h2 className="text-[42px] leading-[1.1] font-bold tracking-[-0.02em] sm:text-6xl">
            Ready to Power Up
            <br />
            <span className="serif">Your Service Desk?</span>
          </h2>
          <p className="text-lg text-ink/60 sm:text-xl">Give every employee a clear way to get help, and every agent a clear queue to work.</p>
          <LinkButton to="/register" size="lg" arrow className="mt-2">
            Get started for free
          </LinkButton>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-black px-5 py-24 text-white sm:px-10">
        <div className="mx-auto flex max-w-[1200px] flex-col items-center gap-10">
          <div className="flex w-full flex-col items-center gap-6 md:flex-row md:justify-between">
            <div className="flex gap-6 text-[15px] font-medium">
              <a href="#features" className="text-white/55 hover:text-white">Features</a>
              <a href="#workflow" className="text-white/55 hover:text-white">How it works</a>
              <a href="#roles" className="text-white/55 hover:text-white">Roles</a>
            </div>
            <Logo light />
            <div className="flex gap-6 text-[15px] font-medium">
              <a href="#faq" className="text-white/55 hover:text-white">FAQ</a>
              <Link to="/login" className="text-white/55 hover:text-white">Sign in</Link>
              <Link to="/register" className="text-white/55 hover:text-white">Create account</Link>
            </div>
          </div>
          <p className="text-xs text-white/40">© {COPYRIGHT_YEAR} ResolveHub · Smart IT Service Desk & Incident Management</p>
        </div>
      </footer>
    </div>
  );
}
