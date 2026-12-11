import type {
  ChartPoint,
  DonutSlice,
  StackedBarPoint,
} from "@/lib/reports/queries";

export function LineChartCard({
  title,
  data,
  emptyMessage,
}: {
  title: string;
  data: ChartPoint[];
  emptyMessage: string;
}) {
  const maxVal = Math.max(1, ...data.map((d) => d.value));
  const width = 560;
  const height = 160;
  const padX = 36;
  const padTop = 22;
  const padBottom = 28;
  const plotW = width - padX * 2;
  const plotH = height - padTop - padBottom;

  const coords = data.map((pt, idx) => {
    const x =
      data.length === 1
        ? padX + plotW / 2
        : padX + (idx / (data.length - 1)) * plotW;
    const y = padTop + plotH - (pt.value / maxVal) * plotH;
    return { ...pt, x, y };
  });

  const polylinePoints = coords.map((c) => `${c.x},${c.y}`).join(" ");

  return (
    <div className="flex flex-col gap-2.5 rounded-[10px] border border-[#d3e3ea] bg-white p-4">
      <h2 className="text-[14px] font-semibold text-[#010e21]">{title}</h2>
      {data.length === 0 ? (
        <div className="grid h-[170px] place-items-center rounded-[8px] border border-[#d3e3ea] bg-[#f3f9fb]/50 px-4 text-center text-[13px] text-[#4a6478]">
          {emptyMessage}
        </div>
      ) : (
        <div className="rounded-[8px] border border-[#d3e3ea] bg-white px-3 py-2">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            role="img"
            aria-label={title}
            className="h-[164px] w-full"
          >
            {/* Baseline */}
            <line
              x1={padX}
              y1={padTop + plotH}
              x2={width - padX}
              y2={padTop + plotH}
              stroke="#d3e3ea"
              strokeWidth="1"
            />
            {coords.length > 1 ? (
              <polyline
                fill="none"
                stroke="#023859"
                strokeWidth="2"
                strokeLinejoin="round"
                strokeLinecap="round"
                points={polylinePoints}
              />
            ) : null}
            {coords.map((pt, idx) => (
              <g key={`${pt.label}-${idx}`}>
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r="4"
                  fill="#54acbf"
                  stroke="#023859"
                  strokeWidth="1.5"
                />
                <text
                  x={pt.x}
                  y={pt.y - 8}
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight="600"
                  fill="#010e21"
                >
                  {pt.value}
                </text>
                <text
                  x={pt.x}
                  y={height - 8}
                  textAnchor="middle"
                  fontSize="10"
                  fill="#4a6478"
                >
                  {pt.label}
                </text>
              </g>
            ))}
          </svg>
        </div>
      )}
    </div>
  );
}

