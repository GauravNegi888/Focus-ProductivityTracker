import { useEffect, useState } from "react";
import { Save } from "lucide-react";
import Modal from "../common/Modal";
import { getWeekKey } from "../../utils/dateUtils";
export default function GoalForm({
  isOpen,
  onClose,
  onSubmit,
  goal = null,
  goalType,
}) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [targetDate, setTargetDate] = useState("");

  useEffect(() => {
    if (!isOpen) return;

    setTitle(goal?.title || "");
    setDescription(goal?.description || "");
    setTargetDate(goal?.targetDate || "");
  }, [isOpen, goal]);

  function handleSubmit(event) {
  event.preventDefault();

  if (!title.trim()) return;

  const isWeeklyGoal = goalType?.toLowerCase().includes("week");

  onSubmit({
    title: title.trim(),
    description: description.trim(),
    targetDate: targetDate || null,
    ...(isWeeklyGoal && {
      weekKey: goal?.weekKey || getWeekKey(new Date()),
    }),
  });

  onClose();
}

  const heading = goal
    ? "Edit Goal"
    : `Add ${goalType} Goal`;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={heading}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-2 block text-xs font-medium text-gray-300">
            Goal title *
          </label>

          <input
            autoFocus
            required
            maxLength={100}
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="What do you want to achieve?"
            className="w-full rounded-lg border border-border bg-[#202127] px-3 py-3 text-sm text-white outline-none placeholder:text-gray-600 focus:border-accent"
          />
        </div>

        <div>
          <label className="mb-2 block text-xs font-medium text-gray-300">
            Description
          </label>

          <textarea
            rows={3}
            maxLength={500}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Add some details..."
            className="w-full resize-none rounded-lg border border-border bg-[#202127] px-3 py-3 text-sm text-white outline-none placeholder:text-gray-600 focus:border-accent"
          />
        </div>

        <div>
          <label className="mb-2 block text-xs font-medium text-gray-300">
            Target date
          </label>

          <input
            type="date"
            value={targetDate}
            onChange={(event) => setTargetDate(event.target.value)}
            className="w-full rounded-lg border border-border bg-[#202127] px-3 py-3 text-sm text-white outline-none focus:border-accent"
          />
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-border px-4 py-2.5 text-xs text-gray-400 hover:bg-white/5"
          >
            Cancel
          </button>

          <button
            type="submit"
            className="flex items-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-xs font-bold text-black hover:bg-lime-300"
          >
            <Save size={15} />
            {goal ? "Save Changes" : "Create Goal"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
