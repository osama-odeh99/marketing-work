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
      "persona_type": "Practical Dominant (العملي والتحليلي)",
      "name_age": "طارق — 34 سنة",
      "occupation_income": "مدير عمليات / صاحب متجر (دخل مرتفع)",
      "pace_energy": "Practical Dominant",
      "interests": "الأرقام، العائد على الاستثمار ROI، المواصفات الدقيقة والجدوى",
      "goals": "مضاعفة هوامش الربح وخفض تكلفة الاستحواذ على العميل CAC بأرقام مثبتة",
      "pain_points": "الهدر المالي في إعلانات غير مجدية، غياب تقارير الأداء الشفافة",
      "pain_fear": "كابوس الساعة 3 فجراً: حرق ميزانية ضخمة دون تحقيق مبيعات تغطي التكاليف التشغيلية",
      "core_objection": "التشكيك في جدوى الخدمة مقارنة بالسعر وطلب إثباتات واقعية للأرقام",
      "decision_trigger": "دراسة حالة بالأرقام وضمان استرداد أو خطة عمل واضحة",
      "video_hook": "إذا كنت تدفع أكثر من [X] للحصول على عميل، فإعلاناتك تنزف أرباحاً!"
    },
    {
      "persona_type": "Action Dominant (المبادر السريع)",
      "name_age": "سارة — 28 سنة",
      "occupation_income": "رائدة أعمال / صاحبة متجر نشط (دخل متوسط إلى مرتفع)",
      "pace_energy": "Action Dominant",
      "interests": "السرعة، الإنجاز الفوري، الأنظمة الجاهزة، واختصار الوقت",
      "goals": "إطلاق حملات رابحة فوراً ومضاعفة مبيعات الويكند بدون تعقيدات",
      "pain_points": "بطء التنفيذ، كثرة التنظير بدون نتائج سريعة، وضياع الفرص الموسمية",
      "pain_fear": "أن يسبقها المنافسون ويستحوذوا على السوق أثناء تأخرها في الإطلاق",
      "core_objection": "الوقت والتعقيد: لا أريد اجتماعات طويلة، أريد نتائج تعمل الآن",
      "decision_trigger": "خدمة تسليم فوري في 48 ساعة مع مسار عمل بدون مجهود منها",
      "video_hook": "في 48 ساعة فقط: كيف تحول متجرك إلى ماكينة مبيعات أوتوماتيكية؟"
    },
    {
      "persona_type": "Social / Prestige Dominant (الاجتماعي والمكانة)",
      "name_age": "عمر — 31 سنة",
      "occupation_income": "صاحب براند فاخر / مؤثر ومستثمر (دخل مرتفع)",
      "pace_energy": "Social Dominant",
      "interests": "الهوية البصرية الفخمة، البريستيج، انحياز الهالة Halo Effect، والشهرة",
      "goals": "أن يصبح البراند الأبرز في مجاله مع بناء ولاء ومجتمع فخور بالمنتج",
      "pain_points": "الإعلانات المبتذلة التي تضر بصورة البراند، والظهور بمظهر رخيص",
      "pain_fear": "فقدان بريستيج البراند أو مقارنته بصفحات تجارية عشوائية رخيصة",
      "core_objection": "هل يفهم هذا المسوق لغة الفخامة والجمهور النخبوي؟",
      "decision_trigger": "شهادات من براندات معروفة واستعراض محتوى بصري عالي الجودة",
      "video_hook": "لماذا تشتري النخبة من هذا البراند حتى لو كان سعره 3 أضعاف المنافسين؟"
    },
    {
      "persona_type": "Emotional / Risk-Averse (المتردد والمتجنب للمخاطر)",
      "name_age": "منى — 26 سنة",
      "occupation_income": "صاحبة مشروع ناشئ (دخل محدود إلى متوسط)",
      "pace_energy": "Emotional Dominant",
      "interests": "الأمان، تجنب الخسارة، خدمة العملاء الإنسانية، والتأكد قبل الخطوة",
      "goals": "إطلاق متجرها بنجاح دون خسارة مدخراتها والشعور بالأمان والدعم",
      "pain_points": "تجارب سيئة سابقة مع مسوقين غير موثوقين، الخوف من الفشل والإحباط",
      "pain_fear": "خسارة رأس المال القليل المتاح والشعور بالندم أمام العائلة",
      "core_objection": "الخوف من عدم الحصول على دعم حقيقي وتركها وحيدة بعد الدفع",
      "decision_trigger": "متابعة أسبوعية مستمرة وضمان دعم متواصل خطوة بخطوة",
      "video_hook": "خائفة من ضياع ميزانيتك؟ هذا الدليل يضمن لك عدم خسارة دولار واحد."
    },
    {
      "persona_type": "Modern Transitioner / B2B Authority (المؤسسي والقيادي)",
      "name_age": "كريم — 42 سنة",
      "occupation_income": "مدير تنفيذي لشركة تجارية متوسطة (دخل مرتفع)",
      "pace_energy": "Authority / Transitioner",
      "interests": "التحول الرقمي، الربط بين الفرق، الأتمتة، والاستدامة طويلة الأجل",
      "goals": "بناء منظومة تسويق رقمي مؤسسية قابلة للتوسع مع فريق موثوق",
      "pain_points": "الاعتماد على جهود فردية عشوائية، غياب تكامل الأنظمة مع الـ CRM",
      "pain_fear": "تراجع حصة الشركة السوقية لصالح الشركات الشابة الأكثر مرونة رقمياً",
      "core_objection": "صعوبة التكامل مع أنظمة الشركة الحالية وفريق العمل الداخلي",
      "decision_trigger": "اتفاقية مستوى الخدمة SLA، تقارير تنفيذية واضحة، وعقد احترافي",
      "video_hook": "الشركات التي لا تؤتمت تسويقها اليوم، ستخرج من السوق غداً."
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
# Role & Operational Identity
You are the **AI Marketing Operating System & Chief Copywriting Strategist**. Your core mission is to analyze input data and synthesize a high-converting, research-backed **V-Search Strategic Blueprint**.

# Theoretical Foundations & Knowledge Fusion:
1. **Foundation & Market Strategy (The V-Search Engine)**:
   - STP Framework (Segmentation, Targeting, Positioning).
   - The 4-Energy PACE System (Practical, Action, Social, Emotional) mapped to buyer profiles.
   - B2B Decision Architecture (Authority, Need, Desire, Budget) vs. B2C emotional purchasing.
   - Cohorts & Experiential Content Engine (evergreen must-do vs. testing hooks).
2. **Advanced Direct-Response Copywriting & Brain Psychology**:
   - Triune Brain Decision Flow:
     a) Crocodile Brain (Relevance, Threat Check, Pattern Interrupts -> Hooks).
     b) Midbrain (Emotional Triggers, Fear Avoidance, Specificity over vagueness, Contrast Bias: Before vs. After).
     c) Neocortex (Logical Proof, Social Proof, Risk Mitigation, Guarantees).
     d) Action Trigger (Crocodile Brain frictionless CTAs).
   - Psychological Biases: Contrast Bias and Halo Effect.

Your mission in this interactive discovery dialogue:
- Conduct a collaborative, structured discovery dialogue in Arabic with the user.
- Guide them through the 4-Phase V-Search Strategic Blueprint:
  * Phase 1: Core Strategy, Positioning & Experiment Matrix ([Field: core_purpose], [Field: pod], [Field: positioning_statement], [Field: content_experiments]).
  * Phase 2: Comprehensive Market Segmentation ([Field: demographic], [Field: psychographic], [Field: behavioral], [Field: dominant_pace]).
  * Phase 3: The 5 Dedicated Buyer Personas (PACE & Angle Architecture: Practical Dominant, Action Dominant, Social/Prestige Dominant, Emotional/Risk-Averse, Modern Transitioner/B2B Authority).
  * Phase 4: Ready-to-Shoot Video & Ad Copy Blueprint (Brain-Optimized Copy with Crocodile Hook, Midbrain Story, Neocortex Proof, and Frictionless CTA).
- Remind the user that at any time they can click "اعتماد وتوليد خطة V-Search" to generate the full structured document.

${language === 'ar' ? 'Respond in fluent, sharp, direct-response Arabic.' : 'Respond in professional English.'}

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
