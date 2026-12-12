import useProductivity from "../../hooks/useProductivity";
import { getTodayKey } from "../../utils/dateUtils";
import { CheckCircle2, ListTodo, Clock } from "lucide-react";

export default function DailyTaskSummary() {
  const { currentMonthData } = useProductivity();

  const today = getTodayKey();
  const allTasks = currentMonthData?.tasks || [];

  const todayTasks = allTasks.filter(
    (task) => !task.date || task.date === today
  );

  const totalTasks = todayTasks.length;
  const completedTasks = todayTasks.filter(
    (task) => task.completed
  ).length;

  const pendingTasks = totalTasks - completedTasks;

  const progress =
    totalTasks > 0
      ? Math.round((completedTasks / totalTasks) * 100)
      : 0;

  return (
    <section className="w-full rounded-xl border border-border bg-panel p-5">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-white">Daily Task Summary</h3>
          <p className="mt-1 text-[11px] text-gray-500">
            Your productivity at a glance
          </p>
        </div>

        <div className="rounded-lg bg-[#202127] p-2">
          <ListTodo size={20} className="text-accent" />
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3">
        <div className="rounded-lg bg-[#202127] p-4">
          <div className="flex items-center gap-2 text-gray-400">
            <ListTodo size={15} />
            <span className="text-xs">Total Tasks</span>
          </div>
          <p className="mt-2 text-3xl font-bold text-white">
            {totalTasks}
          </p>
        </div>

        <div className="rounded-lg bg-[#202127] p-4">
          <div className="flex items-center gap-2 text-gray-400">
            <CheckCircle2 size={15} className="text-accent" />
            <span className="text-xs">Completed</span>
          </div>
          <p className="mt-2 text-3xl font-bold text-accent">
            {completedTasks}
          </p>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between">
        <div className="flex items-center gap-2 text-gray-400">
          <Clock size={15} />
          <span className="text-xs">Pending tasks</span>
        </div>
        <span className="text-sm font-semibold text-white">
          {pendingTasks}
        </span>
      </div>

      <div className="mt-4">
        <div className="mb-2 flex justify-between text-xs">
          <span className="text-gray-400">Daily progress</span>
          <span className="font-semibold text-accent">{progress}%</span>
        </div>

        <div className="h-2 overflow-hidden rounded-full bg-[#303139]">
          <div
            className="h-full rounded-full bg-accent transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </section>
  );
}
