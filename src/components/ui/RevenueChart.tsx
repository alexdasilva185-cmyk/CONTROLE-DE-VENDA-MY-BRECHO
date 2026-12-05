import React, { useState, useMemo } from 'react';
import { formatCurrency } from '../../utils/formatters';
import { BarChart3 } from 'lucide-react';

export interface ChartPoint {
  label: string;
  sublabel?: string;
  value: number;
}

interface RevenueChartProps {
  data: ChartPoint[];
  emptyMessage?: string;
}

function buildSmoothPath(points: { x: number; y: number }[]): string {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;

  let path = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;

    path += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return path;
}

export const RevenueChart: React.FC<RevenueChartProps> = ({
  data,
  emptyMessage = 'Registre mais vendas neste período para visualizar a curva de desempenho.',
}) => {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const hasEnoughData = useMemo(() => {
    const positiveCount = data.filter((d) => d.value > 0).length;
    return data.length >= 2 && positiveCount >= 1;
  }, [data]);

  const svgWidth = 360;
  const svgHeight = 96;
  const padX = 10;
  const padTop = 14;
  const padBottom = 14;
  const innerW = svgWidth - padX * 2;
  const innerH = svgHeight - padTop - padBottom;

  const { coords, linePath, areaPath, maxValue } = useMemo(() => {
    if (!hasEnoughData) {
      return { coords: [], linePath: '', areaPath: '', maxValue: 0 };
    }

    const values = data.map((d) => Math.max(0, Number(d.value) || 0));
    const maxVal = Math.max(...values, 1);

    const pts = values.map((val, idx) => {
      const ratioX = data.length > 1 ? idx / (data.length - 1) : 0.5;
      const ratioY = val / maxVal;
      return {
        x: padX + ratioX * innerW,
        y: padTop + (1 - ratioY) * innerH,
      };
    });

    const line = buildSmoothPath(pts);
    const baselineY = padTop + innerH;
    const area =
      pts.length > 0
        ? `${line} L ${pts[pts.length - 1].x.toFixed(1)} ${baselineY.toFixed(1)} L ${pts[0].x.toFixed(1)} ${baselineY.toFixed(1)} Z`
        : '';

    return { coords: pts, linePath: line, areaPath: area, maxValue: maxVal };
  }, [data, hasEnoughData, innerH, innerW]);

  if (!hasEnoughData) {
    return (
      <div className="rounded-[14px] bg-[#0B1A21]/65 border border-[#254049]/60 px-4 py-4 flex items-center gap-3">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#10232B] border border-[#254049] text-[#718491]">
          <BarChart3 className="w-4 h-4" />
        </div>
        <p className="text-[12px] text-[#718491] leading-snug">{emptyMessage}</p>
      </div>
    );
  }

  const clampedIndex =
    activeIndex !== null && activeIndex >= 0 && activeIndex < data.length ? activeIndex : null;
  const inspectedPoint = clampedIndex !== null ? data[clampedIndex] : null;
  const inspectedCoord = clampedIndex !== null ? coords[clampedIndex] : null;

  return (
    <div className="relative rounded-[14px] bg-[#0B1A21]/55 border border-[#254049]/60 px-3 pt-2.5 pb-2">
      {/* Header / Interactive inspection readout */}
      <div className="flex items-center justify-between text-[11px] mb-1 min-h-[18px]">
        {inspectedPoint ? (
          <>
            <span className="text-[#A7B6C5] font-medium truncate">
              {inspectedPoint.label}
              {inspectedPoint.sublabel ? ` · ${inspectedPoint.sublabel}` : ''}
            </span>
            <span className="text-[#35F2B0] font-bold tabular-money shrink-0 ml-2">
              {formatCurrency(inspectedPoint.value)}
            </span>
          </>
        ) : (
          <>
            <span className="text-[#718491] font-medium">Desempenho real no período</span>
            <span className="text-[#A7B6C5] tabular-money font-medium">
              Pico: {formatCurrency(maxValue)}
            </span>
          </>
        )}
      </div>

      {/* Responsive SVG Area & Line Chart */}
      <svg
        viewBox={`0 0 ${svgWidth} ${svgHeight}`}
        className="w-full h-[88px] overflow-visible select-none"
        role="img"
        aria-label="Gráfico de desempenho de vendas do período"
        onMouseLeave={() => setActiveIndex(null)}
      >
        <defs>
          <linearGradient id="myBrechoRevenueFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#00D68F" stopOpacity="0.28" />
            <stop offset="75%" stopColor="#00C9A7" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#00C9A7" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Subtle horizontal reference gridlines */}
        <line
          x1={padX}
          y1={padTop}
          x2={svgWidth - padX}
          y2={padTop}
          stroke="#254049"
          strokeOpacity="0.45"
          strokeDasharray="3 4"
        />
        <line
          x1={padX}
          y1={padTop + innerH / 2}
          x2={svgWidth - padX}
          y2={padTop + innerH / 2}
          stroke="#254049"
          strokeOpacity="0.35"
          strokeDasharray="3 4"
        />
        <line
          x1={padX}
          y1={padTop + innerH}
          x2={svgWidth - padX}
          y2={padTop + innerH}
          stroke="#254049"
          strokeOpacity="0.5"
        />

        {/* Smooth translucent green fill */}
        <path d={areaPath} fill="url(#myBrechoRevenueFill)" />

        {/* Smooth green curve */}
        <path
          d={linePath}
          fill="none"
          stroke="#00D68F"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Active vertical guide & highlighted point */}
        {inspectedCoord && (
          <>
            <line
              x1={inspectedCoord.x}
              y1={padTop}
              x2={inspectedCoord.x}
              y2={padTop + innerH}
              stroke="#35F2B0"
              strokeOpacity="0.35"
              strokeDasharray="2 3"
            />
            <circle
              cx={inspectedCoord.x}
              cy={inspectedCoord.y}
              r="5.5"
              fill="#00D68F"
              fillOpacity="0.25"
            />
            <circle
              cx={inspectedCoord.x}
              cy={inspectedCoord.y}
              r="3.2"
              fill="#35F2B0"
              stroke="#071218"
              strokeWidth="1.5"
            />
          </>
        )}

        {/* Invisible hit targets for hover & touch inspection */}
        {coords.map((pt, idx) => {
          const sliceW = innerW / Math.max(coords.length - 1, 1);
          const xStart = Math.max(0, pt.x - sliceW / 2);
          return (
            <rect
              key={idx}
              x={xStart}
              y={0}
              width={Math.max(sliceW, 18)}
              height={svgHeight}
              fill="transparent"
              className="cursor-pointer"
              onMouseEnter={() => setActiveIndex(idx)}
              onClick={() => setActiveIndex((prev) => (prev === idx ? null : idx))}
            />
          );
        })}
      </svg>

      {/* First and last x-axis labels */}
      <div className="flex items-center justify-between text-[10px] text-[#718491] tabular-money mt-0.5 px-0.5">
        <span>{data[0]?.label}</span>
        {data.length > 2 && <span>{data[Math.floor(data.length / 2)]?.label}</span>}
        <span>{data[data.length - 1]?.label}</span>
      </div>
    </div>
  );
};
