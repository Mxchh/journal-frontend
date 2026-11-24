import "./DeleteConfirmation.css";
interface DeleteConfirmation {
  isOpen: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

function DeleteConfirmation({
  isOpen,
  onConfirm,
  onCancel,
}: DeleteConfirmation) {
  if (!isOpen) return null;

  return (
    <div className="delete-confirmation-backdrop">
      <div className="delete-confirmation-dialog" role="dialog" aria-modal="true" aria-labelledby="delete-journal-title">
        <h2 id="delete-journal-title">Delete journal?</h2>
        <p>This action cannot be undone.</p>
        <div className="delete-confirmation-actions">
          <button type="button" onClick={onCancel}>Cancel</button>
          <button type="button" onClick={onConfirm}>Delete journal</button>
        </div>
      </div>
    </div>
  );
}

export default DeleteConfirmation;
