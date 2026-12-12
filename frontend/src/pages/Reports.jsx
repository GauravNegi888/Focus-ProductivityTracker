import { useEffect, useState } from "react";
import {
  BarChart3,
  CalendarDays,
  Target,
  CheckCircle2,
  Clock3,
  TrendingUp,
  Activity,
  Award,
  AlertCircle,
} from "lucide-react";

import PageHeader from "../components/layout/PageHeader";
import useProductivity from "../hooks/useProductivity";

// ----------------------------------
// DATE HELPERS
// ----------------------------------

function getWeekDateRange(weekKey) {
  const [yearPart, weekPart] = weekKey.split("-W");
  const year = Number(yearPart);
  const week = Number(weekPart);

  const januaryFourth = new Date(Date.UTC(year, 0, 4));
  const dayOfWeek = januaryFourth.getUTCDay() || 7;

  const monday = new Date(januaryFourth);
  monday.setUTCDate(
    januaryFourth.getUTCDate() - dayOfWeek + 1 + (week - 1) * 7
  );

  const sunday = new Date(monday);
  sunday.setUTCDate(monday.getUTCDate() + 6);

  const formatDate = (date) =>
    date.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      timeZone: "UTC",
    });

  return `${formatDate(monday)} – ${formatDate(sunday)}`;
}

function getWeekEndingMonth(weekKey) {
  const [yearPart, weekPart] = weekKey.split("-W");
  const year = Number(yearPart);
  const week = Number(weekPart);

  const januaryFourth = new Date(Date.UTC(year, 0, 4));
  const dayOfWeek = januaryFourth.getUTCDay() || 7;

  const monday = new Date(januaryFourth);
  monday.setUTCDate(
    januaryFourth.getUTCDate() - dayOfWeek + 1 + (week - 1) * 7
  );

  const sunday = new Date(monday);
  sunday.setUTCDate(monday.getUTCDate() + 6);

  return `${sunday.getUTCFullYear()}-${String(
    sunday.getUTCMonth() + 1
  ).padStart(2, "0")}`;
}

function formatMonth(monthKey) {
  if (!monthKey) return "";

  const [year, month] = monthKey.split("-");
  return new Date(Number(year), Number(month) - 1, 1).toLocaleDateString(
    "en-IN",
    {
      month: "long",
      year: "numeric",
    }
  );
}

