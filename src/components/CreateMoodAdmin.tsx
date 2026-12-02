import { API_BASE_URL } from "../lib/api";
import "./CreateMoodAdmin.css";
import "./MoodJournalForm.css";
import {useState} from "react";

interface Mood {
    mood: string;
    id: number;
    color: string;
}

export default function CreateMoodPopup({ onCreated }: { onCreated: (mood: Mood) => void }) {
    const [showModal, setShowModal] = useState(false);
    const [mood, setMood] = useState("");
    const [color, setColor] = useState("");
    const token = localStorage.getItem("token");

    const handleSave = async () => {
        const newMood = {
            mood, color
        };

        try {
            const response = await fetch(`${API_BASE_URL}/api/moods`, {
                method: 'POST',
                headers: {
                    "Content-Type": "application/json",
                    Accept: "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify(newMood),
            });

            const data = await response.json();

            if(response.ok){
                onCreated(data.data);
                setShowModal(false);

                setMood("");
                setColor("");
            } else {
                alert(data.message || "Could not create mood.");
            }
        }
        catch(error) {
            console.error("Error saving entry", error);
        }
    };

    return(
        <>
        <div className="new-mood-btn">
            <button onClick={()=>setShowModal(true)}>Create Mood</button>
        </div>
        {showModal && (
            <div className="form-modal-backdrop">
                <div className="form-modal" role="dialog" aria-modal="true" aria-labelledby="create-mood-title">
                    <h2 id="create-mood-title">Create New Mood</h2>
                    <p className="mood-modal-description">Give this mood a name and choose a color.</p>
                    <label htmlFor="mood-name">Mood name</label>
                    <input type="text" id="mood-name" value={mood} onChange={(e)=> setMood(e.target.value)} placeholder="e.g. Happy" required/>
                    <label htmlFor="mood-color">Mood color</label>
                    <div className="mood-color-picker">
                        <input type="color" id="mood-color" value={color || "#ffffff"} onChange={(e)=>setColor(e.target.value)} />
                        <span>{color || "#ffffff"}</span>
                    </div>
                    <div className="form-modal-actions">
                        <button className="mood-cancel-button" onClick={()=>setShowModal(false)}>Cancel</button>
                        <button className="mood-save-button" onClick={handleSave}>Save Mood</button>
                    </div>
                </div>
            </div>
        )}
        </>
    );
}


