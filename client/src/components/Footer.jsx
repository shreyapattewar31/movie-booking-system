import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, Phone, Bell, Building2, Mail, Check } from 'lucide-react';
import { useLocationContext } from '../context/LocationContext';
import api from '../api';
import './Footer.css';

export default function Footer() {
  const navigate = useNavigate();
  const { location, locationLabel } = useLocationContext();
  const [movies, setMovies] = useState([]);
  const [keywords, setKeywords] = useState([]);
  const [newsletter, setNewsletter] = useState('');
  const [newsletterLoading, setNewsletterLoading] = useState(false);
  const [newsletterSuccess, setNewsletterSuccess] = useState(false);
  const [showContactModal, setShowContactModal] = useState(false);

  const GENRES = ['Drama', 'Action', 'Comedy', 'Thriller', 'Sci-Fi', 'Horror', 'Romance', 'Family'];
  const LANGUAGES = ['English', 'Hindi', 'Marathi', 'Tamil', 'Telugu', 'Kannada', 'Malayalam'];
  const CITIES = ['Mumbai', 'Delhi-NCR', 'Bengaluru', 'Hyderabad', 'Pune', 'Chennai', 'Kolkata', 'Ahmedabad'];

  // Fetch live movies (top 8 for "Now Showing")
  useEffect(() => {
    api
      .get('/movies?limit=8')
      .then(({ data }) => setMovies(data.movies || []))
      .catch(() => setMovies([]));
  }, []);

  // Fetch keywords for discovery
  useEffect(() => {
    api
      .get('/blogs/keywords')
      .then(({ data }) => {
        const topKeywords = (data.keywords || []).slice(0, 10);
        setKeywords(topKeywords);
      })
      .catch(() => setKeywords([]));
  }, []);

  // Handle newsletter subscription
  const handleNewsletterSubscribe = async (e) => {
    e.preventDefault();
    if (!newsletter.trim()) return;

    setNewsletterLoading(true);
    try {
      // In a real app, this would call an API endpoint
      // For now, just show success feedback
      await new Promise((resolve) => setTimeout(resolve, 500));
      setNewsletterSuccess(true);
      setNewsletter('');
      setTimeout(() => setNewsletterSuccess(false), 3000);
    } catch (err) {
      console.error('Newsletter error:', err);
    } finally {
      setNewsletterLoading(false);
    }
  };

  // Handle city selection
  const handleCitySelect = (city) => {
    navigate(`/movies?city=${encodeURIComponent(city)}`);
  };

  return (
    <footer className="footer">
      {/* Top Partner Banner */}
      <div className="footer-partner-banner">
        <div className="footer-container">
          <div className="footer-partner-left">
            <Building2 size={20} className="footer-partner-icon" />
            <div className="footer-partner-text">
              <strong>List your Show</strong>
              <p>Got a show, event, or cinema? Partner with us & get listed on CineBook.</p>
            </div>
          </div>
          <button
            className="footer-partner-btn"
            onClick={() => setShowContactModal(true)}
          >
            Contact today!
          </button>
        </div>
      </div>

      {/* Trust & Support Strip */}
      <div className="footer-support-strip">
        <div className="footer-container">
          <div className="footer-support-grid">
            {/* Customer Care */}
            <button
              className="footer-support-item"
              onClick={() => setShowContactModal(true)}
              title="24/7 Customer Care"
            >
              <Phone size={24} className="footer-support-icon" />
              <span>24/7 Customer Care</span>
            </button>

            {/* Resend Booking */}
            <Link
              to="/profile"
              className="footer-support-item"
              title="Resend Booking Confirmation"
            >
              <Mail size={24} className="footer-support-icon" />
              <span>Resend Booking Confirmation</span>
            </Link>

            {/* Newsletter */}
            <button
              className="footer-support-item"
              onClick={() => {
                const input = document.querySelector('.footer-newsletter-input');
                if (input) input.focus();
              }}
              title="Subscribe to Newsletter"
            >
              <Bell size={24} className="footer-support-icon" />
              <span>Subscribe to Newsletter</span>
            </button>
          </div>
        </div>
      </div>

      {/* Dynamic SEO Discovery Matrix */}
      <div className="footer-discovery">
        <div className="footer-container">
          {/* Movies Now Showing */}
          <div className="footer-discovery-section">
            <h4 className="footer-discovery-title">
              MOVIES NOW SHOWING IN {location.city?.toUpperCase() || 'YOUR CITY'}
            </h4>
            <div className="footer-discovery-links">
              {movies.length > 0 ? (
                movies.map((movie) => (
                  <Link
                    key={movie._id}
                    to={`/movies/${movie._id}`}
                    className="footer-link"
                  >
                    {movie.title}
                  </Link>
                ))
              ) : (
                <span className="footer-link-placeholder">Browse all movies →</span>
              )}
            </div>
          </div>

          {/* Movies by Genre */}
          <div className="footer-discovery-section">
            <h4 className="footer-discovery-title">MOVIES BY GENRE</h4>
            <div className="footer-discovery-links">
              {GENRES.map((genre) => (
                <Link
                  key={genre}
                  to={`/movies?genre=${encodeURIComponent(genre)}`}
                  className="footer-link"
                >
                  {genre}
                </Link>
              ))}
            </div>
          </div>

          {/* Movies by Language */}
          <div className="footer-discovery-section">
            <h4 className="footer-discovery-title">MOVIES BY LANGUAGE</h4>
            <div className="footer-discovery-links">
              {LANGUAGES.map((lang) => (
                <Link
                  key={lang}
                  to={`/movies?language=${encodeURIComponent(lang)}`}
                  className="footer-link"
                >
                  {lang}
                </Link>
              ))}
            </div>
          </div>

          {/* Explore & Keywords */}
          <div className="footer-discovery-section">
            <h4 className="footer-discovery-title">EXPLORE & KEYWORDS</h4>
            <div className="footer-discovery-links">
              {keywords.length > 0 ? (
                keywords.map((kw) => (
                  <Link
                    key={kw.keyword}
                    to={`/keywords/${encodeURIComponent(kw.keyword)}`}
                    className="footer-link"
                  >
                    {kw.keyword}
                  </Link>
                ))
              ) : (
                <span className="footer-link-placeholder">Explore keywords →</span>
              )}
            </div>
          </div>

          {/* Movies in Top Cities */}
          <div className="footer-discovery-section">
            <h4 className="footer-discovery-title">MOVIES IN TOP CITIES</h4>
            <div className="footer-discovery-links">
              {CITIES.map((city) => (
                <button
                  key={city}
                  onClick={() => handleCitySelect(city)}
                  className="footer-link"
                >
                  {city}
                </button>
              ))}
            </div>
          </div>

          {/* Popular Keyword Searches */}
          <div className="footer-discovery-section">
            <h4 className="footer-discovery-title">POPULAR SEARCHES</h4>
            <div className="footer-discovery-links">
              {[
                { label: 'Movies in Pune', kw: 'movies-pune' },
                { label: 'Marathi Movies in Pune', kw: 'marathi-movies-pune' },
                { label: 'Hindi Movies in Pune', kw: 'hindi-movies-pune' },
                { label: 'Action Movies in Pune', kw: 'action-movies-pune' },
                { label: 'Upcoming Movies', kw: 'upcoming-movies' },
              ].map((item) => (
                <Link
                  key={item.kw}
                  to={`/explore/${encodeURIComponent(item.kw)}`}
                  className="footer-link"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Newsletter Subscription */}
          <div className="footer-discovery-section">
            <h4 className="footer-discovery-title">STAY UPDATED</h4>
            <form onSubmit={handleNewsletterSubscribe} className="footer-newsletter-form">
              <input
                type="email"
                placeholder="Enter your email"
                value={newsletter}
                onChange={(e) => setNewsletter(e.target.value)}
                className="footer-newsletter-input"
                disabled={newsletterLoading}
              />
              <button
                type="submit"
                className="footer-newsletter-btn"
                disabled={newsletterLoading}
              >
                {newsletterLoading ? '...' : 'Subscribe'}
              </button>
              {newsletterSuccess && (
                <div className="footer-newsletter-success">
                  <Check size={16} />
                  Thank you for subscribing!
                </div>
              )}
            </form>
          </div>
        </div>
      </div>

      {/* Bottom Copyright */}
      <div className="footer-bottom">
        <div className="footer-container">
          <p>&copy; 2026 CineBook. All rights reserved.</p>
          <div className="footer-bottom-links">
            <Link to="/">Home</Link>
            <Link to="/blogs">Blog</Link>
            <Link to="/theatres">Theatres</Link>
            <a href="#privacy">Privacy</a>
            <a href="#terms">Terms</a>
            <a href="#contact">Contact</a>
          </div>
        </div>
      </div>

      {/* Contact Modal */}
      {showContactModal && (
        <div className="footer-modal-overlay" onClick={() => setShowContactModal(false)}>
          <div className="footer-modal" onClick={(e) => e.stopPropagation()}>
            <h2>Get in Touch</h2>
            <p>Thank you for your interest in CineBook!</p>
            <div className="footer-modal-content">
              <div className="footer-modal-item">
                <strong>Email:</strong>
                <a href="mailto:support@cinebook.com">support@cinebook.com</a>
              </div>
              <div className="footer-modal-item">
                <strong>Phone:</strong>
                <span>+91-XXXX-XXXX-XX</span>
              </div>
              <div className="footer-modal-item">
                <strong>Hours:</strong>
                <span>24/7 Available</span>
              </div>
            </div>
            <button
              className="footer-modal-close"
              onClick={() => setShowContactModal(false)}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </footer>
  );
}
