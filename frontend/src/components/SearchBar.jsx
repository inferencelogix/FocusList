export default function SearchBar({ search, setSearch }) {
  return (
    <div className="search-wrapper">
      <i className="fas fa-search search-icon"></i>
      <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search tasks..." />
    </div>
  );
}
