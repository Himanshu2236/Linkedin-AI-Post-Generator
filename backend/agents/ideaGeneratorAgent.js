const Groq = require('groq-sdk');
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

async function ideaGeneratorAgent({ topic, niche, keywords, researchData }) {
  const prompt = `You are a LinkedIn content strategist specializing in viral post ideation.

Topic: "${topic}"
Niche: "${niche || 'General professional'}"
Keywords: ${keywords?.length ? keywords.join(', ') : 'None'}

Research Insights:
${researchData.insights.map((i, idx) => `${idx + 1}. ${i}`).join('\n')}

Trends: ${researchData.trends.join(', ')}
Audience: ${researchData.audienceNotes}

Generate 5 distinct LinkedIn post ideas then select the best one.

Respond ONLY with valid JSON:
{
  "ideas": [
    {"id": 1, "title": "Short title", "angle": "The core angle", "hook": "First line that grabs attention", "type": "post type"},
    {"id": 2, "title": "...", "angle": "...", "hook": "...", "type": "..."},
    {"id": 3, "title": "...", "angle": "...", "hook": "...", "type": "..."},
    {"id": 4, "title": "...", "angle": "...", "hook": "...", "type": "..."},
    {"id": 5, "title": "...", "angle": "...", "hook": "...", "type": "..."}
  ],
  "selectedIdeaId": 1,
  "selectedIdea": "Full description of the selected idea",
  "selectionReason": "Why this idea will perform best on LinkedIn"
}`;

  const response = await groq.chat.completions.create({
    model: process.env.GROQ_MODEL || 'llama-3.3-70b-versatile',
    messages: [{ role: 'user', content: prompt }],
    temperature: 0.85,
    response_format: { type: 'json_object' }
  });

  const result = JSON.parse(response.choices[0].message.content);
  console.log('💡 Idea Generator Agent completed');
  return result;
}

module.exports = { ideaGeneratorAgent };