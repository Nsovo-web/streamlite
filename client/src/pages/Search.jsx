import { useEffect, useState } from 'react';
import api from '../api/client';
import MovieCard from '../components/MovieCard';
import { useDebounce } from '../hooks/useDebounce';

export default function Search() {
  const [q, setQ] = useState('');
  const [genre, setGenre] = useState('');
  const [year, setYear] = useState('');
  const [genres, setGenres] = useState([]);
  const [results, setResults] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [status, setStatus] = useState('loading');
  const debouncedQ = useDebounce(q, 400);

  useEffect(() => {
    api.get('/movies/genres').then((r) => setGenres(r.data.genres));
  }, []);

  // any filter change goes back to page 1
  useEffect(() => {
    setPage(1);
  }, [debouncedQ, genre, year]);

  useEffect(() => {
    let cancelled = false;
    setStatus('loading');
    api
      .get('/movies/search', { params: { q: debouncedQ, genre, year, page } })
      .then(({ data }) => {
        if (cancelled) return;
        setResults((prev) => (page === 1 ? data.results : [...prev, ...data.results]));
        setTotalPages(data.total_pages);
        setStatus('done');
      })
      .catch(() => !cancelled && setStatus('error'));
    return () => {
      cancelled = true; // ignore stale responses from older requests
    };
  }, [debouncedQ, genre, year, page]);

  return (
    <div className="search">
      <div className="filters">
        <input placeholder="Search titles" value={q} onChange={(e) => setQ(e.target.value)} />
        <select value={genre} onChange={(e) => setGenre(e.target.value)} disabled={!!q}>
          <option value="">All genres</option>
          {genres.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
        </select>
        <input type="number" placeholder="Year" min="1900" max="2100" value={year} onChange={(e) => setYear(e.target.value)} />
      </div>

      {status === 'error' && <p className="error">Search failed. Try again.</p>}

      <div className="grid">
        {results.map((m) => <MovieCard key={m.id} movie={m} />)}
      </div>

      {status === 'loading' && <p className="center">Loading...</p>}
      {status === 'done' && results.length === 0 && <p className="center">No results.</p>}
      {status === 'done' && page < totalPages && (
        <button className="primary center-btn" onClick={() => setPage((p) => p + 1)}>Load more</button>
      )}
    </div>
  );
}