"use client";

import { PieChart as PieChartIcon } from "lucide-react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { formatTHB } from "@/lib/format";
import {
  CATEGORY_META_MAP,
  EXPENSE_CATEGORIES,
  type Expense,
  type ExpenseCategory,
} from "@/types/expense";

interface CategoryDonutChartProps {
  expenses: Expense[];
  isLoading: boolean;
}

interface ChartDatum {
  name: ExpenseCategory;
  value: number;
  color: string;
  percentage: number;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: ChartDatum }>;
}

function CustomChartTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) {
    return null;
  }

  const datum = payload[0].payload;
  return (
    <div className="rounded-xl border border-zinc-200 bg-white/95 px-3.5 py-2.5 shadow-xl backdrop-blur-sm dark:border-zinc-700 dark:bg-zinc-900/95">
      <div className="flex items-center gap-2 text-xs font-medium text-zinc-600 dark:text-zinc-300">
        <span
          className="h-2.5 w-2.5 rounded-full"
          style={{ backgroundColor: datum.color }}
        />
        <span>{datum.name}</span>
      </div>
      <div className="mt-1 flex items-baseline justify-between gap-4">
        <span className="text-sm font-bold tabular-nums text-zinc-900 dark:text-zinc-50">
          {formatTHB(datum.value)}
        </span>
        <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
          {datum.percentage.toFixed(1)}%
        </span>
      </div>
    </div>
  );
}

export function CategoryDonutChart({
  expenses,
  isLoading,
}: CategoryDonutChartProps) {
  const totals = new Map<ExpenseCategory, number>();
  for (const cat of EXPENSE_CATEGORIES) {
    totals.set(cat, 0);
  }

  let grandTotal = 0;
  for (const item of expenses) {
    totals.set(item.category, (totals.get(item.category) ?? 0) + item.amount);
    grandTotal += item.amount;
  }

  const allCategoriesData: ChartDatum[] = EXPENSE_CATEGORIES.map((category) => {
    const value = totals.get(category) ?? 0;
    return {
      name: category,
      value,
      color: CATEGORY_META_MAP[category].color,
      percentage: grandTotal > 0 ? (value / grandTotal) * 100 : 0,
    };
  });

  const activeChartData = allCategoriesData.filter((d) => d.value > 0);
  const sortedLegendData = [...allCategoriesData].sort(
    (a, b) => b.value - a.value
  );

  if (isLoading) {
    return (
      <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800/80 dark:bg-zinc-900/70">
        <div className="h-5 w-48 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
        <div className="mx-auto my-8 h-52 w-52 animate-pulse rounded-full bg-zinc-200 dark:bg-zinc-800" />
        <div className="space-y-3">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-8 animate-pulse rounded-lg bg-zinc-200 dark:bg-zinc-800"
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <section
      aria-label="สัดส่วนรายจ่ายตามหมวดหมู่"
      className="flex flex-col rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800/80 dark:bg-zinc-900/70"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <PieChartIcon className="h-4 w-4 text-emerald-500" />
          <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-50">
            สัดส่วนรายจ่ายตามหมวดหมู่
          </h2>
        </div>
        <span className="text-xs text-zinc-500 dark:text-zinc-400">
          {expenses.length} รายการ
        </span>
      </div>

      {/* Donut Chart */}
      <div className="relative mt-4 h-60 w-full">
        {activeChartData.length > 0 ? (
          <>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={activeChartData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={64}
                  outerRadius={92}
                  paddingAngle={3}
                  stroke="none"
                  animationDuration={450}
                >
                  {activeChartData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<CustomChartTooltip />} />
              </PieChart>
            </ResponsiveContainer>

            {/* Center Total Label */}
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                ยอดรวมช่วงนี้
              </span>
              <span className="mt-0.5 text-lg font-bold tabular-nums text-zinc-900 dark:text-zinc-50">
                {formatTHB(grandTotal)}
              </span>
            </div>
          </>
        ) : (
          <div className="flex h-full flex-col items-center justify-center rounded-xl border border-dashed border-zinc-200 text-center dark:border-zinc-800">
            <PieChartIcon className="h-8 w-8 text-zinc-300 dark:text-zinc-700" />
            <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
              ยังไม่มีรายจ่ายในช่วงเวลานี้
            </p>
          </div>
        )}
      </div>

      {/* Custom Legend List */}
      <div className="mt-4 space-y-3">
        {sortedLegendData.map((item) => {
          const meta = CATEGORY_META_MAP[item.name];
          const Icon = meta.icon;
          return (
            <div key={item.name} className="space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-sm">
                <div className="flex min-w-0 items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  <Icon className="h-3.5 w-3.5 shrink-0 text-zinc-400" />
                  <span className="truncate font-medium text-zinc-700 dark:text-zinc-200">
                    {item.name}
                  </span>
                </div>
                <div className="flex shrink-0 items-baseline gap-2">
                  <span className="text-right font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
                    {formatTHB(item.value)}
                  </span>
                  <span className="w-11 text-right text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
                    {item.percentage.toFixed(0)}%
                  </span>
                </div>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${Math.min(item.percentage, 100)}%`,
                    backgroundColor: item.color,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
