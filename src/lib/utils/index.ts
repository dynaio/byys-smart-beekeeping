import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { COUNTRIES } from "./countries";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function countryLabel(code: string, lang: "en" | "fr" | "ar"): string {
  const found = COUNTRIES.find((c) => c.code === code);
  if (!found) return code;
  return found[lang] ?? found.en;
}

// Re-export so consumers can `import { COUNTRIES } from "@/lib/utils"`.
export { COUNTRIES };

export function formatDate(ts?: { toDate: () => Date } | null): string {
  if (!ts) return "—";
  try {
    return new Date(ts.toDate()).toLocaleString();
  } catch {
    return "—";
  }
}

export function formatDateShort(ts?: { toDate: () => Date } | null): string {
  if (!ts) return "—";
  try {
    return new Date(ts.toDate()).toLocaleDateString();
  } catch {
    return "—";
  }
}

export function timeAgo(ts?: { toDate: () => Date } | null): string {
  if (!ts) return "";
  try {
    const date = ts.toDate();
    const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
    if (seconds < 60) return "just now";
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
    return formatDateShort(ts);
  } catch {
    return "";
  }
}

export function initials(name?: string): string {
  if (!name) return "?";
  return name
    .split(" ")
    .map((s) => s[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export function downloadCSV(filename: string, rows: Record<string, unknown>[]): void {
  if (rows.length === 0) {
    const blob = new Blob([""], { type: "text/csv;charset=utf-8" });
    triggerDownload(blob, filename);
    return;
  }
  const headers = Object.keys(rows[0]);
  const csv = [
    headers.join(","),
    ...rows.map((r) =>
      headers
        .map((h) => {
          const val = r[h];
          if (val == null) return "";
          const s = String(val).replace(/"/g, '""');
          return `"${s}"`;
        })
        .join(","),
    ),
  ].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  triggerDownload(blob, filename);
}

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
