import { useEffect, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

type Usage = {
  id: string;
  liters: number;
  date: string;
  type: string;
};
type User = {
  id: string;
  username: string;
  role: string;
  usages: Usage[];
};

export default function Admin() {
  const role = localStorage.getItem("role") || "user";
  const token = localStorage.getItem("authToken");
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editUserId, setEditUserId] = useState<string | null>(null);
  const [editUsages, setEditUsages] = useState<Usage[]>([]);

  useEffect(() => {
    async function fetchUsers() {
      if (!token) return;
      try {
        const response = await fetch("/api/admin/users", {
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = await response.json();
        setUsers(data.users || []);
      } catch {
        setError("Unable to load users.");
      } finally {
        setLoading(false);
      }
    }
    fetchUsers();
  }, [token]);

  const handleEdit = (user: User) => {
    setEditUserId(user.id);
    setEditUsages(user.usages ? [...user.usages] : []);
  };

  const handleUsageChange = (idx: number, field: keyof Usage, value: string | number) => {
    setEditUsages((prev) => prev.map((u, i) => i === idx ? { ...u, [field]: value } : u));
  };

  const handleSave = async (user: User) => {
    if (!token) return;
    try {
      const response = await fetch(`/api/admin/users/${user.id}/usages`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ usages: editUsages })
      });
      if (!response.ok) throw new Error("Failed to update usages");
      setUsers((prev) => prev.map((u) => u.id === user.id ? { ...u, usages: [...editUsages] } : u));
      setEditUserId(null);
    } catch {
      setError("Failed to update usages");
    }
  };

  if (role !== "admin") {
    return (
      <div className="admin-page">
        <div className="page-header">
          <div>
            <p className="eyebrow">Unauthorized</p>
            <h1>Access denied</h1>
            <p className="subtext">You do not have permission to view this page.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-page">
      <div className="page-header">
        <div>
          <p className="eyebrow">Admin panel</p>
          <h1>Apartment water management</h1>
          <p className="subtext">Review and edit water usage for all residents.</p>
        </div>
      </div>

      <div className="admin-grid">
        {loading ? (
          <p>Loading users...</p>
        ) : error ? (
          <p className="error-text">{error}</p>
        ) : users.length === 0 ? (
          <p>No users found.</p>
        ) : (
          users.map((user) => (
            <section className="panel" key={user.id} style={{ marginBottom: 32 }}>
              <h2>{user.username} ({user.role})</h2>
              <div style={{ width: "100%", height: 220, marginBottom: 16 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={user.usages?.map(u => ({ date: u.date, liters: u.liters })) || []} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="liters" fill="#3b82f6" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <h3>Usage Log</h3>
              {editUserId === user.id ? (
                <>
                  <table className="usage-table">
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Liters</th>
                        <th>Type</th>
                      </tr>
                    </thead>
                    <tbody>
                      {editUsages.map((usage, idx) => (
                        <tr key={usage.id}>
                          <td><input value={usage.date} onChange={e => handleUsageChange(idx, "date", e.target.value)} /></td>
                          <td><input type="number" value={usage.liters} onChange={e => handleUsageChange(idx, "liters", Number(e.target.value))} /></td>
                          <td><input value={usage.type} onChange={e => handleUsageChange(idx, "type", e.target.value)} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <button onClick={() => handleSave(user)} className="primary-button">Save</button>
                  <button onClick={() => setEditUserId(null)} className="secondary-button">Cancel</button>
                </>
              ) : (
                <>
                  <ul className="usage-list">
                    {user.usages && user.usages.length > 0 ? user.usages.map((usage) => (
                      <li key={usage.id}>
                        <strong>{usage.liters} ml</strong> on {usage.date} • {usage.type}
                      </li>
                    )) : <li>No entries</li>}
                  </ul>
                  <button onClick={() => handleEdit(user)} className="primary-button">Edit Usage</button>
                </>
              )}
            </section>
          ))
        )}
      </div>
    </div>
  );
}
