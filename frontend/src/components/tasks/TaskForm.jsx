import { useEffect, useState } from "react";
import Modal from "../common/Modal";

export default function TaskForm({ isOpen, onClose, onSubmit, task = null }) {
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState("medium");
  const [category, setCategory] = useState("Personal");
  const [description, setDescription] = useState("");

  useEffect(() => {
    if (!isOpen) return;

    setTitle(task?.title || "");
    setPriority(task?.priority || "medium");
    setCategory(task?.category || "Personal");
    setDescription(task?.description || "");
  }, [isOpen, task]);

  function handleSubmit(e) {
    e.preventDefault();
    if (!title.trim()) return;

    onSubmit({
      title: title.trim(),
      priority,
      category,
      description: description.trim(),
    });
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={task ? "Edit Task" : "Add New Task"}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-2 block text-xs text-gray-300">
            Task title *
          </label>
          <input
            required
            maxLength={150}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="What needs to be done?"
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

        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-border px-4 py-2 text-xs text-gray-400"
          >
            Cancel
          </button>

          <button
            type="submit"
            className="rounded-lg bg-accent px-4 py-2 text-xs font-bold text-black"
          >
            {task ? "Save Changes" : "Create Task"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
