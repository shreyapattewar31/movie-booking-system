import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api, { apiError } from '../api';
import { Loader, ErrorMsg } from '../components/Feedback';
import { Poster } from './Movies';
import './PersonProfile.css';

export default function PersonProfile() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [person, setPerson] = useState(null);
  const [filmography, setFilmography] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get(`/people/${slug}`);
      setPerson(data.person);
      setFilmography(data.filmography || []);
    } catch (err) {
      setError(apiError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [slug]);

  const handleShare = () => {
    const url = window.location.href;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) return <Loader label="Loading profile…" />;
  if (error) return <ErrorMsg message={error} onRetry={load} />;
  if (!person) return null;

  return (
    <section className="person-profile">
      {/* Hero Banner with Profile */}
      <div className="person-hero">
        <div className="person-hero-backdrop">
          {person.photoUrl && (
            <img
              src={person.photoUrl}
              alt={person.name}
              className="person-backdrop-img"
              style={{
                backgroundImage: `linear-gradient(135deg, rgba(0,0,0,0.5) 0%, rgba(0,0,0,0.7) 100%), url(${person.photoUrl})`,
              }}
            />
          )}
        </div>

        <div className="person-hero-content">
          <div className="person-profile-card">
            <div className="portrait-wrapper">
              {person.photoUrl ? (
                <img
                  src={person.photoUrl}
                  alt={person.name}
                  className="person-portrait"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
              ) : (
                <span className="portrait-initials">
                  {person.name ? person.name.charAt(0).toUpperCase() : '?'}
                </span>
              )}
            </div>
          </div>

          <div className="person-details">
            <h1 className="person-name">{person.name}</h1>

            {/* Metadata Rows */}
            <div className="person-metadata">
              {person.aliases && person.aliases.length > 0 && (
                <div className="metadata-row">
                  <span className="metadata-label">Also known as:</span>
                  <span className="metadata-value">{person.aliases.join(', ')}</span>
                </div>
              )}

              {person.roles && person.roles.length > 0 && (
                <div className="metadata-row">
                  <span className="metadata-label">Occupation:</span>
                  <div className="metadata-value chips">
                    {person.roles.map((role) => (
                      <span key={role} className="chip">
                        {role}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {person.born && (
                <div className="metadata-row">
                  <span className="metadata-label">Born:</span>
                  <span className="metadata-value">{person.born}</span>
                </div>
              )}

              {person.birthplace && (
                <div className="metadata-row">
                  <span className="metadata-label">Birthplace:</span>
                  <span className="metadata-value">{person.birthplace}</span>
                </div>
              )}

              {person.spouse && (
                <div className="metadata-row">
                  <span className="metadata-label">Spouse:</span>
                  <span className="metadata-value">{person.spouse}</span>
                </div>
              )}

              {person.children && (
                <div className="metadata-row">
                  <span className="metadata-label">Children:</span>
                  <span className="metadata-value">{person.children}</span>
                </div>
              )}
            </div>

            <button className="btn-share" onClick={handleShare}>
              {copied ? '✓ Copied!' : '🔗 Share'}
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container person-main">
        {/* About Section */}
        {person.bio && (
          <section className="person-section">
            <h2 className="section-heading">About</h2>
            <p className="person-bio">{person.bio}</p>
          </section>
        )}

        {/* Filmography Section */}
        {filmography.length > 0 && (
          <section className="person-section">
            <h2 className="section-heading">
              Filmography ({filmography.length})
            </h2>

            <div className="filmography-grid">
              {filmography.map((movie) => (
                <Link
                  key={movie._id}
                  to={`/movies/${movie._id}`}
                  className="filmography-card"
                >
                  <div className="filmography-poster">
                    {movie.posterUrl && (
                      <img
                        src={movie.posterUrl}
                        alt={movie.title}
                        className="poster-img"
                      />
                    )}
                    {movie.personType === 'cast' && (
                      <div className="role-badge cast-badge">
                        {movie.personRole || 'Actor'}
                      </div>
                    )}
                    {movie.personType === 'crew' && (
                      <div className="role-badge crew-badge">
                        {movie.personRole || 'Crew'}
                      </div>
                    )}
                  </div>
                  <h3 className="filmography-title">{movie.title}</h3>
                  <p className="filmography-genre">{movie.genre}</p>
                  <p className="filmography-role">
                    {movie.personType === 'cast' ? 'As:' : 'Role:'}{' '}
                    {movie.personRole}
                  </p>
                </Link>
              ))}
            </div>
          </section>
        )}

        {!filmography.length && (
          <div className="empty-state">
            <p>No filmography available yet.</p>
          </div>
        )}
      </div>
    </section>
  );
}
