const express = require('express');
const { auth } = require('../middlewares/auth');
const User = require('../models/User');
const Movie = require('../models/Movie');
const Watchlist = require('../models/Watchlist');

const router = express.Router();

// GET /api/users/:id - profile (public) + basic review count
router.get('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-passwordHash');
    if (!user) return res.status(404).json({ message: 'Not found' });
    res.json({ user });
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
});

// PUT /api/users/:id - update (auth)
router.put('/:id', auth, async (req, res) => {
  try {
    if (req.user.id !== req.params.id && !req.user.isAdmin) return res.status(403).json({ message: 'Forbidden' });
    const updates = req.body;
    // prevent passwordHash updates via this endpoint
    delete updates.passwordHash;
    const user = await User.findByIdAndUpdate(req.params.id, updates, { new: true }).select('-passwordHash');
    res.json({ user });
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
});

// Watchlist stored in DB using Watchlist model
router.get('/:id/watchlist', auth, async (req, res) => {
  try {
    const uid = req.params.id;
    if (req.user.id !== uid && !req.user.isAdmin) return res.status(403).json({ message: 'Forbidden' });
    const items = await Watchlist.find({ user: uid }).populate('movie').sort({ addedAt: -1 });
    res.json({ watchlist: items.map(i => ({ movie: i.movie, addedAt: i.addedAt })) });
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
});

router.post('/:id/watchlist', auth, async (req, res) => {
  try {
    const uid = req.params.id;
    if (req.user.id !== uid && !req.user.isAdmin) return res.status(403).json({ message: 'Forbidden' });
    const { movieId } = req.body;
    const movie = await Movie.findById(movieId);
    if (!movie) return res.status(404).json({ message: 'Movie not found' });
    // upsert unique
    await Watchlist.updateOne({ user: uid, movie: movieId }, { $setOnInsert: { user: uid, movie: movieId, addedAt: new Date() } }, { upsert: true });
    res.json({ message: 'Added' });
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
});

router.delete('/:id/watchlist/:movieId', auth, async (req, res) => {
  try {
    const uid = req.params.id;
    if (req.user.id !== uid && !req.user.isAdmin) return res.status(403).json({ message: 'Forbidden' });
    const mid = req.params.movieId;
    await Watchlist.deleteOne({ user: uid, movie: mid });
    res.json({ message: 'Removed' });
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
});

module.exports = router;
