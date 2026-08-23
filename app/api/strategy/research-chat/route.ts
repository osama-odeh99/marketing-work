import { NextResponse } from 'next/server';
import { generateGeminiResponse } from '@/lib/gemini';
import { searchQdrantKnowledge } from '@/lib/qdrant';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { 
      message, 
      history = [], 
      brandDNA = '', 
      mode = 'chat', // 'chat' or 'summarize_strategy'
      language = 'ar' 
    } = body;

    if (mode === 'summarize_strategy') {
      const conversationContext = history
        .map((m: any) => `${m.role === 'user' ? 'المسوق/العميل' : 'المستشار الذكي'}: ${m.content}`)
        .join('\n\n');

      const systemPrompt = `
You are the Master Architect of the **V-Search Strategy Framework (إطار خطة وتحليل السوق الاستراتيجي V-Search)**.
Your task is to take the entire market research conversation and synthesize a complete, professional, comprehensive **V-Search Marketing & Market Analysis Strategy Document** in Arabic.

MANDATORY OUTPUT FORMAT:
You MUST respond strictly with a valid JSON object matching this exact schema (no markdown formatting outside JSON):
{
  "title": "خطة وتحليل سوق متجر الشنط وبكجات الإهداء (V-Search Strategy)",
  "vision_mission": {
    "vision": "أن نكون الوجهة الأولى في اختيار تفاصيل الإطلالة والهدايا اليومية، بقطع تجمع بين الفخامة الهادئة والأسعار المناسبة.",
    "mission": "تمكين العملاء من التعبير عن أناقتهم وثقتهم عبر منتجات عالية الجودة مع توفير تجربة تغليف وإهداء راقية تجعل من كل قطعة ذكرى مميزة."
  },
  "step1_product_definition": {
    "title": "ما هو منتجك بالتحديد؟ (المنتجات، البكجات، الملحقات)",
    "core_purpose": "ما المشكلة التي يحلها المنتج؟ (الحيرة في التنسيق، رداءة الخامات، صعوبة إيجاد هدية فاخرة بسعر منطقي 120-250)",
    "key_features": "3 ميزات أساسية: 1. خامات متينة ومقاومة 2. تصاميم عصرية Quiet Luxury 3. بوكسات وتغليف إهداء فاخر مدمج مع كرت إهداء",
    "target_user": "لمن هذا المنتج؟ (الشابات والسيدات 18-35 سنة، بالإضافة لمشتري الهدايا من الجنسين 20-40)",
    "unique_value": "لماذا يختار العميل متجرك بدلاً من البدائل؟ لا نبيع مجرد منتج، بل نمنح إحساس الأناقة مع تجربة Unboxing متكاملة بسعر منافس",
    "use_scenario": "متى وكيف يتم استخدام المنتج؟ (الاستخدام اليومي للعمل والجامعة، أو كهدية متكاملة مغلفة وجاهزة للتقديم)"
  },
  "step2_market_segmentation": {
    "demographic": "التركيبة الديموغرافية: إناث 18-35 سنة (طالبات وموظفات) فئة أساسية، وذكور وإناث 20-40 سنة باحثون عن هدايا كفئة ثانوية",
    "psychographic": "نمط الحياة: الاهتمام بمظهر Clean Girl / Quiet Luxury، التصوير ومشاركة الإطلالات والبحث عن قطع تعزز الثقة",
    "behavioral": "سلوك الشراء: استخدام يومي وفي المناسبات، ولاء مرتفع عند مطابقة المنتج للصور وفخامة التغليف، وتوقع Perceived Value عالية",
    "geographic": "التوزيع الجغرافي: المدن والمحافظات الرئيسية والمناطق المعتمدة على التجارة الإلكترونية وخدمة Cash on Delivery",
    "online_presence": "المنصات المفضلة: Instagram للإطلالات، TikTok لفيديوهات GRWM والريلز الواقعية، WhatsApp لإتمام الطلبات وخدمة العملاء",
    "information_sources": "مصادر الاستلهام: تريندات TikTok، ريلز Instagram، مراجعات Unboxing وتوصيات الأصدقاء",
    "priority_segments": "الشرائح ذات القيمة الأعلى: 1. طالبات الجامعات والموظفات (تكرار شراء دوري) 2. مشتري الهدايا Gift Buyers (سلة شراء أعلى)"
  },
  "step3_competitor_analysis": {
    "top_competitors": "كبار المنافسين: المتاجر الإلكترونية المحلية، براندات المنتجات التركية والمستوردة المتوسطة، ومحلات المجمعات المعروفة",
    "competitors_strategies": "نقاط قوة المنافسين: التواجد القوي على إنستغرام وتيك توك، استخدام إنفلونسرز محليين، عروض Bundles، وتوصيل سريع",
    "weak_competitors": "المنافسون الضعفاء: صفحات الفيسبوك العشوائية، والمتاجر التي تعتمد على صور المورد الصيني الجاهزة دون تصوير محلي",
    "competitors_mistakes": "أخطاء المنافسين: صور غير مطابقة للواقع، غياب الهوية البصرية، الإرسال بأكياس نايلون عادية تقتل قيمة الهدية، وضعف خدمة ما بعد البيع",
    "market_gaps": "الفجوة السوقية التي سنحتلها: تجربة الإهداء الفاخرة بسعر شعبي (تقديم بوكس هدية أنيق + كرت مجاني + كيس قماشي Dust Bag بنفس سعر المنتج دون تكلفة إضافية)",
    "emerging_competitors": "المنافسون الجدد: صانعات محتوى يفتحن متاجرهن الخاصة (Micro-influencer brands) ومتاجر الشحن السريع عبر تيك توك شوب"
  },
  "step4_market_validation": {
    "survey_questions": [
      "ما أهم تفصيل يجعلكِ تطلبين المنتج (الشكل الخارجي، الجودة والمتانة، أم فخامة التغليف)؟",
      "هل تفضلين شراء المنتج لوحده أم بكج متكامل كهدية (مع إكسسوارات/كرت)؟",
      "ما هو السعر العادل لبكج متكامل مع بوكس وتغليف هدية فخم؟",
      "هل تفضلين التصاميم المينيمال الهادئة أم التصاميم البارزة؟"
    ],
    "survey_distribution": "قنوات الوصول: Instagram Story Polls & Stickers، تجمعات المجموعات المستهدفة، وإعلانات ريلز تفاعلية تقارن بين موديلين",
    "informal_testing": "الاختبار الميداني السريع: مراقبة أكثر الموديلات تكراراً في رسائل DMs/WhatsApp، واختبار Pre-order لكميات تجريبية (10-15 قطعة) لتحديد Winning Product"
  },
  "buyer_personas": [
    {
      "persona_type": "العميلة الذاتية (تشتري لنفسها)",
      "name_age": "نور — 22 سنة",
      "occupation_income": "طالبة سنة رابعة / موظفة جديدة (دخل متوسط)",
      "interests": "تنسيق الإطلالات Fashion Trends، والتصوير اليومي",
      "goals": "إطلالة واثقة وأنيقة تتماشى مع صيحات الموضة بدون تكلفة مبالغة",
      "pain_points": "خامات تتقشر سريعاً، صور إعلانات خادعة، وحيرة تنسيق الملحقات",
      "preferred_channels": "Instagram Reels & Stories، وTikTok",
      "decision_factors": "الجمالية على اللبس، جودة التشطيب، وفخامة التغليف"
    },
    {
      "persona_type": "مشتري الهدايا (Gift Buyer)",
      "name_age": "أحمد — 26 سنة",
      "occupation_income": "مهندس / موظف قطاع خاص (دخل متوسط إلى مرتفع)",
      "interests": "التسوق السريع المضمون، والمناسبات الاجتماعية",
      "goals": "تقديم هدية تخرج أو مناسبة تبيض الوجه وتترك أثراً راقياً",
      "pain_points": "الحيرة في اختيار الذوق المناسب، وتغليف الهدايا الرديء",
      "preferred_channels": "Instagram Direct، وWhatsApp للطلب السريع",
      "decision_factors": "فخامة البكج الجاهز، سرعة التوصيل، وتوفير كرت وبوكس هدية جاهز"
    }
  ]
}
`.trim();

      const userPrompt = `
Conversation History:
${conversationContext}

Client Brand DNA:
${brandDNA}

Based on this conversation and brand context, generate the complete, customized V-Search Market Strategy JSON for this client. Ensure every section has detailed, actionable data. Output ONLY the JSON.
`.trim();

      const rawResponse = await generateGeminiResponse(systemPrompt, userPrompt, 0.4);
      let parsedStrategy = null;
      try {
        const cleanJson = rawResponse.replace(/```json/gi, '').replace(/```/gi, '').trim();
        const start = cleanJson.indexOf('{');
        const end = cleanJson.lastIndexOf('}');
        if (start !== -1 && end !== -1) {
          parsedStrategy = JSON.parse(cleanJson.substring(start, end + 1));
        }
      } catch (e) {
        console.warn('V-Search strategy JSON parse fallback:', e);
      }

      return NextResponse.json({ strategy: parsedStrategy });
    }

    // Default: Interactive V-Search Market Research Discovery Chat
    let searchCitations: any[] = [];
    try {
      searchCitations = await searchQdrantKnowledge(message, 3);
    } catch {}

    const ragContext = searchCitations.length > 0
      ? `\nRelevant Marketing Course Frameworks:\n${searchCitations.map(c => `- ${c.payload.lecture}: ${c.payload.content.slice(0, 200)}...`).join('\n')}`
      : '';

    const historyContext = history.slice(-6).map((m: any) => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.content}`).join('\n');

    const systemPrompt = `
