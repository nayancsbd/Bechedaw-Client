"use client";

import { BarChart3 } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export const CHART_COLORS = [
  "#0F766E",
  "#F59E0B",
  "#2563EB",
  "#16A34A",
  "#DC2626",
  "#115E59",
  "#D97706",
  "#6B7280",
];

interface ChartCardShellProps {
  title: string;
  subtitle?: string;
  isLoading?: boolean;
  isEmpty?: boolean;
  emptyText?: string;
  className?: string;
  children: React.ReactNode;
}

function ChartCardShell({
  title,
  subtitle,
  isLoading = false,
  isEmpty = false,
  emptyText = "No chart data available yet.",
  className,
  children,
}: ChartCardShellProps) {
  return (
    <Card
      className={cn(
        "rounded-xl border border-[#E5E7EB] bg-white shadow-sm",
        className,
      )}
    >
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-bold text-[#1F2937]">
          {title}
        </CardTitle>
        {subtitle ? (
          <p className="text-xs text-[#6B7280]">{subtitle}</p>
        ) : null}
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <Skeleton className="h-64 w-full rounded-lg" />
        ) : isEmpty ? (
          <div className="flex h-64 flex-col items-center justify-center rounded-lg border border-dashed border-[#E5E7EB] bg-[#FAFAF7] text-center">
            <BarChart3
              className="mb-2 h-6 w-6 text-[#6B7280]/60"
              aria-hidden="true"
            />
            <p className="text-sm text-[#6B7280]">{emptyText}</p>
          </div>
        ) : (
          <div className="h-64 w-full">{children}</div>
        )}
      </CardContent>
    </Card>
  );
}

const TOOLTIP_STYLE = {
  backgroundColor: "#FFFFFF",
  border: "1px solid #E5E7EB",
  borderRadius: "10px",
  fontSize: "12px",
  color: "#1F2937",
  boxShadow: "0 4px 12px rgba(15, 23, 42, 0.08)",
};

export interface LineSeriesConfig {
  dataKey: string;
  name: string;
  color?: string;
}

export function MarketLineChart<T extends object>({
  title,
  subtitle,
  data,
  xKey,
  series,
  isLoading,
  className,
  valueFormatter,
}: {
  title: string;
  subtitle?: string;
  data: T[];
  xKey: string;
  series: LineSeriesConfig[];
  isLoading?: boolean;
  className?: string;
  valueFormatter?: (value: number) => string;
}) {
  return (
    <ChartCardShell
      title={title}
      subtitle={subtitle}
      isLoading={isLoading}
      isEmpty={!data || data.length === 0}
      className={className}
    >
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={data}
          margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
          <XAxis
            dataKey={xKey}
            tick={{ fill: "#6B7280", fontSize: 11 }}
            axisLine={{ stroke: "#E5E7EB" }}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: "#6B7280", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            width={48}
          />
          <Tooltip
            contentStyle={TOOLTIP_STYLE}
            formatter={(value) => {
              const num = Number(value ?? 0);
              return valueFormatter ? valueFormatter(num) : num;
            }}
          />
          {series.length > 1 ? (
            <Legend wrapperStyle={{ fontSize: "12px" }} />
          ) : null}
          {series.map((s, idx) => (
            <Line
              key={s.dataKey}
              type="monotone"
              dataKey={s.dataKey}
              name={s.name}
              stroke={s.color ?? CHART_COLORS[idx % CHART_COLORS.length]}
              strokeWidth={2.5}
              dot={{ r: 3 }}
              activeDot={{ r: 5 }}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </ChartCardShell>
  );
}

export function MarketBarChart<T extends object>({
  title,
  subtitle,
  data,
  xKey,
  bars,
  isLoading,
  className,
  valueFormatter,
}: {
  title: string;
  subtitle?: string;
  data: T[];
  xKey: string;
  bars: LineSeriesConfig[];
  isLoading?: boolean;
  className?: string;
  valueFormatter?: (value: number) => string;
}) {
  return (
    <ChartCardShell
      title={title}
      subtitle={subtitle}
      isLoading={isLoading}
      isEmpty={!data || data.length === 0}
      className={className}
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
          <XAxis
            dataKey={xKey}
            tick={{ fill: "#6B7280", fontSize: 11 }}
            axisLine={{ stroke: "#E5E7EB" }}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: "#6B7280", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            width={48}
          />
          <Tooltip
            contentStyle={TOOLTIP_STYLE}
            formatter={(value) => {
              const num = Number(value ?? 0);
              return valueFormatter ? valueFormatter(num) : num;
            }}
          />
          {bars.length > 1 ? (
            <Legend wrapperStyle={{ fontSize: "12px" }} />
          ) : null}
          {bars.map((b, idx) => (
            <Bar
              key={b.dataKey}
              dataKey={b.dataKey}
              name={b.name}
              fill={b.color ?? CHART_COLORS[idx % CHART_COLORS.length]}
              radius={[6, 6, 0, 0]}
            />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </ChartCardShell>
  );
}

export interface PieDatum {
  name: string;
  value: number;
  color?: string;
}

export function MarketPieChart({
  title,
  subtitle,
  data,
  isLoading,
  className,
}: {
  title: string;
  subtitle?: string;
  data: PieDatum[];
  isLoading?: boolean;
  className?: string;
}) {
  const nonZero = (data ?? []).filter((d) => d.value > 0);

  return (
    <ChartCardShell
      title={title}
      subtitle={subtitle}
      isLoading={isLoading}
      isEmpty={nonZero.length === 0}
      className={className}
    >
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={nonZero}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            innerRadius={52}
            outerRadius={84}
            paddingAngle={3}
          >
            {nonZero.map((entry, idx) => (
              <Cell
                key={entry.name}
                fill={entry.color ?? CHART_COLORS[idx % CHART_COLORS.length]}
              />
            ))}
          </Pie>
          <Tooltip contentStyle={TOOLTIP_STYLE} />
          <Legend wrapperStyle={{ fontSize: "12px" }} />
        </PieChart>
      </ResponsiveContainer>
    </ChartCardShell>
  );
}
