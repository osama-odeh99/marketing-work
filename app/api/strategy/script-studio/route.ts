import { NextResponse } from 'next/server';
import { searchQdrantKnowledge } from '@/lib/qdrant';
import { generateGeminiResponse } from '@/lib/gemini';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      action,
      scriptType, // 'direct_sales' | 'indirect_sales' | 'storytelling'
      dialect = 'palestinian', // 'palestinian' | 'egyptian' | 'gulf' | 'msa'
      productData = {},
      angles = null,
      persona = null,
      vSearchData = null,
      brandDNA = '',
      vSearchContext = '',
      currentText = '',
      instruction = '',
      customGptData = {}
    } = body;

    // Helper for dialect description in prompts
    const getDialectInstruction = (d: string) => {
      switch (d) {
        case 'egyptian':
          return 'اللهجة المصرية العامية الودودة المحترمة جداً، بأسلوب تسويقي ذكي ومحبوب (مثل أسلوب صناع المحتوى المصريين المحترفين)، بدون ابتذال.';
        case 'gulf':
          return 'اللهجة الخليجية البيضاء الجذابة والأنيقة المفهومة في كل دول الخليج.';
        case 'msa':
          return 'اللغة العربية الفصحى المعاصرة والسلسة والمقنعة، المناسبة للإعلانات الرسمية وحملات الشركات B2B ورسائل البريد الإلكتروني.';
        case 'palestinian':
        default:
          return 'اللهجة الفلسطينية / الشامية البيضاء الطبيعية والمؤثرة، السلسة والواثقة، بدون تكلف فصيح وبدون عامية مبتذلة.';
      }
    };

    // =========================================================================
    // ACTION 1: AUDIT READINESS & DETECT MISSING INFO (Pre-Flight Auditor)
    // =========================================================================
    if (action === 'audit_readiness') {
      const { 
        name, 
        category, 
        core_problem, 
        key_features, 
        target_audience,
        story_hero 
      } = productData;

      const missingItems: Array<{ key: string; label: string; whyNeeded: string }> = [];

      if (!name || name.trim().length < 2) {
        missingItems.push({
          key: 'name',
          label: 'اسم المنتج أو الخدمة',
          whyNeeded: 'أساسي ليعرف المشاهد ما نتحدث عنه بدقة في الإعلان.'
        });
      }

      if (!core_problem || core_problem.trim().length < 5) {
        missingItems.push({
          key: 'core_problem',
          label: 'المشكلة ونقاط الألم العميقة',
          whyNeeded: 'ضروري لصياغة الخطاف (Hook) وتعميق المشكلة والتحليل.'
        });
      }

      if (!category || category.trim().length < 2) {
        missingItems.push({
          key: 'category',
          label: 'التصنيف والمجال',
          whyNeeded: 'لتحديد نوع القطاع والمصطلحات التخصصية المستخدمة.'
        });
      }

      if (!key_features || key_features.trim().length < 5) {
        missingItems.push({
          key: 'key_features',
          label: 'المزايا التنافسية والقيمة المضافة',
          whyNeeded: 'لإبراز التفوق الفني والعملي على المنافسين.'
        });
      }

      if (!target_audience || target_audience.trim().length < 2) {
        missingItems.push({
          key: 'target_audience',
          label: 'العميل المستهدف (Buyer Persona)',
          whyNeeded: 'لتخصيص نبرة الخطاب ولغة الحوار لنفس الشخصية المستهدفة.'
        });
      }

      if (scriptType === 'storytelling' && (!story_hero || story_hero.trim().length < 2)) {
        missingItems.push({
          key: 'story_hero',
          label: 'تحديد بطل القصة والموقف الواقعي',
          whyNeeded: 'لبناء قصة تسويقية تلمس مشاعر الجمهور حول شخصية واقعية تواجه صراعاً حقيقياً.'
        });
      }

      // Calculate readiness score (Core items only: Name, Problem, Category, Features, Audience)
      const totalChecks = scriptType === 'storytelling' ? 6 : 5;
      const passedChecks = totalChecks - missingItems.length;
      const score = Math.max(10, Math.round((passedChecks / totalChecks) * 100));

      // Generate AI suggestions for missing items if any
      let suggestions: Record<string, string> = {};
      if (missingItems.length > 0) {
        try {
          const auditSystemPrompt = `
أنت مدقق استراتيجي ومستشار تسويقي ذكي. بناءً على بيانات المشروع المتوفرة، اقترح نصوصاً واقعية ومناسبة للبيانات الناقصة لمساعدة صاحب المشروع في تعبئتها فوراً بنقرة زر.
أخرج JSON فقط بدون علامات markdown:
{
  "suggestions": {
    "category": "اقتراح تصنيف ومجال...",
    "core_problem": "اقتراح مشكلة ونقاط ألم عميقة...",
    "key_features": "اقتراح مزايا تنافسية فنية...",
    "target_audience": "اقتراح الشريحة المستهدفة...",
    "story_hero": "اقتراح بطل للقصة وموقف واقعي..."
  }
}
`.trim();

          const auditUserPrompt = `
بيانات المشروع المتوفرة:
- الاسم: ${name || 'مشروع تجاري'}
- المجال: ${category || 'تجارة عامة'}
- الهوية: ${brandDNA ? brandDNA.slice(0, 500) : ''}
- سياق V-Search: ${vSearchContext ? vSearchContext.slice(0, 500) : ''}
- الحقول الناقصة: ${missingItems.map(m => m.label).join(', ')}

أخرج JSON بالاقتراحات الجاهزة:
`.trim();

          const auditResp = await generateGeminiResponse(auditSystemPrompt, auditUserPrompt, 0.4);
          const cleanJson = auditResp.replace(/^```json/i, '').replace(/```$/i, '').trim();
          const parsed = JSON.parse(cleanJson);
          suggestions = parsed.suggestions || {};
        } catch (e) {
          console.warn('AI suggestions error:', e);
        }
      }

      return NextResponse.json({
        score,
        isReady: missingItems.length === 0,
        missingItems,
        suggestions
      }, { status: 200 });
    }

    // =========================================================================
    // ACTION 2: GENERATE VIDEO SCRIPT (Direct, Indirect, Storytelling)
    // =========================================================================
    if (action === 'generate_video_script') {
      const {
        name,
        category,
        price_offer,
        core_problem,
        key_features,
        contact_cta,
        target_audience,
        story_hero
      } = productData;

      if (!name) {
        return NextResponse.json({ error: 'اسم المنتج أو الخدمة مطلوب لتوليد السكريبت' }, { status: 400 });
      }

      const dialectDescription = getDialectInstruction(dialect);

      // RAG Retrieval
      let ragKnowledge = '';
      try {
        const query = `كتابة سكريبت إعلاني ${scriptType} هوك خطاف المشكلة الحل ${name} ${category || ''}`;
        const docs = await searchQdrantKnowledge(query, 3);
        if (docs && docs.length > 0) {
          ragKnowledge = docs.map((d: any) => d.content).join('\n---\n');
        }
      } catch (e) {
        console.warn('RAG search skipped:', e);
      }

      let systemPrompt = '';
      if (scriptType === 'direct_fast_30') {
        systemPrompt = `
أنت كبير كتاب الإعلانات الاستجابية المباشرة (Direct-Response Copywriter) ومخرج إعلانات الفيديو السريعة لمنصات (TikTok / Instagram Reels / Snapchat).
مهمتك: كتابة سكريبت إعلان بيعي خاطف وسريع (Direct Fast Hook) لا تتجاوز مدته 30 ثانية (30s Fast Ad).

⚠️ ضوابط صارمة وممنوع الكليشيهات والسطحية:
1. **الخطاف الافتتاحي (Hook - أول ثانيتين إلى 3 ثوانٍ)**: كسر التمرير فوري بسؤال استفهامي غير متوقع أو لقطة صادمة تلمس الألم أو التكلفة المالية مباشرة، بدون أي مقدمات باردة.
2. **الوجع والحل المباشر (ثواني 4-15)**: توضيح المشكلة بسرعة وطرح المنتج فوراً مع ميزة هندسية أو رقمية قاطعة بالأرقام والمواصفات الحقيقية.
3. **عرض الـ COD الحصري والضمان (ثواني 16-24)**: السعر المميز، التوصيل السريع لباب البيت، والأهم: ضمان الفحص والمعاينة قبل دفع أي فلس.
4. **الدعوة للطلب (CTA - ثواني 25-30)**: كول تو أكشن صريح ومباشر وسهم الشاشة.
5. توفير نسختين متكاملتين:
   - "clean_voiceover": نص الإعلان كاملاً مكثفاً وسريعاً بدون فواصل للمعلق الصوتي.
   - "storyboard": جدول مشاهد تفصيلي من 3 إلى 5 مشاهد سريعة (رقم المشهد، المدة 0:00-0:05، الوصف البصري التفصيلي، النص الصوتي، والنص المكتوب على الشاشة On-Screen).

اللهجة المطلوبة:
${dialectDescription}

أخرج كائن JSON صالح فقط بدون markdown:
{
  "title": "إعلان خاطف وسريع (30 ثانية) - ${name}",
  "duration": "30 ثانية (خاطف / ريلز وتيك توك)",
  "framework": "Direct Fast Hook (30s)",
  "hook": "الخطاف الصادم في أول 3 ثوانٍ...",
  "slogan": "السلوجان الخاطف...",
  "clean_voiceover": "النص الصافي للفويس أوفر بالكامل...",
  "storyboard": [
    {
      "scene_number": 1,
      "duration": "0:00 - 0:05",
      "visual_description": "لقطة خاطفة ومثيرة...",
      "audio_voiceover": "...",
      "on_screen_text": "..."
    }
  ],
  "breakdown": {
    "hook": "...",
    "problem_and_solution": "...",
    "offer_and_guarantee": "...",
    "call_to_action": "..."
  }
}
`.trim();
      } else if (scriptType === 'comparison_vs') {
        systemPrompt = `
أنت كبير استراتيجيي إعلانات المقارنة وتحدي الجودة (Comparison & Versus Video Ads) في التجارة الإلكترونية بنظام COD.
مهمتك: صياغة سكريبت إعلان مقارنة صريحة وجريئة بين منتجنا والبدائل التجارية الرخيصة/العشوائية بالسوق (المدة: 30 إلى 60 ثانية).

⚠️ ضوابط صارمة للجودة والمقارنة العلمية والمالية:
1. **الخطاف الافتتاحي (Hook)**: وضع المشاهد أمام مفترق طرق وصدمة مقارنة مالية وتشغيلية مباشرة (مثلاً: فرق الخسارة بين قطعة تدوم وقطعة تتلف وتكلف آلافاً).
2. **فضح عيوب البدائل التجارية بالأرقام**: استخدام وقائع حقيقية (الحديد الضعيف، اللحام العشوائي الذي يفشل في التيست، التكلفة المتكررة، ضياع الوقت).
3. **إبراز تفوق منتجنا الهندسي والعملي**: الخامات المعتمدة، القص بالليزر، الدهان الإلكتروستاتيكي، التثبيت على مسامير الفابريكا، والعمر الطويل.
4. **تفنيد المعادلة المالية**: إثبات أن الشراء الذكي لمنتجنا يوفر أضعاف ثمنه من أول شهر مقارنة بترقيع البدائل الرخيصة.
5. **عرض الـ COD وضمان المعاينة**: "ما توثق بالحكي.. عاين وافحص وقارن بعينك قبل ما تدفع أي شيكل!".
6. المخرجات المزدوجة:
   - "clean_voiceover": النص الصافي الكامل بدون فواصل للمعلق الصوتي.
   - "storyboard": جدول مشاهد تفصيلي (4 إلى 6 مشاهد بمقارنات بصرية Split Screen).

اللهجة المطلوبة:
${dialectDescription}

أخرج كائن JSON صالح فقط بدون markdown:
{
  "title": "إعلان مقارنة صريحة وتحدي الجودة - ${name}",
  "duration": "45 ثانية (مقارنة وتحدي البدائل)",
  "framework": "Comparison & Versus (Us vs Market)",
  "hook": "خطاف المقارنة الصادم...",
  "slogan": "سلوجان التفوق...",
  "clean_voiceover": "النص الصافي للفويس أوفر بالكامل...",
  "storyboard": [
    {
      "scene_number": 1,
      "duration": "0:00 - 0:06",
      "visual_description": "شاشة مقسومة (Split Screen) تقارن البديل الرديء مع منتجنا الفولاذي...",
      "audio_voiceover": "...",
      "on_screen_text": "..."
    }
  ],
  "breakdown": {
    "hook": "...",
    "market_flaws": "...",
    "our_superiority": "...",
    "financial_savings": "...",
    "call_to_action": "..."
  }
}
`.trim();
      } else if (scriptType === 'before_after') {
        systemPrompt = `
أنت خبير إعلانات التحول الجذري وصدمة النتيجة (Before & After Transformation Ads).
مهمتك: صياغة سكريبت فيديو يعتمد على صدمة التحول بين واقع المشكلة المعقد وواقع النتيجة السلسة المريحة (المدة: 30 إلى 60 ثانية).

⚠️ ضوابط ومراحل الهيكل:
1. **المرحلة 1: الواقع المزعج (Before)**: إظهار المعاناة الحقيقية، الخسائر المالية وتضييع الوقت، الإحباط من الحلول القديمة.
2. **اللحظة الفاصلة (The Turning Point)**: التعرف على المنتج واستخدامه المباشر.
3. **المرحلة 2: النتيجة المبهرة والراحة (After)**: استعراض المظهر النهائي، قوة الأداء، التوفير، والشعور بالاطمئنان والتميز.
4. **عرض الـ COD وضمان الفحص**: تأكيد أن العميل يرى ويفحص النتيجة بعينه قبل دفع أي مبلغ.
5. **الـ CTA**: دعوة سريعة وحاسمة للطلب.
6. توفير نسختين: clean_voiceover و storyboard (4 إلى 6 مشاهد توضح التحول).

اللهجة المطلوبة:
${dialectDescription}

أخرج JSON صالح فقط بدون markdown:
{
  "title": "إعلان قبل وبعد وصدمة التحول - ${name}",
  "duration": "45 ثانية (تحول ونتيجة ملموسة)",
  "framework": "Before & After Transformation",
  "hook": "خطاف التحول والنتيجة...",
  "slogan": "سلوجان التحول...",
  "clean_voiceover": "النص الصافي للفويس أوفر بالكامل...",
  "storyboard": [
    {
      "scene_number": 1,
      "duration": "0:00 - 0:07",
      "visual_description": "مشهد قبل: المعاناة والإحباط من المشكلة بالأرقام...",
      "audio_voiceover": "...",
      "on_screen_text": "..."
    }
  ],
  "breakdown": {
    "before_state": "...",
    "turning_point": "...",
    "after_state": "...",
    "offer_guarantee": "...",
    "call_to_action": "..."
  }
}
`.trim();
      } else if (scriptType === 'direct_sales') {
        systemPrompt = `
أنت كبير كتاب الإعلانات الاستجابية المباشرة (Direct-Response Copywriter) ومخرج إعلانات الفيديو والموشن جرافيك.
مهمتك: كتابة سكريبت إعلان بيعي مباشر (Direct Sales Script) لفيديو موشن جرافيك سريع لا تزيد مدته عن دقيقة واحدة (60 ثانية).

⚠️ ضوابط صارمة للجودة والمحتوى التحليلي (ممنوع منعاً باتاً السطحية والكليشيهات):
1. **ممنوع الكليشيهات والعبارات الإنشائية الفارغة**: إياك واستخدام عبارات مثل "شاحنتك غالية علينا"، "كلنا بنعرف"، "وفرنا لك الحل الأكيد".
2. **العمق التحليلي والواقع العملي**: استخدم لغة الأرقام، وتكاليف الأعطال والتبديل الحقيقية، والمواصفات الهندسية (الحديد المقوى بالليزر، الدهان الحراري الإلكتروستاتيكي، التثبيت على مسامير الشاسيه بدون تخريم لعدم إبطال التست).
3. **تخصيص الخطاب للباير بيرسونا المحددة**: خاطب مخاوفها الحسابية والتشغيلية مباشرة.

الهيكل المطلوب بدقة استناداً إلى أحدث أطر كتابة الإعلانات:
1. البداية بسؤال استفهامي قوي يلمس رغبة أو وجع المشاهد فوراً لفلترة الجمهور المهتم فقط في أول 3 ثوانٍ.
2. استعراض خدمات وميزات المنتج التنافسية باختصار شديد ومقنع وبالأرقام والمواصفات.
3. الإغلاق بالكول تو أكشن (CTA) الواضح مع وسيلة التواصل.
4. ختام بسلوجان (شعار لفظي مبتكر ولافت) تبتكره للبراند.
5. توفير نسختين متكاملتين:
   - "clean_voiceover": نص الإعلان كاملاً بدون فواصل أو إشارات للمشاهد ليتم نسخه فوراً للمعلق الصوتي (الفويس أوفر).
   - "storyboard": جدول مشاهد تفصيلي لمهندس الموشن جرافيك يحتوي على (رقم المشهد، المدة بالثواني، الوصف البصري التفصيلي، النص الصوتي المرافق، والنص المكتوب على الشاشة On-Screen Text).

اللهجة المطلوبة:
${dialectDescription}

أخرج كائن JSON صالح فقط بدون أي كلام خارجي وبدون علامات markdown:
{
  "title": "إعلان بيعي مباشر - ${name}",
  "duration": "دقيقة واحدة (60 ثانية)",
  "framework": "Direct Sales & Motion Graphics",
  "hook": "السؤال الاستفهامي الفلتر في البداية...",
  "slogan": "السلوجان المبتكر للشركة...",
  "clean_voiceover": "النص الصافي للفويس أوفر بالكامل...",
  "storyboard": [
    {
      "scene_number": 1,
      "duration": "0:00 - 0:08",
      "visual_description": "وصف حركة المشهد والموشن جرافيك...",
      "audio_voiceover": "النص الصوتي المسموع في هذا المشهد...",
      "on_screen_text": "النص البارز على الشاشة"
    }
  ],
  "breakdown": {
    "filter_question": "...",
    "competitive_features": "...",
    "call_to_action": "...",
    "slogan": "..."
  }
}
`.trim();
      } else if (scriptType === 'indirect_sales') {
        systemPrompt = `
أنت خبير صياغة سكريبتات الإعلانات غير المباشرة (Indirect Sales Scripts) القائمة على حل المشاكل اليومية (Problem-Solution Framework) لمدة لا تزيد عن دقيقة ونصف (90 ثانية).

⚠️ ضوابط صارمة للجودة والمحتوى التحليلي (ممنوع منعاً باتاً السطحية والكليشيهات):
1. **ممنوع الكليشيهات**: تجنب تماماً أي بدايات مستهلكة. ابدأ بموقف واقعي أو صدمة تكلفة مالية أو عطل حقيقي على الطريق.
2. **العمق التحليلي**: دمج تكلفة التبديل للأصلي، مخاطر الحصى والمطبات، والفرق بين الحلول الترقيعية باللحام العشوائي والحل الهندسي المخصص.

الهيكل الخماسي الصارم المطلوب:
1. عرض المشكلة (Problem): المشكلة اليومية الشائعة التي يعيشها العميل وواقعها التشغيلي.
2. عواقب المشكلة وتضخيمها (Agitation / Consequences): الأثر المالي الحقيقي وفواتير الصيانة وتعطيل الشغل.
3. طرح المنتج والحل الفعال (Solution & Product): اسم المنتج، وميزاته الهندسية وطريقة حله الجذرية.
4. النتائج والتحول (Transformation & Results): التوفير الحقيقي، راحة البال، وضمان المعاينة قبل الدفع.
5. الإغلاق بالكول تو أكشن (CTA): التوجيه للطلب ورقم التواصل أو الرابط.
6. تقديم نسختين:
   - "clean_voiceover": النص كاملاً بدون فواصل للمعلق الصوتي.
   - "storyboard": مشاهد مفصلة للمونتير ومصمم الفيديو (رقم المشهد، المدة، الوصف البصري، الصوت، والنص المكتوب على الشاشة).

اللهجة المطلوبة:
${dialectDescription}

أخرج JSON صالح فقط بدون markdown:
{
  "title": "إعلان غير مباشر (الهيكل الخماسي) - ${name}",
  "duration": "دقيقة ونصف (90 ثانية)",
  "framework": "Indirect 5-Stage Problem-Solution",
  "hook": "الخطاف الاستفتاحي...",
  "clean_voiceover": "النص الكامل الصافي للفويس أوفر...",
  "storyboard": [
    {
      "scene_number": 1,
      "duration": "0:00 - 0:15",
      "visual_description": "...",
      "audio_voiceover": "...",
      "on_screen_text": "..."
    }
  ],
  "breakdown": {
    "problem": "...",
    "consequences": "...",
    "solution": "...",
    "results": "...",
    "call_to_action": "..."
  }
}
`.trim();
      } else {
        // Storytelling
        systemPrompt = `
أنت كاتب سيناريو وقصص تسويقية استثنائي (Storytelling Marketer).
مهمتك: صياغة سكريبت فيديو مدته لا تزيد عن دقيقتين (120 ثانية) يعتمد على قصة درامية واقعية تلمس مشاعر الجمهور وتطرح حلاً مقنعاً.

⚠️ ضوابط صارمة للجودة والمحتوى التحليلي (ممنوع منعاً باتاً السطحية):
1. ابتعد عن الحوارات المصطنعة والكليشيهات. الحوار يجب أن يكون نابعاً من صميم لغة الصناعة ومصطلحات السائقين والورش اليومية.
2. بناء الصراع حول موقف حقيقي (كسر كشاف أصلي ثمنه باهظ، أو الفشل في فحص الترخيص والتست بسبب تعديل لحام خاطئ، أو ضياع نقلة بسبب عطل).

الهيكل القصصي الصارم:
1. البطل (Hero): شخصية واقعية تمثل العميل المستهدف تواجه موقفاً مهنياً حقيقياً.
2. الصراع والأحداث (Conflict): موقف واقعي يبرز المعاناة والتوتر المالي أو التشغيلي.
3. المشكلة (Core Problem): تحديد المشكلة بدقة.
4. الحل والتجربة الشخصية الناصحة (Solution & Word of Mouth): تدخل طرف ناصح أو زميل يحكي تجربته الناجحة مع المنتج، ويعدد أهم 5 ميزات فنية حاسمة.
5. الكول تو أكشن (Call to Action): دعوة مباشرة للطلب مع وسيلة التواصل.
6. مخرجات مزدوجة:
   - "clean_voiceover": حوار القصة كاملاً مع أصوات الشخصيات بدون إرشادات بصرية للتسجيل الصوتي المباشر.
   - "storyboard": ستوري بورد بصري تفصيلي بالمشاهد والحركات للمخرج والمصمم.

اللهجة المطلوبة:
${dialectDescription}

أخرج JSON صالح فقط بدون markdown:
{
  "title": "قصة تسويقية درامية - ${name}",
  "duration": "دقيقتان (120 ثانية)",
  "framework": "Emotional Storytelling & 5-Key Points",
  "hook": "افتتاحية القصة اللافتة...",
  "clean_voiceover": "نص الحوار والقصة الصافي بالكامل...",
  "storyboard": [
    {
      "scene_number": 1,
      "duration": "0:00 - 0:20",
      "visual_description": "...",
      "audio_voiceover": "...",
      "on_screen_text": "..."
    }
  ],
  "breakdown": {
    "hero": "...",
    "conflict": "...",
    "problem": "...",
    "solution_5_points": "...",
    "call_to_action": "..."
  }
}
`.trim();
      }

      const userPrompt = `
بيانات المشروع والمنتج:
- اسم المنتج: ${name}
- التصنيف/المجال: ${category || 'عام'}
- السعر والعرض والضمان: ${price_offer || 'عرض مميز مع توصيل سريع وضمان فحص ومعاينة قبل الدفع'}
- المشكلة الأساسية ونقاط الألم العميقة: ${core_problem || ''}
- المزايا والمواصفات الفنية: ${key_features || 'جودة متينة، أداء موثوق، وتوفير حقيقي'}
- بيانات التواصل للكول تو أكشن (CTA): ${contact_cta || 'الطلب عبر الرابط أو الرسائل المباشرة'}
- الجمهور المستهدف: ${target_audience || (persona ? `${persona.persona_type} (${persona.name_age || ''})` : 'المحترفون في المجال')}
${story_hero ? `- بطل القصة المقترح والموقف الواقعي: ${story_hero}` : ''}

[تحليل سيكولوجيا وزوايا المنتج المعتمدة في الاستوديو (COD Angles)]:
${angles ? JSON.stringify(angles, null, 2) : ''}

[الباير بيرسونا المستهدفة بدقة]:
${persona ? JSON.stringify(persona, null, 2) : ''}

[سياق تحليل المنافسين والفجوات من V-Search]:
${vSearchData?.step3_competitor_analysis ? JSON.stringify(vSearchData.step3_competitor_analysis, null, 2) : ''}

سياق البراند:
${brandDNA || 'براند موثوق يضع راحة العميل أولاً ويوفر حلولاً هندسية وعملية متينة.'}

معارف إعلانية:
${ragKnowledge ? ragKnowledge.slice(0, 1500) : ''}

المطلوب: أخرج كائن JSON بالسكريبت المطلوب مبنياً على أساس تحليلي دسم، ولغة واقعية ومقنعة:
`.trim();

      const response = await generateGeminiResponse(systemPrompt, userPrompt, 0.6);
      let parsedScript: any = {};
      try {
        const cleanJson = response.replace(/^```json/i, '').replace(/```$/i, '').trim();
        parsedScript = JSON.parse(cleanJson);
      } catch (err) {
        console.error('Failed to parse script JSON:', err, response);
        parsedScript = {
          title: `سكريبت إعلاني - ${name}`,
          duration: 'دقيقة واحدة',
          framework: scriptType,
          hook: `لو إنت بتدور على حل حقيقي لمشكلة ${name}، ركز معي ثواني!`,
          clean_voiceover: `لو إنت بتدور على حل حقيقي وبتعاني من البدائل الرديئة، جبنالك ${name} بالمواصفات الأصلية. اطلب الآن واستفيد من العرض وضمان المعاينة قبل الدفع!`,
          storyboard: [
            {
              scene_number: 1,
              duration: "0:00 - 0:10",
              visual_description: "لقطة سريعة للمشكلة ثم استعراض للمنتج في يد العميل",
              audio_voiceover: "لو بتدور على أفضل جودة، وفرنا لك الحل الأكيد.",
              on_screen_text: "الحل النهائي لمشكلتك"
            }
          ]
        };
      }

      return NextResponse.json({ script: parsedScript }, { status: 200 });
    }

    // =========================================================================
    // ACTION 3: GENERATE 5 SOCIAL MEDIA POSTS (Awareness, Viral, Poll, Value, Meme)
    // =========================================================================
    if (action === 'generate_social_posts') {
      const {
        name,
        category,
        price_offer,
        core_problem,
        key_features,
        contact_cta
      } = productData;

      if (!name) {
        return NextResponse.json({ error: 'اسم المشروع أو المنتج مطلوب لتوليد المنشورات' }, { status: 400 });
      }

      const dialectDescription = getDialectInstruction(dialect);

      const systemPrompt = `
أنت كبير استراتيجيي المحتوى التسويقي، وتحليل الأسواق، وصناعة المحتوى الفيروسي المؤثر في التجارة الإلكترونية والأعمال.
مهمتك: كتابة 5 منشورات سوشيال ميديا نوعية مختلفة تماماً في الغرض والهيكل استناداً إلى أحدث أطر المحتوى التسويقي للمحاضرة 4.

⚠️ ضوابط صارمة وحاسمة للجودة والمحتوى التحليلي (ممنوع منعاً باتاً الكلام السطحي أو الكليشيهات):
1. **ممنوع الكليشيهات والعبارات الإنشائية الفارغة**: إياك أن تبدأ المنشور بـ "شاحنتك غالية علينا"، "هل تعلم أن..." الساذجة، "وفرنا لك الحل الأكيد"، أو "كلنا بنعرف إن...".
2. **العمق التحليلي ولغة الأرقام والواقع العملي**: يجب أن يكون كل منشور دسم ومبني على أساس تحليلي يلمس عصب المجال:
   - تكاليف الأعطال والتبديل الحقيقية بالأرقام والواقع المالي.
   - مخاطر الطرقات والمطبات أو الظروف التشغيلية القاسية.
   - الفروقات الفنية العميقة (مثل نوع الحديد، سمك القطع، القص بالليزر، الدهان الحراري الإلكتروستاتيكي، التثبيت على مسامير الشاسيه بدون تخريم لعدم إبطال ترخيص المركبة أو إحداث صدأ).
   - توظيف اعتراضات الزبائن ونقاط الألم العميقة المستخرجة من تحليل سيكولوجية المنتج (COD Angles).
   - توجيه المنشورات خصيصاً لمخاطبة عقلية شخصية المشتري المحددة (Buyer Persona) وحساباتها اليومية.
3. **تفصيل المنشورات الخمسة:**
   - **المنشور 1 (زيادة الوعي السريع - 5 جمل كحد أقصى):** يبدأ بحقيقة سوقية أو مقارنة مالية صادمة وموجزة (مثلاً: خسارة كشاف أصلي بآلاف الشواكل في ثانية بسبب حصوة vs درع حماية يدوم سنوات)، يقدم الحل بهدوء وثقة، مع CTA تفاعلي لطيف: "سيب تعليق بنوع شاحنتك/مركبتك وهنرد عليك فوراً".
   - **المنشور 2 (تفاعل ومشاركة ونقاش فيروزي):** يطرح قضية فنية أو مقارنة خلافية حقيقية بين محترفي الصنعة (مثلاً: بين شبك الحماية المخصص vs التعديلات العشوائية باللحام)، يدفع المتخصصين وأصحاب الشأن لمشاركة البوست والتعليق لإثبات رأيهم.
   - **المنشور 3 (استبيان تصويت بالأرقام في التعليقات):** سيناريوهات واقعية ومحرجة لقرارات صيانة سابقة (1، 2، 3) تلمس معاناة حقيقية عاشها العميل.
   - **المنشور 4 (قيمة معرفية واستراتيجية نادرة + فكرة تصميم احترافي للمصمم):** يقدم معلومة هندسية أو صيانة نادرة وقيّمة جداً بدون بيع، مع وصف دقيق لإنفوجرافيك أو رسم هندسي يبرز احترافية البراند.
   - **المنشور 5 (كوميدي وميمز فيلم مصري شهير):** إسقاط ميمز سينمائي ذكي وغير مبتذل من فيلم مصري شهير (الناظر، اللمبي، القرموطي، عادل إمام...) مسقط على موقف فني حقيقي يعيشه الزبون في عمله أو صيانته.

اللهجة المطلوبة للمنشورات:
${dialectDescription}

أخرج كائن JSON فقط بدون markdown:
{
  "posts": [
    {
      "id": "post_1",
      "type": "awareness",
      "type_title": "منشور الوعي السريع (حد أقصى 5 جمل)",
      "badge": "📢 زيادة الوعي التحليلي",
      "content": "نص المنشور الكامل المبني على الأرقام والواقع...",
      "call_to_action": "سيب تعليق بنوع مركبتك...",
      "visual_or_image_idea": "اقتراح صورة واقعية أو إنفوجرافيك...",
      "hashtags": ["#هاشتاق1", "#هاشتاق2"]
    },
    {
      "id": "post_2",
      "type": "engagement",
      "type_title": "منشور التفاعل والمشاركة الفيروسي (نقاش مهني)",
      "badge": "🚀 تفاعل وشير مهني",
      "content": "...",
      "call_to_action": "شارك البوست مع فني الصيانة أو صاحبك...",
      "visual_or_image_idea": "...",
      "hashtags": []
    },
    {
      "id": "post_3",
      "type": "survey",
      "type_title": "منشور استبياني بالأرقام في التعليقات",
      "badge": "📊 تصويت واستبيان واقعي",
      "content": "...",
      "call_to_action": "اكتب 1 أو 2 أو 3 في الكومنتات...",
      "visual_or_image_idea": "تصميم مقارنة بسيط بالأرقام",
      "hashtags": []
    },
    {
      "id": "post_4",
      "type": "value_with_image",
      "type_title": "معلومة هندسية/صيانة مع اقتراح التصميم (سلطة معرفية)",
      "badge": "💡 قيمة ومعلومة تخصصية",
      "content": "...",
      "call_to_action": "احفظ البوست عندك للرجوع إليه",
      "visual_or_image_idea": "وصف دقيق لإنفوجرافيك أو مخطط هندسي للمصمم...",
      "hashtags": []
    },
    {
      "id": "post_5",
      "type": "humor",
      "type_title": "منشور كوميدي وميمز فيلم مصري على موقف صيانة",
      "badge": "🎭 كوميدي وترفيه هادف",
      "content": "...",
      "call_to_action": "منشن صاحبك اللي دايماً بصير معه هيك...",
      "visual_or_image_idea": "ميمز أو لقطة من فيلم مصري مع نص مركب عليها",
      "hashtags": []
    }
  ]
}
`.trim();

      const userPrompt = `
[بيانات المنتج والتحليل الاستراتيجي]:
- اسم المنتج: ${name}
- التصنيف/المجال: ${category || 'عام'}
- المشكلة ونقاط الألم العميقة: ${core_problem || (angles?.pain_points) || ''}
- المزايا والمواصفات الفنية: ${key_features || (angles?.features) || ''}
- السعر وعرض الـ COD: ${price_offer || 'عرض خاص مع معاينة وفحص قبل الدفع'}
- بيانات التواصل للـ CTA: ${contact_cta || 'الطلب عبر الموقع أو الرسائل'}

[تحليل سيكولوجيا وزوايا المنتج المعتمدة في الاستوديو (COD Angles)]:
${angles ? JSON.stringify(angles, null, 2) : 'ركز على توفير آلاف الشواكل في التبديل، تحمل الصدمات، ضمان المعاينة قبل الدفع.'}

[الباير بيرسونا المستهدفة بدقة]:
${persona ? JSON.stringify(persona, null, 2) : (productData.target_audience || 'المحترفون وأصحاب العمل')}

[تحليل السوق والفجوات من وثيقة V-Search]:
${vSearchData?.step3_competitor_analysis ? JSON.stringify(vSearchData.step3_competitor_analysis, null, 2) : ''}

[سياق وهوية البراند]:
${brandDNA || 'براند رائد وموثوق يركز على أعلى معايير الجودة والمتانة.'}

المطلوب: أخرج كائن JSON بالمنشورات الخمسة مبنية على أساس تحليلي دسم وعميق يبتعد عن السطحية:
`.trim();

      const response = await generateGeminiResponse(systemPrompt, userPrompt, 0.6);
      let parsedPosts: any[] = [];
      try {
        const cleanJson = response.replace(/^```json/i, '').replace(/```$/i, '').trim();
        const parsed = JSON.parse(cleanJson);
        parsedPosts = parsed.posts || [];
      } catch (err) {
        console.error('Failed to parse posts JSON:', err, response);
      }

      return NextResponse.json({ posts: parsedPosts }, { status: 200 });
    }

    // =========================================================================
    // ACTION 4: GENERATE CUSTOM GPT / SUPPORT BOT INSTRUCTIONS (المحاضرة 5)
    // =========================================================================
    if (action === 'generate_custom_gpt_instructions') {
      const {
        brand_name,
        industry,
        specialty,
        sales_channel,
        support_hours,
        educational_content_note
      } = customGptData;

      const systemPrompt = `
أنت مهندس توجيهات الذكاء الاصطناعي (AI Prompt Engineer) المتخصص في بناء الموظفين الافتراضيين وروبوتات خدمة العملاء (Custom GPTs & WhatsApp Bots).
مهمتك: صياغة نص التعليمات البرمجية الصارم والاحترافي (System Instructions) لموظف خدمة العملاء الافتراضي لهذا المشروع استناداً إلى معايير المحاضرة 5:

القواعد الصارمة التي يجب أن يتضمنها البرومبت:
1. تحديد هوية الموظف واختصاصه بدقة في مجال المشروع فقط.
2. قاعدة عدم الإجابة على أي سؤال خارج التخصص (الاعتذار بأدب وتأكيد أن الموظف مخصص لمجال المشروع فقط).
3. لهجة التحدث: ودودة، محترمة، وواضحة (يمكن اختيار اللهجة المصرية العامية المحترمة أو الشامية أو الفصحى حسب التخصيص).
4. استراتيجية الأسعار والاشتراكات: لا يقدم تفاوضات معقدة من تلقاء نفسه، بل يحيل العميل مباشرة إلى موظف المبيعات عبر الرابط أو الواتساب المحدد.
5. نصح السائل دائماً بالاطلاع على المحتوى التعليمي والفيديوهات في المنصة.
6. التذكير المستمر بمواعيد الدعم الفني اليومية للتواصل البشري.

المطلوب:
أخرج كائن JSON يحتوي على:
{
  "system_instructions": "نص التعليمات الكامل الجاهز للنسخ في خانة Instructions في Custom GPT...",
  "conversation_starters": [
    "سؤال مقترح 1...",
    "سؤال مقترح 2...",
    "سؤال مقترح 3...",
    "سؤال مقترح 4..."
  ],
  "best_practices_summary": "نصائح تشغيل الموظف الافتراضي..."
}
`.trim();

      const userPrompt = `
بيانات المشروع:
- اسم المشروع: ${brand_name || 'مشروعنا'}
- المجال والتخصص الدقيق: ${specialty || industry || 'التسويق والتجارة الإلكترونية'}
- قناة المبيعات والاشتراكات (رابط/واتساب): ${sales_channel || 'https://wa.me/your-number'}
- مواعيد عمل الدعم الفني: ${support_hours || 'يومياً من 9 صباحاً حتى 9 مساءً'}
- تفاصيل المحتوى والمنصة: ${educational_content_note || 'فيديوهات ومنشورات المنصة المعتمدة'}

أخرج كائن JSON بالتعليمات الكاملة:
`.trim();

      const response = await generateGeminiResponse(systemPrompt, userPrompt, 0.4);
      let parsedGpt: any = {};
      try {
        const cleanJson = response.replace(/^```json/i, '').replace(/```$/i, '').trim();
        parsedGpt = JSON.parse(cleanJson);
      } catch (err) {
        console.error('Failed to parse Custom GPT JSON:', err, response);
      }

      return NextResponse.json({ customGpt: parsedGpt }, { status: 200 });
    }

    // =========================================================================
    // ACTION 5: REFINE TEXT (AI Rewrite with instruction)
    // =========================================================================
    if (action === 'refine_text') {
      const dialectDescription = getDialectInstruction(dialect);
      const systemPrompt = `
أنت خبير كتابة وتعديل النصوص الإعلانية والتسويقية.
قم بتعديل وتحسين النص التالي بدقة بناءً على طلب المستخدم.
الالتزام باللهجة المطلوبة:
${dialectDescription}
أخرج النص المعدل فقط بدون أي مقدمات أو علامات إضافية.
`.trim();

      const userPrompt = `
النص الحالي:
${currentText}

تعليمات التعديل:
${instruction || 'قم بتحسين الصياغة لتكون أكثر جاذبية وإقناعاً وقوة'}

النص المعدل فقط:
`.trim();

      const refined = await generateGeminiResponse(systemPrompt, userPrompt, 0.5);
      return NextResponse.json({ refinedText: refined.trim() }, { status: 200 });
    }

    // =========================================================================
    // ACTION 6: SYNC STORYBOARD FROM VOICEOVER (Manual Voiceover Edit -> Auto Storyboard)
    // =========================================================================
    if (action === 'sync_storyboard_from_voiceover') {
      const {
        clean_voiceover,
        name,
        duration = '30 إلى 60 ثانية',
        dialect = 'palestinian',
        category = 'عام'
      } = body;

      if (!clean_voiceover || !clean_voiceover.trim()) {
        return NextResponse.json({ error: 'نص الفويس أوفر مطلوب لمزامنة مشاهد الستوري بورد' }, { status: 400 });
      }

      const dialectDescription = getDialectInstruction(dialect);

      const systemPrompt = `
أنت كبير مخرجي إعلانات الفيديو والموشن جرافيك في التجارة الإلكترونية.
قام كاتب الإعلانات بتعديل نص الفويس أوفر الصافي (Voiceover Script) يدوياً.
مهمتك: قراءة نص الفويس أوفر المعدل بدقة فائقة، وتقسيمه جملة جملة وتوليد جدول مشاهد الستوري بورد الاحترافي (Storyboard) ليتطابق 100% مع النص المعدل.

المعايير الصارمة:
1. الالتزام الحرفي بنص الفويس أوفر المعدل بحيث تتوزع كل جمله على مشاهد الستوري بورد بالترتيب، بدون زيادة أو نقصان أو تغيير في الكلام الصوتي المسموع (audio_voiceover).
2. تقدير التوقيت والمدد بالثواني بدقة (مثلاً: 0:00 - 0:06) لتناسب سرعة الإلقاء الطبيعية والمدة الإجمالية (${duration}).
3. لكل مشهد، كتابة وصف بصري تفصيلي جداً لمهندس الموشن جرافيك ومصمم الفيديو (visual_description): زاوية الكاميرا، حركة العناصر، لقطات مقربة، وتوجيهات المونتاج.
4. كتابة النص البارز على الشاشة (on_screen_text): كلمات مفتاحية قوية وموجزة تجذب العين أثناء التصفح الصامت.
5. استخراج الخطاف الافتتاحي (hook) من أول مشهد بدقة.

اللهجة المعتمدة في النصوص:
${dialectDescription}

أخرج كائن JSON صالح فقط بدون أي كلام خارجي وبدون علامات markdown:
{
  "hook": "الخطاف المستخرج من المشهد الأول...",
  "storyboard": [
    {
      "scene_number": 1,
      "duration": "0:00 - 0:05",
      "visual_description": "الوصف البصري التفصيلي للكاميرا والموشن جرافيك والممثل...",
      "audio_voiceover": "نص الجملة الأولى حرفياً كما جاءت في الفويس أوفر...",
      "on_screen_text": "النص البارز على الشاشة"
    }
  ]
}
`.trim();

      const userPrompt = `
اسم المنتج: ${name || 'المنتج'}
المجال: ${category}
المدة المستهدفة: ${duration}

نص الفويس أوفر المعدل يدوياً:
${clean_voiceover}

المطلوب: أخرج كائن JSON بجدول الستوري بورد المقسم والمطابق 100% لنص الفويس أوفر أعلاه:
`.trim();

      const response = await generateGeminiResponse(systemPrompt, userPrompt, 0.4);
      let parsedSynced: any = {};
      try {
        const cleanJson = response.replace(/^```json/i, '').replace(/```$/i, '').trim();
        parsedSynced = JSON.parse(cleanJson);
      } catch (err) {
        console.error('Failed to parse synced storyboard JSON:', err, response);
        // Fallback split into sentences
        const sentences = clean_voiceover.split(/[.،؟!\\n]+/).filter((s: string) => s.trim().length > 3);
        const scenes = sentences.map((s: string, idx: number) => ({
          scene_number: idx + 1,
          duration: `0:${String(idx * 5).padStart(2, '0')} - 0:${String((idx + 1) * 5).padStart(2, '0')}`,
          visual_description: `لقطة حركية تعبر عن: ${s.trim().slice(0, 50)}...`,
          audio_voiceover: s.trim(),
          on_screen_text: s.trim().slice(0, 30)
        }));
        parsedSynced = {
          hook: sentences[0] || 'الخطاف الإعلاني',
          storyboard: scenes
        };
      }

      return NextResponse.json({
        hook: parsedSynced.hook || '',
        storyboard: parsedSynced.storyboard || []
      }, { status: 200 });
    }

    return NextResponse.json({ error: 'إجراء غير معروف' }, { status: 400 });
  } catch (err: any) {
    console.error('Script Studio API Error:', err);
    return NextResponse.json({ error: err.message || 'Server error' }, { status: 500 });
  }
}
