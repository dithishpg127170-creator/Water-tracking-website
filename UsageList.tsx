import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from "recharts";

type UsagePoint = {
  liters: number;
  date: string;
};

type Props = {
  data: UsagePoint[];
  title?: string;
};

export default function Chart({ data, title = "Water Usage Tracker" }: Props) {
  // ✅ Prevent crash if empty
  if (!data || data.length === 0) {
    return <p>No data to display</p>;
  }

  return (
    <div style={{ width: "100%", height: 320 }}>
      <h2>📊 {title}</h2>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="date" />
          <YAxis />
          <Tooltip />
          <Line type="monotone" dataKey="liters" stroke="#3b82f6" strokeWidth={2} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}