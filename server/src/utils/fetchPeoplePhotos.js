import dotenv from 'dotenv';
import mongoose from 'mongoose';
import Person from '../models/Person.js';
import Movie from '../models/Movie.js';
import connectDB from '../config/db.js';

dotenv.config();

const TMDB_API_KEY = process.env.TMDB_API_KEY || '';

/**
 * Fetch a person's photo URL from TMDB (if key available) or Wikipedia PageImages.
 * Returns a direct image URL or null.
 */
const fetchPhotoUrl = async (name) => {
  // Try TMDB first
  if (TMDB_API_KEY) {
    try {
      const tmdbRes = await fetch(
        `https://api.themoviedb.org/3/search/person?query=${encodeURIComponent(
          name
        )}&api_key=${TMDB_API_KEY}`
      );
      if (tmdbRes.ok) {
        const tmdbData = await tmdbRes.json();
        if (tmdbData.results && tmdbData.results.length > 0) {
          const person = tmdbData.results[0];
          if (person.profile_path) {
            return `https://image.tmdb.org/t/p/w400${person.profile_path}`;
          }
        }
      }
    } catch (err) {
      console.warn(`TMDB lookup failed for ${name}: ${err.message}`);
    }
  }

  // Fall back to Wikipedia PageImages API
  try {
    const wikiRes = await fetch(
      `https://en.wikipedia.org/w/api.php?action=query&titles=${encodeURIComponent(
        name
      )}&prop=pageimages&format=json&pithumbsize=400&origin=*`,
      { headers: { 'User-Agent': 'CineBook/1.0 (contact@cinebook.com)' } }
    );
    if (wikiRes.ok) {
      const wikiData = await wikiRes.json();
      const pages = wikiData.query?.pages || {};
      for (const [, page] of Object.entries(pages)) {
        if (page.thumbnail && page.thumbnail.source) {
          return page.thumbnail.source;
        }
      }
    }
  } catch (err) {
    console.warn(`Wikipedia lookup failed for ${name}: ${err.message}`);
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
  await connectDB();
  const conn = mongoose.connection;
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
      const photoUrl = await fetchPhotoUrl(person.name);

      if (photoUrl) {
        await syncPhoto(person, photoUrl);
        updatedCount++;
        console.log(`✅ ${person.name}: ${photoUrl}`);
      } else {
        skippedCount++;
        console.log(`⚠️  ${person.name}: no photo found, keeping fallback`);
      }
    } catch (err) {
      errors.push({ name: person.name, error: err.message });
      console.error(`❌ ${person.name}: ${err.message}`);
    }
  }

  console.log(
    `\n📊 Summary: ${updatedCount} people got real photos, ${skippedCount} kept fallbacks, ${errors.length} errors.`
  );

  await mongoose.disconnect();

  return { updated: updatedCount, skipped: skippedCount, errors };
};

/** Run directly when invoked as a script (not imported). */
const isMain = import.meta.url === `file://${process.argv[1]}`;
if (isMain) {
  fetchPeoplePhotos()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
