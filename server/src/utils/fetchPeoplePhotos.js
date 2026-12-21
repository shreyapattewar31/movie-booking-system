import dotenv from 'dotenv';
import mongoose from 'mongoose';
import Person from '../models/Person.js';
import Movie from '../models/Movie.js';
import connectDB from '../config/db.js';

dotenv.config();

const TMDB_API_KEY = process.env.TMDB_API_KEY || '';
const TMDB_ACCESS_TOKEN = process.env.TMDB_ACCESS_TOKEN || '';

const REQUEST_DELAY_MS = 600;

/** Small delay between requests to avoid rate limits. */
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** Normalize a query: strip punctuation, collapse whitespace. */
const normalizeQuery = (q) =>
  String(q || '')
    .replace(/[.,]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

/**
 * Build a candidate query list for a person:
 *  - exact name
 *  - aliases
 *  - normalized variants (strip dots/commas, strip trailing "Khan" if >2 words,
 *    drop middle initials)
 */
const generateQueries = (person) => {
  const queries = [];
  const add = (raw) => {
    const q = normalizeQuery(raw);
    if (q && !queries.includes(q)) queries.push(q);
  };

  add(person.name);

  if (Array.isArray(person.aliases)) {
    person.aliases.forEach(add);
  }

  const parts = person.name.split(/\s+/).filter(Boolean);

  // Strip trailing "Khan" when the name has more than 2 words.
  if (parts.length > 2 && parts[parts.length - 1].toLowerCase() === 'khan') {
    add(parts.slice(0, -1).join(' '));
  }

  // Drop middle initials (single-letter tokens) when present.
  const withoutInitials = parts.filter((p) => !(/^[A-Za-z]\.?$/.test(p)));
  if (withoutInitials.length > 0 && withoutInitials.length < parts.length) {
    add(withoutInitials.join(' '));
  }

  return queries;
};

/**
 * Check whether a Wikipedia page title reasonably matches the person's name.
 */
const titleMatches = (personName, pageTitle) => {
  const name = personName.toLowerCase();
  const title = pageTitle.toLowerCase();
  const nameParts = name.split(/\s+/).filter(Boolean);
  const lastName = nameParts[nameParts.length - 1];

  if (title.includes(name) || name.includes(title)) return true;
  if (lastName && title.includes(lastName)) return true;
  return false;
};

/**
 * Wikipedia PageImages lookup by exact title.
 */
const wikiPageImagesByTitle = async (query) => {
  try {
    const res = await fetch(
      `https://en.wikipedia.org/w/api.php?action=query&prop=pageimages&format=json&pithumbsize=400&titles=${encodeURIComponent(
        query
      )}&origin=*`,
      { headers: { 'User-Agent': 'CineBook/1.0 (contact@cinebook.com)' } }
    );
    if (!res.ok) return null;
    const data = await res.json();
    const pages = data.query?.pages || {};
    for (const [, page] of Object.entries(pages)) {
      if (page.thumbnail && page.thumbnail.source) {
        return page.thumbnail.source;
      }
    }
  } catch (err) {
    console.warn(`Wikipedia title lookup failed for "${query}": ${err.message}`);
  }
  return null;
};

/**
 * Wikipedia MediaWiki Search generator fallback.
 * Only accepts results whose page title reasonably matches the person.
 */
const wikiGeneratorSearch = async (query, personName) => {
  try {
    const res = await fetch(
      `https://en.wikipedia.org/w/api.php?action=query&format=json&generator=search&gsrsearch=${encodeURIComponent(
        query
      )}&gsrlimit=3&prop=pageimages&piprop=thumbnail&pithumbsize=400&redirects=1&origin=*`,
      { headers: { 'User-Agent': 'CineBook/1.0 (contact@cinebook.com)' } }
    );
    if (!res.ok) return null;
    const data = await res.json();
    const pages = data.query?.pages || {};
    for (const [, page] of Object.entries(pages)) {
      if (
        page.thumbnail &&
        page.thumbnail.source &&
        titleMatches(personName, page.title || '')
      ) {
        return page.thumbnail.source;
      }
    }
  } catch (err) {
    console.warn(`Wikipedia generator search failed for "${query}": ${err.message}`);
  }
  return null;
};

/**
 * TMDB person search. Supports API key (query param) or access token (Bearer).
 * Returns first result with a non-null profile_path.
 */
const tmdbPersonSearch = async (query) => {
  const token = TMDB_ACCESS_TOKEN || TMDB_API_KEY;
  if (!token) return null;

  try {
    const headers = {
      'User-Agent': 'CineBook/1.0 (contact@cinebook.com)',
    };
    let url;
    if (TMDB_ACCESS_TOKEN) {
      headers.Authorization = `Bearer ${TMDB_ACCESS_TOKEN}`;
      url = `https://api.themoviedb.org/3/search/person?query=${encodeURIComponent(
        query
      )}`;
    } else {
      url = `https://api.themoviedb.org/3/search/person?query=${encodeURIComponent(
        query
      )}&api_key=${TMDB_API_KEY}`;
    }

    const res = await fetch(url, { headers });
    if (!res.ok) return null;
    const data = await res.json();
    if (data.results && data.results.length > 0) {
      const person = data.results.find((p) => p.profile_path);
      if (person) {
        return `https://image.tmdb.org/t/p/w500${person.profile_path}`;
      }
    }
  } catch (err) {
    console.warn(`TMDB lookup failed for "${query}": ${err.message}`);
  }
  return null;
};

/**
 * Fetch a person's photo URL by trying candidate queries across Wikipedia
 * (exact title → generator search) and TMDB.
 */
const fetchPhotoUrl = async (person) => {
  const queries = generateQueries(person);

  // 1. Wikipedia PageImages by exact title, per candidate query.
  for (const query of queries) {
    const url = await wikiPageImagesByTitle(query);
    if (url) return url;
    await sleep(REQUEST_DELAY_MS);
  }

  // 2. Wikipedia MediaWiki Search generator, per candidate query.
  for (const query of queries) {
    const url = await wikiGeneratorSearch(query, person.name);
    if (url) return url;
    await sleep(REQUEST_DELAY_MS);
  }

  // 3. TMDB fallback, per candidate query.
  for (const query of queries) {
    const url = await tmdbPersonSearch(query);
    if (url) return url;
    await sleep(REQUEST_DELAY_MS);
  }

  return null;
};

/**
 * Sync a fetched photoUrl into Person and all linked Movie.cast / Movie.crew entries.
 */
const syncPhoto = async (person, photoUrl) => {
  await Person.updateOne({ _id: person._id }, { $set: { photoUrl } });

  await Movie.updateMany(
    { 'cast.personId': person._id },
    { $set: { 'cast.$[elem].photoUrl': photoUrl } },
    { arrayFilters: [{ 'elem.personId': person._id }] }
  );
  await Movie.updateMany(
    { 'cast.slug': person.slug },
    { $set: { 'cast.$[elem].photoUrl': photoUrl } },
    { arrayFilters: [{ 'elem.slug': person.slug }] }
  );

  await Movie.updateMany(
    { 'crew.personId': person._id },
    { $set: { 'crew.$[elem].photoUrl': photoUrl } },
    { arrayFilters: [{ 'elem.personId': person._id }] }
  );
  await Movie.updateMany(
    { 'crew.slug': person.slug },
    { $set: { 'crew.$[elem].photoUrl': photoUrl } },
    { arrayFilters: [{ 'elem.slug': person.slug }] }
  );
};

/**
 * Fetch photos for all Person documents missing a photoUrl.
 * Returns { updated, skipped, errors }.
 * When run directly (node src/utils/fetchPeoplePhotos.js), connects to DB,
 * runs, prints summary, and exits.
 */
export const fetchPeoplePhotos = async () => {
  const conn = mongoose.connection;
  if (conn.readyState !== 1) {
    throw new Error('Mongoose connection not established. Call connectDB() first.');
  }
  console.log(
    `MongoDB connected: host=${conn.host}, name=${conn.name}`
  );

  const peopleWithoutPhoto = await Person.find({
    $or: [{ photoUrl: { $exists: false } }, { photoUrl: '' }, { photoUrl: null }],
  });

  console.log(`Found ${peopleWithoutPhoto.length} people without a photo.`);

  let updatedCount = 0;
  let skippedCount = 0;
  const errors = [];

  for (const person of peopleWithoutPhoto) {
    try {
      const photoUrl = await fetchPhotoUrl(person);

      if (photoUrl) {
        await syncPhoto(person, photoUrl);
        updatedCount++;
        console.log(`✅ ${person.name}: ${photoUrl}`);
      } else {
        skippedCount++;
        console.log(`⚠️  ${person.name}: no photo found, keeping fallback`);
      }
      await sleep(REQUEST_DELAY_MS);
    } catch (err) {
      errors.push({ name: person.name, error: err.message });
      console.error(`❌ ${person.name}: ${err.message}`);
    }
  }

  console.log(
    `\n📊 Summary: ${updatedCount} people got real photos, ${skippedCount} kept fallbacks, ${errors.length} errors.`
  );

  return { updated: updatedCount, skipped: skippedCount, errors };
};

/** Run directly when invoked as a script (not imported). */
const isMain = import.meta.url === `file://${process.argv[1]}`;
if (isMain) {
  connectDB()
    .then(() => fetchPeoplePhotos())
    .then(() => {
      mongoose.disconnect();
      process.exit(0);
    })
    .catch((err) => {
      console.error(err);
      mongoose.disconnect();
      process.exit(1);
    });
}
