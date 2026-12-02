import { API_BASE_URL } from "../lib/api";
import './MoodAdmin.css';
import {useState, useEffect} from "react";
import CreateMoodPopup from "../components/CreateMoodAdmin"
import EditMoodPopup from "../components/EditMoodAdmin";
import DeleteMoodConfirmation from "../components/DeleteMoodAdmin";

interface Mood {
    mood: string;
    id: number;
    color: string;
}

export default function Mood() {
    const [moods, setMoods] = useState<Mood[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string>("");
    const [editingMood, setEditingMood] = useState<Mood | null>(null);
    const [deletingMood, setDeletingMood] = useState<Mood | null>(null);
    const [deleting, setDeleting] = useState(false);
    const [deleteError, setDeleteError] = useState("");
    const [search, setSearch]= useState("");
    const filteredMoods = moods.filter((item) =>
        item.mood.toLowerCase().includes(search.trim().toLowerCase())
    );

    const handleMoodUpdated = (updatedMood: Mood) => {
        setMoods((currentMoods) => currentMoods.map((item) =>
            item.id === updatedMood.id ? updatedMood : item
        ));
    };

    const handleMoodCreated = (createdMood: Mood) => {
        setMoods((currentMoods) => [...currentMoods, createdMood]);
    };

    const handleDelete = async () => {
        if (!deletingMood || deleting) return;

        setDeleting(true);
        setDeleteError("");
        try {
            const token = localStorage.getItem("token");
            if (!token) {
                throw new Error("You are not logged in. Please log in and try again.");
            }

            const response = await fetch(`${API_BASE_URL}/api/moods/${deletingMood.id}`, {
                method: "DELETE",
                headers: {
                    Accept: "application/json",
                    Authorization: `Bearer ${token}`,
                },
            });

            if (!response.ok) {
                const body = await response.json().catch(() => null);
                throw new Error(body?.message ?? `Could not delete mood (${response.status})`);
            }

            setMoods((currentMoods) => currentMoods.filter((mood) => mood.id !== deletingMood.id));
            setDeletingMood(null);
        } catch (err) {
            setDeleteError(err instanceof Error ? err.message : "Delete failed. Please try again.");
        } finally {
            setDeleting(false);
        }
    };

    useEffect(() => { async function fetchMoods(){
        try {
            const token = localStorage.getItem("token");
            if (!token) {
                throw new Error("You are not logged in. Please log in and try again.");
            }

            const response = await fetch(`${API_BASE_URL}/api/moods`,{
                headers: {
                    Accept: "application/json",
                    Authorization: `Bearer ${token}`,
                },
            });

            if(!response.ok) {
                const body = await response.json().catch(() => null);
                const message = body?.message ?? response.statusText;
                throw new Error(`Could not load moods (${response.status}): ${message}`);
            }
            const data: Mood[] = await response.json();
            setMoods(data);
        } catch(err) {
            setError(err instanceof Error ? err.message : "Unable to load moods");
        } finally {
            setLoading(false);
        }
    }

    fetchMoods();

    }, []);

    return (
        <section className="mood-admin-page">
            <div className="mood-admin-header">
                <div>
                    <p className="mood-admin-eyebrow">Personalize your journal</p>
                    <h1>Mood List</h1>
                    <p className="mood-admin-subtitle">Manage the moods and colors available in your journal.</p>
                </div>
                <CreateMoodPopup onCreated={handleMoodCreated}/>
            </div>
            <div className="mood-search-filter">
                <input type="search" value={search} onChange={(e)=>setSearch(e.target.value)} aria-label="Search moods" placeholder="Search moods..." />
            </div>
            {loading && <p className="mood-state">Loading moods...</p>}
            {!loading && error && <p className="mood-state mood-state-error">{error}</p>}
            {!loading && deleteError && <p role="alert" className="mood-state mood-state-error">{deleteError}</p>}
            {!loading && !error && (
            <div className="mood-grid">
                    {filteredMoods.map((mood)=>(
                        <article className="mood-card" key={mood.id}>
                            <span className="mood-card-id">Mood {mood.id}</span>
                            <div className="mood-card-name-row">
                                <span className="mood-color-swatch" style={{ backgroundColor: mood.color }} />
                                <h2>{mood.mood}</h2>
                            </div>
                            <span className="mood-card-color">{mood.color}</span>
                            <div className="mood-card-actions">
                                <button className="mood-edit-button" onClick={() => setEditingMood(mood)}>
                                    <svg className="mood-action-icon" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" aria-hidden="true">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L6.832 19.82a4.5 4.5 0 0 1-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 0 1 1.13-1.897L16.863 4.487Zm0 0L19.5 7.125" />
                                    </svg>
                                    Edit
                                </button>
                                <button className="mood-delete-button" onClick={() => setDeletingMood(mood)}>
                                    <svg className="mood-action-icon" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" aria-hidden="true">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                                    </svg>
                                    Delete
                                </button>
                            </div>
                        </article>
                    ))}
                    {moods.length === 0 && <p className="mood-state mood-empty">There are no moods available yet. Create your first mood to get started.</p>}
                    {moods.length > 0 && filteredMoods.length === 0 && <p className="mood-state mood-empty">No moods match “{search}”.</p>}
            </div>
            )}
            {editingMood && (
                <EditMoodPopup
                    mood={editingMood}
                    isOpen={true}
                    onClose={() => setEditingMood(null)}
                    onSaved={handleMoodUpdated}
                />
            )}
            {deletingMood && (
                <DeleteMoodConfirmation
                    mood={deletingMood}
                    deleting={deleting}
                    onCancel={() => setDeletingMood(null)}
                    onConfirm={handleDelete}
                />
            )}

        </section>
    );

}


