import { NextResponse } from 'next/server';
import { generateGeminiResponse } from '@/lib/gemini';
import { searchQdrantKnowledge } from '@/lib/qdrant';

export async function POST(req: Request) {
  try {
    const { topic, slideCount = 5, brandDNA = '', platform = 'Instagram', language = 'ar' } = await req.json();

    if (!topic) {
      return NextResponse.json({ error: 'Topic is required' }, { status: 400 });
    }

    // Retrieve course framework chunks on copywriting & carousels
    const searchResults = await searchQdrantKnowledge(`Carousel copywriting design hooks ${topic}`, 2);
    const ragContext = searchResults.map(r => r.payload.content).join('\n\n');

    const languageRule = language === 'ar'
      ? `
MANDATORY ARABIC LANGUAGE INSTRUCTION:
All slide texts (headline, subheadline, tag, body_points, carousel_title) MUST be written in powerful, persuasive, modern Arabic (باللغة العربية التسويقية الفصيحة الجذابة).
The 'visual_prompt' field must remain in English for optimal Midjourney / Flux image generation.
`
      : 'All slide texts must be written in English.';

    const systemPrompt = `
You are an expert Social Media Creative Director and Direct-Response Carousel Strategist.
Your goal is to generate a viral, high-converting, multi-slide social media carousel (4:5 aspect ratio / 1080x1350) along with optimized Midjourney v6 visual prompts for each slide.

${brandDNA}

Course Knowledge on Carousel Architecture:
${ragContext}

${languageRule}

CAROUSEL STRUCTURE RULES:
- Slide 1 (Hook): Must stop the scroll! Bold headline, curious subhead, high contrast tag.
- Middle Slides (Value): Step-by-step framework, actionable tips, bullet points, zero fluff.
- Penultimate Slide: Cheat sheet summary / Key takeaways checklist.
- Final Slide (CTA): Clear single call to action.

MANDATORY OUTPUT FORMAT:
You MUST respond with a pure, valid JSON object matching this exact schema (no markdown outside JSON):
{
  "carousel_title": "string",
  "theme_tag": "string",
  "total_slides": number,
  "slides": [
    {
      "slide_number": 1,
      "type": "HOOK",
      "tag": "تنبيه هام",
      "headline": "عنوان الخطاف القوي",
      "subheadline": "جملة فرعية تثير الفضول الشديد",
      "body_points": ["نقطة أساسية 1", "نقطة أساسية 2"],
      "visual_prompt": "Midjourney prompt in English: Photorealistic commercial scene, dramatic lighting, shot on 85mm lens --ar 4:5 --v 6.0 --style raw",
      "bg_type": "gradient"
    }
  ]
}
`.trim();

    const userPrompt = `Generate a ${slideCount}-slide viral ${platform} carousel for the topic: "${topic}".`;

    const aiRaw = await generateGeminiResponse(systemPrompt, userPrompt, 0.4);
    
    // Parse JSON
    let parsedData;
    try {
      const cleanJson = aiRaw.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      parsedData = JSON.parse(cleanJson);
    } catch (parseErr) {
      console.error('JSON parse fallback for carousel:', parseErr, aiRaw);
      parsedData = {
        carousel_title: topic,
        theme_tag: language === 'ar' ? "استراتيجية تسويقية" : "Marketing Strategy",
        total_slides: 5,
        slides: [
          {
            slide_number: 1,
            type: "HOOK",
            tag: language === 'ar' ? "توقف عن التمرير" : "STOP SCROLLING",
            headline: topic,
            subheadline: language === 'ar' ? "اسحب لاكتشاف الاستراتيجية المكونة من 4 خطوات لمضاعفة مبيعاتك." : "Swipe to discover the 4-step framework used by 7-figure brands.",
            body_points: language === 'ar' ? ["هيكلية تحويل مثبتة بالأرقام", "تنفيذ عملي خالي من الحشو"] : ["Proven conversion architecture", "Zero fluff implementation"],
            visual_prompt: "A sleek modern workstation with dark ambient neon lighting, hyper-realistic --ar 4:5 --v 6.0 --style raw",
            bg_type: "gradient"
          },
          {
            slide_number: 2,
            type: "STEP",
            tag: language === 'ar' ? "الخطوة 01" : "STEP 01",
            headline: language === 'ar' ? "تحديد التحول الجوهري للعميل" : "Define The Core Transformation",
            subheadline: language === 'ar' ? "العملاء لا يشترون المنتجات، بل يشترون النسخة الأفضل من أنفسهم." : "People don't buy products, they buy better versions of themselves.",
            body_points: language === 'ar' ? ["رسم خريطة حالة العميل قبل وبعد الشراء", "عزل أكبر نقطة احتكاك أو اعتراض"] : ["Map the before state vs after state", "Isolate single highest-friction objection"],
            visual_prompt: "Minimalist 3D geometric glass shapes floating with purple illumination --ar 4:5 --v 6.0",
            bg_type: "dark"
          },
          {
            slide_number: 3,
            type: "STEP",
            tag: language === 'ar' ? "الخطوة 02" : "STEP 02",
            headline: language === 'ar' ? "تفعيل المحفزات النفسية (PAS)" : "Deploy Psychological Triggers",
            subheadline: language === 'ar' ? "استخدم صيغة (المشكلة، التهويل، الحل) في تجميع العرض." : "Leverage PAS (Problem, Agitate, Solution) in your value stack.",
            body_points: language === 'ar' ? ["تسليط الضوء على الإحباط الحارق", "توضيح التكلفة العاطفية لعدم اتخاذ قرار"] : ["Call out burning frustration", "Show emotional cost of inaction"],
            visual_prompt: "Cinematic close-up of dynamic data streams and graphs in dark background --ar 4:5 --v 6.0",
            bg_type: "dark"
          },
          {
            slide_number: 4,
            type: "SUMMARY",
            tag: language === 'ar' ? "ملخص عملي" : "CHECKLIST",
            headline: language === 'ar' ? "خارطة الطريق الخاصة بك" : "Your Actionable Blueprint",
            subheadline: language === 'ar' ? "احفظ هذا المنشور للرجوع إليه عند إطلاق حملتك القادمة." : "Save this cheat sheet for your next marketing campaign.",
            body_points: language === 'ar' ? ["1. خطاف يوقف التمرير", "2. قيمة عملية مستمرة", "3. دعوة واضحة لاتخاذ إجراء"] : ["1. Clear Hook", "2. Relentless Value", "3. Frictionless CTA"],
            visual_prompt: "A glowing futuristic checklist hologram on a dark reflective surface --ar 4:5 --v 6.0",
            bg_type: "gradient"
          },
          {
            slide_number: 5,
            type: "CTA",
            tag: language === 'ar' ? "اتخذ إجراء الآن" : "TAKE ACTION",
            headline: language === 'ar' ? "هل أنت مستعد لمضاعفة نتائجك؟" : "Ready To Scale Your Brand?",
            subheadline: language === 'ar' ? "اكتب كلمة 'نمو' في التعليقات وسنرسل لك الدليل التدريبي كاملاً في الرسائل." : "Comment 'SCALE' below and we'll send the full PDF guide directly to your DMs.",
            body_points: language === 'ar' ? ["تابع الحساب لاستراتيجيات يومية في البيع المباشر", "شارك المنشور مع رائد أعمال يحتاجه"] : ["Follow for daily direct-response growth frameworks", "Share with a founder who needs this"],
            visual_prompt: "Dramatic glowing purple and cyan neon arrow pointing forward, studio lighting --ar 4:5 --v 6.0",
            bg_type: "accent"
          }
        ]
      };
    }

    return NextResponse.json(parsedData);
  } catch (err: any) {
    console.error('Carousel generator error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
