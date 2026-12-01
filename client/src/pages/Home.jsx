import api from '../api/client';
import Row from '../components/Row';
import { useProfile } from '../context/ProfileContext';

const ROWS = [
  { title: 'Trending this week', path: '/movies/trending' },
  { title: 'Action', path: '/movies/genre/28' },
  { title: 'Comedy', path: '/movies/genre/35' },
  { title: 'Drama', path: '/movies/genre/18' },
  { title: 'Sci-Fi', path: '/movies/genre/878' },
  { title: 'Horror', path: '/movies/genre/27' },
];

const fromPath = (path) => () => api.get(path).then((r) => r.data.results);

export default function Home() {
  const { profile } = useProfile();

  const loadContinue = async () => {
    const { data } = await api.get('/progress', { params: { profileId: profile._id } });
    return Promise.all(data.map((p) => api.get(`/movies/${p.tmdbId}`).then((r) => r.data)));
  };

  // key forces a full remount when the profile changes, so rows reload
  return (
    <div key={profile._id}>
      <Row title="Continue watching" load={loadContinue} />
      {ROWS.map((r) => <Row key={r.path} title={r.title} load={fromPath(r.path)} />)}
    </div>
  );
}