import { useNavigate } from "react-router-dom";
import { Droplet, Home, BarChart3, Settings, LogOut } from "lucide-react";

type Props = {
  username: string;
  role: string;
};

export default function Sidebar({ username, role }: Props) {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("authToken");
    localStorage.removeItem("username");
    localStorage.removeItem("role");
    navigate("/login", { replace: true });
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-heading">
        <div className="brand-pill">A</div>
        <div>
          <p>Water Tracker</p>
          <strong>AquaTrack</strong>
        </div>
      </div>

      <nav className="sidebar-menu">
        <button className="sidebar-item" onClick={() => navigate("/dashboard")}> 
          <Home size={18} />
          Overview
        </button>
        <button className="sidebar-item" onClick={() => navigate("/client")}> 
          <Droplet size={18} />
          My Usage
        </button>
        <button className="sidebar-item" onClick={() => navigate("/usage")}> 
          <Droplet size={18} />
          Usage
        </button>
        <button className="sidebar-item" onClick={() => navigate("/analytics")}> 
          <BarChart3 size={18} />
          Analytics
        </button>
        {role === "admin" && (
          <button className="sidebar-item" onClick={() => navigate("/admin")}> 
            <Settings size={18} />
            Admin
          </button>
        )}
        <button className="sidebar-item logout" onClick={handleLogout}> 
          <LogOut size={18} />
          Logout
        </button>
      </nav>

      <div className="sidebar-footer">
        <p>Logged in as</p>
        <strong>{username}</strong>
      </div>
    </aside>
  );
}