export function BarChartCard({
  title,
  data,
  emptyMessage,
  formatValue,
}: {
  title: string;
  data: ChartPoint[];
  emptyMessage: string;
  formatValue?: (val: number) => string;
}) {
  const maxVal = Math.max(1, ...data.map((d) => d.value));
  const width = 520;
  const height = 170;
  const padX = 28;
  const padTop = 24;
  const padBottom = 30;
  const plotW = width - padX * 2;
  const plotH = height - padTop - padBottom;
  const slotW = data.length > 0 ? plotW / data.length : plotW;
  const barW = Math.min(44, Math.max(18, slotW * 0.52));

  return (
    <div className="flex flex-col gap-2.5 rounded-[10px] border border-[#d3e3ea] bg-white p-4">
      <h2 className="text-[14px] font-semibold text-[#010e21]">{title}</h2>
      {data.length === 0 ? (
        <div className="grid h-[170px] place-items-center rounded-[8px] border border-[#d3e3ea] bg-[#f3f9fb]/50 px-4 text-center text-[13px] text-[#4a6478]">
          {emptyMessage}
        </div>
      ) : (
        <div className="rounded-[8px] border border-[#d3e3ea] bg-white px-3 py-2">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            role="img"
            aria-label={title}
            className="h-[164px] w-full"
          >
            <line
              x1={padX}
              y1={padTop + plotH}
              x2={width - padX}
              y2={padTop + plotH}
              stroke="#d3e3ea"
              strokeWidth="1"
            />
            {data.map((pt, idx) => {
              const barH = Math.max(4, (pt.value / maxVal) * plotH);
              const cx = padX + idx * slotW + slotW / 2;
              const x = cx - barW / 2;
              const y = padTop + plotH - barH;
              const labelText = formatValue
                ? formatValue(pt.value)
                : String(pt.value);
              return (
                <g key={`${pt.label}-${idx}`}>
                  <rect
                    x={x}
                    y={y}
                    width={barW}
                    height={barH}
                    rx="3"
                    fill="#023859"
                  />
                  <text
                    x={cx}
                    y={y - 6}
                    textAnchor="middle"
                    fontSize="9.5"
                    fontWeight="600"
                    fill="#010e21"
                  >
                    {labelText}
                  </text>
                  <text
                    x={cx}
                    y={height - 10}
                    textAnchor="middle"
                    fontSize="10"
                    fill="#4a6478"
                  >
                    {pt.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      )}
    </div>
  );
}

export function StackedBarChartCard({
  title,
  data,
  primaryLabel,
  secondaryLabel,
  emptyMessage,
}: {
  title: string;
  data: StackedBarPoint[];
  primaryLabel: string;
  secondaryLabel: string;
  emptyMessage: string;
}) {
  const totals = data.map((d) => d.primary + d.secondary);
  const maxTotal = Math.max(1, ...totals);
  const width = 560;
  const height = 176;
  const padX = 28;
  const padTop = 24;
  const padBottom = 32;
  const plotW = width - padX * 2;
  const plotH = height - padTop - padBottom;
  const slotW = data.length > 0 ? plotW / data.length : plotW;
  const barW = Math.min(40, Math.max(18, slotW * 0.48));

  return (
    <div className="flex flex-col gap-2.5 rounded-[10px] border border-[#d3e3ea] bg-white p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-[14px] font-semibold text-[#010e21]">{title}</h2>
        <div className="flex items-center gap-4 text-[12px] text-[#4a6478]">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-[2px] bg-[#023859]" />
            {primaryLabel}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-[2px] bg-[#54acbf]" />
            {secondaryLabel}
          </span>
        </div>
      </div>

      {data.length === 0 ? (
        <div className="grid h-[170px] place-items-center rounded-[8px] border border-[#d3e3ea] bg-[#f3f9fb]/50 px-4 text-center text-[13px] text-[#4a6478]">
          {emptyMessage}
        </div>
      ) : (
        <div className="rounded-[8px] border border-[#d3e3ea] bg-white px-3 py-2">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            role="img"
            aria-label={title}
            className="h-[170px] w-full"
          >
            <line
              x1={padX}
              y1={padTop + plotH}
              x2={width - padX}
              y2={padTop + plotH}
              stroke="#d3e3ea"
              strokeWidth="1"
            />
            {data.map((pt, idx) => {
              const total = pt.primary + pt.secondary;
              const totalH = total > 0 ? Math.max(6, (total / maxTotal) * plotH) : 0;
              const secH =
                total > 0 ? (pt.secondary / total) * totalH : 0;
              const priH = totalH - secH;
              const cx = padX + idx * slotW + slotW / 2;
              const x = cx - barW / 2;
              const baseY = padTop + plotH;

              return (
                <g key={`${pt.label}-${idx}`}>
                  {secH > 0 ? (
                    <rect
                      x={x}
                      y={baseY - secH}
                      width={barW}
                      height={secH}
                      fill="#54acbf"
                    />
                  ) : null}
                  {priH > 0 ? (
                    <rect
                      x={x}
                      y={baseY - secH - priH}
                      width={barW}
                      height={priH}
                      fill="#023859"
                    />
                  ) : null}
                  <text
                    x={cx}
                    y={baseY - totalH - 6}
                    textAnchor="middle"
                    fontSize="9.5"
                    fontWeight="600"
                    fill="#010e21"
                  >
                    {pt.primary}/{total}
                  </text>
                  <text
                    x={cx}
                    y={height - 10}
                    textAnchor="middle"
                    fontSize="10"
                    fill="#4a6478"
                  >
                    {pt.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      )}
    </div>
  );
}

export function DonutChartCard({
  title,
  slices,
  emptyMessage,
  formatValue,
}: {
  title: string;
  slices: DonutSlice[];
  emptyMessage: string;
  formatValue?: (val: number) => string;
}) {
  const total = slices.reduce((acc, s) => acc + s.value, 0);
  const radius = 44;
  const circumference = 2 * Math.PI * radius;

  const segments = slices.reduce<
    Array<DonutSlice & { length: number; offset: number }>
  >((acc, slice) => {
    const prevSum = acc.reduce((sum, item) => sum + item.length, 0);
    const ratio = total > 0 ? slice.value / total : 0;
    const length = ratio * circumference;
    acc.push({
      ...slice,
      length,
      offset: -prevSum,
    });
    return acc;
  }, []);

  return (
    <div className="flex flex-col gap-2.5 rounded-[10px] border border-[#d3e3ea] bg-white p-4">
      <h2 className="text-[14px] font-semibold text-[#010e21]">{title}</h2>
      {total === 0 ? (
        <div className="grid h-[170px] place-items-center rounded-[8px] border border-[#d3e3ea] bg-[#f3f9fb]/50 px-4 text-center text-[13px] text-[#4a6478]">
          {emptyMessage}
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-center gap-8 rounded-[8px] border border-[#d3e3ea] bg-white px-6 py-4 sm:justify-start">
          <svg
            viewBox="0 0 120 120"
            role="img"
            aria-label={title}
            className="h-[132px] w-[132px] shrink-0 -rotate-90"
          >
            <circle
              cx="60"
              cy="60"
              r={radius}
              fill="none"
              stroke="#eef4f7"
              strokeWidth="22"
            />
            {segments.map((seg) =>
              seg.length > 0 ? (
                <circle
                  key={seg.label}
                  cx="60"
                  cy="60"
                  r={radius}
                  fill="none"
                  stroke={seg.color}
                  strokeWidth="22"
                  strokeDasharray={`${seg.length} ${circumference - seg.length}`}
                  strokeDashoffset={seg.offset}
                />
              ) : null,
            )}
          </svg>

          <ul className="space-y-2 text-[13px]">
            {slices.map((slice) => {
              const pct = total > 0 ? Math.round((slice.value / total) * 100) : 0;
              return (
                <li key={slice.label} className="flex items-center gap-2.5">
                  <span
                    className="h-3 w-3 shrink-0 rounded-[2px] border border-[#d3e3ea]"
                    style={{ backgroundColor: slice.color }}
                  />
                  <span className="text-[#010e21]">{slice.label}</span>
                  <span className="font-semibold text-[#023859]">
                    {formatValue ? formatValue(slice.value) : slice.value} ({pct}
                    %)
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
