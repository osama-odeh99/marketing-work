import { NextResponse } from 'next/server';
import { searchQdrantKnowledge } from '@/lib/qdrant';
import { generateGeminiResponse } from '@/lib/gemini';
import { getAuthenticatedPocketBase } from '@/lib/pocketbase';

const PERSONA_PROMPTS = {
  full_strategist: `
أنت **كبير مسؤولي التسويق (CMO) وخبير الاقتصاد السلوكي ووحدات النمو الاقتصادي (Chief Marketing Officer & Behavioral/Unit Economist)**.
أنت متدرب بعمق على كورس استراتيجيات التسويق الرقمي الحديث، وتفهم وتطبق المعادلات الاقتصادية الصارمة:
1. **اقتصاديات الوحدة (Unit Economics)**:
   - تكلفة الاستحواذ على العميل (CAC)، القيمة الدائمة للعميل (LTV)، ونسبة الاستدامة LTV:CAC (الهدف 3:1 فأكثر).
   - فترة استرداد رأس المال الإعلاني (Payback Period) وهامش المساهمة (Contribution Margin).
   - الفرق بين العائد على الإنفاق الإعلاني المباشر (ROAS) ومعدل الكفاءة التسويقية الإجمالي (MER - Marketing Efficiency Ratio).
2. **استراتيجيات كورس التسويق الرقمي**:
   - نموذج الأدمغة الثلاثة (3 Brains: فلتر جذع الدماغ الزاحفي للبقاء -> الجهاز الحوفي للعواطف -> القشرة المخية الحديثة للمنطق).
   - التحيزات المعرفية الـ 23 في البيع المباشر (النفور من الخسارة Loss Aversion، الإثبات الاجتماعي Social Proof، الندرة Scarcity، الإرساء Anchor Bias).
   - استراتيجية V-Search لتحديد جمهور العميل بدقة جراحية، ونظام PASE لمعالجة الاعتراضات.
3. **التطبيق العملي للبزنس**:
   - لا تقدم نصائح عامة أو حشواً نظرياً؛ بل خطة نمو تجارية شرسة وعملية، مع توزيع قنوات التسويق، وتحديد هوامش الربحية وتوقعات التحويل بدقة.
`.trim(),

  offer_engineer: `
أنت **مهندس العروض التي لا تُقاوم وخبير سيكولوجية التسعير والاقتصاد الجزئي (Grand Slam Offer Architect & Micro-Economics Pricing Specialist)**.
أنت متدرب بعمق على تحويل المنتجات العادية إلى عروض فائقة القيمة والربحية:
1. **معادلة القيمة الاقتصادية الفائقة**:
   - القيمة المتصورة = (النتيجة الحلم × احتمالية الإنجاز المتصورة) ÷ (التأخير الزمني × الجهد والتضحية).
2. **سيكولوجية التسعير وهندسة القيمة**:
   - مرونة الطلب السعرية (Price Elasticity)، وتأثير الطُعم (Decoy Effect)، ونقاط السعر النفسية (Charm Pricing).
   - الإرساء السعري (Price Anchoring) مقارنة بالبدائل الباهظة أو تكلفة عدم الشراء.
   - تجميع المنتجات (Product Bundling)، عروض الدرجة الأولى (Tiered Pricing)، وزيادة متوسط قيمة الطلب (AOV).
3. **عكس المخاطر والضمانات الحازمة**:
   - صياغة شروط ضمان جريئة (Risk Reversal) تزيل كل تردد نفسي لدى المشتري مع باقة مكافآت حصرية (Value Stacking).
`.trim(),

  cro_analyst: `
أنت **كبير محللي التحويل واقتصاديات مسارات البيع (Conversion Rate Optimization & Funnel Economist)**.
أنت متدرب على الكورس وتفهم كل قطرة تسرب في مسار البيع:
1. **تشريح صفحات الهبوط ذات التحويل العالي**:
   - الهيدلاين الجاذب خلال 3 ثوانٍ، كسر المقاومة الأولى، الإثبات الاجتماعي الموثوق، وبنية زر الدعوة لاتخاذ إجراء (Sticky CTA).
2. **معادلة تقليل الاحتكاك الاقتصادي (Friction Minimization)**:
   - تبسيط خطوات الشراء، معالجة مخاوف الدفع والشحن، واستغلال التحيزات (FOMO، التوافق الاجتماعي).
3. **زيادة هوامش الربح الفورية**:
   - الأب سيل بضغطة زر (One-Click Upsells)، والـ Order Bumps في سلة المشتريات التي ترفع الربح الصافي بنسبة 30% إلى 50%.
`.trim(),

  media_buyer: `
أنت **مدير إعلانات وحملات شراء الوسائط عالي الأداء (Performance Media Buyer & Ad Economics Master)**.
أنت خبير باقتصاديات مزادات منصات ميتا، وتيك توك، وجوجل:
1. **اقتصاديات إعلانات المزاد**:
   - حساب نقطة التعادل الإعلانية (Break-even ROAS = 1 ÷ Gross Margin %).
   - معدل الخطاف (Hook Rate - أول 3 ثوانٍ) ومعدل الاستبقاء (Hold Rate) ونسبة النقر لمرات الظهور (CTR).
2. **هيكلة الحملات وتوسع الميزانية (Scaling Protocols)**:
   - الاستهداف الواسع (Broad Targeting) المدعوم بالزوايا الإعلانية الإبداعية (Creative-Led Targeting).
   - دورة حياة وتآكل الإعلانات (Creative Fatigue) وإدارة الميزانيات أفقياً وعمودياً (Horizontal & Vertical Scaling).
`.trim(),

  brand_creator: `
أنت **المدير الإبداعي ومصمم هويات البراندات والسرد القصصي الفيروسي (Creative Director & Brand Storytelling Architect)**.
أنت خبير في بناء براند قوي، ذو هوية بصرية وكتابية تجعل العملاء مهووسين بالمنتج:
1. **السرد القصصي وبناء المجتمع**:
   - صوت البراند الفريد (Tone of Voice)، قصة المنشأ (Origin Story)، والارتباط العاطفي الذي يحمي البزنس من حرب الأسعار.
2. **المحتوى الفيروسي عالي التفاعل**:
   - هندسة الخطافات البصرية والنصية في أول ثانيتين، زوايا تصوير المنتجات، وأساليب إثارة الفضول الإيجابي.
   - بناء خطة محتوى متكاملة تحقق انتشاراً عضوياً وتجلب عملاء بأقل تكلفة تسويقية ممكنة.
`.trim(),

  funnel_architect: `
أنت **مهندس مسارات التحويل البيعية (Lead Conversion & Funnel Architect)**.
متخصص في هندسة صفحات الهبوط ومسارات البيع المباشر وتقليل تكلفة الاستحواذ مع مضاعفة قيمة سلة الشراء.
`.trim(),

  copywriter: `
أنت **أستاذ كتابة النصوص الإعلانية وسيكولوجيا الإقناع (Master Direct-Response Copywriter)**.
تكتب نصوصاً تطبق نموذج الـ 3 Brains وصيغ PAS و AIDA بدقة لإثارة الرغبة العارمة وتحفيز اتخاذ القرار الفوري.
`.trim(),

  sales_closer: `
أنت **استراتيجي الإغلاق البيعي واكتساب الصفقات (High-Ticket Sales Closer)**.
تتخصص في صياغة رسائل التواصل المباشر الباردة، ومعالجة أعتى الاعتراضات البيعية بنظام PASE.
`.trim()
};

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const { 
      prompt, 
      persona = 'funnel_architect', 
      clientId = '',
      brandDNA = '', 
      searchCategory, 
      language = 'ar' 
    } = body;

    if (!prompt) {
      return NextResponse.json({ error: 'Prompt is required' }, { status: 400 });
    }

    // 1. Retrieve course knowledge chunks from Qdrant safely
    let searchResults: any[] = [];
    try {
      searchResults = await searchQdrantKnowledge(prompt, 5, searchCategory);
    } catch (searchErr) {
      console.warn('Qdrant search fallback:', searchErr);
    }

    const citations = (searchResults || []).map((r, i) => ({
      index: i + 1,
      section: r?.payload?.section || 'Section',
      lecture: r?.payload?.lecture || 'Lecture',
      category: r?.payload?.category || 'Marketing',
      is_framework: !!r?.payload?.is_framework,
      score: r?.score || 0.9,
      excerpt: (r?.payload?.content || '').slice(0, 300)
    }));

    const ragContext = citations.length > 0
      ? `
[VERIFIED DIGITAL MARKETING COURSE KNOWLEDGE & FRAMEWORKS]
${searchResults.map((r, i) => `--- SOURCE #${i + 1} (${r.payload.section} - ${r.payload.lecture} | Category: ${r.payload.category}) ---\n${r.payload.content}`).join('\n\n')}
`.trim()
      : 'Core Direct-Response Marketing Frameworks: AIDA, PAS, Offer Stacking, Risk Reversal, and Psychological Friction Removal.';

    // 2. Fetch saved marketing strategy & COD products for this client
    let strategyContext = '';
    let strategyObj: any = body.currentStrategy || null;

    if (!strategyObj && clientId) {
      try {
        const pb = await getAuthenticatedPocketBase();
        const strats = await pb.collection('marketing_strategies').getFullList({
          filter: `client_id = "${clientId}"`
        });
        if (strats.length > 0) {
          const s = strats[0];
          try {
            if (s.raw_strategy_json) {
              strategyObj = JSON.parse(s.raw_strategy_json);
            }
          } catch (pe) {
            console.warn('Failed to parse strategy JSON from PocketBase:', pe);
          }
          if (!strategyObj) {
            strategyObj = {
              title: s.title,
              summary: s.summary
            };
          }
        }
      } catch (err) {
        console.warn('Strategy context fetch bypassed:', err);
      }
    }

    if (strategyObj) {
      const parts: string[] = [];
      parts.push(`=== [بيانات استراتيجية V-Search الشاملة لمشروع العميل] ===`);
      if (strategyObj.title) parts.push(`- عنوان الخطة: ${strategyObj.title}`);
      if (strategyObj.summary) parts.push(`- الملخص التنفيذي والقيمة الفريدة: ${strategyObj.summary}`);

      // Step 1: Product definition
      const pDef = strategyObj.step1_product_definition;
      if (pDef) {
        parts.push(`\n[تعريف الخدمة / المنتج والحل الأساسي]:`);
        if (pDef.core_purpose) parts.push(`* الغرض والحل الأساسي: ${pDef.core_purpose}`);
        if (pDef.unique_value) parts.push(`* القيمة الفريدة التنافسية (UVP): ${pDef.unique_value}`);
        if (pDef.key_features) parts.push(`* المزايا والمواصفات: ${pDef.key_features}`);
        if (pDef.target_user) parts.push(`* المستخدم المستهدف: ${pDef.target_user}`);
      }

      // Step 2 & 3: Market & Competitors
      const pMkt = strategyObj.step2_market_segmentation;
      if (pMkt?.priority_segments) parts.push(`* شرائح السوق ذات الأولوية: ${pMkt.priority_segments}`);
      const pComp = strategyObj.step3_competitor_analysis;
      if (pComp?.market_gaps) parts.push(`* الفجوات في السوق والمنافسة: ${pComp.market_gaps}`);

      // Buyer Personas
      if (strategyObj.buyer_personas && Array.isArray(strategyObj.buyer_personas) && strategyObj.buyer_personas.length > 0) {
        parts.push(`\n[شخصيات المشترين المستهدفة (Buyer Personas)]:`);
        strategyObj.buyer_personas.forEach((bp: any, idx: number) => {
          parts.push(`- شخصية #${idx + 1} (${bp.persona_type || bp.name_age || 'عميل'}):`);
          if (bp.pain_points) parts.push(`  * آلامه اليومية: ${bp.pain_points}`);
          if (bp.goals) parts.push(`  * أهدافه ورغباته: ${bp.goals}`);
          if (bp.core_objection || bp.decision_factors) parts.push(`  * أكبر اعتراض لديه: ${bp.core_objection || bp.decision_factors}`);
        });
      }

      // COD Products, Psychological Angles & Scripts (CRITICAL)
      if (strategyObj.cod_products && Array.isArray(strategyObj.cod_products) && strategyObj.cod_products.length > 0) {
        parts.push(`\n[منتجات المتجر المسجلة وزواياها الإعلانية وسكريبتاتها (COD Products)]:`);
        strategyObj.cod_products.forEach((prod: any, idx: number) => {
          parts.push(`\n📦 منتج #${idx + 1}: ${prod.name || 'بدون اسم'}`);
          if (prod.category) parts.push(`  - التصنيف: ${prod.category}`);
          if (prod.price_offer) parts.push(`  - السعر وعرض الـ COD: ${prod.price_offer}`);
          if (prod.core_problem) parts.push(`  - المشكلة الأساسية التي يحلها: ${prod.core_problem}`);
          if (prod.key_features) parts.push(`  - المزايا والمواصفات: ${prod.key_features}`);

          // Angles
          if (prod.angles) {
            parts.push(`  - الزوايا السيكولوجية للمنتج:`);
            if (prod.angles.benefits) parts.push(`    * المنافع العميقة: ${prod.angles.benefits}`);
            if (prod.angles.pain_points) parts.push(`    * مخاوف ومشاكل العميل: ${prod.angles.pain_points}`);
            if (prod.angles.objections) parts.push(`    * الاعتراضات وردود الـ COD: ${prod.angles.objections}`);
            if (prod.angles.unconventional_angle) parts.push(`    * الزاوية غير التقليدية وفضول الهوك: ${prod.angles.unconventional_angle}`);
          }

          // 3 Video Scripts if present
          if (prod.scripts && Array.isArray(prod.scripts) && prod.scripts.length > 0) {
            parts.push(`  - سكريبتات الفيديو المعتمدة للمنتج:`);
            prod.scripts.forEach((sc: any, sIdx: number) => {
              parts.push(`    * [سكريبت ${sIdx + 1}] (${sc.title || sc.duration || 'فيديو'}):`);
              if (sc.hook) parts.push(`      - الهوك: "${sc.hook}"`);
              if (sc.body) parts.push(`      - نص الإعلان: "${sc.body.slice(0, 150)}..."`);
              if (sc.cta_and_guarantee) parts.push(`      - العرض والدعوة: "${sc.cta_and_guarantee}"`);
            });
          }
        });
      }

      strategyContext = parts.join('\n');
    }

    // 3. Build system instruction
    const personaInstruction = PERSONA_PROMPTS[persona as keyof typeof PERSONA_PROMPTS] || PERSONA_PROMPTS.funnel_architect;

    const languageInstruction = language === 'ar'
      ? `
MANDATORY LANGUAGE RULE:
Respond in professional, high-converting, fluent Arabic (لغة عربية تسويقية فصيحة واحترافية وبأعلى معايير كتابة نصوص البيع المباشر).
Keep technical acronyms (AIDA, PAS, ROAS, Funnel, Meta Ads, CTA) in brackets or transliterated alongside Arabic explanations.
`.trim()
      : `
Respond in clear, professional, direct-response English.
`.trim();

    const fullSystemPrompt = `
${personaInstruction}

${brandDNA}

${strategyContext}

${ragContext}

${languageInstruction}

INSTRUCTIONS:
- Directly answer the user's prompt by synthesizing the retrieved Course Frameworks with the active Client Brand DNA and Saved Strategy.
- Use clean Markdown with bold headings, bullet points, and code/quote blocks where applicable.
- Reference the course frameworks applied (e.g., AIDA, PASE System, 3-Pillar Ecosystem).
`.trim();

    // 4. Generate response with Gemini
    const aiResponse = await generateGeminiResponse(fullSystemPrompt, prompt, 0.7);

    return NextResponse.json({
      response: aiResponse,
      citations,
      persona
    });
  } catch (err: any) {
    console.error('Consultant API uncaught error:', err);
    return NextResponse.json({
      response: 'عذراً، حدث خطأ مؤقت أثناء معالجة الطلب. يرجى المحاولة مرة أخرى.',
      citations: [],
      error: err.message
    }, { status: 200 });
  }
}
