import { useMemo } from "react";
import useProductivity from "../../hooks/useProductivity";

function getPreviousMonth(currentMonth) {
  const [year, month] = currentMonth.split("-").map(Number);

  const previousDate = new Date(
    Date.UTC(year, month - 2, 1)
  );

  const monthKey = `${previousDate.getUTCFullYear()}-${String(
    previousDate.getUTCMonth() + 1
  ).padStart(2, "0")}`;

  const monthName = previousDate.toLocaleString("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

  return { monthKey, monthName };
}

export default function MonthScore() {
  const { data, currentMonth } = useProductivity();

  const result = useMemo(() => {
    if (!currentMonth) return null;

    const { monthKey, monthName } =
      getPreviousMonth(currentMonth);

    const archivedMonth = data?.monthlyHistory?.[monthKey];

    if (!archivedMonth) {
      return {
        monthName,
        finalScore: null,
        weeklyPerformance: null,
        goalPerformance: null,
      };
    }

    const hasWeeklyData =
      typeof archivedMonth.weeklyPerformance === "number";

    const hasGoalData =
      typeof archivedMonth.goalPerformance === "number";

    return {
      monthName,
      finalScore: archivedMonth.finalScore,
      weeklyPerformance: archivedMonth.weeklyPerformance,
      goalPerformance: archivedMonth.goalPerformance,

      weeklyWeight:
        hasWeeklyData && hasGoalData ? 70 : hasWeeklyData ? 100 : 0,

      goalWeight:
        hasWeeklyData && hasGoalData ? 30 : hasGoalData ? 100 : 0,
    };
  }, [data?.monthlyHistory, currentMonth]);

  return (
    <section className="rounded-xl border border-border bg-panel p-5 h-64">
      <h3 className="font-semibold text-white">
        Previous Month Score
      </h3>

      <div className="flex min-h-[155px] flex-col items-center justify-center">
        <span className="text-5xl font-bold text-accent">
          {result?.finalScore ?? "--"}
          {result?.finalScore !== null &&
          result?.finalScore !== undefined
            ? "/100"
            : ""}
        </span>

        <p className="mt-2 text-xs text-gray-400">
          {result?.monthName
            ? `${result.monthName} Score`
            : "Previous month score unavailable"}
        </p>

        <div className="mt-4 flex w-full justify-between gap-3 text-center">
          <div>
            <p className="text-sm font-semibold text-white">
              {result?.weeklyPerformance !== null &&
              result?.weeklyPerformance !== undefined
                ? `${result.weeklyPerformance}%`
                : "--"}
            </p>

            <p className="text-[10px] text-gray-500">
              Weekly Performance ({result?.weeklyWeight ?? 0}%)
            </p>
          </div>

          <div>
            <p className="text-sm font-semibold text-white">
              {result?.goalPerformance !== null &&
              result?.goalPerformance !== undefined
                ? `${result.goalPerformance}%`
                : "--"}
            </p>

            <p className="text-[10px] text-gray-500">
              {result?.goalPerformance === null ||
              result?.goalPerformance === undefined
                ? "No monthly goals were created"
                : `Monthly Goals (${result.goalWeight}%)`}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
