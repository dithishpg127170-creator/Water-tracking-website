type Usage = {
  id: string;
  liters: number;
  date: string;
  type: string;
};

type Props = {
  usages: Usage[];
};

export default function UsageList({ usages }: Props) {
  return (
    <div>
      <h2>Daily Usage</h2>
      <ul className="usage-list">
        {usages.length === 0 ? (
          <li>No entries yet</li>
        ) : (
          usages.map((item) => (
            <li key={item.id}>
              <strong>{item.liters} ml</strong> on {item.date} • {item.type}
            </li>
          ))
        )}
      </ul>
    </div>
  );
}
