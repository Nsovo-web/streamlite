import { useEffect, useState } from 'react';
import api from '../api/client';
import MovieCard from '../components/MovieCard';
import { useProfile } from '../context/ProfileContext';

export default function MyList() {
  const { profile } = useProfile();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const listKey = profile.myList.join(',');

  useEffect(() => {
    setLoading(true);
    Promise.all(profile.myList.map((id) => api.get(`/movies/${id}`).then((r) => r.data)))
      .then(setItems)
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile._id, listKey]);

  if (loading) return <p className="center">Loading...</p>;
  if (items.length === 0) return <p className="center">Your list is empty. Add something from a title page.</p>;

  return (
    <div className="search">
      <h2>My List</h2>
      <div className="grid">{items.map((m) => <MovieCard key={m.id} movie={m} />)}</div>
    </div>
  );
}