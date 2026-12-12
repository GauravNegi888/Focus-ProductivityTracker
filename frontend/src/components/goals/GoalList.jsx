import { useState } from "react";
import { Plus, Target } from "lucide-react";

import useProductivity from "../../hooks/useProductivity";
import GoalCard from "./GoalCard";
import GoalForm from "./GoalForm";
import EmptyState from "../common/EmptyState";
import { getWeekKey } from "../../utils/dateUtils";

export default function GoalList({
  type,
  title,
  subtitle,
}) {
  const {
    currentMonthData,
    addGoal,
    updateGoal,
    deleteGoal,
    toggleGoal,
  } = useProductivity();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState(null);

  const currentWeek = getWeekKey(new Date());

  const goals =
    type === "weekGoals"
      ? (currentMonthData.weekGoals || []).filter(
        (goal) => goal.weekKey === currentWeek
      )
      : currentMonthData[type] || [];

  function handleSubmit(formData) {
    if (editingGoal) {
      updateGoal(type, editingGoal.id, formData);
    } else {
      addGoal(type, formData);
    }

    setEditingGoal(null);
  }

  function handleEdit(goal) {
    setEditingGoal(goal);
    setIsFormOpen(true);
  }

  function handleClose() {
    setIsFormOpen(false);
    setEditingGoal(null);
  }

  const completedCount = goals.filter(
    (goal) => goal.completed
  ).length;

  const progress = goals.length
    ? Math.round((completedCount / goals.length) * 100)
    : 0;

  const goalTypeName = {
    monthGoals: "Month",
    weekGoals: "Week",
    dailyGoals: "Daily",
  }[type];

  return (
    <section className="rounded-xl border border-border bg-panel p-5">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-semibold text-white">{title}</h3>
          <p className="mt-1 text-[11px] text-gray-500">
            {subtitle}
          </p>
        </div>

        <button
          onClick={() => setIsFormOpen(true)}
          className="rounded-lg border border-border bg-[#202127] p-2 text-gray-400 transition hover:border-accent hover:text-accent"
          title="Add goal"
        >
          <Plus size={17} />
        </button>
      </div>

      {/* Progress */}
      {goals.length > 0 && (
        <div className="mt-5">
          <div className="mb-2 flex justify-between text-[10px]">
            <span className="text-gray-500">
              {completedCount} of {goals.length} completed
            </span>

            <span className="font-semibold text-accent">
              {progress}%
            </span>
          </div>

          <div className="h-1.5 overflow-hidden rounded-full bg-[#303139]">
            <div
              className="h-full rounded-full bg-accent transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      {/* Goal Items */}
      <div className="mt-4 space-y-2">
        {goals.length === 0 ? (
          <EmptyState
            icon={Target}
            title="No goals added yet"
            description="Create your first goal to get started."
          />
        ) : (
          goals.map((goal) => (
            <GoalCard
              key={goal.id}
              goal={goal}
              onToggle={() => toggleGoal(type, goal.id)}
              onEdit={() => handleEdit(goal)}
              onDelete={() => deleteGoal(type, goal.id)}
            />
          ))
        )}
      </div>

      {/* Add/Edit Form */}
      <GoalForm
        isOpen={isFormOpen}
        onClose={handleClose}
        onSubmit={handleSubmit}
        goal={editingGoal}
        goalType={goalTypeName}
      />
    </section>
  );
}
