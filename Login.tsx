

import { useEffect, useState, useMemo } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Droplet, TrendingUp, CalendarDays } from "lucide-react";

type Usage = {
  id: string;
  liters: number;
  date: string;
  type: string;
};

export default function Client() {
  const [usages, setUsages] = useState<Usage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const username = localStorage.getItem("username") || "User";
  const token = localStorage.getItem("authToken");

  useEffect(() => {
    async function fetchUsages() {
      if (!token) return;
      try {
        const response = await fetch("/api/water", {
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = await response.json();
        setUsages(data.usages || []);
      } catch {
        setError("Unable to load your water usage.");
      } finally {
        setLoading(false);
      }
    }
    fetchUsages();
  }, [token]);

  const dailyData = useMemo(() => {
    return usages.reduce((acc, entry) => {
      const found = acc.find((item) => item.date === entry.date);
      if (found) found.liters += entry.liters;
      else acc.push({ date: entry.date, liters: entry.liters });
      return acc;
    }, [] as { date: string; liters: number }[]).sort((a, b) => a.date.localeCompare(b.date));
  }, [usages]);

  const totalToday = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    return usages.filter((u) => u.date === today).reduce((sum, u) => sum + u.liters, 0);
  }, [usages]);

  const totalAll = useMemo(() => usages.reduce((sum, u) => sum + u.liters, 0), [usages]);

  return (
    <div className="client-page" style={{ minHeight: "100vh", background: "linear-gradient(135deg, #e0e7ff 0%, #f0fdfa 100%)", padding: 0 }}>
      <header className="page-hero gradient-card" style={{ marginBottom: 32, borderRadius: 24, background: "linear-gradient(90deg, #38bdf8 0%, #6366f1 100%)", color: "#fff", padding: 32, boxShadow: "0 8px 32px rgba(56,189,248,0.15)" }}>
        <div>
          <h1 style={{ fontSize: 36, marginBottom: 8, fontWeight: 700 }}>Welcome, {username}!</h1>
          <p className="hero-copy" style={{ fontSize: 18, marginBottom: 24 }}>Here’s your personal water usage dashboard. Stay hydrated and track your daily progress!</p>
          <div className="hero-stats" style={{ display: "flex", gap: 32 }}>
            <div className="stat-card" style={{ background: "rgba(255,255,255,0.15)", borderRadius: 16, padding: 24, minWidth: 180, display: "flex", flexDirection: "column", alignItems: "center", boxShadow: "0 2px 8px rgba(0,0,0,0.04)" }}>
              <Droplet color="#38bdf8" size={32} />
              <div style={{ fontSize: 28, fontWeight: 700, margin: "8px 0" }}>{totalToday} ml</div>
              <div style={{ fontSize: 14 }}>Consumed Today</div>
            </div>
            <div className="stat-card" style={{ background: "rgba(255,255,255,0.15)", borderRadius: 16, padding: 24, minWidth: 180, display: "flex", flexDirection: "column", alignItems: "center", boxShadow: "0 2px 8px rgba(0,0,0,0.04)" }}>
              <TrendingUp color="#6366f1" size={32} />
              <div style={{ fontSize: 28, fontWeight: 700, margin: "8px 0" }}>{totalAll} ml</div>
              <div style={{ fontSize: 14 }}>Total Consumed</div>
            </div>
            <div className="stat-card" style={{ background: "rgba(255,255,255,0.15)", borderRadius: 16, padding: 24, minWidth: 180, display: "flex", flexDirection: "column", alignItems: "center", boxShadow: "0 2px 8px rgba(0,0,0,0.04)" }}>
              <CalendarDays color="#fbbf24" size={32} />
              <div style={{ fontSize: 28, fontWeight: 700, margin: "8px 0" }}>{dailyData.length}</div>
              <div style={{ fontSize: 14 }}>Tracked Days</div>
            </div>
          </div>
        </div>
      </header>
      <header className="page-hero gradient-card" style={{marginBottom: 32}}>
        <div>
          <h1 style={{fontSize: 36, marginBottom: 8}}>Welcome, {username}!</h1>
          <p className="hero-copy">Heres your personal water usage dashboard. Stay hydrated and track your daily progress!</p>
          <div className="hero-stats">
            <div className="stat-card">
              <Droplet color="#38bdf8" size={32} />
              <div style={{ fontSize: 28, fontWeight: 700, margin: "8px 0" }}>{totalToday} ml</div>
              <div style={{ fontSize: 14 }}>Consumed Today</div>
            </div>
            <div className="stat-card">
              <TrendingUp color="#6366f1" size={32} />
              <div style={{ fontSize: 28, fontWeight: 700, margin: "8px 0" }}>{totalAll} ml</div>
              <div style={{ fontSize: 14 }}>Total Consumed</div>
            </div>
            <div className="stat-card">
              <CalendarDays color="#fbbf24" size={32} />
              <div style={{ fontSize: 28, fontWeight: 700, margin: "8px 0" }}>{dailyData.length}</div>
              <div style={{ fontSize: 14 }}>Tracked Days</div>
            </div>
          </div>
        </div>
      </header>
      <main style={{ maxWidth: 800, margin: "0 auto", background: "#fff", borderRadius: 24, boxShadow: "0 4px 24px rgba(56,189,248,0.08)", padding: 32 }}>
        <h2 style={{ fontSize: 28, fontWeight: 700, marginBottom: 24, color: "#2563eb" }}>Your Water Usage Chart</h2>
        {loading ? (
          <div style={{ textAlign: "center", fontSize: 18 }}>Loading...</div>
        ) : error ? (
          <div style={{ color: "#ef4444", textAlign: "center", fontSize: 18 }}>{error}</div>
        ) : dailyData.length === 0 ? (
          <div style={{ textAlign: "center", fontSize: 18 }}>No usage data yet. Start tracking your water intake!</div>
        ) : (
          <ResponsiveContainer width="100%" height={320}>
            <BarChart data={dailyData} margin={{ top: 16, right: 32, left: 0, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="liters" fill="#38bdf8" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
        <section className="panel" style={{marginTop: 32}}>
          <h2 style={{marginBottom: 16}}>Usage Log</h2>
          {loading ? (
            <p>Loading...</p>
          ) : usages.length === 0 ? (
            <p>No entries yet.</p>
          ) : (
            <ul className="usage-list">
              {usages.map((item) => (
                <li key={item.id}>
                  <strong>{item.liters} ml</strong> on {item.date} • {item.type}
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
}
