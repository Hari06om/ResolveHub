import { RotateCcw, Save } from 'lucide-react';
import { useState } from 'react';
import Alert from '../../components/common/Alert.jsx';
import Button from '../../components/common/Button.jsx';
import Card, { CardBody, CardHeader } from '../../components/common/Card.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import { PageLoader } from '../../components/common/Spinner.jsx';
import Switch from '../../components/common/Switch.jsx';
import PageContainer, { PageHeader } from '../../components/layout/PageContainer.jsx';
import PriorityBadge from '../../components/tickets/PriorityBadge.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { useSettings, useUpdateSettings } from '../../hooks/queries.js';
import { PRIORITIES } from '../../utils/constants.js';
import { getErrorMessage } from '../../utils/errors.js';

const DEFAULTS = {
  Critical: { responseHours: 0.5, resolutionHours: 2 },
  High: { responseHours: 1, resolutionHours: 4 },
  Medium: { responseHours: 2, resolutionHours: 8 },
  Low: { responseHours: 4, resolutionHours: 24 },
};

function validate(sla) {
  const errors = {};
  for (const p of PRIORITIES) {
    const { responseHours: r, resolutionHours: s } = sla[p];
    if (!(r >= 0.25 && r <= 720)) errors[`${p}.responseHours`] = 'Between 0.25 and 720';
    if (!(s >= 0.5 && s <= 2160)) errors[`${p}.resolutionHours`] = 'Between 0.5 and 2160';
    else if (s < r) errors[`${p}.resolutionHours`] = 'Must be ≥ response target';
  }
  return errors;
}

export default function SettingsPage() {
  const { data, isLoading, error, refetch } = useSettings();
  if (isLoading) return <PageLoader />;
  if (error) {
    return (
      <PageContainer>
        <Card>
          <ErrorState error={error} onRetry={refetch} />
        </Card>
      </PageContainer>
    );
  }
  return <SettingsForm settings={data.settings} />;
}

function SettingsForm({ settings }) {
  const toast = useToast();
  const update = useUpdateSettings();
  const [sla, setSla] = useState(() => structuredClone(settings.sla));
  const [autoAssign, setAutoAssign] = useState(settings.autoAssign);
  const [errors, setErrors] = useState({});

  const setValue = (priority, field, raw) => {
    setSla((current) => ({ ...current, [priority]: { ...current[priority], [field]: raw === '' ? '' : Number(raw) } }));
    setErrors((e) => ({ ...e, [`${priority}.${field}`]: undefined }));
  };

  const saveSla = async (event) => {
    event.preventDefault();
    const validation = validate(sla);
    setErrors(validation);
    if (Object.keys(validation).length) return;
    try {
      await update.mutateAsync({ sla });
      toast.success('SLA targets saved. They apply to new tickets and priority changes.');
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const toggleAutoAssign = async (value) => {
    setAutoAssign(value);
    try {
      await update.mutateAsync({ autoAssign: value });
      toast.success(value ? 'Auto-assignment enabled.' : 'Auto-assignment disabled. New tickets will wait in the unassigned queue.');
    } catch (err) {
      setAutoAssign(!value);
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <PageContainer size="md">
      <PageHeader title="Settings" description="Service desk configuration for assignment and SLA targets." />
      <div className="space-y-6">
        <Card>
          <CardHeader title="Assignment" />
          <CardBody>
            <Switch
              id="auto-assign"
              checked={autoAssign}
              onChange={toggleAutoAssign}
              disabled={update.isPending}
              label="Workload-based auto-assignment"
              description="New tickets go to the active, available agent with the fewest active tickets (ties: longest since last assignment)."
            />
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="SLA targets" description="Calendar hours from ticket creation. Decimals allowed (0.5 = 30 minutes)." />
          <form onSubmit={saveSla} noValidate>
            <div className="scrollbar-thin overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead className="bg-slate-50/70 text-left text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
                  <tr>
                    <th className="px-5 py-2.5">Priority</th>
                    <th className="px-4 py-2.5">First response (hours)</th>
                    <th className="px-5 py-2.5">Resolution (hours)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {PRIORITIES.map((p) => (
                    <tr key={p}>
                      <td className="px-5 py-3">
                        <PriorityBadge priority={p} />
                      </td>
                      {['responseHours', 'resolutionHours'].map((field) => {
                        const key = `${p}.${field}`;
                        return (
                          <td key={field} className="px-4 py-3 align-top last:pr-5">
                            <input
                              type="number"
                              step="0.25"
                              min="0.25"
                              aria-label={`${p} ${field === 'responseHours' ? 'first response' : 'resolution'} hours`}
                              aria-invalid={errors[key] ? true : undefined}
                              className={`input-base w-32 ${errors[key] ? 'input-error' : ''}`}
                              value={sla[p][field]}
                              onChange={(e) => setValue(p, field, e.target.value)}
                            />
                            {errors[key] && <p className="mt-1 text-xs font-medium text-danger">{errors[key]}</p>}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="space-y-4 border-t border-slate-100 px-5 py-4">
              <Alert variant="info">Existing tickets keep their deadlines. Changing a ticket&apos;s priority recalculates its deadlines with the current targets.</Alert>
              <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                <Button variant="ghost" icon={RotateCcw} onClick={() => setSla(structuredClone(DEFAULTS))}>
                  Reset to defaults
                </Button>
                <Button type="submit" icon={Save} loading={update.isPending}>
                  Save SLA targets
                </Button>
              </div>
            </div>
          </form>
        </Card>
      </div>
    </PageContainer>
  );
}
