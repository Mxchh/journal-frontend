import { Link } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import "./Sidebar.css";

type SidebarProps = {
  isOpen: boolean;
  onToggle: () => void;
};

export default function Sidebar({ isOpen, onToggle }: SidebarProps) {
  const navigate = useNavigate();
  const role = localStorage.getItem("role");

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("username");
    navigate("/login");
  };

  const closeOnMobileNavigation = () => {
    if (isOpen && window.matchMedia("(max-width: 900px)").matches) onToggle();
  };

  return (
    <aside className={`sidebar ${isOpen ? "open" : "closed"}`}>
      {isOpen && <button className="sidebar-backdrop" type="button" aria-label="Close navigation menu" onClick={onToggle} />}
      <button className="menu-btn" onClick={onToggle} aria-label={isOpen ? "Close sidebar" : "Open sidebar"} aria-expanded={isOpen}>
        ☰
      </button>
      {isOpen && (
        <div className="sidebar-content">
          <h2>Journal</h2>
          <nav aria-label="Main navigation">
            {role === "user" && <Link to="/home" onClick={closeOnMobileNavigation}>Dashboard</Link>}
            {role === "user" && <Link to="/statistic" onClick={closeOnMobileNavigation}>Statistic</Link>}
            {role === "user" && <Link to="/planner" onClick={closeOnMobileNavigation}>Planner</Link>}
            {role === "admin" && <Link to="/admin-dashboard" onClick={closeOnMobileNavigation}>Admin Dashboard</Link>}
            {role === "admin" && <Link to="/moods" onClick={closeOnMobileNavigation}>Mood Admin</Link>}
          </nav>
          <button className="sidebar-logout" onClick={handleLogout}>Logout</button>
        </div>
      )}
    </aside>
  );
}
