import { Bell, Search } from "lucide-react";

type Props = {
  title: string;
  subtitle: string;
  username: string;
};

export default function Navbar({ title, subtitle, username }: Props) {
  return (
    <header className="topbar">
      <div>
        <p className="eyebrow">Dashboard</p>
        <h1>{title}</h1>
        <p className="subtext">{subtitle}</p>
      </div>

      <div className="topbar-actions">
        <button className="icon-button">
          <Search size={18} />
        </button>
        <button className="icon-button">
          <Bell size={18} />
          <span className="badge">3</span>
        </button>
        <div className="profile-card">
          <div className="profile-avatar">{username.charAt(0).toUpperCase()}</div>
          <div>
            <p>Profile</p>
            <strong>{username}</strong>
          </div>
        </div>
      </div>
    </header>
  );
}
