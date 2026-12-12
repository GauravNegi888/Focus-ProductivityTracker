import { ChevronLeft, ChevronRight } from "lucide-react";

export default function PageHeader({
  title,
  subtitle,
  month,
  onPrevious,
  onNext,
}) {
  return (
    <header className="mb-8 flex flex-wrap items-center justify-between gap-5">
      <div>
        <span className="text-[10px] font-bold tracking-[2px] text-accent">
          YOUR PRODUCTIVITY
        </span>
        <h1 className="mt-2 text-4xl font-bold tracking-tight text-white">
          {title}
        </h1>
        <p className="mt-2 text-sm text-gray-400">{subtitle}</p>
      </div>

      {month && (
        <div className="h-12 flex items-center gap-3 rounded-xl border border-border bg-panel p-2">
          <span className="min-w-[125px] text-center text-xs font-semibold text-white">
            {month}
          </span>
        </div>
      )}
    </header>
  );
}
