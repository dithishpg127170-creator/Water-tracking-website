import { useEffect, useMemo, useState } from "react";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from "recharts";
import { useNavigate } from "react-router-dom";

type Usage = {
  id: string;
  liters: number;
  date: string;
  type: string;
};

const COLORS = ["#3b82f6", "#22c55e", "#a855f7", "#f97316"];

export default function Analytics() {
  const navigate = useNavigate();
  const [usages, setUsages] = useState<Usage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const token = localStorage.getItem("authToken");
  const apartment = "Lakeview Tower 501";
  const residents = 4;

  const logout = () => {
    localStorage.removeItem("authToken");
    localStorage.removeItem("username");
    navigate("/login", { replace: true });
  };

  const fetchUsages = async () => {
    if (!token) {
      logout();
      return;
    }

    try {
      const response = await fetch("/api/water", {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (response.status === 401) {
        logout();
        return;
      }

      const text = await response.text();
      let data = {} as { usages?: Usage[]; message?: string };
      try {
        data = text ? JSON.parse(text) : {};
      } catch {
        // Invalid JSON means there was an error response.
      }

      if (!response.ok) {
        throw new Error(data.message || "Unable to load water usage.");
      }

      setUsages(data.usages || []);
    } catch {
      setError("Unable to load water usage.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsages();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const dailyData = useMemo(
    () =>
      [...usages]
        .reduce((acc, entry) => {
          const existing = acc.find((item) => item.date === entry.date);
          if (existing) {
            existing.liters += entry.liters;
          } else {
            acc.push({ date: entry.date, liters: entry.liters });
          }
          return acc;
        }, [] as { date: string; liters: number }[])
        .sort((a, b) => a.date.localeCompare(b.date)),
    [usages]
  );

  const typeData = useMemo(
    () =>
      [...usages].reduce((acc, entry) => {
        const existing = acc.find((item) => item.name === entry.type);
        if (existing) {
          existing.value += entry.liters;
        } else {
          acc.push({ name: entry.type, value: entry.liters });
        }
        return acc;
      }, [] as { name: string; value: number }[]),
    [usages]
  );

  return (
    <div className="page-content">
      <div className="page-header">
        <div>
          <p className="eyebrow">Analytics</p>
          <h1>Water Usage Tracker</h1>
          <p className="subtext">Apartment {apartment} — insights for {residents} residents.</p>
        </div>
      </div>

      <div className="analytics-grid">
        <div className="panel">
          <div className="panel-header">
            <div>
              <h2>Daily usage line chart</h2>
              <p>Track daily water use with a line chart.</p>
            </div>
          </div>
          {loading ? (
            <p>Loading analytics...</p>
          ) : (
            <div style={{ width: "100%", height: 320 }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={dailyData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="liters" stroke="#3b82f6" strokeWidth={3} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
          {error && <p className="error-text">{error}</p>}
        </div>

        <div className="panel">
          <div className="panel-header">
            <div>
              <h2>Daily usage bars</h2>
              <p>Compare daily totals with a bar chart.</p>
            </div>
          </div>
          {loading ? (
            <p>Loading analytics...</p>
          ) : (
            <div style={{ width: "100%", height: 320 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dailyData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="liters" fill="#10b981" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
          {error && <p className="error-text">{error}</p>}
        </div>

        <div className="panel">
          <div className="panel-header">
            <div>
              <h2>Usage by type</h2>
              <p>See how water is used across drinking, washing, and showering.</p>
            </div>
          </div>
          {loading ? (
            <p>Loading usage breakdown...</p>
          ) : (
            <div style={{ width: "100%", height: 320 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={typeData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label>
                    {typeData.map((entry, index) => (
                      <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Legend />
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
          {error && <p className="error-text">{error}</p>}
        </div>
      </div>
    </div>
  );
}
