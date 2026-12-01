import { useEffect, useState } from 'react';
import MovieCard from './MovieCard';

// `load` is a function that returns a promise of an array of movies
export default function Row({ title, load }) {
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState('loading');

  useEffect(() => {
    let cancelled = false;
    load()
      .then((data) => {
        if (!cancelled) {
          setItems(data);
          setStatus('done');
        }
      })
      .catch(() => !cancelled && setStatus('error'));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (status === 'done' && items.length === 0) return null;

  return (
    <section className="row">
      <h2>{title}</h2>
      {status === 'loading' && <div className="skeleton-row" />}
      {status === 'error' && <p className="error">Could not load this row.</p>}
      <div className="row-scroll">
        {items.map((m) => <MovieCard key={m.id} movie={m} />)}
      </div>
    </section>
  );
}