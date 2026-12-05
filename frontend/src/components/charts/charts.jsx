import {
  ResponsiveContainer, AreaChart, Area, LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
} from 'recharts'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/misc'
import { SimulatedTag } from '@/components/common'

/**
 * Chart palette — validated for colour-vision deficiency (adjacent ΔE ≥ 8)
 * and assigned in fixed order. Status colours are never reused for series.
 */
export const SERIES = ['#6b58a8', '#b07a16', '#0e8a73']
const AXIS = { stroke: '#a09fab', fontSize: 12, tickLine: false, axisLine: false }
const GRID = { stroke: '#e4e3e8', strokeDasharray: '0', vertical: false }

function ChartTooltip({ active, payload, label, unit = '' }) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-lg border border-ink-200 bg-surface px-3 py-2 text-[12.5px] shadow-raised">
      <p className="mb-1 font-medium text-ink-900">{label}</p>
      {payload.map((p) => (
        <p key={p.dataKey} className="flex items-center gap-2 text-ink-600">
          <span className="size-2 rounded-full" style={{ background: p.color }} aria-hidden="true" />
          {p.name}: <span className="font-semibold tabular text-ink-900">{p.value}{unit}</span>
        </p>
      ))}
    </div>
  )
}

const legendProps = { iconType: 'circle', iconSize: 8, wrapperStyle: { fontSize: 12.5, color: '#4a5770', paddingTop: 8 } }

export function ChartCard({ title, description, children, loading, height = 260, simulated = true, action, className }) {
  return (
    <Card className={className}>
      <CardHeader>
        <div className="min-w-0">
          <CardTitle>{title}</CardTitle>
          {description && <CardDescription>{description}</CardDescription>}
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {action}
          {simulated && <SimulatedTag />}
        </div>
      </CardHeader>
      <CardContent className="pt-2">
        {loading ? <Skeleton className="w-full rounded-xl" style={{ height }} /> : <div style={{ height }}>{children}</div>}
      </CardContent>
    </Card>
  )
}

export function AreaTrend({ data, x, series, unit }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
        <defs>
          {series.map((s, i) => (
            <linearGradient key={s.key} id={`fill-${s.key}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={SERIES[i]} stopOpacity={0.18} />
              <stop offset="100%" stopColor={SERIES[i]} stopOpacity={0} />
            </linearGradient>
          ))}
        </defs>
        <CartesianGrid {...GRID} />
        <XAxis dataKey={x} {...AXIS} minTickGap={16} />
        <YAxis {...AXIS} allowDecimals={false} />
        <Tooltip content={<ChartTooltip unit={unit} />} cursor={{ stroke: '#cbd3de' }} />
        {series.length > 1 && <Legend {...legendProps} />}
        {series.map((s, i) => (
          <Area key={s.key} type="monotone" dataKey={s.key} name={s.name} stroke={SERIES[i]} strokeWidth={2} fill={`url(#fill-${s.key})`} dot={false} activeDot={{ r: 4, strokeWidth: 2, stroke: '#fff' }} />
        ))}
      </AreaChart>
    </ResponsiveContainer>
  )
}

export function LineTrend({ data, x, series, unit, dashedKey }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
        <CartesianGrid {...GRID} />
        <XAxis dataKey={x} {...AXIS} minTickGap={16} />
        <YAxis {...AXIS} allowDecimals={false} />
        <Tooltip content={<ChartTooltip unit={unit} />} cursor={{ stroke: '#cbd3de' }} />
        {series.length > 1 && <Legend {...legendProps} />}
        {series.map((s, i) => (
          <Line key={s.key} type="monotone" dataKey={s.key} name={s.name} stroke={SERIES[i]} strokeWidth={2} strokeDasharray={s.key === dashedKey ? '5 4' : undefined} dot={false} activeDot={{ r: 4, strokeWidth: 2, stroke: '#fff' }} />
        ))}
      </LineChart>
    </ResponsiveContainer>
  )
}

export function Bars({ data, x, series, unit, layout = 'horizontal', stacked = false }) {
  const vertical = layout === 'vertical'
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} layout={layout} margin={{ top: 8, right: 8, left: vertical ? 8 : -16, bottom: 0 }} barCategoryGap="28%">
        <CartesianGrid {...GRID} vertical={vertical} horizontal={!vertical} />
        {vertical ? (
          <>
            <XAxis type="number" {...AXIS} domain={[0, 100]} unit={unit} />
            <YAxis type="category" dataKey={x} {...AXIS} width={110} />
          </>
        ) : (
          <>
            <XAxis dataKey={x} {...AXIS} minTickGap={8} />
            <YAxis {...AXIS} allowDecimals={false} />
          </>
        )}
        <Tooltip content={<ChartTooltip unit={unit} />} cursor={{ fill: 'rgb(15 24 40 / 0.04)' }} />
        {series.length > 1 && <Legend {...legendProps} />}
        {series.map((s, i) => (
          <Bar
            key={s.key}
            dataKey={s.key}
            name={s.name}
            fill={SERIES[i]}
            stackId={stacked ? 'a' : undefined}
            stroke="#fff"
            strokeWidth={stacked ? 2 : 0}
            radius={stacked ? (i === series.length - 1 ? [4, 4, 0, 0] : 0) : vertical ? [0, 4, 4, 0] : [4, 4, 0, 0]}
            maxBarSize={vertical ? 18 : 28}
          />
        ))}
      </BarChart>
    </ResponsiveContainer>
  )
}
