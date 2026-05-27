const axios = require('axios');

function getAuthorizationUrl(state) {
  const params = new URLSearchParams({
    response_type: 'code',
    client_id:     process.env.LINKEDIN_CLIENT_ID,
    redirect_uri:  process.env.LINKEDIN_REDIRECT_URI,
    state,
    scope:         'openid profile email w_member_social'
  });
  return `https://www.linkedin.com/oauth/v2/authorization?${params.toString()}`;
}

async function exchangeCodeForTokens(code) {
  const params = new URLSearchParams({
    grant_type:    'authorization_code',
    code,
    redirect_uri:  process.env.LINKEDIN_REDIRECT_URI,
    client_id:     process.env.LINKEDIN_CLIENT_ID,
    client_secret: process.env.LINKEDIN_CLIENT_SECRET
  });
  const r = await axios.post(
    'https://www.linkedin.com/oauth/v2/accessToken',
    params,
    { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
  );
  console.log('LinkedIn token scopes:', r.data.scope);
  return r.data;
}

async function getLinkedInProfile(accessToken) {
  const r = await axios.get('https://api.linkedin.com/v2/userinfo', {
    headers: { Authorization: `Bearer ${accessToken}` }
  });
  return {
    id:             r.data.sub,
    name:           r.data.name || `${r.data.given_name} ${r.data.family_name}`,
    email:          r.data.email,
    profilePicture: r.data.picture || null
  };
}

async function publishToLinkedIn(userId, content, hashtags = []) {
  // Import User here to avoid circular dependency
  const User = require('../models/User');

  const user = await User.findById(userId)
    .select('+linkedinTokens.accessToken +linkedinTokens.expiresAt');

  if (!user)                             throw new Error('User not found');
  if (!user.linkedinConnected)           throw new Error('LinkedIn not connected');
  if (!user.linkedinTokens?.accessToken) throw new Error('Token missing. Please reconnect LinkedIn.');

  if (user.linkedinTokens.expiresAt && new Date() > new Date(user.linkedinTokens.expiresAt)) {
    await User.findByIdAndUpdate(userId, { linkedinConnected: false });
    throw new Error('Token expired. Please reconnect LinkedIn.');
  }

  const token = user.linkedinTokens.accessToken;
  const fullContent = hashtags.length > 0
    ? `${content}\n\n${hashtags.join(' ')}`
    : content;

  // Get person URN
  const profileRes = await axios.get('https://api.linkedin.com/v2/userinfo', {
    headers: { Authorization: `Bearer ${token}` }
  });
  const personUrn = `urn:li:person:${profileRes.data.sub}`;
  console.log('Posting as:', personUrn);

  // Try new Posts API 2024
  try {
    console.log('Trying Posts API 2024...');
    const r = await axios.post(
      'https://api.linkedin.com/rest/posts',
      {
        author:         personUrn,
        commentary:     fullContent,
        visibility:     'PUBLIC',
        distribution: {
          feedDistribution:               'MAIN_FEED',
          targetEntities:                 [],
          thirdPartyDistributionChannels: []
        },
        lifecycleState:            'PUBLISHED',
        isReshareDisabledByAuthor: false
      },
      {
        headers: {
          Authorization:               `Bearer ${token}`,
          'Content-Type':              'application/json',
          'LinkedIn-Version':          '202401',
          'X-Restli-Protocol-Version': '2.0.0'
        }
      }
    );
    await User.findByIdAndUpdate(userId, { $inc: { postsPublished: 1 } });
    console.log('✅ SUCCESS via Posts API 2024');
    return r.headers['x-restli-id'] || 'published';

  } catch (e1) {
    console.log('Posts API 2024 failed:', e1.response?.status, JSON.stringify(e1.response?.data));

    // Try legacy UGC Posts API
    try {
      console.log('Trying UGC Posts API...');
      const r = await axios.post(
        'https://api.linkedin.com/v2/ugcPosts',
        {
          author:         personUrn,
          lifecycleState: 'PUBLISHED',
          specificContent: {
            'com.linkedin.ugc.ShareContent': {
              shareCommentary:    { text: fullContent },
              shareMediaCategory: 'NONE'
            }
          },
          visibility: {
            'com.linkedin.ugc.MemberNetworkVisibility': 'PUBLIC'
          }
        },
        {
          headers: {
            Authorization:               `Bearer ${token}`,
            'Content-Type':              'application/json',
            'X-Restli-Protocol-Version': '2.0.0'
          }
        }
      );
      await User.findByIdAndUpdate(userId, { $inc: { postsPublished: 1 } });
      console.log('✅ SUCCESS via UGC Posts API');
      return r.data?.id || r.headers['x-restli-id'] || 'published';

    } catch (e2) {
      console.log('UGC API failed:', e2.response?.status, JSON.stringify(e2.response?.data));
      const s = e2.response?.status;
      if (s === 401) throw new Error('LinkedIn token rejected. Please disconnect and reconnect.');
      if (s === 403) throw new Error('Permission denied. w_member_social scope missing.');
      if (s === 422) throw new Error('Post content rejected by LinkedIn.');
      throw new Error(`LinkedIn error ${s}: ${e2.response?.data?.message || e2.message}`);
    }
  }
}

module.exports = {
  getAuthorizationUrl,
  exchangeCodeForTokens,
  getLinkedInProfile,
  publishToLinkedIn
};