import { API_BASE_URL } from "../lib/api";
import { useState, useEffect, useCallback } from "react";
import "./Home.css";
import NewEntryPopup from "../components/NewEntryPopup";
import DeleteConfirmation from "../components/DeleteConfirmation";
import EditJournalPopup from "../components/EditJournalPopup";
import StreakCard from "../components/StreakCard";

interface Journal {
  id: number;
  date: string;
  title: string;
  mood: string;
  description: string;
}

interface MoodColor {
  mood: string;
  color: string;
}

interface StreakProps {
  current_streak: number;
  week_progress: number;
  week_days: boolean[];
  week_dates: number[];
}
function Home() {
  const [journals, setJournals] = useState<Journal[]>([]);
  const [moodColors, setMoodColors] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [showDelete, setShowDelete] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [selectedJournal, setSelectedJournal] = useState<Journal | null>(null);
  const [showEdit, setShowEdit] = useState(false);
  const [search, setSearch] = useState("");
  const [dateFilter, setDateFilter] = useState("");

  const [streak, setStreak] = useState<StreakProps>({
    current_streak: 0,
    week_progress: 0,
    week_days: [],
    week_dates: [],
  });

  const username = localStorage.getItem("username");
  console.log("stored username:", username);

  const fetchStreak = useCallback(async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`${API_BASE_URL}/api/streak`, {
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) throw new Error("Failed to fetch streak");
      setStreak(await response.json());
    } catch (error) {
      console.error("Something went wrong:", error);
    }
  }, []);

  useEffect(() => {
    void fetchStreak();
  }, [fetchStreak]);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const params = new URLSearchParams();

    if(search.trim())params.set("search", search.trim());
    if(dateFilter)params.set("date", dateFilter);

    fetch(`${API_BASE_URL}/api/journals?${params.toString()}`, {
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to fetch journals");
        }
        return response.json();
      })
      .then((journals) => {
        setJournals(journals);
      })
      .catch((error) => {
        setError(error.message);
      });
  }, [search, dateFilter]);

  useEffect(() => {
    const token = localStorage.getItem("token");
    fetch(`${API_BASE_URL}/api/moods`, {
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
    })
      .then((response) => {
        if (!response.ok) throw new Error("Failed to fetch mood colors");
        return response.json();
      })
      .then((moods: MoodColor[]) => {
        setMoodColors(Object.fromEntries(moods.map(({ mood, color }) => [mood, color])));
      })
      .catch((error) => console.error("Unable to load mood colors:", error));
  }, []);


  const handleDelete = async () => {
    if (selectedId === null) return;

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `${API_BASE_URL}/api/journals/${selectedId}`,
        {
          method: "DELETE",
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
        },
      );
      if (response.ok) {
        setJournals((currentJournals) => currentJournals.filter((journal) => journal.id !== selectedId));

        setShowDelete(false);
        setSelectedId(null);

        alert("Journal Deleted!");
      }
    } catch (error) {
      console.error("Delete failed: ", error);
    }
  };

  const handleJournalCreated = (journal: Journal) => {
    setJournals((currentJournals) => [journal, ...currentJournals]);
    void fetchStreak();
  };

  const handleJournalUpdated = (updatedJournal: Journal) => {
    setJournals((currentJournals) => currentJournals.map((journal) =>
      journal.id === updatedJournal.id ? updatedJournal : journal
    ));
  };

  return (
    <div className="background-image">
      <div className="home-container">
        <div className="journal-header">
          <div className="journal-header_text">
            <h3>Welcome {username}</h3>
            <div className="entryText">
              <p>Your Journal Entries</p>
            </div>
          </div>
          <NewEntryPopup onCreated={handleJournalCreated} />
        </div>
        <StreakCard
          current_streak={streak.current_streak}
          week_progress={streak.week_progress}
          week_days={streak.week_days}
          week_dates={streak.week_dates}
        />
        <div className="filter">
          <div className="search-filter">
            <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search journal title" placeholder="Search journal titles..." />
          </div>
          <div className="date-filter">
            <input
              type="date"
              value={dateFilter}
              onChange={(event) => setDateFilter(event.target.value)}
              aria-label="Filter journals by date"
            />
          </div>
        </div>
        <div className="journal-grid">
          {error && <p className="error">error</p>}

          {journals.map((journal) => (
            <div
              className="journal-card"
              key={journal.id}
              style={{ "--journal-mood-color": moodColors[journal.mood] || "#168bff" } as React.CSSProperties}
            >
              <div className="journal-date">{journal.date}</div>
              <div className="journal-title">{journal.title}</div>
              <div className="journal-mood">{journal.mood}</div>
              <div className="journal-desc">{journal.description}</div>
              <hr className="divider" />

              <div className="card-button">
                <button
                  onClick={() => {
                    setSelectedJournal(journal);
                    setShowEdit(true);
                  }}
                >
                  <svg
                    className="icon"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={1.5}
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L6.832 19.82a4.5 4.5 0 0 1-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 0 1 1.13-1.897L16.863 4.487Zm0 0L19.5 7.125"
                    />
                  </svg>
                  Edit
                </button>
                <button
                  className="journal-delete-button"
                  onClick={() => {
                    setSelectedId(journal.id);
                    setShowDelete(true);
                  }}
                >
                  <svg
                    className="icon"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={1.5}
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0"
                    />
                  </svg>
                  Delete
                </button>
                <button>
                  <svg
                    className="icon"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={1.5}
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"
                    />
                  </svg>{" "}
                  View
                </button>
              </div>
            </div>
          ))}
        </div>
        <DeleteConfirmation
          isOpen={showDelete}
          onCancel={() => {
            setShowDelete(false);
            setSelectedId(null);
          }}
          onConfirm={handleDelete}
        />
        {selectedJournal && (
          <EditJournalPopup
            journal={selectedJournal}
            isOpen={showEdit}
            onSaved={handleJournalUpdated}
            onClose={() => {
              setShowEdit(false);
              setSelectedJournal(null);
            }}
          />
        )}
      </div>
    </div>
  );
}

export default Home;


