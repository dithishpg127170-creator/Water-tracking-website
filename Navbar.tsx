import { useState } from "react";
import type { FormEvent } from "react";

type Props = {
  onAdd: (data: { liters: number; date: string; type: string }) => void;
};

export default function AddUsage({ onAdd }: Props) {
  const [liters, setLiters] = useState<number>(0);
  const [date, setDate] = useState("");
  const [type, setType] = useState("drinking");
  const [error, setError] = useState("");

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (liters <= 0 || !date) {
      setError("Fill all fields correctly");
      return;
    }

    setError("");
    onAdd({ liters, date, type });

    setLiters(0);
    setDate("");
    setType("drinking");
  };

  return (
    <div className="add-usage-card">
      <h2>Add usage</h2>
      <p className="muted">Record today’s water intake for hydration tracking.</p>

      <form onSubmit={handleSubmit} className="usage-form">
        <label>
          Quantity (ml)
          <input
            type="number"
            placeholder="e.g. 500"
            value={liters === 0 ? "" : liters}
            onChange={(e) => setLiters(Number(e.target.value))}
            min={1}
          />
        </label>

        <label>
          Date
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </label>

        <label>
          Type
          <select value={type} onChange={(e) => setType(e.target.value)}>
            <option value="drinking">Drinking</option>
            <option value="washing">Washing</option>
            <option value="shower">Shower</option>
          </select>
        </label>

        <button type="submit">Save usage</button>
      </form>

      {error && <p className="error-text">{error}</p>}
    </div>
  );
}
