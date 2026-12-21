import { Router } from 'express';
import Movie, { formatMovie } from '../models/Movie.js';
import Show from '../models/Show.js';
import Person from '../models/Person.js';
import Theatre from '../models/Theatre.js';
import { asyncHandler } from '../middleware/error.js';

const router = Router();

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const STOP_WORDS = new Set([
  'movies', 'movie', 'films', 'film', 'in', 'and', 'the', 'for', 'book', 'tickets',
  'online', 'showing', 'now', 'cinema', 'cinemas', 'watch', 'latest', 'new',
]);

const STATUS_WORDS = new Set(['upcoming', 'now-showing', 'nowshowing', 'releasing']);

/**
 * Derive distinct filter values from the database so options stay dynamic.
 */
const getDistinctOptions = async () => {
  const [movies, theatres, shows] = await Promise.all([
    Movie.find().select('genre language'),
    Theatre.find().select('city state'),
    Show.find().select('city'),
  ]);

  const genres = Array.from(new Set(movies.map((m) => String(m.genre || '')).filter(Boolean))).sort();
  const languages = Array.from(new Set(movies.map((m) => String(m.language || '')).filter(Boolean))).sort();
  const theatreCities = Array.from(new Set(theatres.map((t) => String(t.city || '')).filter(Boolean))).sort();
  const showCities = Array.from(new Set(shows.map((s) => String(s.city || '')).filter(Boolean))).sort();
  const cities = Array.from(new Set([...theatreCities, ...showCities])).sort();

  return { genres, languages, cities };
};

/**
 * Parse an explore slug into filter criteria.
 * Returns { city, genre, language, status, rawTokens, unmatched }.
 */
const parseSlug = (slug, { cities, genres, languages }) => {
  const tokens = String(slug || '')
    .split('/')
    .join('-')
    .split('-')
    .map((t) => t.trim().toLowerCase())
    .filter(Boolean);

  const citySet = new Set(cities.map((c) => c.toLowerCase()));
  const genreSet = new Set(genres.map((g) => g.toLowerCase()));
  const languageSet = new Set(languages.map((l) => l.toLowerCase()));

  const filters = { city: '', genre: '', language: '', status: '' };
  const unmatched = [];

  for (const token of tokens) {
    if (STOP_WORDS.has(token)) continue;
    if (STATUS_WORDS.has(token)) {
      filters.status = token === 'upcoming' ? 'upcoming' : 'now';
      continue;
    }
    const original = token.charAt(0).toUpperCase() + token.slice(1);
    if (citySet.has(token) && !filters.city) {
      filters.city = original;
    } else if (languageSet.has(token) && !filters.language) {
      filters.language = original;
    } else if (genreSet.has(token) && !filters.genre) {
      filters.genre = original;
    } else {
      unmatched.push(token);
    }
  }

  return { ...filters, rawTokens: tokens, unmatched };
};

/**
 * Build SEO metadata for the resolved filters.
 */
const buildSeo = ({ city, genre, language, status, unmatched }) => {
  const parts = [];
  if (language) parts.push(language);
  if (genre) parts.push(genre);
  parts.push('Movies');
  if (city) parts.push('in ' + city);

  const h1 = parts.join(' ');
  const statusLabel = status === 'upcoming' ? 'Upcoming ' : '';
  const title = `${h1} | Book Tickets Online — CineBook`;

  let description;
  if (city && (language || genre)) {
    description = `Watch ${statusLabel}${h1.toLowerCase()}. Book movie tickets online for theatres in ${city}.`;
  } else if (city) {
    description = `Watch ${statusLabel}movies in ${city}. Book tickets online at theatres near you in ${city}.`;
  } else if (language || genre) {
    description = `Watch ${statusLabel}${h1.toLowerCase()}. Book your tickets for the latest releases.`;
  } else {
    description = 'Browse and book movie tickets online. Latest releases, showtimes and theatres near you.';
  }

  const introText = description;

  // Related keyword slugs for internal linking / crawlability
  const related = [];
  const addSlug = (partsArr) => {
    const slug = partsArr.filter(Boolean).join('-');
    if (slug) related.push(slug);
  };

  if (city) {
    addSlug(['movies', city]);
    for (const g of ['Action', 'Drama', 'Comedy', 'Thriller', 'Sci-Fi', 'Romance', 'Horror']) {
      if (g.toLowerCase() !== (genre || '').toLowerCase()) addSlug([g, 'movies', city]);
    }
    for (const l of ['Hindi', 'Marathi', 'English', 'Tamil', 'Telugu']) {
      if (l.toLowerCase() !== (language || '').toLowerCase()) addSlug([l, 'movies', city]);
    }
    addSlug(['upcoming', 'movies', city]);
  }
  if (language && city) {
    addSlug(['movies', city]);
    addSlug(['upcoming', 'movies', city]);
    addSlug([language, 'movies']);
  }
  if (genre && city) {
    addSlug(['movies', city]);
    addSlug([genre, 'movies']);
  }

  // dedupe preserving order, exclude current slug
  const currentSlug = [language, genre, 'movies', city, status]
    .filter(Boolean)
    .join('-')
    .replace(/-now$/, '');
  const seen = new Set();
  const relatedKeywords = related
    .filter((s) => {
      if (seen.has(s) || s === currentSlug) return false;
      seen.add(s);
      return true;
    })
    .slice(0, 8);

  return {
    title,
    metaDescription: description,
    h1,
    introText,
    canonicalPath: `/explore/${currentSlug || 'movies'}`,
    relatedKeywords,
  };
};

