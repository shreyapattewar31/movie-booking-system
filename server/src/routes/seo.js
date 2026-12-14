import { Router } from 'express';
import Movie from '../models/Movie.js';
import Show from '../models/Show.js';
import { asyncHandler } from '../middleware/error.js';

const router = Router();

// GET /api/seo/movies-in/:city — movies available in a specific city
router.get(
  '/movies-in/:city',
  asyncHandler(async (req, res) => {
    const city = String(req.params.city).trim();
    
    // Find shows in the specified city
    const shows = await Show.find({ city: { $regex: city, $options: 'i' } })
      .populate('movie', 'title poster rating language genre formats')
      .select('movie city');

    // Extract unique movies
    const uniqueMovies = Array.from(
      new Map(shows.map((show) => [String(show.movie._id), show.movie])).values()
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

    const movies = await Movie.find({ genres: { $in: [new RegExp(genre, 'i')] } })
      .select('title poster rating language genre formats')
      .limit(50);

    res.json({
      genre,
      count: movies.length,
      movies,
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

    const movies = await Movie.find({ formats: format })
      .select('title poster rating language genre formats')
      .limit(50);

    res.json({
      format,
      count: movies.length,
      movies,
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

    const movies = await Movie.find({ language: { $in: [new RegExp(language, 'i')] } })
      .select('title poster rating language genre formats')
      .limit(50);

    res.json({
      language,
      count: movies.length,
      movies,
      seo: {
        title: `${language} Movies | CineBook`,
        description: `Watch ${language} movies and book tickets online. Latest releases in ${language}.`,
        keywords: [`${language} movies`, `${language} films`, `${language} cinema`],
      },
    });
  })
);

export default router;
