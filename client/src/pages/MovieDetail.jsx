import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api, { apiError } from '../api';
import { Loader, ErrorMsg, Empty } from '../components/Feedback';
import { Poster } from './Movies';

const formatDate = (d) =>
  new Date(`${d}T00:00:00`).toLocaleDateString(undefined, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });

export default function MovieDetail() {
  const { id } = useParams();
  const [movie, setMovie] = useState(null);
  const [shows, setShows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get(`/movies/${id}`);
      setMovie(data.movie);
      setShows(data.shows);
    } catch (err) {
      setError(apiError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [id]);

  if (loading) return <Loader label="Loading movie…" />;
  if (error) return <ErrorMsg message={error} onRetry={load} />;
  if (!movie) return null;

  const byDate = shows.reduce((acc, s) => {
    (acc[s.date] = acc[s.date] || []).push(s);
    return acc;
  }, {});

  return (
    <section>
      <div className="movie-detail">
        <Poster movie={movie} large />
        <div>
          <h1>{movie.title}</h1>
          <p className="chips">
            <span className="chip">{movie.genre}</span>
            <span className="chip">{movie.language}</span>
            <span className="chip">{movie.duration} min</span>
          </p>
          <p className="description">{movie.description}</p>
        </div>
      </div>

      <h2 className="section-title">Shows</h2>
      {shows.length === 0 && <Empty message="No shows scheduled for this movie yet." />}
      {Object.entries(byDate).map(([date, dayShows]) => (
        <div key={date} className="show-day">
          <h3>{formatDate(date)}</h3>
          <div className="show-list">
            {dayShows.map((s) => {
              const available = s.totalSeats - s.bookedSeats.length;
              const soldOut = available === 0;
              return (
                <div key={s._id} className="show-item">
                  <div>
                    <strong>{s.time}</strong>
                    <span className="muted"> · {s.screen}</span>
                    <div className="muted small">
                      from ₹{s.pricing?.silver} per seat · {available} seats available
                    </div>
                  </div>
                  {soldOut ? (
                    <span className="badge badge-danger">Sold out</span>
                  ) : (
                    <Link className="btn btn-sm" to={`/shows/${s._id}/book`}>
                      Book seats
                    </Link>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </section>
  );
}