"use client";

import { useEffect, useRef, useState } from "react";
import { CalendarDays, ReceiptText, TrendingUp } from "lucide-react";
import { formatTHB, isInTimeFilter } from "@/lib/format";
import { getCategoryMeta, type Expense } from "@/types/expense";

interface KpiCardsProps {
  expenses: Expense[];
  isLoading: boolean;
}

interface AnimatedAmountProps {
  value: number;
}

function AnimatedAmount({ value }: AnimatedAmountProps) {
  const [displayValue, setDisplayValue] = useState(value);
  const previousRef = useRef(value);

  useEffect(() => {
    const startValue = previousRef.current;
    const endValue = value;

    if (startValue === endValue) {
      return;
    }

    // Smooth count-up when values increase; immediate sync when decreasing/resetting
    if (endValue < startValue) {
      previousRef.current = endValue;
      const frame = requestAnimationFrame(() => setDisplayValue(endValue));
      return () => cancelAnimationFrame(frame);
    }

    const duration = 550;
    const startTime = performance.now();
    let frameId = 0;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(startValue + (endValue - startValue) * eased);

      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      } else {
        previousRef.current = endValue;
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [value]);

  return <span className="tabular-nums">{formatTHB(displayValue)}</span>;
}

export function KpiCards({ expenses, isLoading }: KpiCardsProps) {
  const now = new Date();
  const todayExpenses = expenses.filter((item) =>
    isInTimeFilter(item, "today", now)
  );
  const monthExpenses = expenses.filter((item) =>
    isInTimeFilter(item, "month", now)
  );

  const todayTotal = todayExpenses.reduce((sum, item) => sum + item.amount, 0);
  const monthTotal = monthExpenses.reduce((sum, item) => sum + item.amount, 0);

  // Compute top category for this month
  const categoryTotals = new Map<string, number>();
  for (const item of monthExpenses) {
    categoryTotals.set(
      item.category,
      (categoryTotals.get(item.category) ?? 0) + item.amount
    );
  }

  let topCategoryName: string | null = null;
  let topCategoryAmount = 0;
  for (const [category, total] of categoryTotals.entries()) {
    if (total > topCategoryAmount) {
      topCategoryName = category;
      topCategoryAmount = total;
    }
  }

  const topCategoryMeta = topCategoryName
    ? getCategoryMeta(topCategoryName)
    : null;
  const topCategoryPct =
    monthTotal > 0 ? Math.round((topCategoryAmount / monthTotal) * 100) : 0;
  const TopIcon = topCategoryMeta?.icon ?? TrendingUp;

  if (isLoading) {
    return (
      <section
        aria-label="กำลังโหลดข้อมูลสรุป"
        className="grid grid-cols-1 gap-4 md:grid-cols-3"
      >
        {[0, 1, 2].map((index) => (
          <div
            key={index}
            className="h-32 animate-pulse rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800/80 dark:bg-zinc-900/70"
          >
            <div className="h-4 w-28 rounded bg-zinc-200 dark:bg-zinc-800" />
            <div className="mt-4 h-8 w-40 rounded bg-zinc-200 dark:bg-zinc-800" />
            <div className="mt-3 h-3 w-24 rounded bg-zinc-200 dark:bg-zinc-800" />
          </div>
        ))}
      </section>
    );
  }

  return (
    <section
      aria-label="สรุปยอดค่าใช้จ่าย"
      className="grid grid-cols-1 gap-4 md:grid-cols-3"
    >
      {/* Card 1: Today's Spend */}
      <div className="group relative overflow-hidden rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm transition hover:border-emerald-500/40 dark:border-zinc-800/80 dark:bg-zinc-900/70">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
            ยอดใช้จ่ายวันนี้
          </span>
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-500">
            <ReceiptText className="h-4 w-4" />
          </div>
        </div>
        <div className="mt-3 text-right text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-3xl">
          <AnimatedAmount value={todayTotal} />
        </div>
        <div className="mt-2 flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
          <span>วันนี้ (เวลาไทย)</span>
          <span className="font-medium text-emerald-600 dark:text-emerald-400">
            {todayExpenses.length} สลิป
          </span>
        </div>
      </div>

      {/* Card 2: This Month's Spend */}
      <div className="group relative overflow-hidden rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm transition hover:border-sky-500/40 dark:border-zinc-800/80 dark:bg-zinc-900/70">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
            ยอดรวมเดือนนี้
          </span>
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500/15 text-sky-500">
            <CalendarDays className="h-4 w-4" />
          </div>
        </div>
        <div className="mt-3 text-right text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-3xl">
          <AnimatedAmount value={monthTotal} />
        </div>
        <div className="mt-2 flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
          <span>รวมทั้งเดือน</span>
          <span className="font-medium text-sky-600 dark:text-sky-400">
            {monthExpenses.length} สลิป
          </span>
        </div>
      </div>

      {/* Card 3: Top Category */}
      <div className="group relative overflow-hidden rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm transition hover:border-violet-500/40 dark:border-zinc-800/80 dark:bg-zinc-900/70">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
            หมวดที่ใช้จ่ายสูงสุด
          </span>
          <div
            className={`flex h-9 w-9 items-center justify-center rounded-xl ${
              topCategoryMeta
                ? `${topCategoryMeta.badgeBg} ${topCategoryMeta.badgeText}`
                : "bg-zinc-500/15 text-zinc-400"
            }`}
          >
            <TopIcon className="h-4 w-4" />
          </div>
        </div>

        {topCategoryMeta ? (
          <>
            <div className="mt-3 flex items-baseline justify-between gap-2">
              <span className="truncate text-base font-semibold text-zinc-900 dark:text-zinc-100">
                {topCategoryMeta.name}
              </span>
              <span className="shrink-0 text-right text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-2xl">
                <AnimatedAmount value={topCategoryAmount} />
              </span>
            </div>
            <div className="mt-2.5 flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
              <span>สัดส่วนรายจ่ายเดือนนี้</span>
              <span
                className="rounded-full px-2 py-0.5 font-semibold"
                style={{
                  backgroundColor: `${topCategoryMeta.color}20`,
                  color: topCategoryMeta.color,
                }}
              >
                {topCategoryPct}% ของเดือนนี้
              </span>
            </div>
          </>
        ) : (
          <div className="mt-4 flex flex-col justify-between">
            <p className="text-lg font-semibold text-zinc-400 dark:text-zinc-500">
              ยังไม่มีข้อมูลเดือนนี้
            </p>
            <p className="mt-2 text-xs text-zinc-400 dark:text-zinc-500">
              รอสลิปแรกเข้าระบบ
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
