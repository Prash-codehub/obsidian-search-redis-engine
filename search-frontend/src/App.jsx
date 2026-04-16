import { useState, useEffect, useRef } from "react";
import "./App.css";

const API_BASE = "http://localhost:5000";

function App() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [trending, setTrending] = useState([]);
  const [loading, setLoading] = useState(false);
  const [cacheStatus, setCacheStatus] = useState(null); // 'hit' | 'miss' | null
  const [hasSearched, setHasSearched] = useState(false);
  const timeoutRef = useRef(null);

  // Fetch trending on mount and periodically
  useEffect(() => {
    fetchTrending();
    const interval = setInterval(fetchTrending, 5000);
    return () => clearInterval(interval);
  }, []);

  async function fetchTrending() {
    try {
      const res = await fetch(`${API_BASE}/trending`);
      const data = await res.json();
      setTrending(data);
    } catch (err) {
      // Silently fail — trending is non-critical
    }
  }

  function handleSearch(value) {
    setQuery(value);
    setCacheStatus(null);

    if (timeoutRef.current) clearTimeout(timeoutRef.current);

    if (!value.trim()) {
      setResults([]);
      setHasSearched(false);
      return;
    }

    setLoading(true);

    timeoutRef.current = setTimeout(async () => {
      try {
        const startTime = performance.now();
        const res = await fetch(`${API_BASE}/search?q=${encodeURIComponent(value)}`);
        const data = await res.json();
        const elapsed = performance.now() - startTime;

        setResults(data.results || []);
        setHasSearched(true);

        // Heuristic: cache hit is typically < 50ms, miss hits MongoDB
        setCacheStatus(elapsed < 100 ? "hit" : "miss");
      } catch (err) {
        setResults([]);
        setHasSearched(true);
      } finally {
        setLoading(false);
      }
    }, 300);
  }

  function handleTrendingClick(q) {
    setQuery(q);
    handleSearch(q);
  }

  return (
    <div className="app">
      {/* Header */}
      <header className="header">
        <div className="header__icon">⚡</div>
        <h1 className="header__title">Obsidian Search</h1>
        <p className="header__subtitle">
          Lightning-fast search powered by a custom Redis clone
        </p>
        <div className="header__badge">
          <span className="header__badge-dot"></span>
          Redis TCP :6380
        </div>
      </header>

      {/* Search Card */}
      <div className="search-card">
        <div className="search-input-wrapper">
          <span className="search-icon">
            {loading ? <span className="spinner">⟳</span> : "🔍"}
          </span>

          <input
            id="search-input"
            className="search-input"
            type="text"
            value={query}
            onChange={(e) => handleSearch(e.target.value)}
            placeholder="Search anything..."
            autoComplete="off"
            autoFocus
          />

          <span
            className={`search-status ${cacheStatus ? "visible" : ""} ${cacheStatus || ""}`}
          >
            {cacheStatus === "hit" && "⚡ CACHE HIT"}
            {cacheStatus === "miss" && "🔄 DB QUERY"}
          </span>
        </div>

        {/* Results dropdown */}
        {hasSearched && query && (
          <div className="results-container">
            <div className="results-divider"></div>

            {results.length > 0 ? (
              <ul className="results-list">
                {results.map((item, index) => (
                  <li
                    key={index}
                    className="result-item"
                    style={{ animationDelay: `${index * 50}ms` }}
                  >
                    <div className="result-item__icon">📄</div>
                    <div className="result-item__text">
                      <div className="result-item__title">{item}</div>
                      <div className="result-item__meta">
                        search:{query}
                      </div>
                    </div>
                    <span className="result-item__arrow">→</span>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="results-empty">
                <div className="results-empty__icon">🔭</div>
                <div>No results found for &ldquo;{query}&rdquo;</div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Trending Section */}
      <section className="trending-section">
        <div className="trending-header">
          <span className="trending-header__icon">🔥</span>
          <h2 className="trending-header__title">Trending Searches</h2>
        </div>

        <div className="trending-grid">
          {trending.length > 0 ? (
            trending.map((item, index) => (
              <div
                key={item.query}
                className="trending-chip"
                style={{ animationDelay: `${index * 80}ms` }}
                onClick={() => handleTrendingClick(item.query)}
              >
                <span className="trending-chip__rank">
                  #{index + 1}
                </span>
                <span className="trending-chip__query">{item.query}</span>
                <span className="trending-chip__count">
                  {item.count}×
                </span>
              </div>
            ))
          ) : (
            <div className="trending-empty">
              Start searching to see trending queries appear here
            </div>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="footer__tech">
          <span className="footer__tag">Node.js</span>
          <span className="footer__tag">Custom Redis</span>
          <span className="footer__tag">LRU Cache</span>
          <span className="footer__tag">Pub/Sub</span>
          <span className="footer__tag">AOF Persistence</span>
          <span className="footer__tag">MongoDB</span>
          <span className="footer__tag">React</span>
        </div>
      </footer>
    </div>
  );
}

export default App;
