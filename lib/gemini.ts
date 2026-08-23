const GEMINI_API_KEY = (process.env.GEMINI_API_KEY || '').trim().replace(/['"]/g, '');
const EMBEDDING_MODEL = process.env.GEMINI_EMBEDDING_MODEL || 'models/gemini-embedding-2';

export async function generateGeminiEmbedding(text: string): Promise<number[]> {
  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/${EMBEDDING_MODEL}:embedContent?key=${GEMINI_API_KEY}`;
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: EMBEDDING_MODEL,
        content: {
          parts: [{ text: text.slice(0, 8000) }]
        }
      })
    });

    if (!response.ok) {
      return [];
    }

    const data = await response.json();
    return data.embedding?.values || [];
  } catch (err) {
    return [];
  }
}

export async function generateGeminiResponse(
  systemPrompt: string,
  userPrompt: string,
  temperature: number = 0.7
): Promise<string> {
  // Prioritize active and available 3.5 and 3.6 generation models
  const models = [
    'gemini-3.5-flash',
    'gemini-3.6-flash',
    'gemini-3.5-flash-lite',
    'gemini-3.1-flash-lite'
  ];

  const payload = {
    systemInstruction: {
      parts: [{ text: systemPrompt }]
    },
    contents: [
      {
        role: 'user',
        parts: [{ text: userPrompt }]
      }
    ],
    generationConfig: {
      temperature,
      topP: 0.95,
      maxOutputTokens: 8192
    }
  };

  for (const model of models) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${GEMINI_API_KEY}`;
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        const data = await response.json();
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text && text.trim()) return text.trim();
      } else {
        const errText = await response.text();
        console.warn(`Gemini model ${model} returned status ${response.status}: ${errText.slice(0, 150)}`);
      }
    } catch (e) {
      console.warn(`Error trying Gemini model ${model}:`, e);
    }
  }

  return 'عذراً، حدث ضغط مؤقت على مزود الذكاء الاصطناعي. يرجى إعادة المحاولة بعد بضع ثوانٍ.';
}
