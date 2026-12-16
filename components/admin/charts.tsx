/* Small server-rendered charts: no chart library, just SVG and CSS. */

const monthDay = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

/** Leads per week: 12 bars, current week highlighted. */
export function WeeklyBars({ weeks }: { weeks: { week: string; n: number }[] }) {
  const max = Math.max(1, ...weeks.map((w) => w.n));
  const total = weeks.reduce((s, w) => s + w.n, 0);
  const W = 600;
  const H = 160;
  const gap = 8;
  const bw = (W - gap * (weeks.length - 1)) / weeks.length;
  return (
    <figure className="m-0">
      <svg viewBox={`0 0 ${W} ${H + 24}`} className="h-auto w-full" role="img" aria-label={`Leads per week, last 12 weeks: ${total} in total`}>
        <line x1={0} x2={W} y1={H + 0.5} y2={H + 0.5} className="stroke-line" />
        {weeks.map((w, i) => {
          const h = w.n ? Math.max(3, (w.n / max) * (H - 18)) : 0;
          const x = i * (bw + gap);
          const current = i === weeks.length - 1;
          return (
            <g key={w.week}>
              <title>{`Week of ${monthDay.format(new Date(w.week))}: ${w.n} lead${w.n === 1 ? "" : "s"}`}</title>
              <rect x={x} y={H - h} width={bw} height={h} rx={3} className={current ? "fill-signal" : "fill-bone/25"} />
              {w.n > 0 && (
                <text x={x + bw / 2} y={H - h - 5} textAnchor="middle" className="fill-mute text-[11px]">
                  {w.n}
                </text>
              )}
              {(i % 3 === 0 || current) && (
                <text x={x + bw / 2} y={H + 17} textAnchor="middle" className="fill-mute text-[11px]">
                  {current ? "This week" : monthDay.format(new Date(w.week))}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </figure>
  );
}

/** Ranked horizontal bars for a categorical breakdown. */
export function RankedBars({ rows, empty = "No data yet." }: { rows: { label: string; n: number }[]; empty?: string }) {
  if (!rows.length) return <p className="text-sm text-mute">{empty}</p>;
  const max = Math.max(...rows.map((r) => r.n));
  return (
    <ul className="grid gap-3">
      {rows.map((r) => (
        <li key={r.label} className="grid gap-1.5">
          <div className="flex justify-between gap-4 text-[13px]">
            <span>{r.label}</span>
            <span className="tabular-nums text-mute">{r.n}</span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-ink-3">
            <div className="h-full rounded-full bg-bone/60" style={{ width: `${(r.n / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}
