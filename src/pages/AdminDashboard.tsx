import { API_BASE_URL } from "../lib/api";
import "./AdminDashboard.css";
import {useState, useEffect} from "react";

interface DashboardData {
  total_user: number;
  total_new_user: number;
  total_active_user: number;
  total_entries: number;
  user_growth: { date: string; new_users: number }[];
  common_moods: { mood: string; entries: number }[];
}

const emptyDashboard: DashboardData = {
  total_user: 0,
  total_new_user: 0,
  total_active_user: 0,
  total_entries: 0,
  user_growth: [],
  common_moods: [],
};


export default function AdminDashboard() {
  const [dashboard, setDashboard] = useState<DashboardData>(emptyDashboard);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(()=> {
    const token = localStorage.getItem("token");

    fetch(`${API_BASE_URL}/api/admin-dashboard`,{
        headers: {
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
        },
    })
    .then(async (response) =>{
      const data = await response.json();
      if (!response.ok) throw new Error(data.message|| "Could not load dashboard");
      return data;
    })
    .then(setDashboard)
    .catch((err: unknown) => {
      setError(err instanceof Error ? err.message: "Could not load dashboard");
    })
    .finally(()=>setLoading(false));

  },[]);

  if (loading) return <main className="admin-dashboard"><p className="dashboard-state">Loading dashboard...</p></main>;
  if (error) return <main className="admin-dashboard"><p className="dashboard-state dashboard-state-error" role="alert">{error}</p></main>;

  const maxMoodEntries = Math.max(...dashboard.common_moods.map((item) => item.entries), 1);

  return (
    <main className="admin-dashboard">
      <header className="dashboard-header">
        <div>
          <h1>Admin Dashboard</h1>
          <p className="dashboard-subtitle">Overview of users, journal entries, and moods.</p>
        </div>
      </header>

      <section className="dashboard-metrics" aria-label="Community metrics">
        <article className="dashboard-metric-card metric-users">
          <span className="metric-label">Total users</span>
          <strong className="metric-value">{dashboard.total_user.toLocaleString()}</strong>
          <span className="metric-note">All registered accounts</span>
        </article>
        <article className="dashboard-metric-card metric-new-users">
          <span className="metric-label">New users</span>
          <strong className="metric-value">{dashboard.total_new_user.toLocaleString()}</strong>
          <span className="metric-note">Joined in the last 7 days</span>
        </article>
        <article className="dashboard-metric-card metric-active-users">
          <span className="metric-label">Active users</span>
          <strong className="metric-value">{dashboard.total_active_user.toLocaleString()}</strong>
          <span className="metric-note">Wrote an entry in the last 7 days</span>
        </article>
        <article className="dashboard-metric-card metric-entries">
          <span className="metric-label">Journal entries</span>
          <strong className="metric-value">{dashboard.total_entries.toLocaleString()}</strong>
          <span className="metric-note">Entries written by the community</span>
        </article>
      </section>

      <section className="dashboard-panel moods-panel" aria-labelledby="common-moods-title">
        <div className="panel-heading">
          <div>
            <p className="panel-kicker">COMMUNITY PULSE</p>
            <h2 id="common-moods-title">Popular moods</h2>
          </div>
          <span className="panel-caption">By journal entry</span>
        </div>

        {dashboard.common_moods.length === 0 ? (
          <p className="dashboard-empty">No journal moods yet. Mood data will appear as users write entries.</p>
        ) : (
          <ul className="mood-list">
            {dashboard.common_moods.map((item) => (
              <li className="mood-list-item" key={item.mood}>
                <div className="mood-list-label">
                  <span>{item.mood}</span>
                  <strong>{item.entries.toLocaleString()}</strong>
                </div>
                <div className="mood-track" aria-label={`${item.mood}: ${item.entries} entries`}>
                  <span style={{ width: `${(item.entries / maxMoodEntries) * 100}%` }} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
