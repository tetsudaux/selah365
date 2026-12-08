import type { SessionPlan } from '../types';
import { ERA_BY_ID } from '../data/eras';
import { formatSessionSummaryEn, formatSessionSummaryEs } from '../data/scheduleEngine';

/**
 * Generates a structured, copy-ready prompt so users can unlock beginner-friendly,
 * Head + Heart English study guides for Sessions 11–260 using any AI assistant
 * or directly via an optional Gemini API key in Settings.
 */
export function buildStudyGuidePrompt(session: SessionPlan): string {
  const era = ERA_BY_ID[session.eraId];
  const passagesEn = formatSessionSummaryEn(session);
  const passagesEs = formatSessionSummaryEs(session);

  return `You are creating a calm, beginner-friendly English Bible study guide for Selah365 (Active Bilingual Immersion: English study guide + Spanish Reina-Valera 1960 reading).

Session: Week ${session.weekNumber}, Session ${session.sessionNumber} of 260
Historical Era: Era ${era.number} — ${era.title} (${era.timeframe})
Passages (English): ${passagesEn}
Passages (Spanish RVR60): ${passagesEs}

Please respond in clean markdown with these 6 concise sections (max 450 words total, warm editorial tone):
1. **Where We Are in the Big Story** (2 crisp sentences situating today's OT and NT passages)
2. **Literary Lens** (1 beginner-friendly reading tip for this genre)
3. **2 Things to Watch For While Reading** (2 concrete clues in the chapters)
4. **Bilingual Bridge (Spanish RVR60 → English)** (3 key or archaic Spanish words/phrases from today's RVR60 chapters with modern English meaning and brief context)
5. **Head Check** (1 short multiple-choice comprehension question with the answer explained)
6. **Heart Reflection** (1 gentle journaling question connecting the passage to everyday life)`;
}

export async function generateStudyGuideWithGemini(
  apiKey: string,
  session: SessionPlan
): Promise<string> {
  const cleanKey = apiKey.trim();
  if (!cleanKey) {
    throw new Error('Please add your Gemini API key in Settings first.');
  }

  const prompt = buildStudyGuidePrompt(session);
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(
    cleanKey
  )}`;

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.6,
        maxOutputTokens: 900,
      },
    }),
  });

  if (!response.ok) {
    if (response.status === 400 || response.status === 401 || response.status === 403) {
      throw new Error('Gemini API key appears invalid or unauthorized.');
    }
    throw new Error(`Gemini API request failed (${response.status}).`);
  }

  const data = (await response.json()) as {
    candidates?: Array<{
      content?: { parts?: Array<{ text?: string }> };
    }>;
  };

  const text = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
  if (!text) {
    throw new Error('Gemini returned an empty response.');
  }

  return text;
}
