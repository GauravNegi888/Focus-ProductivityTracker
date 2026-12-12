import { useMemo } from "react";
import { CalendarDays, TrendingUp } from "lucide-react";
import useProductivity from "../../hooks/useProductivity";
import {
  getWeekKey,
  getTodayKey,
} from "../../utils/dateUtils";

export default function WeeklyScore() {
  const {
    dailyHistory,
    currentMonthData,
    data,
  } = useProductivity();

  const scoreData = useMemo(() => {
    const currentWeek = getWeekKey(new Date());
    const today = getTodayKey();

    // 1. Historical daily scores for the current week.
    const weeklyDailyScores = Object.entries(dailyHistory || {})
      .filter(([date, record]) => {
        return (
          date !== today &&
          getWeekKey(new Date(`${date}T00:00:00`)) === currentWeek &&
          typeof record.score === "number" &&
          Number.isFinite(record.score)
        );
      })
      .map(([, record]) => record.score);

    // 2. Calculate today's live score.
    const todayTasks = (currentMonthData?.tasks || []).filter(
      (task) => !task.date || task.date === today
    );

    if (todayTasks.length > 0) {
      const completedToday = todayTasks.filter(
        (task) => task.completed
      ).length;

      const liveTodayScore =
        (completedToday / todayTasks.length) * 100;

      weeklyDailyScores.push(liveTodayScore);
    }

    // 3. Daily Performance.
    const dailyPerformance =
      weeklyDailyScores.length > 0
        ? weeklyDailyScores.reduce((sum, value) => sum + value, 0) /
          weeklyDailyScores.length
        : null;

    // 4. Weekly Goals Performance.
    // Read goals from all months to support weeks
    // that cross a month boundary.
    const weeklyGoals = Object.values(data?.months || {}).flatMap(
      (monthData) =>
        (monthData.weekGoals || []).filter(
          (goal) => goal.weekKey === currentWeek
        )
    );

    const completedGoals = weeklyGoals.filter(
      (goal) => goal.completed
    ).length;

    const goalPerformance =
      weeklyGoals.length > 0
        ? (completedGoals / weeklyGoals.length) * 100
        : null;

    // 5. Dynamic weighting.
    let finalScore = null;
    let dailyWeight = 0;
    let goalWeight = 0;

    if (
      dailyPerformance !== null &&
      goalPerformance !== null
    ) {
      dailyWeight = 0.7;
      goalWeight = 0.3;

      finalScore =
        dailyPerformance * dailyWeight +
        goalPerformance * goalWeight;
    } else if (dailyPerformance !== null) {
      dailyWeight = 1;
      finalScore = dailyPerformance;
    } else if (goalPerformance !== null) {
      goalWeight = 1;
      finalScore = goalPerformance;
    }

    return {
      score:
        finalScore !== null ? Math.round(finalScore) : null,

      dailyPerformance:
        dailyPerformance !== null
          ? Math.round(dailyPerformance)
          : null,

      goalPerformance:
        goalPerformance !== null
          ? Math.round(goalPerformance)
          : null,

      dailyWeight,
      goalWeight,

      recordedDays: weeklyDailyScores.length,
      totalGoals: weeklyGoals.length,
      completedGoals,
    };
  }, [dailyHistory, currentMonthData, data?.months]);

  const { score } = scoreData;

  const color =
    score === null
      ? "text-gray-400"
      : score >= 80
        ? "text-accent"
        : score >= 50
          ? "text-yellow-400"
          : "text-red-400";

  const description =
    score === null
      ? "No weekly activity recorded"
      : scoreData.dailyWeight === 1
        ? "100% daily performance"
        : scoreData.goalWeight === 1
          ? "100% weekly goals"
          : "70% daily performance · 30% weekly goals";

  return (
    <section className="w-full rounded-xl border border-border bg-panel p-5">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-white">
          Weekly Score
        </h3>
        <CalendarDays size={18} className="text-gray-500" />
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
          {description}
        </p>
      </div>

      <div className="space-y-2 border-t border-border pt-3">
        <div className="flex justify-between text-xs">
          <span className="text-gray-500">
            Daily Performance ({scoreData.dailyWeight * 100}%)
          </span>
          <span className="text-gray-300">
            {scoreData.dailyPerformance !== null
              ? `${scoreData.dailyPerformance}/100`
              : "--"}
          </span>
        </div>

        <div className="flex justify-between text-xs">
          <span className="text-gray-500">
            Weekly Goals ({scoreData.goalWeight * 100}%)
          </span>
          <span className="text-gray-300">
            {scoreData.goalPerformance !== null
              ? `${scoreData.goalPerformance}/100 (${scoreData.completedGoals}/${scoreData.totalGoals})`
              : "--"}
          </span>
        </div>
      </div>
    </section>
  );
}
