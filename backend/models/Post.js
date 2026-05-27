const mongoose = require('mongoose');

const postSchema = new mongoose.Schema({
  userId:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  topic:    { type: String, required: true },
  niche:    { type: String, default: '' },
  keywords: [{ type: String }],

  agentOutputs: {
    research:  { insights: [String], trends: [String], audienceNotes: String },
    ideas:     { allIdeas: [Object], selectedIdea: String, selectionReason: String },
    draft:     { hook: String, story: String, bulletPoints: [String],
                 takeaway: String, cta: String, fullDraft: String },
    optimized: { finalPost: String, hashtags: [String],
                 emojiCount: Number, wordCount: Number, readabilityScore: String }
  },

  finalContent:      { type: String, required: true },
  hashtags:          [{ type: String }],
  suggestedHashtags: [{ type: String }],

  status:        { type: String, enum: ['draft','scheduled','published','failed'],
                   default: 'draft', index: true },
  scheduledAt:   { type: Date, index: true },
  publishedAt:   Date,
  linkedinPostId: String,
  publishError:  String,
  regeneratedCount: { type: Number, default: 0 },
  tone: { type: String, default: 'professional' }
}, { timestamps: true });

postSchema.index({ status: 1, scheduledAt: 1 });
module.exports = mongoose.model('Post', postSchema);
