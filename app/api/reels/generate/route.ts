import { NextResponse } from 'next/server';
import { generateGeminiResponse } from '@/lib/gemini';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { 
      topic, 
      reelGoal = 'sales_and_leads', // 'sales_and_leads' | 'engagement_curiosity' | 'authority_education' | 'viral_story'
      bRollIdea = 'وأنا شغال على اللابتوب / بقرأ كتاب / بجهز طلب العميل',
      brandDNA = '',
      vsearchStrategy = null,
      customDialect = 'palestinian'
    } = body;

    if (!topic) {
      return NextResponse.json({ error: 'Topic is required' }, { status: 400 });
    }

    const systemPrompt = `
You are the World's #1 Viral Short-Form Video (Reels/TikTok) Strategist & Master Direct-Response Copywriter.
You specialize in 6-7 Second Visual B-Roll Reels with high-converting on-screen text hooks and Deep Storytelling Captions.

CORE METHODOLOGY TO ENFORCE:
1. FORMAT: 6-7 Second B-Roll Video (Aesthetic clip of creator working, reading, packing, drinking coffee, coding).
2. ON-SCREEN TEXT HOOK (الهوك البصري النصي):
   - A bold, high-contrast text overlay on the 6-7 second video.
   - Stops the scroll within 1.5 seconds via Curiosity Gap, Shocking Truth, Relatable Pain, or Contrast.
   - Commands the viewer to read the caption: ("اقرأ الكابشن بالتفصيل 👇" / "السر بالسطر الثالث بالكابشن 👇").
3. THE 3 BRAINS STORYTELLING CAPTION (الأجزاء الثلاثة للدماغ بالتسلسل):
   - Sequence 1: Reptilian / Old Brain (الدماغ الغريزي) -> Shock, FOMO, Pain Point, Survival/Cost saving, Urgency.
   - Sequence 2: Limbic / Mid Brain (الدماغ العاطفي) -> Relatable Story, Emotional struggle, Empathy, Desire, Transformation.
   - Sequence 3: Neocortex / New Brain (الدماغ المنطقي) -> Logical explanation, 3 Actionable Steps, Numbers/Proof, Clear CTA.
4. THE 23 COGNITIVE BIASES INTEGRATION (تطبيق التحيزات المعرفية الـ 23):
   - Intentionally weave 3 to 5 cognitive biases (e.g. Scarcity الندرة, Social Proof الإثبات الاجتماعي, Anchoring التثبيت, Loss Aversion كره الخسارة, Contrast Principle تأثير المقارنة, Curiosity Gap فجوة الفضول, Authority السلطة والمصداقية).
   - Explicitly list which biases were used and why.
5. AUTHENTIC PALESTINIAN DIALECT (اللهجة الفلسطينية العفوية):
   - Phrased in natural, engaging, warm Palestinian dialect that feels 100% human and authentic (مثل: "من الآخر...", "يا جماعة الخير...", "تخيل معاي لو...", "بدل ما تضيع مصاريك على...", "ليش دايماً بصير هيك؟...", "عشان تطلع بنتيجة صح...", "احفظ الفيديو وشاركه مع حد بهمه الموضوع 👇").
   - ZERO robotic / generic AI tone.

CLIENT WORKSPACE CONTEXT:
${brandDNA}

V-SEARCH STRATEGY FOR THIS CLIENT:
${vsearchStrategy ? JSON.stringify(vsearchStrategy, null, 2) : 'Use brand context.'}
    `.trim();

    const userPrompt = `
موضوع الريلز المطلوب: [${topic}]
هدف الريلز: [${reelGoal}]
مشهد الـ B-Roll المقترح: [${bRollIdea}]

المطلوب:
قم بتوليد استراتيجية وسكربت ريلز 6-7 ثواني كامل بالهيكل التالي بدقة وتفصيل شديدين:

1. 🎬 **مشهد الـ B-Roll (مدة 6-7 ثواني):**
   - وصف المشهد البصري الدقيق، زاوية الكاميرا، الحركة، والإضاءة.

2. 🪝 **3 خيارات للهوك النصي البصري (On-Screen Hooks):**
   - خيار 1: هوك الفضول والصدمة (Curiosity / Pattern Interrupt).
   - خيار 2: هوك المقارنة والنتيجة (Contrast / Transformation).
   - خيار 3: هوك الألم والخطأ الشائع (Pain / Common Mistake).

3. 📖 **الكابشن القصصي المكتمل (Storytelling Caption) الموجه للدماغ بالتسلسل:**
   - **الجزء الأول (الدماغ الغريزي):** السطر الأول الصادم الذي يمنع التخطي ويفتح فجوة الفضول.
   - **الجزء الثاني (الدماغ العاطفي):** القصة، المعاناة، المشاعر، وتغيير الواقع بلهجة فلسطينية عفوية.
   - **الجزء الثالث (الدماغ المنطقي):** 3 نصائح عملية مرقمة + الخطوة التالية + دعوة واضحة لاتخاذ القرار (CTA).

4. 🧠 **التحيزات المعرفية المطبقة في هذا الريلز (Cognitive Biases):**
   - اذكر كل تحيز تم استخدامه وأين تم دمجه في الكابشن مع فائدته النفسية.

5. 🏷️ **الهاشتاقات المختارة والمناسبة لخوارزميات إنستغرام.**
    `.trim();

    const responseText = await generateGeminiResponse(systemPrompt, userPrompt, 0.75);

    return NextResponse.json({
      success: true,
      reel_strategy: responseText
    });

  } catch (err: any) {
    console.error('Reels generator API error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
