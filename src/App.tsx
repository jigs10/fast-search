import { useEffect, useState, useMemo } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, useSearchParams } from "react-router-dom";

// Debounce hook for smoother input handling
function useDebounce(value, delay = 300) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return debounced;
}

function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get("q") || "";
  const debouncedQuery = useDebounce(query, 300);

  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  // In-memory cache
  const cache = useMemo(() => new Map(), []);

  useEffect(() => {
    if (!debouncedQuery) {
      setResults([]);
      return;
    }

    if (cache.has(debouncedQuery)) {
      setResults(cache.get(debouncedQuery));
      return;
    }

    setLoading(true);
    fetch("https://jsonplaceholder.typicode.com/posts")
      .then((res) => res.json())
      .then((data) => {
        const filtered = data.filter((item) =>
          item.title.toLowerCase().includes(debouncedQuery.toLowerCase())
        );
        cache.set(debouncedQuery, filtered);
        setResults(filtered);
      })
      .finally(() => setLoading(false));
  }, [debouncedQuery, cache]);

  const handleSearch = (e) => {
    setSearchParams({ q: e.target.value });
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 p-6">
      <div className="max-w-xl mx-auto">
        <input
          type="text"
          value={query}
          onChange={handleSearch}
          placeholder="Search posts..."
          className="w-full p-3 rounded-xl border border-gray-700 bg-gray-800 text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 mb-6"
        />

        {loading ? (
          <SkeletonList />
        ) : results.length > 0 ? (
          <div className="space-y-4">
            {results.map((post) => (
              <Card key={post.id} title={post.title} body={post.body} />
            ))}
          </div>
        ) : query ? (
          <p className="text-gray-400">No results found</p>
        ) : null}
      </div>
    </div>
  );
}

function Card({ title, body }) {
  return (
    <div className="p-4 bg-gray-800 rounded-xl border border-gray-700 shadow hover:shadow-md transition">
      <h2 className="font-semibold text-lg mb-2 text-gray-100">{title}</h2>
      <p className="text-gray-400 text-sm">{body}</p>
    </div>
  );
}

function SkeletonList() {
  return (
    <div className="space-y-4">
      {Array.from({ length: 5 }).map((_, idx) => (
        <div
          key={idx}
          className="animate-pulse p-4 bg-gray-800 rounded-xl border border-gray-700 shadow"
        >
          <div className="h-4 bg-gray-700 rounded w-3/4 mb-2"></div>
          <div className="h-3 bg-gray-700 rounded w-full mb-1"></div>
          <div className="h-3 bg-gray-700 rounded w-2/3"></div>
        </div>
      ))}
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <SearchPage />
    </BrowserRouter>
  );
}

export default App;

// Bootstrap
const root = createRoot(document.getElementById("root"));
root.render(<App />);
