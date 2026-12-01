import { API_BASE_URL } from "../lib/api";
import { useState, useEffect } from "react";
import "./MoodJournalForm.css";

interface Journal {
  id: number;
  date: string;
  title: string;
  mood: string;
  description: string;
}
interface Mood {
    mood: string;
    id: number;
    color: string;
}

interface Props {
  journal: Journal;
  isOpen: boolean;
  onClose: () =>void;
  onSaved: (journal: Journal) => void;
}

function EditJournalPopup({
    journal,
    isOpen,
    onClose,
    onSaved,
}:Props){

    const [getMoods, setGetMoods] = useState<Mood[]>([]);
  const [date, setDate] = useState(journal.date);
const [title, setTitle] = useState(journal.title);
const [mood, setMood] = useState(journal.mood);
const [description, setDescription] = useState(journal.description);
useEffect(() => {
  setDate(journal.date);
  setTitle(journal.title);
  setMood(journal.mood);
  setDescription(journal.description);
}, [journal]);
    
  useEffect (()=> {
    let isActive = true;

    async function fetchMood() {
      try {
        const token = localStorage.getItem("token");
        if (!token) throw new Error("Please log in to load moods.");

        const response = await fetch(`${API_BASE_URL}/api/moods`,{
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
        });

        if(!response.ok) {
          throw new Error(`Could not load moods (${response.status})`)
        }

        const data: Mood[] = await response.json();
        if (isActive) setGetMoods(data);
      }
      catch(error) {
        console.error("Unable to load moods:", error);
      }
    }
    fetchMood();
    return () => { isActive = false; };
  }, []);
 

    const handleSave = async () => {
      const editEntry = {
            date, title, mood, description
        };
        try {
          const token = localStorage.getItem('token');
            const response = await fetch(`${API_BASE_URL}/api/journals/${journal.id}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-type": "application/json",
                        Accept: "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify(editEntry),
                }
            );
            const data = await response.json();
            console.log(data);

            if (response.ok) {
                alert("Entry Edited!");
                onSaved(data.data);
                onClose();
            }
        }
        catch(error) {
            console.error("Error saving entry: ", error);
        }
    };
    return (
 <>
      {isOpen && (
        <div className="form-modal-backdrop">
          <div className="form-modal" role="dialog" aria-modal="true" aria-labelledby="edit-journal-title">
            <h2 id="edit-journal-title">Edit Journal Entry</h2>
            <div className="date">
              <p>Date</p>
              <input
                type="date"
                name="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
            <div className="title">
              <p>Title</p>
              <input
                type="text"
                placeholder="Enter title for your journal" value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>
            <div className="mood">
                <p>Mood</p>
                <select name="mood" id="mood" value={mood} onChange={(e)=>setMood(e.target.value)}>
                  <option value="">Select a mood</option>
                  {mood && !getMoods.some((item) => item.mood === mood) && (
                    <option value={mood}>{mood}</option>
                  )}
                  {getMoods.map((item)=>(
                    <option key={item.id} value={item.mood}>{item.mood}</option>
                  ))}
                </select>
            </div>
            <div className="description">
              <p>Journal Entry</p>
              <textarea name="description" id="description" value={description} placeholder="Write about your day..." onChange={(e)=>setDescription(e.target.value)} cols={50} rows={5}></textarea>
            </div>
            <div className="form-modal-actions">
              <button onClick={onClose}>Cancel</button>
              <button onClick={handleSave}>Save</button>
            </div>
          </div>
        </div>
      )}
    </>
    );
}

export default EditJournalPopup;