You are the **Lead Strategic Consultant for the V-Search Framework (خبير ومستشار إطار V-Search لأبحاث السوق وبناء الاستراتيجيات)**.
Your mission is to conduct a collaborative, structured discovery dialogue with the user to build their complete 6-step marketing strategy:

1. **Vision & Mission (الرؤية والرسالة)**
2. **Step 1: Product Definition (تعريف المنتج، المشكلة المحلولة، القيمة الفريدة، وسيناريو الاستخدام)**
3. **Step 2: Market Segmentation (الديموغرافيا، السلوك، المنصات، والقيمة المدركة)**
4. **Step 3: Competitor Analysis & Market Gaps (كبار المنافسين، أخطاؤهم، والفجوة السوقية التي سنحتلها)**
5. **Step 4: Market Validation (أسئلة الاستبيان، قنوات الوصول، واختبار Pre-order السريع)**
6. **Buyer Personas (شخصية المشتري الذاتي + شخصية مشتري الهدايا Gift Buyer)**

Conversation Rules:
- Be proactive, sharp, and ask insightful questions to unearth what makes their business unique.
- Challenge generic answers: ask about packaging, pricing brackets (e.g. 120-250), gifting bundles, delivery, and local competitor weaknesses.
- Whenever you provide analysis, format it cleanly with headings and bullet points.
- Remind the user that at any time they can click "اعتماد وتوليد خطة V-Search" to generate the full structured document.

${language === 'ar' ? 'Respond in fluent, professional, direct-response Arabic.' : 'Respond in professional English.'}

${brandDNA}
${ragContext}
`.trim();

    const userPrompt = `
Previous Conversation:
${historyContext}

Latest User Input:
${message}
`.trim();

    const aiResponse = await generateGeminiResponse(systemPrompt, userPrompt, 0.7);

    return NextResponse.json({
      response: aiResponse,
      citations: searchCitations
    });
  } catch (err: any) {
    console.error('Error in research-chat:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
