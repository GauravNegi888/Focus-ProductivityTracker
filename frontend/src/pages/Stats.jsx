import { useState } from "react";
import PageHeader from "../components/layout/PageHeader";
import GoalList from "../components/goals/GoalList";
import TaskChecklist from "../components/tasks/TaskChecklist";
import TodaysScore from "../components/stats/TodaysScore";
import MonthScore from "../components/stats/MonthScore";
import DailyTaskSummary from "../components/stats/DailyTaskSummary";
import MonthlyHeatmap from "../components/stats/MonthlyHeatmap";
import WeeklyScore from "../components/stats/WeeklyScore";

export default function Stats() {
  const [month, setMonth] = useState(new Date());

  const monthName = new Date().toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  return (
    <main className="mx-auto w-full max-w-[1600px] p-6 lg:p-10">
      <PageHeader
        title="Stats"
        subtitle="Track your goals. Measure your progress."
        month={monthName}
      />

      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[2fr_0.85fr]">

        {/* LEFT COLUMN */}
        <div className="flex min-w-0 flex-col gap-5">

          {/* Month and Week Goals */}
          <section className="grid grid-cols-1 items-stretch gap-4 md:grid-cols-2">
            <GoalList
              type="monthGoals"
              title="Month Goals"
              subtitle="Your bigger objectives"
            />

            <GoalList
              type="weekGoals"
              title="Week Goals"
              subtitle="Your weekly milestones"
            />
          </section>

          {/* Daily Tasks */}
          <TaskChecklist />

          {/* Streak */}
          <MonthlyHeatmap />

        </div>

        {/* RIGHT COLUMN */}
        <div className="flex min-w-0 flex-col gap-5">

          {/* Daily Task Summary */}
          <DailyTaskSummary />

          {/* Today's Score */}
          <TodaysScore />

          <WeeklyScore />

          {/* Monthly Score */}
          <MonthScore />

        </div>
      </div>
    </main>
  );
}
