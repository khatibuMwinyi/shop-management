"use client";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
  BarChart,
  Bar,
} from "recharts";
import { NeuCard, CardHeader } from "@/components/ui";
import { money } from "@/lib/format";

// Keep in sync with --color-chart-1..5 in src/app/globals.css
const CHART_COLORS = ["#7c3aed", "#3b82f6", "#1f9d55", "#f59e0b", "#d9374c"];

const AXIS_COLOR = "#444655"; // --color-on-surface-variant
const GRID_COLOR = "#c4c5d7"; // --color-outline-variant
const TOOLTIP_BG = "#fbf8ff"; // --color-surface

type RevenuePoint = { date: string; revenue: number; salesCount: number };
type PaymentBreakdown = { method: string; total: number; count: number };
type TopProduct = { name: string; revenue: number; qty: number };
type ExpenseCategoryBreakdown = { category: string; total: number };

const tooltipStyle = {
  background: TOOLTIP_BG,
  border: "none",
  borderRadius: 12,
  boxShadow: "0 4px 16px rgba(0,0,0,0.15)",
};

export function DashboardCharts({
  revenueTrend,
  paymentBreakdown,
  topProducts,
  expenseBreakdown,
}: {
  revenueTrend: RevenuePoint[];
  paymentBreakdown: PaymentBreakdown[];
  topProducts: TopProduct[];
  expenseBreakdown: ExpenseCategoryBreakdown[];
}) {
  return (
    <div className="mt-6 grid grid-cols-1 gap-6 font-sans lg:grid-cols-3">
      <NeuCard className="lg:col-span-2">
        <CardHeader eyebrow="Trend" title={`Revenue (Last ${revenueTrend.length} Days)`} />
        <ResponsiveContainer width="100%" height={260}>
          <AreaChart data={revenueTrend} margin={{ left: 0, right: 8, top: 8, bottom: 0 }}>
            <defs>
              <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={CHART_COLORS[0]} stopOpacity={0.35} />
                <stop offset="100%" stopColor={CHART_COLORS[0]} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke={GRID_COLOR} strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="date"
              tickFormatter={(d: string) => d.slice(5)}
              tick={{ fill: AXIS_COLOR, fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis tick={{ fill: AXIS_COLOR, fontSize: 12 }} axisLine={false} tickLine={false} width={48} />
            <Tooltip
              contentStyle={tooltipStyle}
              labelStyle={{ color: AXIS_COLOR, fontWeight: 600 }}
               formatter={(value) => [money(Number(value ?? 0)), "Revenue"]}
            />
            <Area type="monotone" dataKey="revenue" stroke={CHART_COLORS[0]} strokeWidth={2} fill="url(#revenueFill)" />
          </AreaChart>
        </ResponsiveContainer>
      </NeuCard>

      <NeuCard>
        <CardHeader eyebrow="Mix" title="Payment Methods" />
        <ResponsiveContainer width="100%" height={260}>
          <PieChart>
            <Pie data={paymentBreakdown} dataKey="total" nameKey="method" innerRadius={60} outerRadius={90} paddingAngle={2}>
              {paymentBreakdown.map((_, i) => (
                <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} stroke="none" />
              ))}
            </Pie>
            <Tooltip contentStyle={tooltipStyle} formatter={(value) => money(Number(value ?? 0))} />
            <Legend verticalAlign="bottom" formatter={(value: string) => value.charAt(0).toUpperCase() + value.slice(1)} />
          </PieChart>
        </ResponsiveContainer>
      </NeuCard>

      <NeuCard>
        <CardHeader eyebrow="Best Sellers" title="Top 5 Products (30d)" />
        {topProducts.length === 0 ? (
          <p className="py-16 text-center text-sm text-on-surface-variant">No sales recorded yet.</p>
        ) : (
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={topProducts} layout="vertical" margin={{ left: 8, right: 16 }}>
              <CartesianGrid stroke={GRID_COLOR} strokeDasharray="3 3" horizontal={false} />
              <XAxis type="number" tick={{ fill: AXIS_COLOR, fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis
                type="category"
                dataKey="name"
                tick={{ fill: AXIS_COLOR, fontSize: 12 }}
                axisLine={false}
                tickLine={false}
                width={100}
              />
              <Tooltip contentStyle={tooltipStyle} formatter={(value) => money(Number(value ?? 0))} />
              <Bar dataKey="revenue" fill={CHART_COLORS[1]} radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </NeuCard>

      <NeuCard>
        <CardHeader eyebrow="MTD" title="Expenses by Category" />
        {expenseBreakdown.length === 0 ? (
          <p className="py-16 text-center text-sm text-on-surface-variant">No expenses recorded this month.</p>
        ) : (
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={expenseBreakdown} dataKey="total" nameKey="category" innerRadius={60} outerRadius={90} paddingAngle={2}>
                {expenseBreakdown.map((_, i) => (
                  <Cell key={i} fill={CHART_COLORS[(i + 2) % CHART_COLORS.length]} stroke="none" />
                ))}
              </Pie>
              <Tooltip contentStyle={tooltipStyle} formatter={(value) => money(Number(value ?? 0))} />
              <Legend verticalAlign="bottom" />
            </PieChart>
          </ResponsiveContainer>
        )}
      </NeuCard>
    </div>
  );
}
