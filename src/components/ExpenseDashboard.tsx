"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { CategoryDonutChart } from "@/components/CategoryDonutChart";
import { DashboardHeader } from "@/components/DashboardHeader";
import { KpiCards } from "@/components/KpiCards";
import { TransactionFeed } from "@/components/TransactionFeed";
import { HIGHLIGHT_DURATION_MS } from "@/lib/constants";
import { env } from "@/lib/env";
import { formatTHB, isInTimeFilter } from "@/lib/format";
import { getSupabaseClient } from "@/lib/supabase";
import {
  normalizeExpense,
  type Expense,
  type ExpenseCategory,
  type RealtimeStatus,
  type TimeFilter,
} from "@/types/expense";

export function ExpenseDashboard() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(env.isSupabaseConfigured);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [timeFilter, setTimeFilter] = useState<TimeFilter>("month");
  const [realtimeStatus, setRealtimeStatus] = useState<RealtimeStatus>(
    env.isSupabaseConfigured ? "CONNECTING" : "CLOSED"
  );
  const [highlightedIds, setHighlightedIds] = useState<Set<string>>(new Set());
  const [pendingIds, setPendingIds] = useState<Set<string>>(new Set());
  const [isDark, setIsDark] = useState<boolean>(true);

  const highlightTimersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(
    new Map()
  );

  const markHighlighted = useCallback((id: string) => {
    const existingTimer = highlightTimersRef.current.get(id);
    if (existingTimer) {
      clearTimeout(existingTimer);
    }

    setHighlightedIds((prev) => {
      const next = new Set(prev);
      next.add(id);
      return next;
    });

    const timer = setTimeout(() => {
      setHighlightedIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
      highlightTimersRef.current.delete(id);
    }, HIGHLIGHT_DURATION_MS);

    highlightTimersRef.current.set(id, timer);
  }, []);

  const fetchExpenses = useCallback(async () => {
    const supabase = getSupabaseClient();
    if (!supabase) {
      setIsLoading(false);
      setRealtimeStatus("CLOSED");
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);

    const { data, error } = await supabase
      .from("expenses")
      .select("*")
      .order("slip_date", { ascending: false })
      .order("created_at", { ascending: false });

    if (error) {
      setErrorMessage(
        "ไม่สามารถเชื่อมต่อข้อมูลจาก Supabase ได้ กรุณาตรวจสอบตาราง public.expenses และสิทธิ์ RLS"
      );
      setIsLoading(false);
      return;
    }

    const normalized = (data ?? []).map((row) =>
      normalizeExpense(row as Record<string, unknown>)
    );
    setExpenses(normalized);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    const supabase = getSupabaseClient();
    if (!supabase) {
      return;
    }

    const initialTimer = setTimeout(() => {
      void fetchExpenses();
    }, 0);

    const channel = supabase
      .channel("expenses-realtime")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "expenses",
        },
        (payload) => {
          if (payload.eventType === "INSERT") {
            const newRow = normalizeExpense(
              payload.new as Record<string, unknown>
            );
            setExpenses((prev) => {
              if (prev.some((item) => item.id === newRow.id)) {
                return prev;
              }
              return [newRow, ...prev];
            });
            markHighlighted(newRow.id);
            toast.success(
              `สลิปใหม่เข้า! ${formatTHB(newRow.amount)} - ${newRow.merchant}`
            );
          } else if (payload.eventType === "UPDATE") {
            const updatedRow = normalizeExpense(
              payload.new as Record<string, unknown>
            );
            setExpenses((prev) =>
              prev.map((item) => (item.id === updatedRow.id ? updatedRow : item))
            );
          } else if (payload.eventType === "DELETE") {
            const deletedId = String(
              (payload.old as Record<string, unknown>)?.id ?? ""
            );
            if (deletedId) {
              setExpenses((prev) =>
                prev.filter((item) => item.id !== deletedId)
              );
            }
          }
        }
      )
      .subscribe((status) => {
        if (status === "SUBSCRIBED") {
          setRealtimeStatus("SUBSCRIBED");
        } else if (
          status === "CLOSED" ||
          status === "CHANNEL_ERROR" ||
          status === "TIMED_OUT"
        ) {
          setRealtimeStatus("CLOSED");
        } else {
          setRealtimeStatus("CONNECTING");
        }
      });

    const timersMap = highlightTimersRef.current;

    return () => {
      clearTimeout(initialTimer);
      void supabase.removeChannel(channel);
      for (const timer of timersMap.values()) {
        clearTimeout(timer);
      }
      timersMap.clear();
    };
  }, [fetchExpenses, markHighlighted]);

  const handleToggleTheme = useCallback(() => {
    setIsDark((prev) => {
      const next = !prev;
      document.documentElement.classList.toggle("dark", next);
      return next;
    });
  }, []);

  const handleCategoryChange = useCallback(
    async (id: string, category: ExpenseCategory) => {
      const supabase = getSupabaseClient();
      if (!supabase) return;

      const target = expenses.find((item) => item.id === id);
      if (!target || target.category === category) return;

      const previousCategory = target.category;

      // Optimistic update
      setPendingIds((prev) => new Set(prev).add(id));
      setExpenses((prev) =>
        prev.map((item) => (item.id === id ? { ...item, category } : item))
      );

      const { error } = await supabase
        .from("expenses")
        .update({ category })
        .eq("id", id);

      setPendingIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });

      if (error) {
        setExpenses((prev) =>
          prev.map((item) =>
            item.id === id ? { ...item, category: previousCategory } : item
          )
        );
        toast.error("ไม่สามารถอัปเดตหมวดหมู่ได้ กรุณาลองใหม่");
      } else {
        toast.success(`เปลี่ยนหมวดหมู่เป็น "${category}" แล้ว`);
      }
    },
    [expenses]
  );

  const handleDelete = useCallback(
    async (id: string) => {
      const supabase = getSupabaseClient();
      if (!supabase) return;

      const index = expenses.findIndex((item) => item.id === id);
      if (index === -1) return;

      const removedItem = expenses[index];

      // Optimistic remove
      setPendingIds((prev) => new Set(prev).add(id));
      setExpenses((prev) => prev.filter((item) => item.id !== id));

      const { error } = await supabase.from("expenses").delete().eq("id", id);

      setPendingIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });

      if (error) {
        setExpenses((prev) => {
          if (prev.some((item) => item.id === removedItem.id)) {
            return prev;
          }
          const copy = [...prev];
          copy.splice(Math.min(index, copy.length), 0, removedItem);
          return copy;
        });
        toast.error("ไม่สามารถลบรายการได้ กรุณาลองใหม่");
      } else {
        toast.success(`ลบรายการ "${removedItem.merchant}" แล้ว`);
      }
    },
    [expenses]
  );

  const filteredExpenses = useMemo(
    () => expenses.filter((item) => isInTimeFilter(item, timeFilter)),
    [expenses, timeFilter]
  );

  return (
    <div className="min-h-dvh bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50">
      <DashboardHeader
        realtimeStatus={realtimeStatus}
        timeFilter={timeFilter}
        onTimeFilterChange={setTimeFilter}
        isDark={isDark}
        onToggleTheme={handleToggleTheme}
      />

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        {/* Missing Env Guard */}
        {!env.isSupabaseConfigured && (
          <div
            role="alert"
            className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm text-amber-800 dark:text-amber-200"
          >
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />
              <div className="space-y-1">
                <p className="font-semibold">
                  ยังไม่ได้ตั้งค่า Supabase Anon Key
                </p>
                <p className="text-xs leading-relaxed opacity-90">
                  กรุณานำ <code className="font-mono">NEXT_PUBLIC_SUPABASE_URL</code>{" "}
                  และ <code className="font-mono">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>{" "}
                  มาวางในไฟล์ <code className="font-mono">.env.local</code> (ดูตัวอย่างใน{" "}
                  <code className="font-mono">.env.local.example</code>) จากนั้นรีสตาร์ตเซิร์ฟเวอร์เพื่อเปิดใช้งาน Realtime Sync
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Fetch Error Guard */}
        {errorMessage && (
          <div
            role="alert"
            className="flex flex-col justify-between gap-3 rounded-2xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-700 dark:text-rose-200 sm:flex-row sm:items-center"
          >
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-500" />
              <span>{errorMessage}</span>
            </div>
            <button
              type="button"
              onClick={() => void fetchExpenses()}
              className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg bg-rose-500 px-3 text-xs font-semibold text-white transition hover:bg-rose-600"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              ลองใหม่
            </button>
          </div>
        )}

        {/* Top 3 KPI Summary Cards */}
        <KpiCards expenses={expenses} isLoading={isLoading} />

        {/* Main Content Split Grid (5 cols Left / 7 cols Right) */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <CategoryDonutChart
              expenses={filteredExpenses}
              isLoading={isLoading}
            />
          </div>
          <div className="lg:col-span-7">
            <TransactionFeed
              expenses={filteredExpenses}
              totalAllCount={expenses.length}
              isLoading={isLoading}
              highlightedIds={highlightedIds}
              pendingIds={pendingIds}
              onCategoryChange={handleCategoryChange}
              onDelete={handleDelete}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
