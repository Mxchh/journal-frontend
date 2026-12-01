import "./DeleteTaskPopup.css";

interface Task {
  title: string;
  id: number;
}

interface Props {
  task: Task;
  onConfirm: () => void;
  onCancel: () => void;
  deleting: boolean;
}

export default function DeleteTaskConfirmation({
  task,
  onConfirm,
  onCancel,
  deleting,
}: Props) {
  return (
    <div className="delete-confirmation-backdrop">
      <div
        className="delete-confirmation-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-task-title"
      >
        <h2 id="delete-task-title">Delete {task.title}?</h2>
        <p>This action cannot be undone.</p>
        <div className="delete-confirmation-actions">
          <button type="button" onClick={onCancel} disabled={deleting}>
            Cancel
          </button>
          <button type="button" onClick={onConfirm} disabled={deleting}>
            {deleting ? "Deleting…" : "Delete task"}
          </button>
        </div>
      </div>
    </div>
  );
}
