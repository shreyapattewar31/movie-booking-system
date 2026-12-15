import { Router } from 'express';
import Movie, { formatMovie } from '../models/Movie.js';
import Show from '../models/Show.js';
import { asyncHandler } from '../middleware/error.js';

const router = Router();

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// GET /api/seo/movies-in/:city — movies available in a specific city
router.get(
  '/movies-in/:city',
  asyncHandler(async (req, res) => {
    const city = String(req.params.city).trim();
    const rx = new RegExp(escapeRegex(city), 'i');

    const shows = await Show.find({ city: rx })
      .populate('movie', 'title posterUrl genre language duration ratings')
      .select('movie city');

    const uniqueMovies = Array.from(
      new Map(
        shows
          .filter((show) => show.movie)
          .map((show) => [String(show.movie._id), formatMovie(show.movie)])
      ).values()
    );

    res.json({
      city,
      count: uniqueMovies.length,
      movies: uniqueMovies,
      seo: {
        title: `Movies in ${city} | CineBook`,
        description: `Browse and book tickets for movies available in ${city}. Check showtimes and theaters near you.`,
        keywords: [`movies in ${city}`, `cinemas in ${city}`, `book tickets ${city}`],
      },
    });
  })
);

// GET /api/seo/genre/:genre — movies by genre
router.get(
  '/genre/:genre',
  asyncHandler(async (req, res) => {
    const genre = String(req.params.genre).trim();

    const movies = await Movie.find({ genre: new RegExp(escapeRegex(genre), 'i') })
      .select('title posterUrl genre language duration ratings')
      .limit(50);

    res.json({
      genre,
      count: movies.length,
      movies: movies.map((m) => formatMovie(m)),
      seo: {
        title: `${genre} Movies | CineBook`,
        description: `Watch ${genre} movies now. Book your tickets for the latest ${genre} releases.`,
        keywords: [`${genre} movies`, `${genre} films`, `${genre} releases`],
      },
    });
  })
);

// GET /api/seo/format/:format — movies by format (2D, 3D, IMAX)
router.get(
  '/format/:format',
  asyncHandler(async (req, res) => {
    const format = String(req.params.format).trim().toUpperCase();
    const rx = new RegExp(escapeRegex(format), 'i');

    const movies = await Movie.find({ $or: [{ keywords: rx }, { title: rx }] })
      .select('title posterUrl genre language duration ratings')
      .limit(50);

    res.json({
      format,
      count: movies.length,
      movies: movies.map((m) => formatMovie(m)),
      seo: {
        title: `${format} Movies | CineBook`,
        description: `Book ${format} movie tickets. Experience movies in ${format} format at premium theaters.`,
        keywords: [`${format} movies`, `${format} tickets`, `${format} cinema`],
      },
    });
  })
);

// GET /api/seo/language/:language — movies by language
router.get(
  '/language/:language',
  asyncHandler(async (req, res) => {
    const language = String(req.params.language).trim();

    const movies = await Movie.find({ language: new RegExp(escapeRegex(language), 'i') })
      .select('title posterUrl genre language duration ratings')
      .limit(50);

    res.json({
      language,
      count: movies.length,
      movies: movies.map((m) => formatMovie(m)),
      seo: {
        title: `${language} Movies | CineBook`,
        description: `Watch ${language} movies and book tickets online. Latest releases in ${language}.`,
        keywords: [`${language} movies`, `${language} films`, `${language} cinema`],
      },
    });
  })
);

export default router;
