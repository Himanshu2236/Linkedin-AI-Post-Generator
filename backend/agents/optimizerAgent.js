const Groq = require('groq-sdk');
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

async function optimizerAgent({ draftData, topic, niche, keywords }) {
  const prompt = `You are a LinkedIn optimization specialist.

Original Draft:
"""
${draftData.fullDraft}
"""

Topic: "${topic}"
Niche: "${niche || 'General'}"
Keywords: ${keywords?.length ? keywords.join(', ') : 'None'}

OPTIMIZATION TASKS:
1. READABILITY: Improve sentence flow, break long sentences
2. EMOJIS: Add 3-5 strategic emojis that feel natural
3. FORMATTING: Single line breaks between sections, use → for bullet points
4. HASHTAGS: Generate 5-8 relevant hashtags mixing broad and niche

Respond ONLY with valid JSON:
{
  "finalPost": "The fully optimized post text without hashtags",
  "hashtags": ["#hashtag1", "#hashtag2", "#hashtag3", "#hashtag4", "#hashtag5"],
  "suggestedHashtags": ["#extra1", "#extra2"],
  "emojiCount": 4,
  "wordCount": 165,
  "readabilityScore": "Excellent",
  "optimizationNotes": "What was improved",
  "fullPostWithHashtags": "Complete post with hashtags at bottom"
}`;

  const response = await groq.chat.completions.create({
    model: process.env.GROQ_MODEL || 'llama-3.3-70b-versatile',
    messages: [{ role: 'user', content: prompt }],
    temperature: 0.7,
    response_format: { type: 'json_object' }
  });

  const result = JSON.parse(response.choices[0].message.content);
  console.log('⚡ Optimizer Agent completed');
  return result;
}

module.exports = { optimizerAgent };