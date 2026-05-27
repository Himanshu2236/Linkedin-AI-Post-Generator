require('dotenv').config();
const Groq = require('groq-sdk');

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

async function contentWriterAgent({ topic, niche, researchData, ideaData, tone = 'professional' }) {
  const selectedIdea = ideaData.ideas?.find(i => i.id === ideaData.selectedIdeaId) || {};

  const toneGuide = {
    professional:  'authoritative yet approachable, no slang',
    casual:        'conversational and friendly, like talking to a colleague',
    inspirational: 'motivational and uplifting, emotionally resonant',
    educational:   'informative and structured, teaching-focused',
    storytelling:  'narrative-driven, personal and vulnerable'
  };

  const prompt = `You are an elite LinkedIn ghostwriter who writes posts that get 10k+ impressions.

Topic: "${topic}"
Niche: "${niche || 'General professional'}"
Selected Idea: "${ideaData.selectedIdea}"
Hook to use: "${selectedIdea.hook || ''}"
Tone: ${toneGuide[tone] || toneGuide.professional}

Write a LinkedIn post with this EXACT structure:
1. HOOK: One powerful opening line (max 12 words)
2. STORY: 2-3 sentences with personal angle or surprising insight
3. BULLETS: Exactly 3-4 bullet points with specific actionable value
4. TAKEAWAY: One powerful sentence that crystallizes the main lesson
5. CTA: A compelling question inviting engagement

Rules: 120-200 words total, first person, no corporate speak.

Respond ONLY with valid JSON, nothing else:
{
  "hook": "The single opening line",
  "story": "2-3 sentence paragraph",
  "bulletPoints": ["Point 1", "Point 2", "Point 3"],
  "takeaway": "The one-line takeaway",
  "cta": "The call to action question",
  "fullDraft": "Complete assembled post with all sections together",
  "wordCount": 150
}`;

  const response = await groq.chat.completions.create({
    model: process.env.GROQ_MODEL || 'llama-3.3-70b-versatile',
    messages: [{ role: 'user', content: prompt }],
    temperature: 0.8,
    response_format: { type: 'json_object' }
  });

  const result = JSON.parse(response.choices[0].message.content);
  console.log('✍️ Content Writer Agent completed');
  return result;
}

module.exports = { contentWriterAgent };