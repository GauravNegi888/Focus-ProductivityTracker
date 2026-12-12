import useProductivity from "../../hooks/useProductivity";
import { getMonthKey, getTodayKey } from "../../utils/dateUtils";

export default function MonthlyHeatmap() {
  const {
    dailyHistory,
    currentMonth,
    currentMonthData,
  } = useProductivity();

  const monthKey = currentMonth || getMonthKey();
  const today = getTodayKey();

  const [year, month] = monthKey.split("-").map(Number);

  const daysInMonth = new Date(year, month, 0).getDate();
  const firstDay = (new Date(year, month - 1, 1).getDay() + 6) % 7;

  // Calculate today's score using active tasks in real time.
  const todayTasks = (currentMonthData?.tasks || []).filter(
    (task) => !task.date || task.date === today
  );

  const liveTodayScore =
    todayTasks.length > 0
      ? Math.round(
        (todayTasks.filter((task) => task.completed).length /
          todayTasks.length) *
        100
      )
      : null;

  // Get live score for today, historical score for other dates.
  function getDailyScore(dateKey) {
    if (dateKey === today) {
      return liveTodayScore;
    }

    return dailyHistory?.[dateKey]?.score ?? null;
  }

  function getColor(score) {
    if (score === null || score === undefined || score === 0) {
      return "bg-[#292a30]";
    }

    if (score < 50) return "bg-[#365314]";
    if (score < 70) return "bg-[#65a30d]";
    if (score < 90) return "bg-[#84cc16]";

    return "bg-[#a3e635]";
  }

  return (
    <section className="rounded-xl border border-border bg-panel p-5">
      <div>
        <h3 className="font-semibold text-white">
          Monthly Consistency
        </h3>

        <p className="mt-1 text-[11px] text-gray-500">
          Your daily productivity map
        </p>
      </div>

      <div className="mt-6 grid grid-cols-7 gap-2">
        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(
          (day) => (
            <span
              key={day}
              className="text-center text-[10px] text-gray-500"
            >
              {day}
            </span>
          )
        )}

        {Array.from({ length: firstDay }).map((_, i) => (
          <div key={`empty-${i}`} />
        ))}

        {Array.from({ length: daysInMonth }, (_, i) => {
          const day = i + 1;

          const dateKey = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

          const score = getDailyScore(dateKey);

          return (
            <div
              key={dateKey}
              title={`${dateKey}: ${score === null
                  ? "No data"
                  : `${score}/100`
                }`}
              className={`aspect-square min-w-0 rounded-md ${getColor(score)} transition-colors duration-300 hover:ring-2 hover:ring-white/40`}
            />
          );
        })}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-end gap-2 text-[10px] text-gray-500">
        <span>Less</span>

        {[
          "bg-[#292a30]",
          "bg-[#365314]",
          "bg-[#65a30d]",
          "bg-[#84cc16]",
          "bg-[#a3e635]",
        ].map((color) => (
          <span
            key={color}
            className={`h-3 w-3 rounded-sm ${color}`}
          />
        ))}

        <span>More</span>
      </div>
    </section>
  );
}
