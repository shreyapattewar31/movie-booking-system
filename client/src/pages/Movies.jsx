import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { apiError } from '../api';
import { Loader, ErrorMsg, Empty } from '../components/Feedback';

export const Poster = ({ movie, large }) =>
  movie.posterUrl ? (
    <img className={large ? 'poster poster-lg' : 'poster'} src={movie.posterUrl} alt={movie.title} />
  ) : (
    <div className={large ? 'poster poster-lg poster-fallback' : 'poster poster-fallback'}>
      <span>{movie.title?.[0]}</span>
    </div>
  );

export default function Movies() {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/movies');
      setMovies(data.movies);
    } catch (err) {
      setError(apiError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = movies.filter((m) =>
    `${m.title} ${m.genre} ${m.language}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <section>
      <div className="page-head">
        <h1>Now Showing</h1>
        <input
          className="search"
          placeholder="Search by title, genre or language…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>
      {loading && <Loader label="Loading movies…" />}
      {error && <ErrorMsg message={error} onRetry={load} />}
      {!loading && !error && filtered.length === 0 && <Empty message="No movies found." />}
      <div className="movie-grid">
        {filtered.map((m) => (
          <Link key={m._id} to={`/movies/${m._id}`} className="movie-card">
            <Poster movie={m} />
            <div className="movie-card-body">
              <h3>{m.title}</h3>
              <p className="muted">
                {m.genre} · {m.language}
              </p>
              <p className="muted">{m.duration} min</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}