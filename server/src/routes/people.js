import { Router } from 'express';
import Person from '../models/Person.js';
import Movie from '../models/Movie.js';
import { asyncHandler } from '../middleware/error.js';

const router = Router();

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// GET /api/people — public: list all people with optional search
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const { q, page = 1, limit = 20 } = req.query;
    const filter = {};

    if (q && q.trim()) {
      const rx = new RegExp(escapeRegex(q.trim()), 'i');
      filter.$or = [
        { name: rx },
        { aliases: rx },
        { slug: rx },
      ];
    }

    const skip = (page - 1) * limit;
    const [people, total] = await Promise.all([
      Person.find(filter)
        .sort({ name: 1 })
        .skip(skip)
        .limit(Number(limit)),
      Person.countDocuments(filter),
    ]);

    res.json({
      people,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / limit),
      },
    });
  })
);

// GET /api/people/:slug — public: get person details + filmography
router.get(
  '/:slug',
  asyncHandler(async (req, res) => {
    const person = await Person.findOne({ slug: req.params.slug });

    if (!person) {
      return res.status(404).json({ message: 'Person not found' });
    }

    // Find all movies where this person appears in cast or crew
    const movies = await Movie.find({
      $or: [
        { 'cast.slug': person.slug },
        { 'crew.slug': person.slug },
      ],
    }).select('_id title posterUrl genre language description cast crew');

    // Enrich each movie with this person's specific role
    const filmography = movies.map((movie) => {
      const movieObj = movie.toObject();
      const castEntry = movieObj.cast?.find((c) => c.slug === person.slug);
      const crewEntry = movieObj.crew?.find((c) => c.slug === person.slug);

      return {
        ...movieObj,
        personRole: castEntry?.characterOrCredit || crewEntry?.roles?.join(', ') || 'Staff',
        personType: castEntry ? 'cast' : 'crew',
      };
    });

    res.json({
      person,
      filmography,
      filmographyCount: filmography.length,
    });
  })
);

export default router;
