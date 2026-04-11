import { useEffect, useState } from "react";

type Usage = {
  id: string;
  liters: number;
  date: string;
  type: string;
};

export default function ClientUsage() {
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
        setError("Unable to load usage data.");
      } finally {
        setLoading(false);
      }
    };
    fetchUsages();
  }, [token]);

  if (loading) return <div>Loading usage data...</div>;
  if (error) return <div>{error}</div>;

  return (
    <div className="client-usage-page">
      <h2>Water Usage (Read Only)</h2>
      <table>
        <thead>
          <tr>
            <th>Date</th>
            <th>Type</th>
            <th>Liters</th>
          </tr>
        </thead>
        <tbody>
          {usages.map((usage) => (
            <tr key={usage.id}>
              <td>{usage.date}</td>
              <td>{usage.type}</td>
              <td>{usage.liters}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
