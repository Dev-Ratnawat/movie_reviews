const mongoose = require('mongoose');

const MovieSchema = new mongoose.Schema({
  title: { type: String, required: true },
  genres: [{ type: String }],
  releaseYear: Number,
  director: String,
  cast: [{ name: String, role: String }],
  synopsis: String,
  posterUrl: String,
  trailerUrl: String,
  averageRating: { type: Number, default: 0 },
  ratingsCount: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Movie', MovieSchema);
