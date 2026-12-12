const config = require('../config');
const { validateClaims, contentText } = require('./claims');

class AIError extends Error {
  constructor(msg, status = 502) { super(msg); this.status = status; }
}

function buildPrompt(i, avoid = []) {
  return `You are a social media copywriter. Write ONE post for ${i.platforms.join(' and ')}.
Business: ${i.businessName || 'N/A'}
Business details: ${i.businessDetails}
Topic: ${i.topic}
Target audience: ${i.audience}
Tone: ${i.tone}
${i.feedback ? `Extra instruction from user: ${i.feedback}\n` : ''}
Rules:
- Do NOT make unsupported claims: no guarantees, no "#1/best in", no medical cures, no "risk-free", no fake statistics or earnings promises.
- Only use facts present in the business details.
${avoid.length ? `- Your previous draft contained these risky phrases, remove them: ${avoid.join(', ')}\n` : ''}- Caption under 280 characters, may use 1-2 emojis.
- 5 to 8 relevant hashtags (each starting with #).
- One clear call-to-action (CTA) sentence.
Return ONLY JSON: {"caption": string, "hashtags": string[], "cta": string}`;
}

async function callGemini(prompt) {
  if (!config.geminiKey) throw new AIError('GEMINI_API_KEY is not configured', 500);
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${config.geminiModel}:generateContent`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': config.geminiKey },
    body: JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: 'application/json', temperature: 0.8 },
    }),
  });
  if (!res.ok) {
    const t = await res.text();
    throw new AIError(`Gemini API error ${res.status}: ${t.slice(0, 200)}`);
  }
  const data = await res.json();
  const text = data?.candidates?.[0]?.content?.parts?.map((p) => p.text).join('') || '';
  return text;
}

function parseOutput(text) {
  let obj;
  try { obj = JSON.parse(text.replace(/```json|```/g, '').trim()); }
  catch { throw new AIError('AI returned invalid JSON, please regenerate'); }
  const hashtags = (Array.isArray(obj.hashtags) ? obj.hashtags : [])
    .map((h) => String(h).trim()).filter(Boolean)
    .map((h) => (h.startsWith('#') ? h : `#${h}`)).slice(0, 10);
  if (!obj.caption) throw new AIError('AI returned empty caption, please regenerate');
  return { caption: String(obj.caption).trim(), hashtags, cta: String(obj.cta || '').trim() };
}

// Generates content; if claim validator flags it, auto-retries once with the flagged phrases.
async function generateContent(input, caller = callGemini) {
  let out = parseOutput(await caller(buildPrompt(input)));
  let warnings = validateClaims(contentText(out));
  let autoFixed = false;
  if (warnings.length) {
    const retry = parseOutput(await caller(buildPrompt(input, warnings.map((w) => w.phrase))));
    const retryWarnings = validateClaims(contentText(retry));
    if (retryWarnings.length <= warnings.length) { out = retry; warnings = retryWarnings; autoFixed = true; }
  }
  return { ...out, claimWarnings: warnings, autoFixed };
}

module.exports = { generateContent, buildPrompt, parseOutput };
