import { useState } from "react";
import {
  Check,
  Circle,
  Pencil,
  Trash2,
  CalendarDays,
} from "lucide-react";

export default function GoalCard({
  goal,
  onToggle,
  onEdit,
  onDelete,
}) {
  const [showDelete, setShowDelete] = useState(false);

  return (
    <div className={`group flex items-start gap-3 rounded-xl border p-3 transition ${
      goal.completed
        ? "border-green-900/40 bg-green-950/10"
        : "border-border bg-[#202127]"
    }`}>
      <button
        onClick={onToggle}
        className={`mt-0.5 shrink-0 rounded-full ${
          goal.completed ? "text-accent" : "text-gray-500 hover:text-accent"
        }`}
        aria-label={goal.completed ? "Mark incomplete" : "Complete goal"}
      >
        {goal.completed ? <Check size={19} /> : <Circle size={19} />}
      </button>

      <div className="min-w-0 flex-1">
        <p className={`break-words text-sm font-medium ${
          goal.completed ? "text-gray-500 line-through" : "text-gray-200"
        }`}>
          {goal.title}
        </p>

        {goal.description && (
          <p className="mt-1 break-words text-xs text-gray-500">
            {goal.description}
          </p>
        )}

        {goal.targetDate && (
          <div className="mt-2 flex items-center gap-1 text-[10px] text-gray-500">
            <CalendarDays size={12} />
            {new Date(`${goal.targetDate}T00:00:00`).toLocaleDateString()}
          </div>
        )}
      </div>

      <div className="flex shrink-0 items-center gap-1 opacity-0 transition group-hover:opacity-100 focus-within:opacity-100">
        <button
          onClick={onEdit}
          className="rounded-md p-1.5 text-gray-500 hover:bg-white/5 hover:text-accent"
          aria-label="Edit goal"
        >
          <Pencil size={15} />
        </button>

        <button
          onClick={() => setShowDelete(true)}
          className="rounded-md p-1.5 text-gray-500 hover:bg-red-500/10 hover:text-red-400"
          aria-label="Delete goal"
        >
          <Trash2 size={15} />
        </button>
      </div>

      {showDelete && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-xs rounded-xl border border-border bg-panel p-5">
            <h3 className="font-semibold text-white">Delete goal?</h3>
            <p className="mt-2 text-xs text-gray-400">
              This goal will be permanently removed from this month's data.
            </p>

            <div className="mt-5 flex justify-end gap-2">
              <button
                onClick={() => setShowDelete(false)}
                className="rounded-lg px-3 py-2 text-xs text-gray-400 hover:bg-white/5"
              >
                Cancel
              </button>

              <button
                onClick={() => {
                  onDelete();
                  setShowDelete(false);
                }}
                className="rounded-lg bg-red-500 px-3 py-2 text-xs font-semibold text-white hover:bg-red-600"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
