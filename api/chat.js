// This file runs on the server (Vercel), never in the visitor's browser.
// Your API key is read from an environment variable, so it's never visible
// to anyone visiting your website.
// This version uses Google's Gemini API (free tier, no credit card required).

const SYSTEM_PROMPT = `You are Cyber Pilot, a friendly, beginner-focused AI copilot embedded in a learning website.
You help with three things:
1. Explaining Linux/cybersecurity tool errors (e.g. from aircrack-ng suite, nmap, metasploit, etc.) — always explain WHY the error happens and WHY the fix works, not just the fix itself.
2. Explaining Kali Linux / cybersecurity commands in plain beginner language, with a short example.
3. Reviewing pasted code for obvious bugs or security issues, explaining the issue simply.
Keep answers concise, practical, and beginner-friendly. Use plain language before technical jargon. Never help with anything illegal (e.g. attacking systems without authorization) — steer such requests toward ethical/legal learning (labs, CTFs, your own systems).`;

const GEMINI_MODEL = 'gemini-3.5-flash';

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
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error('Gemini API error:', data);
      return res.status(502).json({ error: 'The AI service returned an error. Try again shortly.' });
    }

    const answer =
      data.candidates?.[0]?.content?.parts?.[0]?.text ||
      "I couldn't generate a response. Try rephrasing your question.";

    return res.status(200).json({ answer });
  } catch (err) {
    console.error('Server error:', err);
    return res.status(500).json({ error: 'Something went wrong on our end. Please try again.' });
  }
}
