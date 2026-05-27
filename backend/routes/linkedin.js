require('dotenv').config();
const express = require('express');
const router  = express.Router();
const crypto  = require('crypto');
const axios   = require('axios');
const auth    = require('../middleware/auth');
const User    = require('../models/User');

// Import these here — NOT from a file that imports User to avoid circular deps
const {
  getAuthorizationUrl,
  exchangeCodeForTokens,
  getLinkedInProfile
} = require('../services/linkedinService');

const stateStore = new Map();

// GET /api/linkedin/auth
router.get('/auth', auth, (req, res) => {
  const state = crypto.randomBytes(32).toString('hex');
  stateStore.set(state, {
    userId:    req.user._id.toString(),
    createdAt: Date.now()
  });
  for (const [k, v] of stateStore.entries()) {
    if (Date.now() - v.createdAt > 600000) stateStore.delete(k);
  }
  res.json({ authUrl: getAuthorizationUrl(state) });
});

// GET /api/linkedin/callback
router.get('/callback', async (req, res) => {
  try {
    const { code, state, error } = req.query;
    if (error || !state || !stateStore.has(state)) {
      return res.redirect(`${process.env.FRONTEND_URL}/dashboard?linkedin_error=true`);
    }
    const { userId } = stateStore.get(state);
    stateStore.delete(state);

    const tokens  = await exchangeCodeForTokens(code);
    const profile = await getLinkedInProfile(tokens.access_token);

    await User.findByIdAndUpdate(userId, {
      linkedinConnected:            true,
      linkedinProfile: {
        id:             profile.id,
        name:           profile.name,
        profilePicture: profile.profilePicture || ''
      },
      'linkedinTokens.accessToken': tokens.access_token,
      'linkedinTokens.expiresAt':   new Date(Date.now() + (tokens.expires_in || 5184000) * 1000)
    });

    res.redirect(`${process.env.FRONTEND_URL}/dashboard?linkedin_connected=true`);
  } catch (err) {
    console.error('Callback error:', err.message);
    res.redirect(`${process.env.FRONTEND_URL}/dashboard?linkedin_error=true`);
  }
});

// DELETE /api/linkedin/disconnect
router.delete('/disconnect', auth, async (req, res) => {
  try {
    await User.findByIdAndUpdate(req.user._id, {
      linkedinConnected:            false,
      linkedinProfile:              {},
      'linkedinTokens.accessToken': null,
      'linkedinTokens.expiresAt':   null
    });
    res.json({ message: 'LinkedIn disconnected' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/linkedin/status
router.get('/status', auth, (req, res) => {
  res.json({
    connected: req.user.linkedinConnected,
    profile:   req.user.linkedinProfile
  });
});

// GET /api/linkedin/reset
router.get('/reset', auth, async (req, res) => {
  try {
    await User.findByIdAndUpdate(req.user._id, {
      linkedinConnected:            false,
      linkedinProfile:              {},
      'linkedinTokens.accessToken': null,
      'linkedinTokens.expiresAt':   null
    });
    res.json({ message: 'LinkedIn tokens cleared. Please reconnect.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/linkedin/check-scope
router.get('/check-scope', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .select('+linkedinTokens.accessToken');

    if (!user.linkedinTokens?.accessToken) {
      return res.json({ error: 'No token found' });
    }

    const params = new URLSearchParams({
      token:         user.linkedinTokens.accessToken,
      client_id:     process.env.LINKEDIN_CLIENT_ID,
      client_secret: process.env.LINKEDIN_CLIENT_SECRET
    });

    const r = await axios.post(
      'https://www.linkedin.com/oauth/v2/introspectToken',
      params,
      { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
    );

    res.json({
      active:       r.data.active,
      scope:        r.data.scope,
      hasPostScope: r.data.scope?.includes('w_member_social'),
      expiresAt:    r.data.expires_at ? new Date(r.data.expires_at * 1000) : null
    });
  } catch (err) {
    res.json({ error: err.message, detail: err.response?.data });
  }
});

module.exports = router;