function formatDate(dateKey) {
  return new Date(`${dateKey}T00:00:00`).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

// ----------------------------------
// WEEKLY HISTORY CARD
// ----------------------------------

function WeeklyHistoryCard({ weekKey, record }) {
  const goals = record.goals || [];

  return (
    <section className="rounded-xl border border-border bg-panel p-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <CalendarDays size={17} className="text-accent" />
            <h3 className="font-semibold text-white">{weekKey}</h3>
          </div>

          <p className="mt-1 text-xs text-gray-500">
            {getWeekDateRange(weekKey)}
          </p>
        </div>

        <div className="text-right">
          <p className="text-3xl font-bold text-accent">
            {record.finalScore ?? "--"}
            <span className="text-sm font-normal text-gray-500">/100</span>
          </p>
          <p className="text-[10px] text-gray-500">Final Weekly Score</p>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="rounded-lg bg-[#202127] p-4">
          <div className="flex items-center gap-2 text-gray-400">
            <TrendingUp size={15} />
            <span className="text-xs">Daily Performance</span>
          </div>

          <p className="mt-2 text-xl font-semibold text-white">
            {record.dailyAverage ?? "--"}/100
          </p>
        </div>

        <div className="rounded-lg bg-[#202127] p-4">
          <div className="flex items-center gap-2 text-gray-400">
            <Target size={15} />
            <span className="text-xs">Goal Performance</span>
          </div>

          <p className="mt-2 text-xl font-semibold text-white">
            {record.goalScore ?? "--"}/100
          </p>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2 border-t border-border pt-4">
        <div>
          <p className="text-lg font-semibold text-white">
            {record.totalGoals}
          </p>
          <p className="text-[10px] text-gray-500">Total Goals</p>
        </div>

        <div>
          <p className="flex items-center gap-1 text-lg font-semibold text-accent">
            <CheckCircle2 size={15} />
            {record.completedGoals}
          </p>
          <p className="text-[10px] text-gray-500">Completed</p>
        </div>

        <div>
          <p className="flex items-center gap-1 text-lg font-semibold text-gray-400">
            <Clock3 size={15} />
            {record.incompleteGoals}
          </p>
          <p className="text-[10px] text-gray-500">Incomplete</p>
        </div>
      </div>

      {goals.length > 0 && (
        <details className="mt-4 border-t border-border pt-3">
          <summary className="cursor-pointer text-xs text-gray-400 transition hover:text-white">
            View archived weekly goals
          </summary>

          <div className="mt-3 space-y-2">
            {goals.map((goal) => (
              <div
                key={goal.id}
                className="flex items-center gap-2 rounded-lg bg-[#202127] p-3"
              >
                {goal.completed ? (
                  <CheckCircle2 size={15} className="shrink-0 text-accent" />
                ) : (
                  <Clock3 size={15} className="shrink-0 text-gray-500" />
                )}

                <span
                  className={`text-xs ${
                    goal.completed
                      ? "text-gray-400 line-through"
                      : "text-gray-300"
                  }`}
                >
                  {goal.title}
                </span>
              </div>
            ))}
          </div>
        </details>
      )}
    </section>
  );
}

// ----------------------------------
// SMALL REPORT COMPONENTS
// ----------------------------------

function OverviewCard({ title, value, subtitle, icon: Icon }) {
  return (
    <div className="rounded-xl border border-border bg-panel p-5">
      <Icon size={20} className="text-accent" />

      <p className="mt-4 text-xs text-gray-500">{title}</p>

      <p className="mt-2 text-3xl font-bold text-white">{value}</p>

      {subtitle && (
        <p className="mt-1 text-xs text-gray-500">{subtitle}</p>
      )}
    </div>
  );
}

function SectionHeading({ title, description }) {
  return (
    <div className="mb-5">
      <h2 className="text-sm font-semibold text-white">{title}</h2>
      <p className="mt-1 text-xs text-gray-500">{description}</p>
    </div>
  );
}

// ----------------------------------
// REPORTS PAGE
// ----------------------------------

export default function Reports() {
  const { data } = useProductivity();

  // Weekly history
  const weeklyHistory = data.weeklyHistory || {};

  const archivedWeeks = Object.keys(weeklyHistory).sort().reverse();

  // Monthly history
  const monthlyHistory = data.monthlyHistory || {};

  const archivedMonths = Object.keys(monthlyHistory).sort().reverse();

  const [selectedMonth, setSelectedMonth] = useState(
    archivedMonths[0] || ""
  );

  // Keep selection valid if archives change
  useEffect(() => {
    if (!archivedMonths.includes(selectedMonth)) {
      setSelectedMonth(archivedMonths[0] || "");
    }
  }, [selectedMonth, data.monthlyHistory]);

  const monthlyRecord = monthlyHistory[selectedMonth];

  // Archived month data contains the original monthly goals
  const monthData = data.months?.[selectedMonth];

  // ----------------------------------
  // DAILY PERFORMANCE
  // ----------------------------------

  const dailyHistory = data.dailyHistory || {};

  const dailyRecords = Object.entries(dailyHistory)
    .filter(([date]) => date.startsWith(selectedMonth))
    .map(([date, record]) => ({
      ...record,
      date,
      incompleteTasks:
        record.incompleteTasks ??
        Math.max(0, (record.totalTasks || 0) - (record.completedTasks || 0)),
    }))
    .sort((a, b) => a.date.localeCompare(b.date));

  // ----------------------------------
  // WEEKLY BREAKDOWN
  // ----------------------------------

  const monthlyWeeks = Object.entries(weeklyHistory)
    .filter(([weekKey]) => getWeekEndingMonth(weekKey) === selectedMonth)
    .sort(([a], [b]) => a.localeCompare(b));

  // ----------------------------------
  // MONTHLY GOALS
  // ----------------------------------

  const monthlyGoals = monthData?.monthGoals || [];

  const completedGoals = monthlyGoals.filter(
    (goal) => goal.completed
  );

  const incompleteGoals = monthlyGoals.filter(
    (goal) => !goal.completed
  );

  // ----------------------------------
  // CONSISTENCY
  // ----------------------------------

  const activeDays = dailyRecords.filter(
    (day) => day.totalTasks > 0
  ).length;

  const perfectDays = dailyRecords.filter(
    (day) => day.score === 100
  ).length;

  const missedDays = dailyRecords.filter(
    (day) => day.incompleteTasks > 0
  ).length;

  const totalCompletedTasks = dailyRecords.reduce(
    (sum, day) => sum + (day.completedTasks || 0),
    0
  );

  const totalMissedTasks = dailyRecords.reduce(
    (sum, day) => sum + day.incompleteTasks,
    0
  );

  // ----------------------------------
  // MONTHLY OVERVIEW
  // ----------------------------------

  const finalScore = monthlyRecord?.finalScore ?? null;
  const weeklyPerformance = monthlyRecord?.weeklyPerformance ?? null;
  const goalPerformance = monthlyRecord?.goalPerformance ?? null;

  return (
    <main className="mx-auto w-full max-w-[1600px] p-6 lg:p-10">
      <PageHeader
        title="Reports"
        subtitle="Review your past productivity and consistency."
      />

      {/* ==================================
          WEEKLY SCORE HISTORY
      ================================== */}

      <section className="mb-12">
        <SectionHeading
          title="Weekly Performance History"
          description="Review your archived weekly scores and goals."
        />

        {archivedWeeks.length === 0 ? (
          <div className="flex min-h-[220px] flex-col items-center justify-center rounded-xl border border-border bg-panel p-8 text-center">
            <BarChart3 size={32} className="text-gray-500" />
            <h3 className="mt-4 font-semibold text-white">
              No weekly history available
            </h3>
            <p className="mt-2 max-w-sm text-sm text-gray-500">
              Your weekly performance reports will appear here after a week
              has been archived.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            {archivedWeeks.map((weekKey) => (
              <WeeklyHistoryCard
                key={weekKey}
                weekKey={weekKey}
                record={weeklyHistory[weekKey]}
              />
            ))}
          </div>
        )}
      </section>

      {/* ==================================
          MONTHLY REPORT SELECTOR
      ================================== */}

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-white">Monthly Reports</h2>
          <p className="mt-1 text-xs text-gray-500">
            Detailed monthly productivity analysis.
          </p>
        </div>

        <select
          value={selectedMonth}
          onChange={(e) => setSelectedMonth(e.target.value)}
          className="rounded-lg border border-border bg-panel p-3 text-sm text-white"
        >
          {archivedMonths.length === 0 && (
            <option value="">No archived months</option>
          )}

          {archivedMonths.map((month) => (
            <option key={month} value={month}>
              {formatMonth(month)}
            </option>
          ))}
        </select>
      </div>

      {!monthlyRecord ? (
        <div className="flex min-h-[300px] flex-col items-center justify-center rounded-xl border border-border bg-panel p-8 text-center">
          <CalendarDays size={35} className="text-gray-500" />

          <h3 className="mt-4 font-semibold text-white">
            No monthly reports available
          </h3>

          <p className="mt-2 text-sm text-gray-500">
            Monthly reports will appear here after a month has been archived.
          </p>
        </div>
      ) : (
        <div className="space-y-10">
          {/* ==================================
              1. MONTHLY OVERVIEW
          ================================== */}

          <section>
            <SectionHeading
              title={`${formatMonth(selectedMonth)} Overview`}
              description="Final monthly score and performance breakdown."
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              <OverviewCard
                title="Final Monthly Score"
                value={finalScore !== null ? `${finalScore}/100` : "--"}
                subtitle="Overall monthly performance"
                icon={Award}
              />

              <OverviewCard
                title="Weekly Performance"
                value={
                  weeklyPerformance !== null
                    ? `${weeklyPerformance}%`
                    : "--"
                }
                subtitle={`${monthlyRecord.totalWeeks || 0} archived weeks`}
                icon={TrendingUp}
              />

              <OverviewCard
                title="Monthly Goals Performance"
                value={
                  goalPerformance !== null ? `${goalPerformance}%` : "--"
                }
                subtitle={`${monthlyRecord.completedGoals || 0}/${
                  monthlyRecord.totalGoals || 0
                } goals completed`}
                icon={Target}
              />
            </div>
          </section>

          {/* ==================================
              2. DAILY PERFORMANCE
          ================================== */}

          <section>
            <SectionHeading
              title="Daily Performance"
              description="Day-wise task completion and efficiency."
            />

            <div className="overflow-hidden rounded-xl border border-border bg-panel">
              {dailyRecords.length === 0 ? (
                <p className="p-6 text-sm text-gray-500">
                  No daily records available for this month.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-border bg-[#202127] text-xs text-gray-400">
                      <tr>
                        <th className="px-5 py-4">Date</th>
                        <th className="px-5 py-4">Score</th>
                        <th className="px-5 py-4">Completed</th>
                        <th className="px-5 py-4">Missed</th>
                        <th className="px-5 py-4">Total Tasks</th>
                      </tr>
                    </thead>

                    <tbody>
                      {dailyRecords.map((day) => (
                        <tr
                          key={day.date}
                          className="border-b border-border last:border-0"
                        >
                          <td className="px-5 py-4 text-gray-300">
                            {formatDate(day.date)}
                          </td>

                          <td className="px-5 py-4 font-semibold text-accent">
                            {day.score !== null ? `${day.score}%` : "--"}
                          </td>

                          <td className="px-5 py-4 text-gray-300">
                            {day.completedTasks}
                          </td>

                          <td className="px-5 py-4 text-gray-400">
                            {day.incompleteTasks}
                          </td>

                          <td className="px-5 py-4 text-gray-300">
                            {day.totalTasks}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </section>

          {/* ==================================
              3. WEEKLY BREAKDOWN
          ================================== */}

          <section>
            <SectionHeading
              title="Weekly Breakdown"
              description="Archived weekly scores assigned to this month."
            />

            {monthlyWeeks.length === 0 ? (
              <div className="rounded-xl border border-border bg-panel p-6 text-sm text-gray-500">
                No archived weekly scores available for this month.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                {monthlyWeeks.map(([weekKey, record]) => (
                  <div
                    key={weekKey}
                    className="rounded-xl border border-border bg-panel p-5"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="font-semibold text-white">{weekKey}</p>
                        <p className="mt-1 text-xs text-gray-500">
                          {getWeekDateRange(weekKey)}
                        </p>
                      </div>

                      <CalendarDays size={18} className="text-accent" />
                    </div>

                    <p className="mt-5 text-3xl font-bold text-accent">
                      {record.finalScore ?? "--"}
                      <span className="text-sm font-normal text-gray-500">
                        /100
                      </span>
                    </p>

                    <p className="mt-1 text-xs text-gray-500">
                      Final weekly score
                    </p>

                    <div className="mt-4 grid grid-cols-2 gap-3 border-t border-border pt-4">
                      <div>
                        <p className="text-lg font-semibold text-white">
                          {record.dailyAverage ?? "--"}%
                        </p>
                        <p className="text-[10px] text-gray-500">
                          Daily performance
                        </p>
                      </div>

                      <div>
                        <p className="text-lg font-semibold text-white">
                          {record.goalScore ?? "--"}
                          {record.goalScore !== null ? "%" : ""}
                        </p>
                        <p className="text-[10px] text-gray-500">
                          Goal performance
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* ==================================
              4. MONTHLY GOALS
          ================================== */}

          <section>
            <SectionHeading
              title="Monthly Goals"
              description="Review the goals created for this month."
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-border bg-panel p-5">
                <div className="flex items-center gap-2">
                  <CheckCircle2 size={18} className="text-accent" />
                  <h3 className="font-semibold text-white">
                    Completed Goals
                  </h3>
                </div>

                <p className="mt-3 text-3xl font-bold text-accent">
                  {completedGoals.length}
                </p>

                <div className="mt-4 space-y-2">
                  {completedGoals.length === 0 ? (
                    <p className="text-xs text-gray-500">
                      No completed monthly goals.
                    </p>
                  ) : (
                    completedGoals.map((goal) => (
                      <div
                        key={goal.id}
                        className="rounded-lg bg-[#202127] p-3 text-sm text-gray-400 line-through"
                      >
                        {goal.title}
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="rounded-xl border border-border bg-panel p-5">
                <div className="flex items-center gap-2">
                  <Clock3 size={18} className="text-gray-400" />
                  <h3 className="font-semibold text-white">
                    Incomplete Goals
                  </h3>
                </div>

                <p className="mt-3 text-3xl font-bold text-white">
                  {incompleteGoals.length}
                </p>

                <div className="mt-4 space-y-2">
                  {incompleteGoals.length === 0 ? (
                    <p className="text-xs text-gray-500">
                      No incomplete monthly goals.
                    </p>
                  ) : (
                    incompleteGoals.map((goal) => (
                      <div
                        key={goal.id}
                        className="rounded-lg bg-[#202127] p-3 text-sm text-gray-300"
                      >
                        {goal.title}
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* ==================================
              5. CONSISTENCY
          ================================== */}

          <section>
            <SectionHeading
              title="Consistency"
              description="Understand how consistently you completed your daily tasks."
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <OverviewCard
                title="Active Days"
                value={activeDays}
                subtitle="Days with at least one task"
                icon={Activity}
              />

              <OverviewCard
                title="Perfect Days"
                value={perfectDays}
                subtitle="Days with 100% score"
                icon={Award}
              />

              <OverviewCard
                title="Days With Missed Tasks"
                value={missedDays}
                subtitle="Days with at least one incomplete task"
                icon={AlertCircle}
              />

              <OverviewCard
                title="Task Completion"
                value={`${totalCompletedTasks}/${totalCompletedTasks + totalMissedTasks}`}
                subtitle="Completed / total tasks"
                icon={CheckCircle2}
              />
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
