require('dotenv').config();
const Groq = require('groq-sdk');

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

async function researchAgent({ topic, niche, keywords }) {
  const prompt = `You are a LinkedIn content research specialist. Analyze this topic for creating a viral LinkedIn post.

Topic: "${topic}"
Niche: "${niche || 'General professional'}"
Keywords: ${keywords?.length ? keywords.join(', ') : 'None provided'}

Respond ONLY with valid JSON in this exact format, nothing else:
{
  "insights": ["insight 1", "insight 2", "insight 3", "insight 4", "insight 5"],
  "trends": ["trend 1", "trend 2", "trend 3"],
  "audienceNotes": "Brief description of who cares about this and why",
  "contentAngles": ["angle 1", "angle 2", "angle 3"],
  "emotionalTriggers": ["trigger 1", "trigger 2"]
}`;

  const response = await groq.chat.completions.create({
    model: process.env.GROQ_MODEL || 'llama-3.3-70b-versatile',
    messages: [{ role: 'user', content: prompt }],
    temperature: 0.7,
    response_format: { type: 'json_object' }
  });

  const result = JSON.parse(response.choices[0].message.content);
  console.log('🔬 Research Agent completed');
  return result;
}

module.exports = { researchAgent };