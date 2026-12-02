import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api/client';
import { useProfile } from '../context/ProfileContext';

const BACKDROP = 'https://image.tmdb.org/t/p/w780';

export default function Details() {
  const tmdbId = Number(useParams().id);
  const { profile, refresh } = useProfile();
  const [movie, setMovie] = useState(null);
  const [rating, setRating] = useState(null);
  const [progress, setProgress] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setMovie(null);
    setPlaying(false);
    api.get(`/movies/${tmdbId}`).then((r) => setMovie(r.data)).catch(() => setError('Could not load this title'));
    api.get('/ratings', { params: { profileId: profile._id } })
      .then((r) => setRating(r.data.find((x) => x.tmdbId === tmdbId)?.value ?? null));
    api.get('/progress', { params: { profileId: profile._id } })
      .then((r) => setProgress(r.data.find((x) => x.tmdbId === tmdbId)?.progressPercent ?? 0));
  }, [tmdbId, profile._id]);

  const inList = profile.myList.includes(tmdbId);

  async function toggleList() {
    if (inList) await api.delete(`/profiles/${profile._id}/list/${tmdbId}`);
    else await api.post(`/profiles/${profile._id}/list`, { tmdbId });
    await refresh();
  }

  async function rate(value) {
    if (rating === value) {
      await api.delete(`/ratings/${profile._id}/${tmdbId}`);
      setRating(null);
    } else {
      await api.put('/ratings', { profileId: profile._id, tmdbId, value });
      setRating(value);
    }
  }

  // demo only: we do not host video, so each play adds 25% to simulate watching
  async function play() {
    setPlaying(true);
    const next = Math.min(100, progress + 25);
    setProgress(next);
    await api.put('/progress', { profileId: profile._id, tmdbId, progressPercent: next });
  }

  if (error) return <p className="error center">{error}</p>;
  if (!movie) return <p className="center">Loading...</p>;

  // prefer an official trailer, then any trailer, then a teaser, then any YouTube video
  const videos = movie.videos?.results?.filter((v) => v.site === 'YouTube') ?? [];
  const pick = (type) => videos.filter((v) => v.type === type);
  const trailer =
    pick('Trailer').find((v) => v.official) ||
    pick('Trailer')[0] ||
    pick('Teaser').find((v) => v.official) ||
    pick('Teaser')[0] ||
    videos[0];

  const cast = movie.credits?.cast?.slice(0, 6).map((c) => c.name).join(', ');

  return (
    <div className="details">
      {movie.backdrop_path && <img className="backdrop" src={BACKDROP + movie.backdrop_path} alt="" />}
      <h1>{movie.title}</h1>
      <p className="meta">
        {movie.release_date?.slice(0, 4)} | {movie.runtime} min | {movie.genres?.map((g) => g.name).join(', ')}
      </p>
      <p>{movie.overview}</p>
      {cast && <p className="meta">Cast: {cast}</p>}
      {progress > 0 && progress < 100 && <p className="meta">Watched {progress}%</p>}
      <div className="actions">
        <button className="primary" onClick={play}>{progress > 0 ? 'Resume' : 'Play'}</button>
        <button onClick={toggleList}>{inList ? 'Remove from My List' : '+ My List'}</button>
        <button className={rating === 'up' ? 'active' : ''} onClick={() => rate('up')} aria-label="Thumbs up">Like</button>
        <button className={rating === 'down' ? 'active' : ''} onClick={() => rate('down')} aria-label="Thumbs down">Dislike</button>
      </div>
      {playing && (trailer ? (
        <>
          <iframe
            className="trailer"
            src={`https://www.youtube-nocookie.com/embed/${trailer.key}`}
            title="Trailer"
            referrerPolicy="strict-origin-when-cross-origin"
            allow="accelerometer; autoplay; encrypted-media; picture-in-picture"
            allowFullScreen
          />
          <p className="meta">
            Video not loading?{' '}
            <a href={`https://www.youtube.com/watch?v=${trailer.key}`} target="_blank" rel="noreferrer">
              Watch it on YouTube
            </a>
          </p>
        </>
      ) : <p className="meta">No trailer available.</p>)}
    </div>
  );
}