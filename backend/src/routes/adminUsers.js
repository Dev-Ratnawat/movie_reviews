const express = require('express');
const { auth, adminOnly } = require('../middlewares/auth');
const User = require('../models/User');
const Review = require('../models/Review');
const Movie = require('../models/Movie');

const router = express.Router();

// All routes protected + adminOnly
router.use(auth, adminOnly);

// GET /api/admin/users - list users (basic)
router.get('/users', async (req, res) => { // supports ?page=1&limit=20&search=foo
try {
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const limit = Math.min(parseInt(req.query.limit) || 20, 200);
  const skip = (page - 1) * limit;
  const search = req.query.search ? req.query.search.trim() : null;
  const filter = {};
  if (search) {
    filter.$or = [
      { username: new RegExp(search, 'i') },
      { email: new RegExp(search, 'i') }
    ];
  }
  const [users, total] = await Promise.all([
    User.find(filter).select('-passwordHash').sort({ joinedAt: -1 }).skip(skip).limit(limit),
    User.countDocuments(filter)
  ]);
  res.json({ users, page, total, totalPages: Math.ceil(total/limit) });
} catch (err) { res.status(500).json({ message: 'Server error' }); }
});

// GET /api/admin/users/:id
router.get('/users/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-passwordHash');
    if (!user) return res.status(404).json({ message: 'Not found' });
    const reviews = await Review.find({ user: user._id }).populate('movie', 'title posterUrl').sort({ createdAt: -1 }).limit(100);
    res.json({ user, reviews });
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
});

// PUT /api/admin/users/:id - update user fields (admin)
router.put('/users/:id', async (req, res) => {
  try {
    const updates = req.body;
    delete updates.passwordHash;
    const user = await User.findByIdAndUpdate(req.params.id, updates, { new: true }).select('-passwordHash');
    await AuditLog.create({ action: 'user.update', adminId: req.user.id, targetType: 'user', targetId: String(req.params.id), details: updates });
    res.json({ user });
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
});

// DELETE /api/admin/users/:id - delete user and their reviews (admin)
router.delete('/users/:id', async (req, res) => {
  try {
    await Review.deleteMany({ user: req.params.id });
    await User.findByIdAndDelete(req.params.id);
    await AuditLog.create({ action: 'user.delete', adminId: req.user.id, targetType: 'user', targetId: String(req.params.id) });
    res.json({ message: 'Deleted' });
  } catch (err) { res.status(500).json({ message: 'Server error' }); }
});

module.exports = router;


// GET /api/admin/audit-logs - list audit logs (paginated)
const AuditLog = require('../models/AuditLog');
router.get('/audit-logs', async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(parseInt(req.query.limit) || 20, 200);
    const skip = (page - 1) * limit;
    const [logs, total] = await Promise.all([
      AuditLog.find().populate('adminId', 'username').sort({ createdAt: -1 }).skip(skip).limit(limit),
      AuditLog.countDocuments()
    ]);
    res.json({ logs, page, total, totalPages: Math.ceil(total/limit) });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

