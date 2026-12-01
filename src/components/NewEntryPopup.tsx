import { API_BASE_URL } from "../lib/api";
import "./NewEntryPopup.css";
import "./MoodJournalForm.css";
import { useState, useEffect } from "react";

interface Mood {
    mood: string,
    id: number,
    color:string,
}

interface Journal {
  id: number;
  date: string;
  title: string;
  mood: string;
  description: string;
}

interface Props {
  onCreated?: (journal: Journal) => void;
}

function NewEntryPopup({ onCreated }: Props) {
  const [showModal, setShowModal] = useState(false);
  const [date, setDate] = useState("");
  const [title, setTitle] = useState("");
  const [mood, setMood] = useState("");
  const[description, setDescription] = useState("");
  const token = localStorage.getItem("token");
    const [getMoods, setGetMoods] = useState<Mood[]>([]);

    useEffect (() => {
        async function fetchMoods() {
            try {
                const response = await fetch(`${API_BASE_URL}/api/moods`, {
                    headers:{
                        Accept: "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                });
                if (!response.ok) {
                    throw new Error(`Could not load moods (${response.status})`);
                }

                const data = await response.json();
                setGetMoods(data);
            }
            catch(error) {
                console.error("Unable to load moods", error);
            }
        }
        fetchMoods();
    }, []);

  const handleSave = async () => {
    
    console.log("Token:", token);

    const newEntry = {
      date,title,mood,description
    };

    try {
      const response = await fetch(`${API_BASE_URL}/api/journals`,
        {
          method: 'POST',
          headers: {
            "Content-Type": "application/json",
            "Accept": "application/json",
            "Authorization": `Bearer ${token}`,
          },
          body: JSON.stringify(newEntry),
        }
      );
      const data = await response.json();

      console.log(data);

      if (response.ok) {
        onCreated?.(data.data);
        alert("Entry Saved!");
    setShowModal(false);

    setDate("");
    setTitle("");
    setMood("");
    setDescription("");
      }
    }
    catch(error) {
      console.error("Error saving entry:", error);
    }
  };

  return (
    <>
      <div className="new-entry-btn">
        <button onClick={() => setShowModal(true)}>New Entry</button>
      </div>
      {showModal && (
        <div className="form-modal-backdrop">
          <div className="form-modal" role="dialog" aria-modal="true" aria-labelledby="new-entry-title">
            <h2 id="new-entry-title">Create New Entry</h2>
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
              <button onClick={() => setShowModal(false)}>Cancel</button>
              <button onClick={handleSave}>Save</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default NewEntryPopup;


