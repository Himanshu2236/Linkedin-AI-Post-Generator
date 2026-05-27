const { researchAgent }      = require('../agents/researchAgent');
const { ideaGeneratorAgent } = require('../agents/ideaGeneratorAgent');
const { contentWriterAgent } = require('../agents/contentWriterAgent');
const { optimizerAgent }     = require('../agents/optimizerAgent');

async function generatePost({ topic, niche, keywords, tone = 'professional' }) {
  console.log(`🤖 Starting pipeline for: "${topic}"`);

  // Agent 1
  const researchData = await researchAgent({ topic, niche, keywords });

  // Agent 2
  const ideaData = await ideaGeneratorAgent({ topic, niche, keywords, researchData });

  // Agent 3
  const draftData = await contentWriterAgent({ topic, niche, researchData, ideaData, tone });

  // Agent 4
  const optimizedData = await optimizerAgent({ draftData, topic, niche, keywords });

  return {
    agentOutputs: {
      research:  { insights: researchData.insights, trends: researchData.trends,
                   audienceNotes: researchData.audienceNotes },
      ideas:     { allIdeas: ideaData.ideas, selectedIdea: ideaData.selectedIdea,
                   selectionReason: ideaData.selectionReason },
      draft:     { hook: draftData.hook, story: draftData.story,
                   bulletPoints: draftData.bulletPoints, takeaway: draftData.takeaway,
                   cta: draftData.cta, fullDraft: draftData.fullDraft },
      optimized: { finalPost: optimizedData.finalPost,
                   hashtags: optimizedData.hashtags,
                   emojiCount: optimizedData.emojiCount,
                   wordCount: optimizedData.wordCount,
                   readabilityScore: optimizedData.readabilityScore }
    },
    finalContent:      optimizedData.finalPost || draftData.fullDraft,
    hashtags:          optimizedData.hashtags || [],
    suggestedHashtags: optimizedData.suggestedHashtags || [],
    fullPostWithHashtags: optimizedData.fullPostWithHashtags || ''
  };
}

module.exports = { generatePost };
