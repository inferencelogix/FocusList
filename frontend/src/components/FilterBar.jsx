const filters = ['all', 'active', 'completed'];

export default function FilterBar({ filter, setFilter }) {
  return (
    <div className="filter-tabs">
      {filters.map(f => (
        <button key={f} className={`filter-tab ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>
          {f.charAt(0).toUpperCase() + f.slice(1)}
        </button>
      ))}
    </div>
  );
}
