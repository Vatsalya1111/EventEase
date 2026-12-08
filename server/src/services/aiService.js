import { GoogleGenAI } from '@google/genai';
import { config } from '../config/env.js';

const MODELS = ['gemini-2.5-flash', 'gemini-2.5-flash-lite', 'gemini-3.8-flash'];
const REQUEST_TIMEOUT_MS = 15000;

const withTimeout = (promise, ms) =>
  Promise.race([
    promise,
    new Promise((_, reject) => {
      setTimeout(() => {
        const err = new Error('AI request timed out');
        err.statusCode = 503;
        reject(err);
      }, ms);
    }),
  ]);

const isUnavailableError = (error) => {
  const msg = error?.message || '';
  return (
    error?.status === 503 ||
    error?.statusCode === 503 ||
    msg.includes('503') ||
    msg.includes('UNAVAILABLE') ||
    msg.includes('high demand') ||
    msg.includes('timed out')
  );
};

const generateWithFallback = async (aiClient, prompt) => {
  let lastError;

  for (const model of MODELS) {
    try {
      const response = await withTimeout(
        aiClient.models.generateContent({
          model,
          contents: prompt,
        }),
        REQUEST_TIMEOUT_MS
      );
      return response;
    } catch (error) {
      lastError = error;
      if (!isUnavailableError(error)) {
        throw error;
      }
    }
  }

  throw lastError;
};

export const generateEventDescription = async ({
  title,
  category,
  targetAudience = 'College students and faculty',
  eventDate,
  venue,
  keyActivities = '',
  tone = 'Professional & Engaging',
}) => {
  // 1. Guard check for missing API key
  if (!config.GEMINI_API_KEY || config.GEMINI_API_KEY.trim() === '') {
    const error = new Error(
      'Gemini API key is not configured. Please set GEMINI_API_KEY in your server/.env file. You can obtain a free API key at https://aistudio.google.com/app/apikey.'
    );
    error.code = 'AI_KEY_MISSING';
    error.statusCode = 503;
    throw error;
  }

  // 2. Build structured prompt
  const formattedDate = eventDate ? new Date(eventDate).toDateString() : 'To be announced';
  const prompt = `You are an expert college event marketing specialist and content writer.
Generate an engaging, professional, and well-structured event description for a college campus event.

Event Details:
- Title: ${title}
- Category: ${category}
- Target Audience: ${targetAudience}
- Date: ${formattedDate}
- Venue: ${venue || 'Campus Auditorium / Labs'}
- Key Highlights & Activities: ${keyActivities || 'Keynote speeches, interactive workshops, hands-on challenges, networking'}
- Desired Writing Tone: ${tone}

Requirements:
1. Provide a captivating 1-2 sentence hook / tagline at the beginning.
2. Provide a 2-paragraph overview describing what the event is and why students should participate.
3. Include bullet points for "Key Highlights & What You Will Gain".
4. Include a concise "Event Logistics & Eligibility" section.
5. End with an energetic Call-To-Action urging students to register now on EventEase AI before seats fill up.
6. Format cleanly with markdown headings and bullet points. Do not include markdown code block backticks around the whole text.`;

  try {
    const aiClient = new GoogleGenAI({ apiKey: config.GEMINI_API_KEY });
    
    const response = await generateWithFallback(aiClient, prompt);

    const generatedText = response?.text;

    if (!generatedText || typeof generatedText !== 'string') {
      throw new Error('AI provider returned an empty response. Please try again.');
    }

    return generatedText.trim();
  } catch (error) {
    console.error('[AI Service] Gemini API call failed:', error.message);

    // Provide friendly, actionable diagnostics
    if (error.message?.includes('API_KEY_INVALID') || error.message?.includes('API key not valid')) {
      if (isUnavailableError(error)) {
      const err = new Error(
        'Gemini AI models are temporarily experiencing high demand. Please try again in a few moments.'
      );
      err.statusCode = 503;
      throw err;
    }

    const err = new Error(
        'The configured Gemini API key is invalid or expired. Please check GEMINI_API_KEY in server/.env.'
      );
      err.statusCode = 401;
      throw err;
    }

    if (error.message?.includes('RESOURCE_EXHAUSTED') || error.message?.includes('quota')) {
      if (isUnavailableError(error)) {
      const err = new Error(
        'Gemini AI models are temporarily experiencing high demand. Please try again in a few moments.'
      );
      err.statusCode = 503;
      throw err;
    }

    const err = new Error(
        'Gemini API rate limit or quota exceeded. Please wait a minute and retry, or check your API quota.'
      );
      err.statusCode = 429;
      throw err;
    }

    if (isUnavailableError(error)) {
      const err = new Error(
        'Gemini AI models are temporarily experiencing high demand. Please try again in a few moments.'
      );
      err.statusCode = 503;
      throw err;
    }

    const err = new Error(
      `Failed to generate event description: ${error.message || 'Unknown provider error'}`
    );
    err.statusCode = 502;
    throw err;
  }
};
