import { NextResponse } from 'next/server';
import { generateGeminiResponse } from '@/lib/gemini';

export async function POST(req: Request) {
  try {
    const { businessDescription, country, priceRange, targetGoal, language = 'ar' } = await req.json();

    if (!businessDescription) {
      return NextResponse.json({ error: 'Business description is required' }, { status: 400 });
    }

    const systemPrompt = `
You are an Elite Brand Strategist, Market Researcher, and Direct-Response Architect.
Your task is to analyze the user's business idea and generate a complete, high-converting **Brand DNA Profile** based on proven direct-response frameworks.

Input Details:
- Business Idea / Products: ${businessDescription}
- Location / Target Country: ${country || 'الوطن العربي / Global'}
- Price Point: ${priceRange || 'Competitive / Premium'}
- Core Growth Goal: ${targetGoal || 'مضاعفة المبيعات واكتساب عملاء جدد'}

MANDATORY OUTPUT FORMAT:
You MUST respond strictly with a valid JSON object matching this exact schema (no markdown outside JSON):
{
  "name": "اسم البراند المقترح أو الحالي",
  "industry": "المجال والتخصص التجاري الدقيق",
  "target_audience": "شخصية العميل المثالي (Avatar) بدقة: نقاط الألم الحارقة، الرغبات العاطفية، والقدرة المالية",
  "brand_voice": "نبرة الصوت التسويقية (مثال: مباشر، موثوق، حماسي، يركز على العائد)",
  "usp": "الميزة التنافسية الفريدة (USP) والآلية التي تضمن تميزه عن كافة المنافسين في السوق",
  "primary_color": "#a855f7",
  "secondary_color": "#06b6d4",
  "website_url": "https://example.com",
  "custom_prompt_rules": "قواعد التوجيه الصارمة للذكاء الاصطناعي: التركيز على النتائج، تجنب الكلمات المكررة، واستخدام نماذج AIDA و PAS"
}
`.trim();

    const userPrompt = `Generate a complete Brand DNA profile for: ${businessDescription}`;

    const rawResponse = await generateGeminiResponse(systemPrompt, userPrompt, 0.4);

    let parsedData;
    try {
      const cleanJson = rawResponse.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      parsedData = JSON.parse(cleanJson);
    } catch (parseErr) {
      console.warn('JSON parsing fallback in generate-brand:', parseErr);
      parsedData = {
        name: businessDescription.slice(0, 30),
        industry: "التجارة والخدمات المحلية",
        target_audience: "العملاء المحليين الباحثين عن جودة عالية وقيمة مقابل السعر",
        brand_voice: "مباشر، ودود، يركز على الجودة والسرعة وتجربة العميل",
        usp: "تقديم أفضل جودة طازجة مع تجربة خدمة استثنائية وسرعة في التنفيذ",
        primary_color: "#e11d48",
        secondary_color: "#f59e0b",
        website_url: "",
        custom_prompt_rules: "ركز دائماً على العروض المغرية، العواطف العائلية، وتخفيض احتكاك الشراء."
      };
    }

    return NextResponse.json(parsedData);
  } catch (err: any) {
    console.error('Error generating brand DNA:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
