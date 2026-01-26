/**
 * AI Client
 * Abstracts calls to different AI providers (OpenAI, Gemini, Claude)
 * Default: Gemini
 */

import { GoogleGenerativeAI } from '@google/generative-ai';

const provider = process.env.DEFAULT_AI_PROVIDER || 'gemini';

export async function callAI(prompt: string): Promise<string> {
  switch (provider.toLowerCase()) {
    case 'openai':
      return callOpenAI(prompt);
    case 'gemini':
      return callGemini(prompt);
    case 'claude':
      return callClaude(prompt);
    default:
      return callGemini(prompt);
  }
}

async function callGemini(prompt: string): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY not configured');
  }

  // Try multiple model names in order of preference
  const modelsToTry = [
    process.env.GEMINI_MODEL,
    'gemini-2.5-flash',
    'gemini-2.0-flash',
    'gemini-flash-latest',
    'gemini-pro-latest',
  ].filter(Boolean) as string[];

  let lastError: Error | null = null;

  for (const modelName of modelsToTry) {
    try {
      const genAI = new GoogleGenerativeAI(apiKey);
      const model = genAI.getGenerativeModel({ model: modelName });

      const fullPrompt = `You are an AI scheduling assistant that helps optimize work schedules while respecting privacy and wellbeing. Always provide responses in valid JSON format when possible.

${prompt}`;

      const result = await model.generateContent(fullPrompt);
      const response = await result.response;
      const text = response.text();

      // Try to extract JSON from the response if it's wrapped in markdown
      const jsonMatch = text.match(/```json\s*([\s\S]*?)\s*```/) || text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return jsonMatch[1] || jsonMatch[0];
      }

      return text;
    } catch (error: any) {
      console.warn(`Failed to use Gemini model "${modelName}":`, error.message);
      lastError = error;
      // Continue to next model
    }
  }

  // If all models failed, return a mock optimization response
  console.error('All Gemini models failed, returning fallback response');
  console.log('\n⚠️  TO FIX: Get a new API key from https://aistudio.google.com/apikey\n');
  
  return JSON.stringify({
    type: 'optimization',
    changes: [
      {
        action: 'schedule',
        taskId: 'demo-task-1',
        newTime: new Date(Date.now() + 86400000).toISOString(), // Tomorrow
        reasoning: 'Demo: Schedule high-priority tasks during high-energy morning hours (9-11 AM)',
      },
      {
        action: 'buffer',
        taskId: 'demo-task-2',
        newTime: new Date(Date.now() + 90000000).toISOString(),
        reasoning: 'Demo: Add recovery buffer after intensive work blocks',
      },
    ],
    reasoning: '⚠️ AI service unavailable - showing demo optimization. To enable real AI: Get a new Gemini API key from https://aistudio.google.com/apikey and update GEMINI_API_KEY in backend/.env',
    confidence: 0.0,
  });
}

async function callOpenAI(prompt: string): Promise<string> {
  // OpenAI implementation kept for backward compatibility
  // Would require openai package
  throw new Error('OpenAI integration requires openai package. Please use Gemini or install openai package.');
}

async function callClaude(prompt: string): Promise<string> {
  // Placeholder for Claude integration
  // Would use Anthropic SDK
  throw new Error('Claude integration not yet implemented');
}
