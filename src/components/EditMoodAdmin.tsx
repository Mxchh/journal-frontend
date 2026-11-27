import { API_BASE_URL } from "../lib/api";
import "./MoodJournalForm.css";
import {useState, useEffect} from "react";

interface Mood {
    id: number;
    mood: string;
    color: string;
}

interface Props {
    mood: Mood;
    isOpen: boolean;
    onClose: () =>void;
    onSaved: (mood: Mood) => void;
}

export default function EditMoodPopup({
    mood,
    isOpen,
    onClose,
    onSaved,
}: Props) {

    const [moodName, setMoodName] = useState(mood.mood);
    const [color, setColor] = useState(mood.color);

    useEffect(()=> {
        setMoodName(mood.mood);
        setColor(mood.color);
    },[mood]);

    const handleSave = async () => {
        const editMood = { mood: moodName, color };

        try {
            const token = localStorage.getItem("token");
            const response = await fetch(`${API_BASE_URL}/api/moods/${mood.id}`,{
                method: 'PUT',
                headers: {
                    "Content-type": "application/json",
                        Accept: "application/json",
                        Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify(editMood),
            });
            const data = await response.json();

            if (response.ok) {
                alert("Mood updated!");
                onSaved(data.data);
                onClose();
            } else {
                console.error("Mood update failed:", data);
            }
        }
        catch(error) {
            console.error("Error saving mood: ",error);
        }
    };

    if(!isOpen) return null;
    
    return(
        <>
        {isOpen &&(
            <div className="form-modal-backdrop">
                <div className="form-modal" role="dialog" aria-modal="true" aria-labelledby="edit-mood-title">
                    <h2 id="edit-mood-title">Edit Mood</h2>
                    <div className="mood">
                        <p>Mood</p>
                        <input type="text" name="mood" value={moodName} onChange={(e)=>{setMoodName(e.target.value)}} />
                    </div>
                    <div className="color">
                        <p>Change color</p>
                        <input type="color" name="color" value={color} onChange={(e)=>{setColor(e.target.value)}} />
                    </div>

                    <div className="form-modal-actions">
                        <button onClick={onClose}>Cancel</button>
                        <button onClick={handleSave}>Save</button>
                    </div>
                </div>
            </div>
        )}</>
    );
}


