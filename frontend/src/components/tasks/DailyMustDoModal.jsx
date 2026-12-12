import { useEffect, useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  Repeat,
  Power,
  X,
} from "lucide-react";

import Modal from "../common/Modal";
import useProductivity from "../../hooks/useProductivity";

export default function DailyMustDoModal({ isOpen, onClose }) {
  const {
    dailyMustDo,
    addDailyMustDo,
    updateDailyMustDo,
    deleteDailyMustDo,
    toggleDailyMustDo,
  } = useProductivity();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("medium");
  const [category, setCategory] = useState("Personal");
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    if (!isOpen) {
      resetForm();
    }
  }, [isOpen]);

  function resetForm() {
    setTitle("");
    setDescription("");
    setPriority("medium");
    setCategory("Personal");
    setEditingId(null);
  }

  function handleSubmit(e) {
    e.preventDefault();

    if (!title.trim()) return;

    const habitData = {
      title: title.trim(),
      description: description.trim(),
      priority,
      category,
    };

    if (editingId) {
      updateDailyMustDo(editingId, habitData);
    } else {
      addDailyMustDo(habitData);
    }

    resetForm();
  }

  function startEditing(habit) {
    setEditingId(habit.id);
    setTitle(habit.title);
    setDescription(habit.description || "");
    setPriority(habit.priority || "medium");
    setCategory(habit.category || "Personal");
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Daily Must Do"
    >
      <div className="space-y-5">
        <div>
          <p className="text-xs text-gray-400">
            Manage activities that should appear automatically every day.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="mb-2 block text-xs text-gray-300">
              Habit title *
            </label>
            <input
              required
              maxLength={150}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Drink 3 litres of water"
              className="w-full rounded-lg border border-border bg-[#202127] px-3 py-3 text-sm text-white outline-none focus:border-accent"
            />
          </div>

          <div>
            <label className="mb-2 block text-xs text-gray-300">
              Description
            </label>
            <textarea
              rows={2}
              maxLength={500}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional details..."
              className="w-full resize-none rounded-lg border border-border bg-[#202127] px-3 py-3 text-sm text-white outline-none focus:border-accent"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-2 block text-xs text-gray-300">
                Priority
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full rounded-lg border border-border bg-[#202127] p-3 text-sm text-white outline-none"
              >
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-xs text-gray-300">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-lg border border-border bg-[#202127] p-3 text-sm text-white outline-none"
              >
                <option>Personal</option>
                <option>Study</option>
                <option>Work</option>
                <option>Health</option>
                <option>Other</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2">
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="rounded-lg border border-border px-4 py-2 text-xs text-gray-400"
              >
                Cancel edit
              </button>
            )}

            <button
              type="submit"
              className="flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-xs font-bold text-black hover:bg-lime-300"
            >
              <Plus size={14} />
              {editingId ? "Save Changes" : "Add Habit"}
            </button>
          </div>
        </form>

        <div className="border-t border-border pt-4">
          <div className="mb-3 flex items-center justify-between">
            <h4 className="text-sm font-semibold text-white">
              Your Daily Habits
            </h4>
            <span className="text-[10px] text-gray-500">
              {dailyMustDo.length} habits
            </span>
          </div>

          {dailyMustDo.length === 0 ? (
            <div className="rounded-lg bg-[#202127] p-5 text-center">
              <Repeat size={22} className="mx-auto text-gray-500" />
              <p className="mt-2 text-xs text-gray-400">
                No daily habits added yet.
              </p>
            </div>
          ) : (
            <div className="max-h-64 space-y-2 overflow-y-auto">
              {dailyMustDo.map((habit) => (
                <div
                  key={habit.id}
                  className="flex items-center gap-3 rounded-lg border border-border bg-[#202127] p-3"
                >
                  <div className="min-w-0 flex-1">
                    <p className="break-words text-sm text-gray-200">
                      {habit.title}
                    </p>
                    <p className="mt-1 text-[10px] text-gray-500">
                      {habit.category} · {habit.priority}
                    </p>
                    {habit.active === false && (
                      <span className="mt-1 inline-block text-[10px] text-yellow-500">
                        Inactive
                      </span>
                    )}
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      title="Activate / deactivate"
                      onClick={() => toggleDailyMustDo(habit.id)}
                      className={`rounded p-2 ${
                        habit.active === false
                          ? "text-gray-500 hover:text-accent"
                          : "text-accent hover:text-lime-300"
                      }`}
                    >
                      <Power size={15} />
                    </button>

                    <button
                      type="button"
                      title="Edit habit"
                      onClick={() => startEditing(habit)}
                      className="rounded p-2 text-gray-500 hover:text-accent"
                    >
                      <Pencil size={15} />
                    </button>

                    <button
                      type="button"
                      title="Delete habit"
                      onClick={() => {
                        if (
                          window.confirm(
                            `Delete "${habit.title}" from Daily Must Do?`
                          )
                        ) {
                          deleteDailyMustDo(habit.id);

                          if (editingId === habit.id) {
                            resetForm();
                          }
                        }
                      }}
                      className="rounded p-2 text-gray-500 hover:text-red-400"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex justify-end border-t border-border pt-3">
          <button
            type="button"
            onClick={onClose}
            className="flex items-center gap-2 rounded-lg border border-border px-4 py-2 text-xs text-gray-400 hover:text-white"
          >
            <X size={14} />
            Close
          </button>
        </div>
      </div>
    </Modal>
  );
}
