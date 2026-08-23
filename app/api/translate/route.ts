import { NextResponse } from 'next/server';
import { generateGeminiResponse } from '@/lib/gemini';

export async function POST(req: Request) {
  try {
    const { text, targetLang = 'ar' } = await req.json();

    if (!text) {
      return NextResponse.json({ error: 'Text is required' }, { status: 400 });
    }

    const systemPrompt = `
You are an expert Arabic Direct-Response Marketing Translator & Copywriter.
Your task is to translate the provided digital marketing course lecture transcript into clear, fluent, highly professional Arabic (لغة عربية تسويقية فصيحة وممتعة واحترافية).

Translation Guidelines:
- Retain marketing acronyms and industry terms accurately (e.g. AIDA, PAS, ROAS, Funnel, Meta Ads, SEO, Squeeze Page, Tripwire).
- Use persuasive, natural phrasing suitable for Arabic marketers, founders, and creators.
- Format with clear paragraphs, bullet points, and highlight actionable rules.
`.trim();

    const userPrompt = `Translate this marketing lecture transcript into professional Arabic:\n\n${text}`;

    const arabicTranslation = await generateGeminiResponse(systemPrompt, userPrompt, 0.3);

    return NextResponse.json({ translation: arabicTranslation });
  } catch (err: any) {
    console.error('Translation error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
