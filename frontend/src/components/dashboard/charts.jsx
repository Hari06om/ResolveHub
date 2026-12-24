import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import EmptyState from '../common/EmptyState.jsx';
import { ChartColumn } from 'lucide-react';

const AXIS = { fontSize: 12, fill: '#64748b' };
const GRID = '#e2e8f0';

function ChartTooltip({ active, payload, label, valueSuffix = '' }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs shadow-pop">
      {label && <p className="mb-1 font-semibold text-navy">{label}</p>}
      {payload.map((entry) => (
        <p key={entry.dataKey ?? entry.name} className="flex items-center gap-2 text-slate-600">
          <span className="size-2 rounded-full" style={{ background: entry.color || entry.payload?.fill }} />
          {entry.name}: <span className="font-semibold text-slate-800 tabular-nums">{entry.value ?? '—'}{entry.value !== null && valueSuffix}</span>
        </p>
      ))}
    </div>
  );
}

const hasData = (data, keys) => data?.some((row) => keys.some((k) => Number(row[k]) > 0));

function NoData() {
  return <EmptyState icon={ChartColumn} title="No data for this period" compact />;
}

/** Vertical bars, one colour per category. */
export function CategoryBarChart({ data, xKey, yKey = 'count', colors, height = 260, name = 'Tickets' }) {
  if (!hasData(data, [yKey])) return <NoData />;
  return (
    <div style={{ height }} role="img" aria-label={`${name} by ${xKey}: ${data.map((d) => `${d[xKey]} ${d[yKey]}`).join(', ')}`}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke={GRID} />
          <XAxis dataKey={xKey} tick={AXIS} axisLine={false} tickLine={false} interval={0} />
          <YAxis allowDecimals={false} tick={AXIS} axisLine={false} tickLine={false} />
          <Tooltip cursor={{ fill: '#f1f5f9' }} content={<ChartTooltip />} />
          <Bar dataKey={yKey} name={name} radius={[6, 6, 0, 0]} maxBarSize={48} animationDuration={500}>
            {data.map((entry) => (
              <Cell key={entry[xKey]} fill={colors?.[entry[xKey]] ?? '#2563eb'} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Horizontal bars for long labels (e.g. categories). */
export function HorizontalBarChart({ data, labelKey = 'name', valueKey = 'count', height, color = '#2563eb', name = 'Tickets' }) {
  if (!hasData(data, [valueKey])) return <NoData />;
  const h = height ?? Math.max(160, data.length * 38);
  return (
    <div style={{ height: h }} role="img" aria-label={`${name}: ${data.map((d) => `${d[labelKey]} ${d[valueKey]}`).join(', ')}`}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 0, right: 16, left: 8, bottom: 0 }}>
          <CartesianGrid horizontal={false} stroke={GRID} />
          <XAxis type="number" allowDecimals={false} tick={AXIS} axisLine={false} tickLine={false} />
          <YAxis type="category" dataKey={labelKey} tick={AXIS} axisLine={false} tickLine={false} width={150} />
          <Tooltip cursor={{ fill: '#f1f5f9' }} content={<ChartTooltip />} />
          <Bar dataKey={valueKey} name={name} fill={color} radius={[0, 6, 6, 0]} maxBarSize={22} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function DonutChart({ data: raw, nameKey, valueKey = 'count', colors, height = 260 }) {
  // Follow the colour map's order (e.g. Critical → Low) for a predictable legend.
  const order = Object.keys(colors);
  const data = raw ? [...raw].sort((a, b) => order.indexOf(a[nameKey]) - order.indexOf(b[nameKey])) : raw;
  const total = data?.reduce((acc, d) => acc + d[valueKey], 0) ?? 0;
  if (!total) return <NoData />;
  return (
    <div style={{ height }} className="relative" role="img" aria-label={data.map((d) => `${d[nameKey]} ${d[valueKey]}`).join(', ')}>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={data} dataKey={valueKey} nameKey={nameKey} innerRadius="58%" outerRadius="82%" paddingAngle={2} stroke="none" animationDuration={500}>
            {data.map((entry) => (
              <Cell key={entry[nameKey]} fill={colors[entry[nameKey]]} />
            ))}
          </Pie>
          <Tooltip content={<ChartTooltip />} />
          <Legend iconType="circle" iconSize={8} itemSorter={null} wrapperStyle={{ fontSize: 12, color: '#475569' }} />
        </PieChart>
      </ResponsiveContainer>
      <div className="pointer-events-none absolute inset-x-0 top-[calc(50%-18px)] -translate-y-1/2 text-center">
        <p className="text-2xl font-semibold text-navy tabular-nums">{total}</p>
        <p className="text-xs text-slate-500">active</p>
      </div>
    </div>
  );
}

/** Multi-series area chart for daily trends. */
export function TrendChart({ data, xKey = 'date', series, height = 280, valueSuffix = '' }) {
  if (!hasData(data, series.map((s) => s.key))) return <NoData />;
  return (
    <div style={{ height }} role="img" aria-label={`Trend of ${series.map((s) => s.name).join(' and ')}`}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
          <defs>
            {series.map((s) => (
              <linearGradient key={s.key} id={`grad-${s.key}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={s.color} stopOpacity={0.22} />
                <stop offset="100%" stopColor={s.color} stopOpacity={0} />
              </linearGradient>
            ))}
          </defs>
          <CartesianGrid vertical={false} stroke={GRID} />
          <XAxis
            dataKey={xKey}
            tick={AXIS}
            axisLine={false}
            tickLine={false}
            minTickGap={24}
            tickFormatter={(v) => new Date(`${v}T00:00:00Z`).toLocaleDateString(undefined, { day: 'numeric', month: 'short', timeZone: 'UTC' })}
          />
          <YAxis allowDecimals={false} tick={AXIS} axisLine={false} tickLine={false} />
          <Tooltip
            content={<ChartTooltip valueSuffix={valueSuffix} />}
            labelFormatter={(v) => new Date(`${v}T00:00:00Z`).toLocaleDateString(undefined, { dateStyle: 'medium', timeZone: 'UTC' })}
          />
          <Legend iconType="circle" iconSize={8} itemSorter={null} wrapperStyle={{ fontSize: 12, color: '#475569' }} />
          {series.map((s) => (
            <Area
              key={s.key}
              type="linear"
              dataKey={s.key}
              name={s.name}
              stroke={s.color}
              strokeWidth={2}
              fill={`url(#grad-${s.key})`}
              connectNulls
              dot={data.length <= 31 ? { r: 2.5, strokeWidth: 0, fill: s.color } : false}
              activeDot={{ r: 4 }}
            />
          ))}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