/**
 * GET /api/explore/options — distinct cities, genres, languages for filter chips
 */
router.get(
  '/options',
  asyncHandler(async (req, res) => {
    const options = await getDistinctOptions();
    res.json(options);
  })
);

/**
 * GET /api/explore/:slug — keyword landing page data with SEO metadata
 */
router.get(
  '/:slug',
  asyncHandler(async (req, res) => {
    const { slug } = req.params;
    const options = await getDistinctOptions();
    const { city, genre, language, status, unmatched } = parseSlug(slug, options);

    const today = new Date().toISOString().split('T')[0];

    // Build movie filter
    const movieFilter = {};
    if (language) movieFilter.language = new RegExp(escapeRegex(language), 'i');
    if (genre) movieFilter.genre = new RegExp(escapeRegex(genre), 'i');

    // Build show filter for city / status
    const showFilter = {};
    if (city) showFilter.city = new RegExp(escapeRegex(city), 'i');
    if (status === 'upcoming') showFilter.date = { $gt: today };
    else showFilter.date = { $gte: today };

    const shows = await Show.find(showFilter)
      .populate('movie', 'title posterUrl genre language duration ratings keywords')
      .select('movie city date');

    const validShows = shows.filter((s) => s.movie);

    // If city/status filter applied, restrict movies to those having valid shows
    let movieIds = null;
    if (city || status) {
      movieIds = Array.from(new Set(validShows.map((s) => String(s.movie._id))));
      movieFilter._id = { $in: movieIds };
    }

    const movies = await Movie.find(movieFilter)
      .sort({ createdAt: -1 })
      .limit(60);

    const seo = buildSeo({ city, genre, language, status, unmatched });

    res.json({
      slug,
      filters: { city, genre, language, status },
      seo,
      count: movies.length,
      movies: movies.map((m) => formatMovie(m)),
      relatedKeywords: seo.relatedKeywords,
    });
  })
);

/**
 * GET /api/sitemap.xml — indexable URLs for search engines
 */
router.get(
  '/sitemap.xml',
  asyncHandler(async (req, res) => {
    const [movies, people, theatres] = await Promise.all([
      Movie.find().select('title slug updatedAt').lean(),
      Person.find().select('name slug updatedAt').lean(),
      Theatre.find().select('city updatedAt').lean(),
    ]);

    const options = await getDistinctOptions();
    const topCities = options.cities.slice(0, 12);
    const topGenres = options.genres.slice(0, 10);
    const topLanguages = options.languages.slice(0, 8);

    const exploreSlugs = [];
    for (const city of topCities) {
      exploreSlugs.push(`movies-${city.toLowerCase().replace(/\s+/g, '-')}`);
      exploreSlugs.push(`upcoming-movies-${city.toLowerCase().replace(/\s+/g, '-')}`);
      for (const lang of topLanguages) {
        exploreSlugs.push(
          `${lang.toLowerCase().replace(/\s+/g, '-')}-movies-${city.toLowerCase().replace(/\s+/g, '-')}`
        );
      }
      for (const gen of topGenres) {
        exploreSlugs.push(
          `${gen.toLowerCase().replace(/\s+/g, '-')}-movies-${city.toLowerCase().replace(/\s+/g, '-')}`
        );
      }
    }

    const baseUrl = process.env.PUBLIC_BASE_URL || 'https://cinebook.com';

    const urls = [];
    const add = (loc, lastmod) => {
      urls.push(`  <url><loc>${baseUrl}${loc}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}</url>`);
    };

    add('/');
    add('/movies');
    add('/theatres');
    add('/blogs');
    add('/keywords');

    for (const m of movies) {
      add(`/movies/${m._id}`, m.updatedAt);
    }
    for (const p of people) {
      add(`/person/${p.slug}`, p.updatedAt);
    }
    for (const s of exploreSlugs) {
      add(`/explore/${s}`);
    }

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>`;

    res.type('application/xml').send(xml);
  })
);

export default router;
