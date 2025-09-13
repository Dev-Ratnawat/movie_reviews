const express = require('express');
const { auth, adminOnly } = require('../middlewares/auth');
const AuditLog = require('../models/AuditLog');
const Movie = require('../models/Movie');
const Review = require('../models/Review');
const { body, validationResult } = require('express-validator');

const router = express.Router();

// GET /api/movies - pagination & filters
router.get('/', async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(parseInt(req.query.limit) || 12, 100);
    const skip = (page - 1) * limit;
    const filter = {};
    if (req.query.genre) filter.genres = req.query.genre;
    if (req.query.year) filter.releaseYear = parseInt(req.query.year);
    if (req.query.minRating) filter.averageRating = { $gte: parseFloat(req.query.minRating) };
    if (req.query.q) filter.title = new RegExp(req.query.q, 'i');

    const [movies, total] = await Promise.all([
      Movie.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Movie.countDocuments(filter)
    ]);
    res.json({ movies, page, total, totalPages: Math.ceil(total/limit) });
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
});

// GET /api/movies/:id
router.get('/:id', async (req, res) => {
  try {
    const movie = await Movie.findById(req.params.id);
    if (!movie) return res.status(404).json({ message: 'Not found' });
    const reviews = await Review.find({ movie: movie._id }).populate('user', 'username profilePic').sort({ createdAt: -1 }).limit(50);
    res.json({ movie, reviews });
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
});

// POST /api/movies (admin)
router.post('/', auth, adminOnly, [
  body('title').notEmpty()
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  try {
    const movie = await Movie.create(req.body);
    await AuditLog.create({ action: 'movie.create', adminId: req.user.id, targetType: 'movie', targetId: String(movie._id), details: { title: movie.title } });
    res.status(201).json({ movie });
   
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
});

// PUT /api/movies/:id (admin) - edit movie
router.put('/:id', auth, adminOnly, async (req, res) => {
  try {
    const updates = req.body;
    const movie = await Movie.findByIdAndUpdate(req.params.id, updates, { new: true });
    if (!movie) return res.status(404).json({ message: 'Movie not found' });
    await AuditLog.create({ action: 'movie.update', adminId: req.user.id, targetType: 'movie', targetId: String(movie._id), details: updates });
    res.json({ movie });
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
});

// DELETE /api/movies/:id (admin)
router.delete('/:id', auth, adminOnly, async (req, res) => {
  try {
    const movie = await Movie.findByIdAndDelete(req.params.id);
    if (!movie) return res.status(404).json({ message: 'Movie not found' });
    // optionally delete reviews
    await Review.deleteMany({ movie: req.params.id });
    await AuditLog.create({ action: 'movie.delete', adminId: req.user.id, targetType: 'movie', targetId: String(req.params.id), details: { title: movie.title } });
    res.json({ message: 'Deleted' });
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
});

// GET reviews with pagination
router.get('/:id/reviews', async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(parseInt(req.query.limit) || 10, 100);
    const skip = (page - 1) * limit;
    const movieId = req.params.id;
    const [reviews, total] = await Promise.all([
      Review.find({ movie: movieId }).populate('user', 'username profilePic').sort({ createdAt: -1 }).skip(skip).limit(limit),
      Review.countDocuments({ movie: movieId })
    ]);
    res.json({ reviews, page, total, totalPages: Math.ceil(total/limit) });
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
});

// POST review (create or update if duplicate)
router.post('/:id/reviews', auth, [
  body('rating').isInt({ min:1, max:5 })
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  try {
    const movie = await Movie.findById(req.params.id);
    if (!movie) return res.status(404).json({ message: 'Movie not found' });
    const { rating, text } = req.body;
    // prevent duplicate: if user already reviewed, update instead
    const existing = await Review.findOne({ movie: movie._id, user: req.user.id });
    if (existing) {
      // update review and adjust movie avg if rating changed
      const oldRating = existing.rating;
      existing.rating = rating;
      existing.text = text;
      existing.createdAt = new Date();
      await existing.save();
      if (oldRating !== rating) {
        // recalc average: (avg*count - old + new)/count
        const totalPoints = (movie.averageRating * movie.ratingsCount) - oldRating + rating;
        movie.averageRating = Number((totalPoints / movie.ratingsCount).toFixed(2));
        await movie.save();
      }
      return res.json({ review: existing, updated: true });
    }
    const review = await Review.create({ user: req.user.id, movie: movie._id, rating, text });
    // update movie rating
    const oldAvg = movie.averageRating || 0;
    const oldCount = movie.ratingsCount || 0;
    const newCount = oldCount + 1;
    const newAvg = ((oldAvg * oldCount) + rating) / newCount;
    movie.averageRating = Number(newAvg.toFixed(2));
    movie.ratingsCount = newCount;
    await movie.save();
    res.status(201).json({ review });
  } catch (err) { console.error(err); res.status(500).json({ message: 'Server error' }); }
});

// PUT review (edit) - owner only
router.put('/:id/reviews/:reviewId', auth, async (req, res) => {
  try {
    const review = await Review.findById(req.params.reviewId);
    if (!review) return res.status(404).json({ message: 'Review not found' });
    if (String(review.user) !== String(req.user.id) && !req.user.isAdmin) return res.status(403).json({ message: 'Forbidden' });
    const { rating, text } = req.body;
    const movie = await Movie.findById(req.params.id);
    const oldRating = review.rating;
    if (rating) review.rating = rating;
    if (text !== undefined) review.text = text;
    review.createdAt = new Date();
    await review.save();
    if (rating && rating !== oldRating) {
      // adjust movie average
      const totalPoints = (movie.averageRating * movie.ratingsCount) - oldRating + rating;
      movie.averageRating = Number((totalPoints / movie.ratingsCount).toFixed(2));
      await movie.save();
    }
    res.json({ review });
  } catch (err) { console.error(err); res.status(500).json({ message: 'Server error' }); }
});

// DELETE review - owner or admin
router.delete('/:id/reviews/:reviewId', auth, async (req, res) => {
  try {
    const review = await Review.findById(req.params.reviewId);
    if (!review) return res.status(404).json({ message: 'Review not found' });
    if (String(review.user) !== String(req.user.id) && !req.user.isAdmin) return res.status(403).json({ message: 'Forbidden' });
    const movie = await Movie.findById(req.params.id);
    const oldRating = review.rating;
    await review.remove();
    // adjust movie average and count
    const newCount = Math.max((movie.ratingsCount || 1) - 1, 0);
    if (newCount === 0) {
      movie.averageRating = 0;
      movie.ratingsCount = 0;
    } else {
      const totalPoints = (movie.averageRating * movie.ratingsCount) - oldRating;
      movie.ratingsCount = newCount;
      movie.averageRating = Number((totalPoints / newCount).toFixed(2));
    }
    await movie.save();
    res.json({ message: 'Deleted' });
  } catch (err) { console.error(err); res.status(500).json({ message: 'Server error' }); }
});

module.exports = router;
