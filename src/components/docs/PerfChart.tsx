export interface PerfMetricRow {
  label: string;
  /** Baseline value (e.g. default engine path) */
  baseline: number;
  /** Optimized / plugin value */
  optimized: number;
  note?: string;
}

export interface PerfChartProps {
  title: string;
  subtitle?: string;
  unit?: string;
  baselineLabel?: string;
  optimizedLabel?: string;
  /** True when lower values are better (e.g. GPU ms, VRAM MB, Draw Calls) */
  lowerIsBetter?: boolean;
  rows: PerfMetricRow[];
}

/**
 * Hardware benchmark comparison chart for Unreal / Unity plugins.
 * Displays Baseline vs Plugin metrics with clear improvement deltas.
 */
export default function PerfChart({
  title,
  subtitle,
  unit = 'ms',
  baselineLabel = 'Default Pipeline',
  optimizedLabel = 'Plugin Enabled',
  lowerIsBetter = true,
  rows,
}: PerfChartProps) {
  const maxValue = Math.max(...rows.flatMap((row) => [row.baseline, row.optimized]), Number.EPSILON);

  const bar = (value: number, kind: 'baseline' | 'optimized') => (
    <div className="perf-bar">
      <div className="perf-track">
        <div data-kind={kind} style={{ width: `${(value / maxValue) * 100}%` }} />
      </div>
      <code>
        {value} {unit}
      </code>
    </div>
  );

  return (
    <figure className="perf kit-block">
      <figcaption>
        <div>
          <strong>{title}</strong>
          {subtitle && <p>{subtitle}</p>}
        </div>
        <ul className="perf-legend">
          <li data-kind="baseline">{baselineLabel}</li>
          <li data-kind="optimized">{optimizedLabel}</li>
        </ul>
      </figcaption>

      {rows.map((row) => {
        const delta = row.baseline
          ? Math.round(((row.optimized - row.baseline) / row.baseline) * 100)
          : 0;
        const better = lowerIsBetter ? delta < 0 : delta > 0;
        return (
          <div key={row.label} className="perf-row">
            <div className="perf-row-head">
              <span>
                <b>{row.label}</b>
                {row.note && <small>{row.note}</small>}
              </span>
              {delta !== 0 && (
                <span className="perf-delta" data-better={better}>
                  {delta > 0 ? '+' : '−'}
                  {Math.abs(delta)}%
                </span>
              )}
            </div>
            {bar(row.baseline, 'baseline')}
            {bar(row.optimized, 'optimized')}
          </div>
        );
      })}
    </figure>
  );
}
