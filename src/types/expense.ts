import {
  Car,
  Film,
  MoreHorizontal,
  Receipt,
  ShoppingBag,
  Utensils,
  type LucideIcon,
} from "lucide-react";

export const EXPENSE_CATEGORIES = [
  "อาหารและเครื่องดื่ม",
  "เดินทาง",
  "ช้อปปิ้ง",
  "บิลและค่าบริการ",
  "บันเทิง",
  "อื่นๆ",
] as const;

export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number];

export type TimeFilter = "today" | "month" | "all";

export type RealtimeStatus = "SUBSCRIBED" | "CONNECTING" | "CLOSED";

export interface Expense {
  id: string;
  amount: number;
  merchant: string;
  category: ExpenseCategory;
  trans_ref: string;
  slip_date: string;
  created_at: string;
}

export interface CategoryMeta {
  name: ExpenseCategory;
  color: string;
  badgeBg: string;
  badgeText: string;
  ringColor: string;
  icon: LucideIcon;
}

export const CATEGORY_META_MAP: Record<ExpenseCategory, CategoryMeta> = {
  อาหารและเครื่องดื่ม: {
    name: "อาหารและเครื่องดื่ม",
    color: "#10b981",
    badgeBg: "bg-emerald-500/15",
    badgeText: "text-emerald-400",
    ringColor: "ring-emerald-500/30",
    icon: Utensils,
  },
  เดินทาง: {
    name: "เดินทาง",
    color: "#0ea5e9",
    badgeBg: "bg-sky-500/15",
    badgeText: "text-sky-400",
    ringColor: "ring-sky-500/30",
    icon: Car,
  },
  ช้อปปิ้ง: {
    name: "ช้อปปิ้ง",
    color: "#8b5cf6",
    badgeBg: "bg-violet-500/15",
    badgeText: "text-violet-400",
    ringColor: "ring-violet-500/30",
    icon: ShoppingBag,
  },
  บิลและค่าบริการ: {
    name: "บิลและค่าบริการ",
    color: "#f59e0b",
    badgeBg: "bg-amber-500/15",
    badgeText: "text-amber-400",
    ringColor: "ring-amber-500/30",
    icon: Receipt,
  },
  บันเทิง: {
    name: "บันเทิง",
    color: "#ec4899",
    badgeBg: "bg-pink-500/15",
    badgeText: "text-pink-400",
    ringColor: "ring-pink-500/30",
    icon: Film,
  },
  อื่นๆ: {
    name: "อื่นๆ",
    color: "#64748b",
    badgeBg: "bg-slate-500/15",
    badgeText: "text-slate-400",
    ringColor: "ring-slate-500/30",
    icon: MoreHorizontal,
  },
};

export function isExpenseCategory(value: string): value is ExpenseCategory {
  return (EXPENSE_CATEGORIES as readonly string[]).includes(value);
}

export function getCategoryMeta(category: string): CategoryMeta {
  if (isExpenseCategory(category)) {
    return CATEGORY_META_MAP[category];
  }
  return CATEGORY_META_MAP["อื่นๆ"];
}

export function normalizeExpense(row: Record<string, unknown>): Expense {
  const rawCategory = String(row.category ?? "อื่นๆ");
  const parsedAmount = Number(row.amount);

  return {
    id: String(row.id ?? ""),
    amount: Number.isFinite(parsedAmount) ? parsedAmount : 0,
    merchant: String(row.merchant ?? "ไม่ระบุร้านค้า"),
    category: isExpenseCategory(rawCategory) ? rawCategory : "อื่นๆ",
    trans_ref: String(row.trans_ref ?? ""),
    slip_date: String(row.slip_date ?? row.created_at ?? new Date().toISOString()),
    created_at: String(row.created_at ?? row.slip_date ?? new Date().toISOString()),
  };
}
