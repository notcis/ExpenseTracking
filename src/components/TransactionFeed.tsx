"use client";

import { useState } from "react";
import {
  ArrowRight,
  Check,
  LayoutDashboard,
  ListOrdered,
  Smartphone,
  Trash2,
  X,
} from "lucide-react";
import {
  formatShortRef,
  formatTHB,
  formatThaiDateTime,
} from "@/lib/format";
import {
  EXPENSE_CATEGORIES,
  getCategoryMeta,
  type Expense,
  type ExpenseCategory,
} from "@/types/expense";

interface TransactionFeedProps {
  expenses: Expense[];
  totalAllCount: number;
  isLoading: boolean;
  highlightedIds: Set<string>;
  pendingIds: Set<string>;
  onCategoryChange: (id: string, category: ExpenseCategory) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export function TransactionFeed({
  expenses,
  totalAllCount,
  isLoading,
  highlightedIds,
  pendingIds,
  onCategoryChange,
  onDelete,
}: TransactionFeedProps) {
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  if (isLoading) {
    return (
      <section
        aria-label="กำลังโหลดรายการสลิป"
        className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800/80 dark:bg-zinc-900/70"
      >
        <div className="h-5 w-40 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
        <div className="mt-4 space-y-3">
          {[0, 1, 2, 3, 4].map((index) => (
            <div
              key={index}
              className="h-20 animate-pulse rounded-xl bg-zinc-100 dark:bg-zinc-800/70"
            />
          ))}
        </div>
      </section>
    );
  }

  return (
    <section
      aria-label="รายการสลิปล่าสุด"
      className="flex flex-col rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800/80 dark:bg-zinc-900/70"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ListOrdered className="h-4 w-4 text-emerald-500" />
          <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-50">
            รายการสลิปล่าสุด
          </h2>
        </div>
        <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
          {expenses.length} รายการ
        </span>
      </div>

      {/* Empty States */}
      {totalAllCount === 0 ? (
        <div className="mt-6 flex flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-200 bg-zinc-50/60 px-6 py-14 text-center dark:border-zinc-800 dark:bg-zinc-950/40">
          <div className="flex items-center gap-3 rounded-2xl border border-emerald-500/20 bg-emerald-500/10 px-5 py-3.5 text-emerald-500">
            <Smartphone className="h-7 w-7" />
            <ArrowRight className="h-5 w-5 animate-pulse" />
            <LayoutDashboard className="h-7 w-7" />
          </div>
          <h3 className="mt-5 text-base font-semibold text-zinc-800 dark:text-zinc-100">
            พร้อมรับสลิปแบบเรียลไทม์
          </h3>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">
            ยังไม่มีรายการสลิป — ลองส่งรูปสลิปใบแรกเข้าแชท LINE
            เพื่อดูข้อมูลเด้งขึ้นหน้าจอแบบเรียลไทม์!
          </p>
        </div>
      ) : expenses.length === 0 ? (
        <div className="mt-6 flex flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-200 px-6 py-14 text-center dark:border-zinc-800">
          <p className="text-sm font-medium text-zinc-600 dark:text-zinc-300">
            ไม่มีรายการสลิปในช่วงเวลาที่เลือก
          </p>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            ลองสลับตัวกรองด้านบนเป็น &ldquo;เดือนนี้&rdquo; หรือ &ldquo;ทั้งหมด&rdquo;
          </p>
        </div>
      ) : (
        <div className="custom-scrollbar mt-4 max-h-[540px] space-y-2.5 overflow-y-auto pr-1">
          {expenses.map((expense) => {
            const meta = getCategoryMeta(expense.category);
            const Icon = meta.icon;
            const isHighlighted = highlightedIds.has(expense.id);
            const isPending = pendingIds.has(expense.id);
            const isConfirmingDelete = confirmDeleteId === expense.id;

            return (
              <article
                key={expense.id}
                className={`group rounded-xl border p-3.5 transition-all duration-700 ${
                  isHighlighted
                    ? "animate-slip-in border-emerald-500/50 bg-emerald-500/15 ring-1 ring-emerald-500"
                    : "border-zinc-200/80 bg-zinc-50/70 hover:border-zinc-300 dark:border-zinc-800/80 dark:bg-zinc-950/50 dark:hover:border-zinc-700"
                }`}
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  {/* Left: Icon + Merchant + Date/Ref */}
                  <div className="flex min-w-0 items-start gap-3">
                    <div
                      className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ring-1 ${meta.badgeBg} ${meta.badgeText} ${meta.ringColor}`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="truncate text-sm font-bold text-zinc-900 dark:text-zinc-50 sm:text-base">
                          {expense.merchant}
                        </h3>
                        {isHighlighted && (
                          <span className="shrink-0 rounded-full bg-emerald-500 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-zinc-950">
                            ใหม่
                          </span>
                        )}
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-zinc-500 dark:text-zinc-400">
                        <span>
                          {formatThaiDateTime(
                            expense.slip_date || expense.created_at
                          )}
                        </span>
                        <span className="text-zinc-300 dark:text-zinc-700">
                          •
                        </span>
                        <span
                          title={expense.trans_ref}
                          className="font-mono text-[11px] text-zinc-500 dark:text-zinc-400"
                        >
                          Ref: {formatShortRef(expense.trans_ref)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Right: Category Select + Amount + Delete */}
                  <div className="flex items-center justify-between gap-2.5 sm:justify-end">
                    <select
                      aria-label={`เปลี่ยนหมวดหมู่สำหรับ ${expense.merchant}`}
                      value={expense.category}
                      disabled={isPending}
                      onChange={(e) =>
                        onCategoryChange(
                          expense.id,
                          e.target.value as ExpenseCategory
                        )
                      }
                      className={`min-h-[36px] cursor-pointer rounded-lg border border-zinc-200 bg-white px-2.5 py-1 text-xs font-medium text-zinc-700 outline-none transition hover:border-zinc-300 focus:border-emerald-500 disabled:cursor-not-allowed disabled:opacity-60 dark:border-zinc-700/80 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-zinc-600`}
                    >
                      {EXPENSE_CATEGORIES.map((category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </select>

                    <div className="flex items-center gap-2">
                      <span className="min-w-[92px] text-right text-sm font-bold tabular-nums text-rose-600 dark:text-rose-400 sm:text-base">
                        -{formatTHB(expense.amount)}
                      </span>

                      {isConfirmingDelete ? (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            disabled={isPending}
                            onClick={async () => {
                              setConfirmDeleteId(null);
                              await onDelete(expense.id);
                            }}
                            aria-label="ยืนยันการลบรายการ"
                            className="inline-flex h-8 items-center gap-1 rounded-lg bg-rose-500 px-2.5 text-xs font-semibold text-white transition hover:bg-rose-600 disabled:opacity-50"
                          >
                            <Check className="h-3.5 w-3.5" />
                            ลบ
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            aria-label="ยกเลิกการลบ"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 text-zinc-500 transition hover:bg-zinc-200 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() => setConfirmDeleteId(expense.id)}
                          aria-label={`ลบรายการ ${expense.merchant}`}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-zinc-400 transition hover:bg-rose-500/10 hover:text-rose-500 disabled:opacity-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
