import { useMemo, useState } from "react";
import { Plus, CheckSquare, Repeat } from "lucide-react";

import useProductivity from "../../hooks/useProductivity";
import TaskItem from "./TaskItem";
import TaskForm from "./TaskForm";
import DailyMustDoModal from "./DailyMustDoModal";
import EmptyState from "../common/EmptyState";
import { getTodayKey } from "../../utils/dateUtils";

export default function TaskChecklist() {
  const {
    currentMonthData,
    addTask,
    updateTask,
    deleteTask,
    toggleTask,
  } = useProductivity();

  const [isOpen, setIsOpen] = useState(false);
  const [isHabitManagerOpen, setIsHabitManagerOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [filter, setFilter] = useState("all");

  const today = getTodayKey();

  const tasks = useMemo(() => {
    const allTasks = currentMonthData?.tasks || [];

    return allTasks.filter(
      (task) => !task.date || task.date === today
    );
  }, [currentMonthData?.tasks, today]);

  const visibleTasks = tasks.filter((task) => {
    if (filter === "completed") return task.completed;
    if (filter === "pending") return !task.completed;
    return true;
  });

  const completed = tasks.filter((task) => task.completed).length;

  function closeForm() {
    setIsOpen(false);
    setEditingTask(null);
  }

  function handleSubmit(formData) {
    if (editingTask) {
      updateTask(editingTask.id, formData);
    } else {
      addTask(formData);
    }

    closeForm();
  }

  return (
    <section className="rounded-xl border border-border bg-panel p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-semibold text-white">Daily Tasks</h3>
          <p className="mt-1 text-[11px] text-gray-500">
            {completed} of {tasks.length} tasks completed
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setIsHabitManagerOpen(true)}
            className="flex items-center gap-2 rounded-lg border border-accent/40 bg-[#343b28] px-3 py-2 text-xs font-semibold text-accent hover:bg-[#414b30]"
          >
            <Repeat size={15} />
            Daily Must Do
          </button>

          <button
            onClick={() => setIsOpen(true)}
            className="flex items-center gap-2 rounded-lg bg-accent px-3 py-2 text-xs font-bold text-black hover:bg-lime-300"
          >
            <Plus size={15} />
            Add Task
          </button>
        </div>
      </div>

      {tasks.length > 0 && (
        <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-[#303139]">
          <div
            className="h-full rounded-full bg-accent transition-all"
            style={{
              width: `${(completed / tasks.length) * 100}%`,
            }}
          />
        </div>
      )}

      <div className="my-4 flex gap-2">
        {["all", "pending", "completed"].map((value) => (
          <button
            key={value}
            onClick={() => setFilter(value)}
            className={`rounded-lg px-3 py-1.5 text-[10px] capitalize ${
              filter === value
                ? "bg-[#343b28] text-accent"
                : "bg-[#202127] text-gray-500 hover:text-white"
            }`}
          >
            {value}
          </button>
        ))}
      </div>

      <div className="space-y-2">
        {visibleTasks.length === 0 ? (
          <EmptyState
            icon={CheckSquare}
            title="No tasks found"
            description="Add a task or create a Daily Must Do habit."
          />
        ) : (
          visibleTasks.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              onToggle={() => toggleTask(task.id)}
              onEdit={() => {
                setEditingTask(task);
                setIsOpen(true);
              }}
              onDelete={() => deleteTask(task.id)}
            />
          ))
        )}
      </div>

      <TaskForm
        isOpen={isOpen}
        onClose={closeForm}
        onSubmit={handleSubmit}
        task={editingTask}
      />

      <DailyMustDoModal
        isOpen={isHabitManagerOpen}
        onClose={() => setIsHabitManagerOpen(false)}
      />
    </section>
  );
}
