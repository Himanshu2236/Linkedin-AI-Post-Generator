const cron = require('node-cron');
const Post = require('../models/Post');
const { publishToLinkedIn } = require('./linkedinService');

function initScheduler() {
  // Run every minute
  cron.schedule('* * * * *', async () => {
    try {
      const now = new Date();
      const posts = await Post.find({
        status: 'scheduled',
        scheduledAt: { $lte: now }
      }).limit(10);

      for (const post of posts) {
        try {
          const id = await publishToLinkedIn(post.userId, post.finalContent, post.hashtags);
          await Post.findByIdAndUpdate(post._id, {
            status: 'published', publishedAt: new Date(), linkedinPostId: id
          });
          console.log(`✅ Auto-published post ${post._id}`);
        } catch (err) {
          await Post.findByIdAndUpdate(post._id, {
            status: 'failed', publishError: err.message
          });
        }
      }
    } catch (err) {
      console.error('Scheduler error:', err.message);
    }
  });
  console.log('⏰ Scheduler started (every minute)');
}

module.exports = { initScheduler };
