import OpenAI from 'openai';

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const MAX_CONTEXT = 12000;

export async function generateSummary(text) {
  const response = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      {
        role: 'system',
        content: `You are an expert academic tutor. Summarize the following study material into a clear, well-structured format using markdown. Include:
- A brief overview (2-3 sentences)
- Key concepts as bullet points
- Important definitions
- Relationships between concepts
Keep it concise but thorough.`,
      },
      { role: 'user', content: text.slice(0, MAX_CONTEXT) },
    ],
    temperature: 0.3,
    max_tokens: 1500,
  });
  return response.choices[0].message.content;
}

export async function extractKeyTopics(text) {
  const response = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      {
        role: 'system',
        content: 'Extract 3-8 key topics/tags from this study material. Return ONLY a JSON array of short strings, e.g. ["Topic 1", "Topic 2"]. No other text.',
      },
      { role: 'user', content: text.slice(0, MAX_CONTEXT) },
    ],
    temperature: 0.2,
    max_tokens: 200,
  });
  try {
    return JSON.parse(response.choices[0].message.content);
  } catch {
    return [];
  }
}

export async function generateQuiz(text, count = 5) {
  const response = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      {
        role: 'system',
        content: `Generate exactly ${count} multiple-choice questions from the study material. Each question should test understanding, not just recall. Return ONLY valid JSON in this exact format:
{"questions":[{"question":"...","options":["A","B","C","D"],"correctAnswer":0,"explanation":"..."}]}
correctAnswer is the 0-based index of the correct option.`,
      },
      { role: 'user', content: text.slice(0, MAX_CONTEXT) },
    ],
    temperature: 0.5,
    max_tokens: 2000,
    response_format: { type: 'json_object' },
  });
  return JSON.parse(response.choices[0].message.content);
}

export async function chatWithDocument(messages, documentContext) {
  const systemMessage = {
    role: 'system',
    content: `You are a knowledgeable study assistant helping a student understand their study material. Answer questions based on the material below. Be encouraging, clear, and provide examples when helpful. If asked about something not in the material, say so but still try to help.

STUDY MATERIAL:
${documentContext.slice(0, 8000)}`,
  };

  const response = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [systemMessage, ...messages.slice(-20)],
    temperature: 0.4,
    max_tokens: 800,
  });
  return response.choices[0].message.content;
}
