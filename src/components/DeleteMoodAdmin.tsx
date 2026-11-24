import "./DeleteConfirmation.css";

interface Mood {
    mood: string;
    id: number;
    color: string;
}

interface Props {
    mood: Mood;
    onConfirm: () => void;
    onCancel: () => void;
    deleting: boolean;
}

export default function DeleteMoodConfirmation({
    mood,
    onConfirm,
    onCancel,
    deleting,
}: Props) {
    return (
        <div className="delete-confirmation-backdrop">
            <div className="delete-confirmation-dialog" role="dialog" aria-modal="true" aria-labelledby="delete-mood-title">
                <h2 id="delete-mood-title">Delete {mood.mood}?</h2>
                <p>This action cannot be undone.</p>
                <div className="delete-confirmation-actions">
                    <button type="button" onClick={onCancel} disabled={deleting}>Cancel</button>
                    <button type="button" onClick={onConfirm} disabled={deleting}>
                        {deleting ? "Deleting..." : "Delete mood"}
                    </button>
                </div>
            </div>
        </div>
    );
}
