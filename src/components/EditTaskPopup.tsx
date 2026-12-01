import { useEffect, useState, type FormEvent } from "react";
import { API_BASE_URL } from "../lib/api";
import "./EditTaskPopup.css";

interface Task {
  id: number;
  title: string;
  is_completed: boolean;
}

interface Props {
  task: Task;
  isOpen: boolean;
  onClose: () => void;
  onSaved: (task: Task) => void;
}

export default function EditTaskPopup({ task, isOpen, onClose, onSaved }: Props) {
  const [title, setTitle] = useState(task.title);
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setTitle(task.title);
  }, [task]);

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const token = localStorage.getItem("token");
    if (!token) {
      setError("Please log in again before editing this task.");
      return;
    }

    setError("");
    setIsSaving(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/planners/${task.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ title: title.trim(), is_completed: task.is_completed }),
      });
      const result = await response.json().catch(() => null);
      if (!response.ok) {
        const validationMessage = result?.errors
          ? Object.values(result.errors).flat().join(" ")
          : "Could not update the task. Please try again.";
        throw new Error(validationMessage);
      }

      onSaved(result.data ?? { ...task, title: title.trim() });
      onClose();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Could not update the task.");
    } finally {
      setIsSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="form-modal-backdrop">
      <form className="form-modal" role="dialog" aria-modal="true" aria-labelledby="edit-task-title" onSubmit={handleSave}>
        <h2 id="edit-task-title">Edit Task</h2>
        <label htmlFor="edit-task-name">Task name</label>
        <input id="edit-task-name" type="text" value={title} onChange={(event) => setTitle(event.target.value)} maxLength={255} required />
        {error && <p role="alert">{error}</p>}
        <div className="form-modal-actions">
          <button type="button" onClick={onClose} disabled={isSaving}>Cancel</button>
          <button type="submit" disabled={!title.trim() || isSaving}>{isSaving ? "Saving…" : "Save"}</button>
        </div>
      </form>
    </div>
  );
}
