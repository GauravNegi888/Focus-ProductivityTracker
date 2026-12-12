import { useMemo } from "react";
import { Clock3, TrendingUp } from "lucide-react";
import useProductivity from "../../hooks/useProductivity";
import { getTodayKey } from "../../utils/dateUtils";

export default function TodaysScore() {
  const { currentMonthData } = useProductivity();

  const score = useMemo(() => {
    const today = getTodayKey();

    const tasks = (currentMonthData.tasks || []).filter(
      (task) => !task.date || task.date === today
    );

    if (tasks.length === 0) return null;

    const completed = tasks.filter(
      (task) => task.completed
    ).length;

    return Math.round((completed / tasks.length) * 100);
  }, [currentMonthData.tasks]);

  const color =
    score === null ? "text-gray-400" :
    score >= 80 ? "text-accent" :
    score >= 50 ? "text-yellow-400" : "text-red-400";

  return (
    <section className="rounded-xl border border-border bg-panel p-5">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-white">Today's Score</h3>
        <Clock3 size={18} className="text-gray-500" />
      </div>

      <div className="flex min-h-[190px] flex-col items-center justify-center">
        <div
          className="relative grid h-32 w-32 place-items-center rounded-full"
          style={{
            background:
              score === null
                ? "conic-gradient(#34363e 360deg, transparent 0deg)"
                : `conic-gradient(#a3e635 ${score * 3.6}deg, #34363e 0deg)`,
          }}
        >
          <div className="grid h-[108px] w-[108px] place-items-center rounded-full bg-panel">
            <div className="text-center">
              <p className={`text-3xl font-bold ${color}`}>
                {score ?? "--"}
              </p>
              <p className="text-[10px] text-gray-500">/ 100</p>
            </div>
          </div>
        </div>

        <p className="mt-4 flex items-center gap-1 text-xs text-gray-400">
          <TrendingUp size={14} />
          {score === null
            ? "No tasks recorded"
            : "Based on completed tasks"}
        </p>
      </div>
    </section>
  );
}
