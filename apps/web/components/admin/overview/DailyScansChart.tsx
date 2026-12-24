"use client";

import { useLanguage } from "@/components/LanguageProvider";
import type { DailyScanBucket } from "@/lib/admin-overview";

interface DailyScansChartProps {
  buckets: DailyScanBucket[] | null;
}

export function DailyScansChart({ buckets }: DailyScansChartProps) {
  const { t } = useLanguage();
  const dt = t.admin.overview.dailyChart;

  if (buckets === null) {
    return (
      <section className="rounded-xl border border-stone-200 bg-white p-5 shadow-xs">
        <h2 className="text-lg font-bold text-stone-900">{dt.title}</h2>
        <p className="mt-3 text-sm text-stone-500">
          {t.admin.overview.notAvailable}
        </p>
      </section>
    );
  }

  const totalInWindow = buckets.reduce((sum, b) => sum + b.count, 0);
  const maxCount = Math.max(1, ...buckets.map((b) => b.count));

  const svgWidth = 560;
  const svgHeight = 160;
  const barSlot = svgWidth / buckets.length;
  const barWidth = Math.max(12, barSlot - 10);
  const chartBottom = 132;
  const maxBarHeight = 112;

  return (
    <section className="rounded-xl border border-stone-200 bg-white p-5 shadow-xs">
      <h2 className="text-lg font-bold text-stone-900">{dt.title}</h2>

      {totalInWindow === 0 ? (
        <p className="mt-4 rounded-lg bg-stone-50 px-4 py-6 text-center text-sm text-stone-600">
          {dt.empty}
        </p>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <svg
            viewBox={`0 0 ${svgWidth} ${svgHeight}`}
            role="img"
            aria-label={dt.ariaLabel}
            className="h-44 w-full min-w-[360px]"
          >
            <line
              x1={0}
              y1={chartBottom}
              x2={svgWidth}
              y2={chartBottom}
              stroke="#e7e5e4"
              strokeWidth={1}
            />
            {buckets.map((bucket, idx) => {
              const height =
                bucket.count === 0
                  ? 2
                  : Math.max(4, Math.round((bucket.count / maxCount) * maxBarHeight));
              const x = idx * barSlot + (barSlot - barWidth) / 2;
              const y = chartBottom - height;
              const shortDate = bucket.date.slice(5);
              return (
                <g key={bucket.date}>
                  <rect
                    x={x}
                    y={y}
                    width={barWidth}
                    height={height}
                    rx={3}
                    fill={bucket.count === 0 ? "#d6d3d1" : "#14532D"}
                  >
                    <title>{`${bucket.date}: ${bucket.count}`}</title>
                  </rect>
                  {idx % 2 === 0 && (
                    <text
                      x={x + barWidth / 2}
                      y={chartBottom + 16}
                      textAnchor="middle"
                      fontSize="10"
                      fill="#57534e"
                    >
                      {shortDate}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        </div>
      )}

      <details className="mt-3 text-sm">
        <summary className="cursor-pointer font-medium text-[#14532D] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D]">
          {dt.tableToggle}
        </summary>
        <div className="mt-2 overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-stone-200 text-stone-600">
                <th className="py-1.5 pr-4 font-semibold">{dt.dateCol}</th>
                <th className="py-1.5 font-semibold">{dt.countCol}</th>
              </tr>
            </thead>
            <tbody>
              {buckets.map((bucket) => (
                <tr key={bucket.date} className="border-b border-stone-100">
                  <td className="py-1 pr-4 text-stone-700">{bucket.date}</td>
                  <td className="py-1 font-medium text-stone-900">
                    {bucket.count}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </section>
  );
}
