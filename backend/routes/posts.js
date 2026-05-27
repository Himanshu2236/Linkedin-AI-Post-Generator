require('dotenv').config();
const express            = require('express');
const router             = express.Router();
const auth               = require('../middleware/auth');
const Post               = require('../models/Post');
const User               = require('../models/User');
const axios              = require('axios');
const { generatePost }   = require('../services/postOrchestrator');
const { publishToLinkedIn } = require('../services/linkedinService');

// POST /api/posts/generate
router.post('/generate', auth, async (req, res) => {
  try {
    const { topic, niche, keywords, tone } = req.body;

    if (!topic || !topic.trim()) {
      return res.status(400).json({ error: 'Topic is required' });
    }

    const kw = Array.isArray(keywords)
      ? keywords
      : (keywords ? keywords.split(',').map(k => k.trim()).filter(Boolean) : []);

    const result = await generatePost({
      topic:    topic.trim(),
      niche:    niche?.trim() || '',
      keywords: kw,
      tone:     tone || 'professional'
    });

    const post = new Post({
      userId:           req.user._id,
      topic:            topic.trim(),
      niche:            niche?.trim() || '',
      keywords:         kw,
      agentOutputs:     result.agentOutputs,
      finalContent:     result.finalContent,
      hashtags:         result.hashtags,
      suggestedHashtags: result.suggestedHashtags,
      status:           'draft',
      tone:             tone || 'professional'
    });

    await post.save();
    await User.findByIdAndUpdate(req.user._id, { $inc: { postsGenerated: 1 } });

    res.status(201).json({ post });

  } catch (err) {
    console.error('Generate error:', err.message);
    res.status(500).json({ error: err.message || 'Generation failed' });
  }
});

// POST /api/posts/:id/publish
router.post('/:id/publish', auth, async (req, res) => {
  try {
    const post = await Post.findOne({
      _id:    req.params.id,
      userId: req.user._id
    });

    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    if (!req.user.linkedinConnected) {
      return res.status(400).json({
        error:    'LinkedIn not connected',
        fallback: true,
        content:  post.finalContent,
        hashtags: post.hashtags || []
      });
    }

    // Get user with token
    const user = await User.findById(req.user._id)
      .select('+linkedinTokens.accessToken +linkedinTokens.expiresAt');

    if (!user.linkedinTokens || !user.linkedinTokens.accessToken) {
      return res.status(400).json({
        error:    'LinkedIn token missing. Please reconnect LinkedIn.',
        fallback: true,
        content:  post.finalContent,
        hashtags: post.hashtags || []
      });
    }

    // Test if token is valid
    try {
      await axios.get('https://api.linkedin.com/v2/userinfo', {
        headers: { Authorization: `Bearer ${user.linkedinTokens.accessToken}` }
      });
    } catch (tokenErr) {
      const status = tokenErr.response?.status;
      return res.status(400).json({
        error:    status === 401
          ? 'LinkedIn token expired or invalid. Please disconnect and reconnect LinkedIn.'
          : 'LinkedIn token test failed. Share on LinkedIn product may not be approved yet.',
        fallback: true,
        content:  post.finalContent,
        hashtags: post.hashtags || []
      });
    }

    // Publish
    const linkedinPostId = await publishToLinkedIn(
      req.user._id,
      post.finalContent,
      post.hashtags || []
    );

    const updated = await Post.findByIdAndUpdate(
      post._id,
      { status: 'published', publishedAt: new Date(), linkedinPostId },
      { new: true }
    );

    res.json({ message: 'Published to LinkedIn!', post: updated });

  } catch (err) {
    console.error('Publish error:', err.message);

    const post = await Post.findOne({
      _id:    req.params.id,
      userId: req.user._id
    }).catch(() => null);

    res.status(400).json({
      error:    err.message || 'LinkedIn API error',
      fallback: true,
      content:  post?.finalContent || '',
      hashtags: post?.hashtags     || []
    });
  }
});

// POST /api/posts/:id/regenerate
router.post('/:id/regenerate', auth, async (req, res) => {
  try {
    const post = await Post.findOne({ _id: req.params.id, userId: req.user._id });
    if (!post) return res.status(404).json({ error: 'Post not found' });

    const result = await generatePost({
      topic:    post.topic,
      niche:    post.niche,
      keywords: post.keywords,
      tone:     post.tone
    });

    const updated = await Post.findByIdAndUpdate(
      post._id,
      {
        agentOutputs:  result.agentOutputs,
        finalContent:  result.finalContent,
        hashtags:      result.hashtags,
        status:        'draft',
        $inc:          { regeneratedCount: 1 }
      },
      { new: true }
    );

    res.json({ post: updated });

  } catch (err) {
    console.error('Regenerate error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// POST /api/posts/:id/schedule
router.post('/:id/schedule', auth, async (req, res) => {
  try {
    const { scheduledAt } = req.body;

    if (!scheduledAt) {
      return res.status(400).json({ error: 'scheduledAt is required' });
    }

    if (new Date(scheduledAt) <= new Date()) {
      return res.status(400).json({ error: 'Scheduled time must be in the future' });
    }

    const post = await Post.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { status: 'scheduled', scheduledAt: new Date(scheduledAt) },
      { new: true }
    );

    if (!post) return res.status(404).json({ error: 'Post not found' });

    res.json({ message: 'Post scheduled!', post });

  } catch (err) {
    console.error('Schedule error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// GET /api/posts
router.get('/', auth, async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const filter = { userId: req.user._id };
    if (status) filter.status = status;

    const [posts, total] = await Promise.all([
      Post.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(parseInt(limit))
        .select('-agentOutputs'),
      Post.countDocuments(filter)
    ]);

    res.json({ posts, total });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/posts/:id
router.get('/:id', auth, async (req, res) => {
  try {
    const post = await Post.findOne({ _id: req.params.id, userId: req.user._id });
    if (!post) return res.status(404).json({ error: 'Post not found' });
    res.json({ post });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/posts/:id
router.delete('/:id', auth, async (req, res) => {
  try {
    await Post.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    res.json({ message: 'Post deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/posts/:id/content
router.put('/:id/content', auth, async (req, res) => {
  try {
    const { finalContent, hashtags } = req.body;
    const post = await Post.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { finalContent, hashtags },
      { new: true }
    );
    if (!post) return res.status(404).json({ error: 'Post not found' });
    res.json({ post });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;