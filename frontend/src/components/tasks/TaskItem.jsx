import { useState } from "react";
import { Check, Circle, Pencil, Trash2 } from "lucide-react";

const priorityStyles = {
  high: "bg-red-500/10 text-red-400",
  medium: "bg-yellow-500/10 text-yellow-400",
  low: "bg-blue-500/10 text-blue-400",
};

export default function TaskItem({ task, onToggle, onEdit, onDelete }) {
  const [confirmDelete, setConfirmDelete] = useState(false);

  return (
    <div className="group flex items-center gap-3 rounded-lg border border-border bg-[#202127] p-3">
      <button onClick={onToggle}>
        {task.completed
          ? <Check size={18} className="text-accent" />
          : <Circle size={18} className="text-gray-500 hover:text-accent" />}
      </button>

      <div className="min-w-0 flex-1">
        <p className={`break-words text-sm ${task.completed ? "text-gray-500 line-through" : "text-gray-200"}`}>
          {task.title}
        </p>
        <div className="mt-1 flex flex-wrap items-center gap-2">
          <span className={`rounded px-2 py-0.5 text-[9px] uppercase ${priorityStyles[task.priority] || priorityStyles.medium}`}>
            {task.priority}
          </span>
          <span className="text-[10px] text-gray-500">{task.category}</span>
        </div>
      </div>

      <div className="flex gap-1 opacity-0 group-hover:opacity-100 focus-within:opacity-100">
        <button onClick={onEdit} className="p-1.5 text-gray-500 hover:text-accent"><Pencil size={14} /></button>
        <button onClick={() => setConfirmDelete(true)} className="p-1.5 text-gray-500 hover:text-red-400"><Trash2 size={14} /></button>
      </div>

      {confirmDelete && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-xs rounded-xl border border-border bg-panel p-5">
            <h3 className="font-semibold text-white">Delete task?</h3>
            <p className="mt-2 text-xs text-gray-400">This task will be removed permanently.</p>
            <div className="mt-5 flex justify-end gap-2">
              <button onClick={() => setConfirmDelete(false)} className="px-3 py-2 text-xs text-gray-400">Cancel</button>
              <button onClick={() => { onDelete(); setConfirmDelete(false); }} className="rounded-lg bg-red-500 px-3 py-2 text-xs text-white">Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
