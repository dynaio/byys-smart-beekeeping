import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

export function Logo({ className, variant = "full" }: { className?: string; variant?: "full" | "mark" }) {
  return (
    <Link to="/" className={cn("inline-flex items-center gap-2 group", className)} aria-label="BYYS home">
      <img
        src="/icons/website-logo.png"
        alt="BYYS — Smart Beekeeping Intelligence"
        className={cn(
          "object-contain transition-transform group-hover:scale-105",
          variant === "full" ? "h-9 w-auto" : "h-9 w-9 rounded-full",
        )}
      />
      {variant === "mark" && (
        <span className="font-display text-lg font-bold tracking-tight">BYYS</span>
      )}
    </Link>
  );
}
