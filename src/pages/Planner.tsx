import { useCallback, useEffect, useState } from "react";
import { API_BASE_URL } from "../lib/api";
import CreatePlannerPopup from "../components/NewTaskPopup";
import EditTaskPopup from "../components/EditTaskPopup";
import DeleteTaskConfirmation from "../components/DeleteTaskPopup";
import "./Planner.css";

interface Planner {
  id: number;
  title: string;
  is_completed: boolean;
}

export default function PlannerPage() {
  const [tasks, setTasks] = useState<Planner[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editTask, setEditTask] = useState<Planner | null>(null);
  const [deletingTask, setDeletingTask] = useState<Planner | null>(null);
  const [deleteError, setDeleteError] = useState("");
  const [deleting, setDeleting] = useState(false);

  const fetchPlanners = useCallback(async () => {
    setError("");
    try {
      const token = localStorage.getItem("token");
      if (!token) throw new Error("You are not logged in. Please log in and try again.");
      const response = await fetch(`${API_BASE_URL}/api/planners`, {
        headers: { Accept: "application/json", Authorization: `Bearer ${token}` },
      });
      if (!response.ok) throw new Error(`Could not load tasks (${response.status}).`);
      setTasks(await response.json());
    } catch (fetchError) {
      setError(fetchError instanceof Error ? fetchError.message : "Unable to load tasks.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void fetchPlanners(); }, [fetchPlanners]);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const refreshAfterMidnight = () => {
      const now = new Date();
      const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
      timer = setTimeout(() => {
        void fetchPlanners();
        refreshAfterMidnight();
      }, midnight.getTime() - now.getTime() + 100);
    };

    refreshAfterMidnight();
    return () => clearTimeout(timer);
  }, [fetchPlanners]);

  const handleDelete = async () => {
    if (!deletingTask || deleting) return;
    setDeleting(true);
    setDeleteError("");
    try {
      const token = localStorage.getItem("token");
      if (!token) throw new Error("You are not logged in. Please log in and try again.");
      const response = await fetch(`${API_BASE_URL}/api/planners/${deletingTask.id}`, {
        method: "DELETE",
        headers: { Accept: "application/json", Authorization: `Bearer ${token}` },
      });
      if (!response.ok) throw new Error(`Could not delete task (${response.status}).`);
      setTasks((current) => current.filter((task) => task.id !== deletingTask.id));
      setDeletingTask(null);
    } catch (deleteFailure) {
      setDeleteError(deleteFailure instanceof Error ? deleteFailure.message : "Delete failed. Please try again.");
    } finally {
      setDeleting(false);
    }
  };

  const handleTaskUpdated = (updatedTask: Planner) => {
    setTasks((current) => current.map((task) => task.id === updatedTask.id ? updatedTask : task));
  };

  const handleTaskCreated = (createdTask: Planner) => {
    setTasks((current) => [...current, createdTask]);
  };

  const handleToggleTask = async (task: Planner) => {
    const token = localStorage.getItem("token");
    if (!token) {
      setError("You are not logged in. Please log in and try again.");
      return;
    }

    const updatedTask = { ...task, is_completed: !task.is_completed };
    setTasks((current) => current.map((item) => item.id === task.id ? updatedTask : item));
    try {
      const response = await fetch(`${API_BASE_URL}/api/planners/${task.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ title: task.title, is_completed: updatedTask.is_completed }),
      });
      if (!response.ok) throw new Error(`Could not update task (${response.status}).`);
    } catch (toggleError) {
      setTasks((current) => current.map((item) => item.id === task.id ? task : item));
      setError(toggleError instanceof Error ? toggleError.message : "Could not update task.");
    }
  };

  const completedTasks = tasks.filter((task) => task.is_completed).length;
  const progress = tasks.length ? Math.round((completedTasks / tasks.length) * 100) : 0;
  return (
    <section className="planner-page">
      <header className="planner-header">
        <div>
          <h1>My Planner</h1>
          <p className="planner-subtitle">Make today count, one task at a time.</p>
        </div>
      </header>

      {loading && <p className="planner-state">Loading tasks...</p>}
      {!loading && error && <p className="planner-state planner-state-error" role="alert">{error}</p>}
      {!loading && deleteError && <p className="planner-state planner-state-error" role="alert">{deleteError}</p>}
      {!loading && !error && (
        <div className="planner-content">
          <div className="planner-summary">
            <article className="planner-summary-card">
              <span className="planner-summary-icon planner-list-icon" aria-hidden="true">☷</span>
              <strong>{tasks.length}</strong>
              <span>Total tasks</span>
            </article>
            <article className="planner-summary-card">
              <span className="planner-summary-icon planner-complete-icon" aria-hidden="true">✓</span>
              <strong>{completedTasks}</strong>
              <span>Completed</span>
            </article>
          </div>

          <section className="planner-progress" aria-label="Task progress">
            <div className="planner-progress-heading"><strong>Today's progress</strong><strong>{progress}%</strong></div>
            <div className="planner-progress-track"><span style={{ width: `${progress}%` }} /></div>
            <div className="planner-groups">
              <section className="planner-day-group">
                <h2>My tasks</h2>
                <div className="planner-list">
                  {tasks.map((task) => (
                    <article className="planner-card" key={task.id}>
                      <label className="planner-checkbox-label" aria-label={`Mark ${task.title} ${task.is_completed ? "incomplete" : "complete"}`}>
                        <input type="checkbox" checked={Boolean(task.is_completed)} onChange={() => void handleToggleTask(task)} />
                        <span className="planner-checkbox" aria-hidden="true" />
                      </label>
                      <div className="planner-task-copy">
                        <h3 className={task.is_completed ? "is-completed" : ""}>{task.title}</h3>
                      </div>
                      <div className="planner-card-actions">
                        <button type="button" onClick={() => setEditTask(task)}>Edit</button>
                        <button className="planner-delete-button" type="button" onClick={() => { setDeleteError(""); setDeletingTask(task); }}>Delete</button>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
              {tasks.length === 0 && <p className="planner-empty">No tasks yet. Add a task to get started.</p>}
            </div>
            <div className="planner-add-task"><CreatePlannerPopup onCreated={handleTaskCreated} /></div>
          </section>
        </div>
      )}

      {editTask && <EditTaskPopup task={editTask} isOpen onClose={() => setEditTask(null)} onSaved={handleTaskUpdated} />}
      {deletingTask && <DeleteTaskConfirmation task={deletingTask} deleting={deleting} onCancel={() => setDeletingTask(null)} onConfirm={handleDelete} />}
    </section>
  );
}
