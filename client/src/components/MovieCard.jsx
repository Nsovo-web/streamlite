import { Link } from 'react-router-dom';

const IMG = 'https://image.tmdb.org/t/p/w342';

export default function MovieCard({ movie }) {
  if (!movie.poster_path) return null;
  return (
    <Link to={`/title/${movie.id}`} className="card">
      <img src={IMG + movie.poster_path} alt={movie.title} loading="lazy" />
    </Link>
  );
}