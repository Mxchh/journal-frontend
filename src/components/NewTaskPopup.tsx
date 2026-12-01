import { API_BASE_URL } from "../lib/api";
import "./MoodJournalForm.css";
import "./NewTaskPopup.css";
import { useState } from "react";

interface Props {
    onCreated?: (task: { id: number; title: string; is_completed: boolean }) => void;
}

export default function CreatePlannerPopup({ onCreated }: Props) {
    const [showModal, setShowModal] = useState(false);
    const [title, setTitle] = useState("");
    const [error, setError] = useState("");
    const [isSaving, setIsSaving] = useState(false);

    const handleSave = async () => {
        const token = localStorage.getItem("token");
        if (!token) {
            setError("Please log in again before creating a task.");
            return;
        }

        setError("");
        setIsSaving(true);
        try {
            const response = await fetch(`${API_BASE_URL}/api/planners`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Accept: "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ title: title.trim() }),
            });

            const data = await response.json().catch(() => null);
            if (!response.ok) {
                const validationMessage = data?.errors
                    ? Object.values(data.errors).flat().join(" ")
                    : "Could not create the task. Please try again.";
                throw new Error(validationMessage);
            }

            alert("Create task successfully");
            if (data?.data) onCreated?.(data.data);
            setShowModal(false);
            setTitle("");
        } catch (saveError) {
            setError(saveError instanceof Error ? saveError.message : "Could not create the task.");
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <>
            <div className="new-planner-btn">
                <button type="button" onClick={() => setShowModal(true)}>Create Task</button>
            </div>
            {showModal && (
                <div className="form-modal-backdrop">
                    <div className="planner-modal" role="dialog" aria-modal="true" aria-labelledby="create-task-title">
                        <h2 id="create-task-title">Create New Task</h2>
                        <p className="planner-modal-description">Add a task to your to-do list.</p>

                        <label htmlFor="task-title">Task name</label>
                        <input
                            type="text"
                            id="task-title"
                            value={title}
                            onChange={(event) => setTitle(event.target.value)}
                            placeholder="e.g. Read a book for 10 minutes"
                            maxLength={255}
                            required
                        />

                        {error && <p className="task-modal-error" role="alert">{error}</p>}

                        <div className="planner-modal-actions">
                            <button className="planner-cancel-button" type="button" onClick={() => setShowModal(false)} disabled={isSaving}>
                                Cancel
                            </button>
                            <button className="planner-save-button" type="button" onClick={handleSave} disabled={!title.trim() || isSaving}>
                                {isSaving ? "Saving…" : "Save Task"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
