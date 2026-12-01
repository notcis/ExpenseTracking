"use client";

import { Moon, Sun, Wallet } from "lucide-react";
import { APP_CONFIG, TIME_FILTERS } from "@/lib/constants";
import type { RealtimeStatus, TimeFilter } from "@/types/expense";

interface DashboardHeaderProps {
  realtimeStatus: RealtimeStatus;
  timeFilter: TimeFilter;
  onTimeFilterChange: (filter: TimeFilter) => void;
  isDark: boolean;
  onToggleTheme: () => void;
}

const STATUS_BADGE_CONFIG: Record<
  RealtimeStatus,
  { label: string; dotClass: string; containerClass: string; pulse: boolean }
> = {
  SUBSCRIBED: {
    label: "Live Sync",
    dotClass: "bg-emerald-400",
    containerClass:
      "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    pulse: true,
  },
  CONNECTING: {
    label: "Connecting...",
    dotClass: "bg-amber-400",
    containerClass:
      "border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400",
    pulse: true,
  },
  CLOSED: {
    label: "Offline",
    dotClass: "bg-rose-400",
    containerClass:
      "border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-400",
    pulse: false,
  },
};

export function DashboardHeader({
  realtimeStatus,
  timeFilter,
  onTimeFilterChange,
  isDark,
  onToggleTheme,
}: DashboardHeaderProps) {
  const statusConfig = STATUS_BADGE_CONFIG[realtimeStatus];

  return (
    <header className="sticky top-0 z-30 border-b border-zinc-200/80 bg-white/85 backdrop-blur-md dark:border-zinc-800/80 dark:bg-zinc-950/85">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3.5 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        {/* Brand + Live Sync */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-600 text-zinc-950 shadow-lg shadow-emerald-500/20">
              <Wallet className="h-5 w-5" strokeWidth={2.4} />
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="text-lg font-bold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-xl">
                  {APP_CONFIG.name}
                </h1>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${statusConfig.containerClass}`}
                  aria-live="polite"
                >
                  <span className="relative flex h-2 w-2">
                    {statusConfig.pulse && (
                      <span
                        className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${statusConfig.dotClass}`}
                      />
                    )}
                    <span
                      className={`relative inline-flex h-2 w-2 rounded-full ${statusConfig.dotClass}`}
                    />
                  </span>
                  {statusConfig.label}
                </span>
              </div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 sm:text-sm">
                {APP_CONFIG.subtitle}
              </p>
            </div>
          </div>

          {/* Mobile Theme Toggle */}
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? "สลับเป็นโหมดสว่าง" : "สลับเป็นโหมดมืด"}
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-zinc-200 bg-zinc-100 text-zinc-700 transition hover:bg-zinc-200 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 lg:hidden"
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>

        {/* Time Filter Segmented Control + Desktop Theme Toggle */}
        <div className="flex items-center justify-between gap-3 lg:justify-end">
          <div
            role="tablist"
            aria-label="ตัวกรองช่วงเวลา"
            className="grid w-full grid-cols-3 rounded-xl border border-zinc-200 bg-zinc-100 p-1 dark:border-zinc-800 dark:bg-zinc-900 sm:w-auto"
          >
            {TIME_FILTERS.map((filter) => {
              const isActive = timeFilter === filter.value;
              return (
                <button
                  key={filter.value}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => onTimeFilterChange(filter.value)}
                  className={`min-h-[38px] rounded-lg px-4 py-1.5 text-sm font-medium transition-all ${
                    isActive
                      ? "bg-emerald-500 text-zinc-950 shadow-sm shadow-emerald-500/25"
                      : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
                  }`}
                >
                  {filter.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? "สลับเป็นโหมดสว่าง" : "สลับเป็นโหมดมืด"}
            className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-zinc-200 bg-zinc-100 text-zinc-700 transition hover:bg-zinc-200 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 lg:flex"
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </header>
  );
}
