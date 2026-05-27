const express = require('express');
const router  = express.Router();
const auth    = require('../middleware/auth');
const Post    = require('../models/Post');

// GET /api/schedule — Get all scheduled posts
router.get('/', auth, async (req, res, next) => {
  try {
    const posts = await Post.find({
      userId: req.user._id,
      status: 'scheduled'
    }).sort({ scheduledAt: 1 });

    res.json({ posts });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/schedule/:id — Cancel a scheduled post
router.delete('/:id', auth, async (req, res, next) => {
  try {
    const post = await Post.findOneAndUpdate(
      {
        _id:    req.params.id,
        userId: req.user._id,
        status: 'scheduled'
      },
      {
        status:      'draft',
        scheduledAt: null
      },
      { new: true }
    );

    if (!post) {
      return res.status(404).json({ error: 'Scheduled post not found' });
    }

    res.json({ message: 'Schedule cancelled', post });
  } catch (err) {
    next(err);
  }
});

module.exports = router;