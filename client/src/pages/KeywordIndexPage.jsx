import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { apiError } from '../api';
import { Empty, ErrorMsg, Loader } from '../components/Feedback';

export default function KeywordIndexPage() {
  const [keywords, setKeywords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    api
      .get('/blogs/keywords')
      .then(({ data }) => {
        const allKw = data.keywords || [];
        setKeywords(allKw);
      })
      .catch((err) => setError(apiError(err)))
      .finally(() => setLoading(false));
  }, []);

  const filtered = keywords.filter((kw) =>
    String(kw.keyword || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <section className="page">
      <div className="page-head">
        <h1>Browse Keywords</h1>
        <input
          className="search"
          type="text"
          placeholder="Search keywords…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {error && <ErrorMsg message={error} />}
      {loading ? (
        <Loader label="Loading keywords…" />
      ) : filtered.length === 0 ? (
        <Empty message={search ? 'No keywords match your search.' : 'No keywords available yet.'} />
      ) : (
        <div className="chip-row">
          {filtered.map((kw) => (
            <Link
              key={kw.keyword}
              to={`/keywords/${encodeURIComponent(String(kw.keyword).toLowerCase())}`}
              className="chip"
              title={`${kw.count} matches`}
            >
              #{kw.keyword} <span className="muted small">({kw.count})</span>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
