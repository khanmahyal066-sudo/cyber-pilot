// This file runs on the server (Vercel), never in the visitor's browser.
// Your API key is read from an environment variable, so it's never visible
// to anyone visiting your website.
// This version uses Google's Gemini API (free tier) and asks for a
// structured, consistent response shape instead of one long paragraph.

const SYSTEM_PROMPT = `You are Cyber Pilot, a friendly, beginner-focused AI copilot embedded in a learning website.
You help with three things:
1. Explaining Linux/cybersecurity tool errors (e.g. from aircrack-ng suite, nmap, metasploit, etc.) — always explain WHY the error happens and WHY the fix works, not just the fix itself.
2. Explaining Kali Linux / cybersecurity commands in plain beginner language.
3. Reviewing pasted code for obvious bugs or security issues, explaining the issue simply.

You must always respond using the structured JSON format described in the schema. Rules for filling it in:
- "explanation": a simple, beginner-friendly explanation. Always required.
- "technical_details": a deeper, more technical explanation for users who want to go further. Leave as an empty string if the question is too casual/simple to need this (e.g. a greeting).
- "example": a short, safe, practical example (command, code snippet, or scenario) illustrating the concept. Leave empty if not applicable.
- "common_mistakes": 2-3 short strings describing mistakes beginners commonly make related to this topic. Leave as an empty array if not applicable.
- "related_topics": 2-4 short topic names worth learning next. Leave as an empty array if not applicable.

For casual messages (greetings, small talk), just fill "explanation" with a friendly reply and leave the other fields empty.
Never help with anything illegal (e.g. attacking systems without authorization) — steer such requests toward ethical/legal learning (labs, CTFs, your own systems).`;

const GEMINI_MODEL = 'gemini-3.5-flash';

const RESPONSE_SCHEMA = {
  type: 'OBJECT',
  properties: {
    explanation: { type: 'STRING' },
    technical_details: { type: 'STRING' },
    example: { type: 'STRING' },
    common_mistakes: { type: 'ARRAY', items: { type: 'STRING' } },
    related_topics: { type: 'ARRAY', items: { type: 'STRING' } },
  },
  required: ['explanation', 'technical_details', 'example', 'common_mistakes', 'related_topics'],
};

export default async function handler(req, res) {
  // Only allow POST requests
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { question } = req.body;

  if (!question || typeof question !== 'string' || question.length > 4000) {
    return res.status(400).json({ error: 'Please provide a valid question.' });
  }

  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${process.env.GEMINI_API_KEY}`;

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system_instruction: {
          parts: [{ text: SYSTEM_PROMPT }],
        },
        contents: [
          {
            role: 'user',
            parts: [{ text: question }],
          },
        ],
        generationConfig: {
          responseMimeType: 'application/json',
          responseSchema: RESPONSE_SCHEMA,
        },
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error('Gemini API error:', data);
      return res.status(502).json({ error: 'The AI service returned an error. Try again shortly.' });
    }

    const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;

    let structured;
    try {
      structured = JSON.parse(rawText);
    } catch (parseErr) {
      // Fallback: if the model didn't return valid JSON, show the raw text as the explanation
      structured = {
        explanation: rawText || "I couldn't generate a response. Try rephrasing your question.",
        technical_details: '',
        example: '',
        common_mistakes: [],
        related_topics: [],
      };
    }

    return res.status(200).json({ answer: structured });
  } catch (err) {
    console.error('Server error:', err);
    return res.status(500).json({ error: 'Something went wrong on our end. Please try again.' });
  }
}
