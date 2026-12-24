import clsx from 'clsx';
import { BookOpen, ChevronDown, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import Card from '../../components/common/Card.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import Input from '../../components/common/Input.jsx';
import PageContainer, { PageHeader } from '../../components/layout/PageContainer.jsx';
import PriorityBadge from '../../components/tickets/PriorityBadge.jsx';
import { useSettings } from '../../hooks/queries.js';
import { PRIORITIES } from '../../utils/constants.js';
import { formatHours } from '../../utils/format.js';

/** Support playbooks. Static reference content; SLA targets are read live from settings. */
const ARTICLES = [
  {
    id: 'locked-account',
    category: 'Access & Accounts',
    title: 'Unlocking an account after repeated failed sign-ins',
    steps: [
      'Confirm the requester’s identity through a second channel (manager or video call).',
      'Check the identity provider sign-in log for the lockout source — often an old password saved on a phone.',
      'Unlock the account and ask the user to update saved passwords on every device.',
      'If lockouts repeat within 24 hours, add an internal note and escalate to security.',
    ],
  },
  {
    id: 'vpn',
    category: 'Network & VPN',
    title: 'VPN connection troubleshooting checklist',
    steps: [
      'Ask for the exact error text and the network type (home, hotel, mobile hotspot).',
      'Switch the client protocol to TCP 443 — many public networks block UDP.',
      'Verify the user’s certificate has not expired and the client is the current version.',
      'For captive portals, have the user open a browser and accept the portal before connecting.',
    ],
  },
  {
    id: 'printer',
    category: 'Printing',
    title: 'Printer shows as offline for a team',
    steps: [
      'Check whether the device responds on the network (ping its IP from the print server).',
      'Restart the print spooler service on the print server and clear stuck jobs.',
      'If the switch port is err-disabled, raise it with the network team and note it internally.',
      'Confirm with one user that a test page prints before resolving.',
    ],
  },
  {
    id: 'outlook',
    category: 'Email & Collaboration',
    title: 'Outlook keeps prompting for a password',
    steps: [
      'Have the user sign out of all Office apps, then sign back in to one.',
      'Remove cached credentials for Office in the OS credential manager.',
      'On mobile, remove and re-add the account in the Outlook app.',
      'Check conditional access logs for blocked device or location policies.',
    ],
  },
  {
    id: 'notes',
    category: 'Working in ResolveHub',
    title: 'Public replies vs. internal notes',
    steps: [
      'Public replies are visible to the requester — write them in plain language and set expectations.',
      'Use internal notes for diagnostics, escalation details and anything not meant for the requester.',
      'Internal notes are filtered out by the server, so they never reach employees, even through the API.',
      'Moving a ticket to In Progress or sending the first public reply stops the first-response SLA clock.',
    ],
  },
  {
    id: 'statuses',
    category: 'Working in ResolveHub',
    title: 'Status workflow and when to use each status',
    steps: [
      'Assigned → In Progress once you start working on it.',
      'On Hold when you are waiting on the requester or a third party (the SLA clock keeps running).',
      'Resolved when the fix is in place — the requester can close it or reopen it.',
      'Closed is final. Only the requester or an administrator can close a ticket.',
    ],
  },
];

function SlaTable() {
  const { data } = useSettings();
  const sla = data?.settings?.sla;
  return (
    <Card className="overflow-hidden">
      <div className="border-b border-slate-100 px-5 py-4">
        <h2 className="text-base font-semibold text-navy">Current SLA targets</h2>
        <p className="mt-0.5 text-sm text-slate-500">Calendar hours from ticket creation, set by administrators.</p>
      </div>
      <table className="min-w-full text-sm">
        <thead className="bg-slate-50 text-left text-xs font-semibold tracking-wide text-slate-500 uppercase">
          <tr>
            <th className="px-5 py-2">Priority</th>
            <th className="px-5 py-2">First response</th>
            <th className="px-5 py-2">Resolution</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {PRIORITIES.map((p) => (
            <tr key={p}>
              <td className="px-5 py-2.5">
                <PriorityBadge priority={p} />
              </td>
              <td className="px-5 py-2.5 text-slate-700 tabular-nums">{sla ? formatHours(sla[p].responseHours) : '—'}</td>
              <td className="px-5 py-2.5 text-slate-700 tabular-nums">{sla ? formatHours(sla[p].resolutionHours) : '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}

export default function KnowledgeBase() {
  const [query, setQuery] = useState('');
  const [openId, setOpenId] = useState(ARTICLES[0].id);

  const results = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return ARTICLES;
    return ARTICLES.filter((a) => [a.title, a.category, ...a.steps].join(' ').toLowerCase().includes(term));
  }, [query]);

  return (
    <PageContainer>
      <PageHeader title="Knowledge & help" description="Playbooks for common incidents and how to work tickets in ResolveHub." />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-4">
          <Input type="search" icon={Search} placeholder="Search articles…" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search articles" />
          {results.length === 0 ? (
            <Card>
              <EmptyState icon={BookOpen} title="No matching articles" description="Try a different keyword." />
            </Card>
          ) : (
            results.map((article) => {
              const open = openId === article.id || Boolean(query);
              return (
                <Card key={article.id} className="overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setOpenId(open && !query ? null : article.id)}
                    className="flex w-full items-start justify-between gap-4 px-5 py-4 text-left hover:bg-slate-50"
                    aria-expanded={open}
                  >
                    <span>
                      <span className="text-xs font-semibold tracking-wide text-primary uppercase">{article.category}</span>
                      <span className="mt-0.5 block font-medium text-navy">{article.title}</span>
                    </span>
                    <ChevronDown className={clsx('mt-1 size-5 shrink-0 text-slate-400 transition-transform', open && 'rotate-180')} aria-hidden />
                  </button>
                  {open && (
                    <ol className="list-decimal space-y-2 border-t border-slate-100 px-5 py-4 pl-10 text-sm text-slate-600">
                      {article.steps.map((step) => (
                        <li key={step}>{step}</li>
                      ))}
                    </ol>
                  )}
                </Card>
              );
            })
          )}
        </div>
        <aside className="space-y-4">
          <SlaTable />
        </aside>
      </div>
    </PageContainer>
  );
}
