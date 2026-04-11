import { useEffect, useState } from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell, Legend } from "recharts";

type Usage = {
  id: string;
  liters: number;
  date: string;
  type: string;
};

const COLORS = ["#3b82f6", "#22c55e", "#a855f7", "#f97316"];

export default function ClientAnalytics() {
  const [usages, setUsages] = useState<Usage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const token = localStorage.getItem("authToken");

  useEffect(() => {
    const fetchUsages = async () => {
      try {
        const response = await fetch("/api/water", {
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || "Failed to load usage");
        setUsages(data.usages || []);
      } catch (err) {
        setError("Unable to load analytics data.");
      } finally {
        setLoading(false);
      }
    };
    fetchUsages();
  }, [token]);

  if (loading) return <div>Loading analytics...</div>;
  if (error) return <div>{error}</div>;

  // Example: Pie chart data by type
  const pieData = usages.reduce((acc: any[], usage) => {
    const found = acc.find((item) => item.type === usage.type);
    if (found) found.value += usage.liters;
    else acc.push({ type: usage.type, value: usage.liters });
    return acc;
  }, []);

  return (
    <div className="client-analytics-page">
      <h2>Water Usage Analytics (Read Only)</h2>
      <div style={{ width: "100%", height: 300 }}>
        <ResponsiveContainer>
          <LineChart data={usages} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip />
            <Line type="monotone" dataKey="liters" stroke="#3b82f6" />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <div style={{ width: "100%", height: 300 }}>
        <ResponsiveContainer>
          <BarChart data={usages} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="liters" fill="#22c55e" />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div style={{ width: 400, height: 300 }}>
        <ResponsiveContainer>
          <PieChart>
            <Pie data={pieData} dataKey="value" nameKey="type" cx="50%" cy="50%" outerRadius={80} label>
              {pieData.map((entry: any, index: number) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Legend />
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
