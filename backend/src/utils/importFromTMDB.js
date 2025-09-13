/**
 * Simple script to import popular movies from TMDB into the local database.
 * Usage: node src/utils/importFromTMDB.js
 *
 * Requires TMDB_API_KEY in env.
 */
require('dotenv').config();
const axios = require('axios');
const mongoose = require('mongoose');
const Movie = require('../models/Movie');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/moviereview';
const TMDB_KEY = process.env.TMDB_API_KEY;
if (!TMDB_KEY) {
  console.error('TMDB_API_KEY not set in env');
  process.exit(1);
}

async function importPopular(page=1) {
  await mongoose.connect(MONGO_URI);
  try {
    const res = await axios.get('https://api.themoviedb.org/3/movie/popular', {
      params: { api_key: TMDB_KEY, page }
    });
    for (const item of res.data.results) {
      const existing = await Movie.findOne({ title: item.title, releaseYear: (item.release_date || '').slice(0,4) });
      if (existing) {
        console.log('Skipping existing', item.title);
        continue;
      }
      const movie = {
        title: item.title,
        synopsis: item.overview,
        releaseYear: item.release_date ? parseInt(item.release_date.slice(0,4)) : undefined,
        posterUrl: item.poster_path ? `https://image.tmdb.org/t/p/w500${item.poster_path}` : '',
        trailerUrl: '',
        genres: [], // optional: fetch genres separately
      };
      await Movie.create(movie);
      console.log('Imported', item.title);
    }
    console.log('Done page', page);
  } catch (err) {
    console.error('Import error', err.message);
  } finally {
    mongoose.disconnect();
  }
}

if (require.main === module) {
  const p = parseInt(process.argv[2]) || 1;
  importPopular(p);
}
