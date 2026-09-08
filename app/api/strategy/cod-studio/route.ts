import { NextResponse } from 'next/server';
import { searchQdrantKnowledge } from '@/lib/qdrant';
import { generateGeminiResponse } from '@/lib/gemini';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { 
      action, 
      productData, 
      angles, 
      persona, 
      instruction, 
      currentScript, 
      brandDNA = '', 
      vSearchContext = '' 
    } = body;

    // =========================================================================
    // ACTION 1: GENERATE PRODUCT PSYCHOLOGY & ANGLES MATRIX
    // =========================================================================
    if (action === 'generate_product_angles') {
      const { name, category, price_offer, core_problem, key_features } = productData || {};

      if (!name) {
        return NextResponse.json({ error: 'اسم المنتج مطلوب لتوليد الزوايا التسويقية' }, { status: 400 });
      }

      // RAG Retrieval from COD e-commerce knowledge
      let ragKnowledge = '';
      try {
        const query = `تجارة إلكترونية دفع عند استلام COD اختيار المنتج المربح زوايا البيع سيكولوجية المستهلك ${name} ${category || ''} ${core_problem || ''}`;
        const docs = await searchQdrantKnowledge(query, 3);
        if (docs && docs.length > 0) {
          ragKnowledge = docs.map((d: any) => d.content).join('\n---\n');
        }
      } catch (e) {
        console.warn('RAG search skipped for cod angles:', e);
      }

      const systemPrompt = `
أنت كبير الخبراء في التجارة الإلكترونية بنظام الدفع عند الاستلام (COD) وسيكولوجية المستهلك وصياغة العروض التي لا تقاوم في فلسطين وبلاد الشام والعالم العربي.
مهمتك: تحليل هذا المنتج تحليلاً تسويقياً ونفسياً استثنائياً وفق نموذج تحليل المنتجات المتقدم واستخراج العناصر الثمانية الجوهرية (المنافع، المزايا، المشاكل، الأهداف، الاعتراضات وحلولها مع التركيز على المعاينة قبل الدفع، مشاعر الشراء، الأسئلة الشائعة، وزاوية الغرابة والفضول).

المعايير الصارمة:
1. ارجع كائن JSON صالح فقط بدون أي كلام خارجي وبدون علامات markdown (\`\`\`json).
2. استخدم لغة تسويقية ثاقبة، مقنعة، ومفهومة تمزج بين الفكر الاستراتيجي والواقع العملي للسوق.
3. في بند الاعتراضات (objections)، يجب أن تشمل دائماً حلول حاسمة تركز على راحة العميل (مثل: فحص ومعاينة المنتج قبل دفع أي فلس لمندوب التوصيل، التوصيل السريع لباب البيت، ضمان الاستبدال).
4. في بند كيف نجعل المنتج غريباً وغير تقليدي (unconventional_angle)، قدم زاوية بصرية أو ذهنية تكسر النمط (Pattern Interrupt) وتثير فضول المشاهد فوراً.

الشكل المطلوب لـ JSON:
{
  "benefits": "منافع المنتج العميقة والتحول في حياة العميل...",
  "features": "مزايا ومواصفات المنتج الفنية والمادية...",
  "pain_points": "مشاكل العميل الحقيقية اليومية التي يحلها المنتج...",
  "goals": "أهداف ورغبات العميل التي يريد تحقيقها من خلال المنتج...",
  "objections": "أبرز اعتراضات العملاء (السعر، الجودة، الخوف من التسوق أونلاين) والردود القاطعة عليها بضمان المعاينة قبل الدفع...",
  "emotions": "مشاعر المنتج وسيكولوجية الشراء (الفخر، راحة البال، التميز، تجنب الإحراج)...",
  "faqs": [
    {"question": "السؤال الشائع 1؟", "answer": "الإجابة الشافية والمطمئنة..."},
    {"question": "السؤال الشائع 2؟", "answer": "الإجابة الشافية والمطمئنة..."},
    {"question": "السؤال الشائع 3؟", "answer": "الإجابة الشافية والمطمئنة..."}
  ],
  "unconventional_angle": "الفكرة أو الزاوية الغريبة غير التقليدية التي تجعل المنتج يبرز ويلفت الانتباه ويكسر التمرير في منصات التواصل..."
}
`.trim();

      const userPrompt = `
[بيانات المنتج]:
- اسم المنتج: ${name}
- التصنيف/المجال: ${category || 'غير محدد'}
- السعر وعرض الـ COD: ${price_offer || 'غير محدد'}
- المشكلة الأساسية التي يحلها: ${core_problem || 'حل مشكلة يومية ملحة للعميل'}
- المزايا والمواصفات: ${key_features || 'جودة ممتازة وسهولة استخدام'}

[سياق المتجر والبراند]:
${brandDNA || 'متجر تجارة إلكترونية معتمد يركز على خدمة عملاء استثنائية ونظام الدفع عند الاستلام.'}

[سياق استراتيجية V-Search الحالية]:
${vSearchContext ? vSearchContext.slice(0, 1500) : 'ركز على بناء ثقة عالية وتقديم قيمة حقيقية تفوق السعر.'}

[معارف وخبرات كورس الـ COD]:
${ragKnowledge ? ragKnowledge.slice(0, 2000) : ''}

المطلوب: أخرج كائن JSON بالهيكل المطلوب فقط لتحليل سيكولوجية وزوايا هذا المنتج:
`.trim();

      const response = await generateGeminiResponse(systemPrompt, userPrompt, 0.5);
      let parsedAngles = {};
      try {
        const cleanJson = response.replace(/^```json/i, '').replace(/```$/i, '').trim();
        parsedAngles = JSON.parse(cleanJson);
      } catch (err) {
        console.error('Failed to parse JSON angles:', err, response);
        parsedAngles = {
          benefits: 'يوفر راحة بال حقيقية، يوفر الوقت والجهد، ويمنح نتيجة فورية وملموسة من أول استخدام.',
          features: key_features || 'مصنوع من خامات متينة وعالية الجودة، تصميم مريح وسهل الاستخدام، أداء موثوق.',
          pain_points: core_problem || 'المعاناة من الحلول التقليدية الرديئة، ضياع الوقت وتكاليف الصيانة المتكررة.',
          goals: 'الحصول على أداء مثالي بأقل تكلفة وجهد، والشعور بالرضا والاطمئنان.',
          objections: 'الخوف من رداءة المنتج أو عدم مطابقته للمواصفات: نرد بضمان المعاينة والفحص الكامل قبل دفع أي شيكل للمندوب مع سياسة استبدال فورية.',
          emotions: 'الثقة، راحة البال، الشعور بالتوفير الذكي، والمظهر الاحترافي.',
          faqs: [
            { question: 'هل بقدر أعاين المنتج قبل ما أدفع؟', answer: 'أكيد 100%! من حقك تفتح الطرد وتفحص المنتج براحتك قبل ما تدفع أي شيكل للمندوب.' },
            { question: 'كم بياخد التوصيل وقت؟', answer: 'التوصيل سريع جداً خلال 24 إلى 48 ساعة لحد باب بيتك أو محلك.' }
          ],
          unconventional_angle: 'تسليط الضوء على اختبار عملي صادم للمنتج (Stress Test) يثبت متانته الفائقة أمام الكاميرا ويكسر الشكوك فوراً.'
        };
      }

      return NextResponse.json({ angles: parsedAngles }, { status: 200 });
    }

    // =========================================================================
    // ACTION: GENERATE 3 CLEAN VIDEO AD SCRIPTS FOR THE PRODUCT (15s / 30s / 60s)
    // =========================================================================
    if (action === 'generate_3_product_scripts') {
      const { name, category, price_offer, core_problem, key_features, duration = '30s' } = productData || {};

      if (!name) {
        return NextResponse.json({ error: 'اسم المنتج مطلوب لتوليد السكريبتات' }, { status: 400 });
      }

      const durationMap: Record<string, { label: string; wordCount: string; pace: string }> = {
        '15s': { label: '15 ثانية', wordCount: '35 إلى 45 كلمة', pace: 'سريع جداً، مكثف، يركز على صدمة الهوك والحل الفوري ودعوة الشراء' },
        '30s': { label: '30 ثانية', wordCount: '70 إلى 85 كلمة', pace: 'خاطف ومباشر، يركز على المشكلة والحل والـ COD والمعاينة قبل الدفع' },
        '60s': { label: '60 ثانية', wordCount: '130 إلى 150 كلمة', pace: 'شامل ومقنع، يشرح تفاصيل التحول ومقارنة البدائل وضمان الفحص عند الاستلام' }
      };

      const durationInfo = durationMap[duration] || durationMap['30s'];
      const targetAudienceDesc = persona?.persona_type 
        ? `الجمهور المستهدف المفضل: ${persona.persona_type} (${persona.pain_points || ''} - ${persona.goals || ''})` 
        : 'الجمهور المستهدف: عام لعملاء التجارة الإلكترونية والدفع عند الاستلام';

      let ragKnowledge = '';
      try {
        const query = `سكريبت إعلاني فيديو هوك خطاف المشكلة الحل مقارنة قبل وبعد COD ${name} ${category || ''}`;
        const docs = await searchQdrantKnowledge(query, 3);
        if (docs && docs.length > 0) {
          ragKnowledge = docs.map((d: any) => d.content).join('\n---\n');
        }
      } catch (e) {
        console.warn('RAG search skipped for 3 ad scripts:', e);
      }

      const systemPrompt = `
أنت خبير إعلانات الفيديو التيك توك والريلز وكتابة الإعلانات الاستجابية المباشرة (Direct-Response Video Copywriting) في فلسطين والعالم العربي للتجارة الإلكترونية بنظام COD.
مهمتك: صياغة **3 سكريبتات إعلانية متكاملة ومختلفة الزوايا** لهذا المنتج فقط، بدقة عالية ولغة تسويقية مريحة ومقنعة للغاية.

المعايير الصارمة:
1. مدة كل سكريبت هي بالضبط: **${durationInfo.label}** (${durationInfo.wordCount})، بإيقاع: ${durationInfo.pace}.
2. اللهجة: فلسطينية / شامية بيضاء طبيعية وجذابة بدون تكلف ("بدل ما تضل تضيع وقتك ومصاريك...", "بتعاين وتفحص براحتك قبل ما تدفع ولا شيكل", "التوصيل سريع لحد باب بيتك والدفع عند الاستلام").
3. الزوايا الثلاث المطلوبة للسكريبتات:
   - **السكريبت 1: ⚡ إعلان خاطف وسريع وحل مباشر (Direct Fast Hook)**: يكسر التمرير في أول ثانيتين، يطرح المنتج كحل فوري ومريح.
   - **السكريبت 2: ⚔️ مقارنة صريحة وتحدي الجودة مع بدائل السوق (Comparison vs Cheap Market)**: يفضح رداءة البدائل التجارية ويكسر المقارنة السعرية بضمان الفحص باليد.
   - **السكريبت 3: ✨ قبل وبعد وصدمة التحول وتوفير المصاريف (Transformation & Relief)**: يعبر عن حالة التعب قبل استخدام المنتج ثم صدمة النتيجة المريحة والتوفير.
4. إرجاع كائن JSON صالح فقط بدون أي وسوم markdown وبدون شروحات إضافية.

الهيكل المطلوب لـ JSON:
{
  "scripts": [
    {
      "id": "script_1",
      "version_number": 1,
      "title": "النسخة 1: ⚡ إعلان خاطف وحل مباشر",
      "duration": "${durationInfo.label}",
      "angle_type": "direct_fast",
      "hook": "الخطاف الافتتاحي في أول 3 ثوانٍ...",
      "body": "نص الإعلان المقنع مع المزايا والحل...",
      "cta_and_guarantee": "الدعوة للطلب مع ضمان فحص الطرد باليد والتوصيل السريع...",
      "full_script": "النص الكامل الجاهز للإلقاء الصوتي والتسجيل..."
    },
    {
      "id": "script_2",
      "version_number": 2,
      "title": "النسخة 2: ⚔️ مقارنة البدائل وتحدي الجودة",
      "duration": "${durationInfo.label}",
      "angle_type": "comparison",
      "hook": "...",
      "body": "...",
      "cta_and_guarantee": "...",
      "full_script": "..."
    },
    {
      "id": "script_3",
      "version_number": 3,
      "title": "النسخة 3: ✨ قبل وبعد وصدمة التحول والتوفير",
      "duration": "${durationInfo.label}",
      "angle_type": "transformation",
      "hook": "...",
      "body": "...",
      "cta_and_guarantee": "...",
      "full_script": "..."
    }
  ]
}
`.trim();

      const userPrompt = `
[بيانات المنتج]:
- اسم المنتج: ${name}
- التصنيف: ${category || 'عام'}
- السعر وعرض الـ COD: ${price_offer || 'عرض خاص وتوصيل لباب البيت'}
- المشكلة الأساسية: ${core_problem || 'حل مشكلة يومية ملحة'}
- المزايا والمواصفات: ${key_features || 'جودة ممتازة ومتانة عالية'}
- المدة المطلوبة: ${durationInfo.label}
- ${targetAudienceDesc}

[سياق الزوايا السيكولوجية للمنتج إن وُجدت]:
${angles ? JSON.stringify(angles, null, 2) : 'منتج موثوق وعالي الجودة'}

[هوية المتجر]:
${brandDNA || 'متجر يضمن الفحص والمعاينة قبل الدفع عند الاستلام والتوصيل السريع'}

المطلوب: أخرج كائن JSON بالـ 3 سكريبتات بالصيغة المحددة بدقة.
`.trim();

      const response = await generateGeminiResponse(systemPrompt, userPrompt, 0.6);
      let parsedScripts = [];
      try {
        const cleanJson = response.replace(/^```json/i, '').replace(/```$/i, '').trim();
        const parsed = JSON.parse(cleanJson);
        parsedScripts = parsed.scripts || [];
      } catch (err) {
        console.error('Failed to parse 3 scripts JSON:', err, response);
        parsedScripts = [
          {
            id: 'script_1',
            version_number: 1,
            title: `النسخة 1: ⚡ إعلان خاطف وحل مباشر (${durationInfo.label})`,
            duration: durationInfo.label,
            angle_type: 'direct_fast',
            hook: `لو تعبت من مشاكل المنتجات التقليدية، وقف الفيديو ثواني بس!`,
            body: `بدل ما تضل تضيع وقتك ومصاريك على حلول بتخرب بعد أسبوعين، جبنالك ${name} الأصلي بأعلى متانة وأداء مضمون. حل عملي ومريح بريح راسك من أول يوم.`,
            cta_and_guarantee: `والأهم من هيك؟ بتعاين وتفحص المنتج بنفسك قبل ما تدفع ولا شيكل لمندوب التوصيل! اضغط تحت واطلب هلقيت!`,
            full_script: `لو تعبت من مشاكل المنتجات التقليدية، وقف الفيديو ثواني بس! بدل ما تضل تضيع وقتك ومصاريك على حلول بتخرب بعد أسبوعين، جبنالك ${name} الأصلي بأعلى متانة وأداء مضمون. والأهم من هيك؟ بتعاين وتفحص بنفسك قبل ما تدفع ولا شيكل لمندوب التوصيل! اضغط على الزر تحت واطلب هلقيت!`
          },
          {
            id: 'script_2',
            version_number: 2,
            title: `النسخة 2: ⚔️ مقارنة البدائل وتحدي الجودة (${durationInfo.label})`,
            duration: durationInfo.label,
            angle_type: 'comparison',
            hook: `مش كل منتج بالسوق بقدملك نفس الأداء والمتانة، اسمع الفرق بنفسك!`,
            body: `البدائل التجارية الرخيصة بتكلفك ضعف السعر صيانة ومشاكل. لكن مع ${name}، إنت ماخذ جودة هندسية بتتحمل أقسى الاستخدامات وبأفضل سعر مقابل القيمة.`,
            cta_and_guarantee: `ما في أي مخاطرة عليك! التوصيل لباب بيتك، افتح الطرد وافحص المتانة براحتك قبل ما تدفع أي فلس. اطلب الآن!`,
            full_script: `مش كل منتج بالسوق بقدملك نفس الأداء والمتانة، اسمع الفرق بنفسك! البدائل التجارية الرخيصة بتكلفك ضعف السعر صيانة ومشاكل. لكن مع ${name}، إنت ماخذ جودة بتتحمل أقسى الاستخدامات. والأحلى؟ ما في أي مخاطرة عليك! التوصيل لباب بيتك، افتح الطرد وافحص المتانة براحتك قبل ما تدفع أي فلس. اطلب الآن!`
          },
          {
            id: 'script_3',
            version_number: 3,
            title: `النسخة 3: ✨ قبل وبعد وصدمة التحول والتوفير (${durationInfo.label})`,
            duration: durationInfo.label,
            angle_type: 'transformation',
            hook: `بتعرف شو الفرق بين التعب اليومي وراحة البال؟`,
            body: `الفرق هو إنك تختار الحل الصح من البداية. ${name} صممناه عشان يوفر عليك الوقت والجهد والمصاريف الزايدة، وتشوف النتيجة بعينك من أول استخدام.`,
            cta_and_guarantee: `عرض اليوم مميز ومحدود، والتوصيل سريع مع ميزة المعاينة قبل الدفع عند الاستلام. اضغط الرابط واحصل عليه فوراً!`,
            full_script: `بتعرف شو الفرق بين التعب اليومي وراحة البال؟ الفرق هو إنك تختار الحل الصح من البداية. ${name} صممناه عشان يوفر عليك الوقت والجهد والمصاريف الزايدة، وتشوف النتيجة بعينك من أول استخدام. عرض اليوم مميز ومحدود، والتوصيل سريع مع ميزة المعاينة قبل الدفع عند الاستلام. اضغط الرابط واحصل عليه فوراً!`
          }
        ];
      }

      return NextResponse.json({ scripts: parsedScripts }, { status: 200 });
    }

    // =========================================================================
    // ACTION 2: GENERATE PERSONA-TAILORED AD SCRIPTS & VIDEO STRATEGY (PALESTINIAN)
    // =========================================================================
    if (action === 'generate_persona_scripts') {
      const { name, price_offer, duration = 'mixed' } = productData || {};
      const { persona_type, name_age, pain_points, goals, decision_factors } = persona || {};

      if (!name || !persona_type) {
        return NextResponse.json({ error: 'بيانات المنتج والباير بيرسونا مطلوبة' }, { status: 400 });
      }

      // RAG Retrieval for direct response hooks
      let ragKnowledge = '';
      try {
        const query = `سكريبت إعلاني فيديو هوك خطاف المشكلة الحل مقارنة قبل وبعد COD استهداف ${persona_type} ${name}`;
        const docs = await searchQdrantKnowledge(query, 3);
        if (docs && docs.length > 0) {
          ragKnowledge = docs.map((d: any) => d.content).join('\n---\n');
        }
      } catch (e) {
        console.warn('RAG search skipped for ad scripts:', e);
      }

      const systemPrompt = `
أنت كبير كتاب الإعلانات الاستجابية المباشرة (Direct-Response Copywriting) ومخرج إعلانات الفيديو الرقمية (TikTok / Reels / Meta Ads) المتخصص في التجارة الإلكترونية بنظام COD في فلسطين وبلاد الشام.

مهمتك: صياغة باقة متكاملة من 5 سكريبتات إعلانية احترافية متنوعة وموجهة خصيصاً لهذه الشخصية المستهدفة (Buyer Persona) لبيع هذا المنتج بأعلى معدل تحويل (Conversion Rate).

الزوايا الإعلانية الخمس الإلزامية في الباقة:
1. **النسخة 1: ⚡ إعلان خاطف وسريع وحل مباشر (30 ثانية - Direct Fast Hook)**:
   - مخصص للريلز وتيك توك وسناب شات.
   - كسر التمرير في أول ثانيتين، لمس وجع البيرسونا مباشرة بكلمتين، طرح المنتج كمخلص فوري، عرض الـ COD الحاسم مع فحص الطرد، و CTA فوري.
2. **النسخة 2: ⚔️ مقارنة صريحة وتحدي الجودة مع بدائل السوق (45 ثانية - Comparison vs Market)**:
   - مقارنة واقعية جريئة بين منتجنا والبدائل التجارية الرخيصة/العشوائية بالسوق بالأرقام والمتانة وتكلفة الصيانة المستمرة.
   - إثبات التفوق الفني والهندسي لمنتجنا وراحة البال، وتحدي المعاينة قبل الدفع: "عاين وافحص وقارن بنفسك قبل ما تدفع أي شيكل!".
3. **النسخة 3: ✨ قبل وبعد وصدمة التحول العملي وتوفير المصاريف (45 ثانية - Before & After Transformation)**:
   - تصوير حالة المعاناة والتوتر المالي أو العملي قبل المنتج ⬅️ لحظة استخدام المنتج ⬅️ النتيجة المبهرة وتوفير آلاف الشواكل والشعور بالفخر والراحة.
4. **النسخة 4: 🛡️ فك الاعتراضات وضمان المعاينة قبل الدفع (30 ثانية - Objection Buster & Risk Reversal)**:
   - مواجهة التردد والخوف من الشراء أونلاين: تأكيد فحص الطرد باليد والتأكد من الجودة والمقاس قبل دفع فلس واحد لمندوب التوصيل، والتوصيل السريع لباب البيت.
5. **النسخة 5: 🔄 زاوية المشكلة العميقة والحل الجذري (60 ثانية - Problem-Agitation-Solution)**:
   - تفكيك المشكلة التقنية العميقة التي يعيشها العميل يومياً، تضخيم العواقب بالأرقام، ثم تقديم المنتج كحل استثماري دائم.

القواعد الصارمة للهجة والأسلوب:
1. **اللهجة الفلسطينية / الشامية البيضاء الطبيعية والمقنعة:**
   - اكتب السكريبتات بلهجتنا الفلسطينية السلسة والواثقة، بدون تكلف فصيح جاف وبدون عامية مبتذلة.
   - استخدم مفردات حقيقية: "بدل ما تضل تضيع وقتك ومصاريك على...", "كلنا بنعرف قديش بتدايق لما...", "والأحلى من هيك بتعاين وتفحص على راحتك قبل ما تدفع ولا شيكل!", "التوصيل سريع لباب بيتك والدفع عند الاستلام".
2. **لكل نسخة من النسخ الخمس، وفر بدقة العناصر التالية:**
   - "version_number": الرقم (1 إلى 5)
   - "version_title": العنوان الكامل متضمناً الإيموجي والمدة والنمط (مثال: "النسخة 1: ⚡ إعلان خاطف وسريع (30 ثانية)")
   - "duration": مدة الفيديو (مثال: "30 ثانية", "45 ثانية", "60 ثانية")
   - "style_type": نوع النمط ("direct_fast_30", "comparison", "before_after", "objection_buster", "problem_solution")
   - "hook": الخطاف في أول 3 ثوانٍ
   - "story_or_problem": القصة وتعميق المشكلة
   - "solution_and_features": الحل والمزايا التنافسية
   - "offer_and_guarantee": عرض الـ COD وضمان المعاينة قبل الدفع
   - "call_to_action": الدعوة المباشرة للطلب
   - "full_script": السكريبت الكامل الجاهز للتصوير مع التوجيهات البصرية بين أقواس
   - "clean_voiceover": النص الصافي الكامل المخصص للتسجيل الصوتي بدون أي إرشادات بصرية
   - "storyboard": مصفوفة مشاهد من 3 إلى 5 مشاهد لمهندس الفيديو (scene_number, duration, visual_description, audio_voiceover, on_screen_text)

أخرج كائن JSON صالح فقط بدون markdown وبدون أي كلام خارجي:
{
  "scripts": [
    {
      "version_number": 1,
      "version_title": "النسخة 1: ⚡ إعلان خاطف وسريع (30 ثانية)",
      "duration": "30 ثانية",
      "style_type": "direct_fast_30",
      "hook": "الخطاف الصادم...",
      "story_or_problem": "...",
      "solution_and_features": "...",
      "offer_and_guarantee": "...",
      "call_to_action": "...",
      "full_script": "(توجيهات بصرية)\\nالنص...",
      "clean_voiceover": "نص الفويس أوفر الصافي الكامل...",
      "storyboard": [
        {
          "scene_number": 1,
          "duration": "0:00 - 0:05",
          "visual_description": "...",
          "audio_voiceover": "...",
          "on_screen_text": "..."
        }
      ]
    }
  ]
}
`.trim();

      const userPrompt = `
[بيانات المنتج]:
- اسم المنتج: ${name}
- السعر وعرض الـ COD: ${price_offer || 'عرض خاص مع توصيل سريع ودفع عند الاستلام بعد المعاينة'}
${duration ? `- المدة المفضلة: ${duration}` : ''}

[زوايا وسيكولوجية المنتج المعتمدة]:
${angles ? JSON.stringify(angles, null, 2) : 'منتج عالي الجودة يقدم حلاً مريحاً ومضموناً'}

[الباير بيرسونا المستهدفة بدقة]:
- اسم ونوع البيرسونا: ${persona_type} (${name_age || ''})
- نقاط الألم اليومية: ${pain_points || ''}
- الأهداف والرغبات: ${goals || ''}
- معايير اتخاذ قرار الشراء: ${decision_factors || 'الجودة، السعر العادل، وضمان المعاينة'}

[سياق البراند]:
${brandDNA || 'متجر معتمد وموثوق يركز على راحة العميل والدفع عند الاستلام'}

[معارف كتابة الإعلانات والـ COD]:
${ragKnowledge ? ragKnowledge.slice(0, 1500) : ''}

المطلوب: أخرج كائن JSON بالنسخ الإعلانية الخمس الاستراتيجية المتكاملة الموجهة لـ [${persona_type}] بلهجتنا الفلسطينية التسويقية المقنعة:
`.trim();

      const response = await generateGeminiResponse(systemPrompt, userPrompt, 0.6);
      let parsedScripts = [];
      try {
        const cleanJson = response.replace(/^```json/i, '').replace(/```$/i, '').trim();
        const parsed = JSON.parse(cleanJson);
        parsedScripts = parsed.scripts || [];
      } catch (err) {
        console.error('Failed to parse JSON scripts:', err, response);
        parsedScripts = [
          {
            version_number: 1,
            version_title: "النسخة 1: ⚡ إعلان خاطف وسريع (30 ثانية)",
            duration: "30 ثانية",
            style_type: "direct_fast_30",
            hook: `لو إنت من الناس اللي بتعاني من مشاكل ${name}، وقف الفيديو ثواني بس!`,
            story_or_problem: `بدل ما تضل تضيع وقتك وفلوسك على حلول بتخرب بعد يومين...`,
            solution_and_features: `جبنالك ${name} الأصلي بأعلى متانة وتحمل صدمات.`,
            offer_and_guarantee: `التوصيل لباب بيتك، وبتعاين وتفحص باليد قبل ما تدفع ولا شيكل!`,
            call_to_action: `اضغط على الرابط واطلب هلقيت واستفيد من العرض.`,
            full_script: `(لقطة مقربة للمشكلة)\nلو إنت من الناس اللي بتعاني من مشاكل ${name}، وقف الفيديو ثواني بس!\n(لقطة حماسية لظهور المنتج الأصلي)\nجبنالك ${name} الأصلي بأعلى متانة وتصميم فخم.\n(لقطة فحص الطرد باليد)\nوالأحلى من هيك؟ بتعاين وتفحص على راحتك قبل ما تدفع ولا شيكل!\n(شاشة الـ CTA)\nاضغط على الرابط تحت واطلب هلقيت!`,
            clean_voiceover: `لو إنت من الناس اللي بتعاني من مشاكل ${name}، وقف الفيديو ثواني بس! بدل ما تضل تضيع وقتك وفلوسك على حلول بتخرب بعد يومين، جبنالك ${name} الأصلي بأعلى متانة وتحمل صدمات. والأحلى من هيك؟ بتعاين وتفحص على راحتك قبل ما تدفع ولا شيكل! اضغط على الرابط تحت واطلب هلقيت!`,
            storyboard: [
              {
                scene_number: 1,
                duration: "0:00 - 0:05",
                visual_description: "لقطة خاطفة ومقربة للمشكلة ومعاناة السائق أو المستخدم",
                audio_voiceover: `لو إنت من الناس اللي بتعاني من مشاكل ${name}، وقف الفيديو ثواني بس!`,
                on_screen_text: "وقف الفيديو 10 ثواني!"
              },
              {
                scene_number: 2,
                duration: "0:05 - 0:15",
                visual_description: "ظهور درامي للمنتج بلقطة ثلاثية الأبعاد تبرز صلابته وتثبيته",
                audio_voiceover: `بدل ما تضل تضيع وقتك وفلوسك على حلول بتخرب بعد يومين، جبنالك ${name} الأصلي.`,
                on_screen_text: `${name} الأصلي - صلابة لا تقهر`
              },
              {
                scene_number: 3,
                duration: "0:15 - 0:23",
                visual_description: "مندوب التوصيل يسلم الطرد والعميل يفتحه ويفحص القطعة باطمئنان",
                audio_voiceover: "والأحلى من هيك؟ بتعاين وتفحص على راحتك قبل ما تدفع ولا شيكل!",
                on_screen_text: "عاين وافحص قبل ما تدفع ولا شيكل!"
              },
              {
                scene_number: 4,
                duration: "0:23 - 0:30",
                visual_description: "شعار البراند وسهم يشير للأسفل للطلب الفوري",
                audio_voiceover: "اضغط على الرابط تحت واطلب هلقيت!",
                on_screen_text: "اطلب الآن - توصيل سريع"
              }
            ]
          },
          {
            version_number: 2,
            version_title: "النسخة 2: ⚔️ مقارنة صريحة وتحدي البدائل (45 ثانية)",
            duration: "45 ثانية",
            style_type: "comparison",
            hook: `شو الفرق بين قطعة حديد عادية وبين درع مصمم خصيصاً ليحميك ويوفر عليك آلاف الشواكل؟`,
            story_or_problem: `البدائل الرخيصة بالسوق بتغريك بالسعر، بس أول مطب أو ضربة حصوة بتكسرها وبتدفعك أضعاف حقها.`,
            solution_and_features: `مع ${name}، قص ليزر دقيق، دهان حراري ضد الصدأ، وتثبيت فابريكا بدون أي تخريم.`,
            offer_and_guarantee: `قارن بنفسك وعاين جودة الفولاذ قبل ما تدفع أي فلس للمندوب.`,
            call_to_action: `انقر على إرسال رسالة أو الرابط بالأسفل واطلب نسختك مباشرة.`,
            full_script: `(لقطة شاشة مقسومة Split Screen تقارن البديل الرخيص ومنتجنا)\nشو الفرق بين قطعة حديد عادية وبين درع مصمم يحميك ويوفر عليك آلاف الشواكل؟\nالبدائل بالسوق بتغريك بالسعر، بس بتكسر وبتدفعك أضعاف حقها بالصيانة.\nمع ${name}، متانة هندسية بتعيش معك سنوات.\nما توثق بكلامنا، عاين وافحص وقارن بنفسك قبل ما تدفع ولا شيكل!\nاطلب الآن واستفيد من العرض!`,
            clean_voiceover: `شو الفرق بين قطعة حديد عادية وبين درع مصمم خصيصاً ليحميك ويوفر عليك آلاف الشواكل؟ البدائل الرخيصة بالسوق بتغريك بالسعر، بس أول ضربة بتكسرها وبتدفعك أضعاف بالصيانة. مع ${name}، متانة هندسية بتعيش معك سنوات. ما توثق بكلامنا، عاين وافحص وقارن بنفسك قبل ما تدفع أي شيكل! اطلب الآن واستفيد من العرض!`,
            storyboard: [
              {
                scene_number: 1,
                duration: "0:00 - 0:08",
                visual_description: "شاشة مقسومة نصفين تبرز كسر البديل التجاري مقابل متانة منتجنا",
                audio_voiceover: "شو الفرق بين قطعة حديد عادية وبين درع مصمم خصيصاً يحميك ويوفر عليك آلاف الشواكل؟",
                on_screen_text: "الفرق بين الأصلي والتقليد"
              },
              {
                scene_number: 2,
                duration: "0:08 - 0:20",
                visual_description: "لقطة مقربة تبرز القص بالليزر والدهان الإلكتروستاتيكي المقاوم للصدأ",
                audio_voiceover: "البدائل الرخيصة بتغريك بالسعر بس بتخسرك صيانة متكررة، بينما منتجنا مصمم ليدوم.",
                on_screen_text: "مواصفات هندسية تدوم لسنوات"
              },
              {
                scene_number: 3,
                duration: "0:20 - 0:35",
                visual_description: "العميل يقف أمام مركبته بارتياح تام بعد المعاينة",
                audio_voiceover: "ما توثق بكلامنا، عاين وافحص وقارن بنفسك قبل ما تدفع ولا شيكل!",
                on_screen_text: "المعاينة حقك قبل الدفع"
              },
              {
                scene_number: 4,
                duration: "0:35 - 0:45",
                visual_description: "كول تو أكشن ورقم التواصل أو رابط الطلب",
                audio_voiceover: "اطلب الآن واستفيد من عرض التوصيل المجاني!",
                on_screen_text: "اطلب اليوم"
              }
            ]
          },
          {
            version_number: 3,
            version_title: "النسخة 3: ✨ قبل وبعد وصدمة التحول (45 ثانية)",
            duration: "45 ثانية",
            style_type: "before_after",
            hook: `قبل شهر، كان صاحبنا يدفع مئات الشواكل كل أسبوعين بسبب هالمشكلة... شوف شو صار اليوم!`,
            story_or_problem: `الصيانة المستمرة وتعطيل الشغل كان كابوس يومي وتضييع وقت وتعب أعصاب.`,
            solution_and_features: `من يوم ما ركب ${name}، نسي إشي اسمه عطل أو كسر، وشغله ماشي بالساعة.`,
            offer_and_guarantee: `راحة بالك مضمونة، والطلب بوصلك لباب بيتك مع حق المعاينة الكاملة.`,
            call_to_action: `غير واقعك اليوم واطلب من الرابط مباشرة.`,
            full_script: `(لقطة Before: صاحب العمل غاضب من الفواتير والعطل)\nقبل شهر، كان صاحبنا يدفع مئات الشواكل بسبب هالمشكلة...\n(لقطة اللحظة الفاصلة والتركيب السريع)\nلكن لما ركب ${name}، انحلت المشكلة من جذورها!\n(لقطة After: راحة بال ومركبة لامعة ومحمية)\nاليوم شغله ماشي بدون أي تعطيل ووفر مصاريفه.\nعاين بنفسك قبل ما تدفع ولا فلس، واطلب نسختك هلقيت!`,
            clean_voiceover: `قبل شهر، كان صاحبنا يدفع مئات الشواكل بسبب هالمشكلة... شوف شو صار اليوم! الصيانة المستمرة كانت كابوس وتضييع وقت، بس من يوم ما ركب ${name}، نسي إشي اسمه عطل أو وجع راس. راحة بالك مضمونة، والطلب بوصلك مع حق المعاينة الكاملة قبل الدفع. غير واقعك اليوم واطلب هلقيت!`,
            storyboard: [
              {
                scene_number: 1,
                duration: "0:00 - 0:10",
                visual_description: "مشهد المعاناة السابق وفواتير الورش والإحباط",
                audio_voiceover: "قبل شهر، كان صاحبنا يدفع مئات الشواكل بسبب هالمشكلة... شوف شو صار اليوم!",
                on_screen_text: "واقع الصيانة المزعج"
              },
              {
                scene_number: 2,
                duration: "0:10 - 0:25",
                visual_description: "لقطة الانتقال السلس وتركيب المنتج على مسامير الفابريكا بسهولة",
                audio_voiceover: "من يوم ما ركب المنتج الأصلي، نسي إشي اسمه عطل أو كسر، وشغله ماشي تمام.",
                on_screen_text: "حل جذري بدون تعقيد"
              },
              {
                scene_number: 3,
                duration: "0:25 - 0:45",
                visual_description: "ابتسامة الرضا والتوفير المالي مع إبراز ضمان المعاينة ورابط الطلب",
                audio_voiceover: "راحة بالك مضمونة، بتعاين وتفحص على راحتك قبل الدفع. اطلب هلقيت!",
                on_screen_text: "توفير مضمون + فحص قبل الدفع"
              }
            ]
          }
        ];
      }

      return NextResponse.json({ scripts: parsedScripts }, { status: 200 });
    }

    // =========================================================================
    // ACTION 2.5: SYNC PERSONA STORYBOARD FROM VOICEOVER
    // =========================================================================
    if (action === 'sync_persona_storyboard') {
      const { clean_voiceover, duration = '30 ثانية', name = 'المنتج' } = body;
      if (!clean_voiceover || !clean_voiceover.trim()) {
        return NextResponse.json({ error: 'نص الفويس أوفر مطلوب' }, { status: 400 });
      }

      const systemPrompt = `
أنت خبير إخراج إعلانات الفيديو والستوري بورد في فلسطين وبلاد الشام.
قام المستخدم بتعديل نص الفويس أوفر لنسخة إعلانية لباير بيرسونا محددة.
مهمتك: قراءة النص المعدل، وتقسيمه جملة جملة لتوليد جدول مشاهد الستوري بورد المتطابق 100% مع النص المعدل.

أخرج JSON صالح فقط بدون markdown:
{
  "hook": "الخطاف المستخرج من أول المشهد...",
  "storyboard": [
    {
      "scene_number": 1,
      "duration": "0:00 - 0:05",
      "visual_description": "الوصف البصري التفصيلي للكاميرا والممثل والمونتاج...",
      "audio_voiceover": "النص الصوتي المقابل حرفياً من الفويس أوفر...",
      "on_screen_text": "النص البارز على الشاشة"
    }
  ]
}
`.trim();

      const userPrompt = `
اسم المنتج: ${name}
المدة المستهدفة: ${duration}
نص الفويس أوفر المعدل:
${clean_voiceover}
`.trim();

      const response = await generateGeminiResponse(systemPrompt, userPrompt, 0.4);
      let parsed = {};
      try {
        const cleanJson = response.replace(/^```json/i, '').replace(/```$/i, '').trim();
        parsed = JSON.parse(cleanJson);
      } catch (e) {
        const sentences = clean_voiceover.split(/[.،؟!\\n]+/).filter((s: string) => s.trim().length > 3);
        parsed = {
          hook: sentences[0] || '',
          storyboard: sentences.map((s: string, idx: number) => ({
            scene_number: idx + 1,
            duration: `0:${String(idx * 5).padStart(2, '0')} - 0:${String((idx + 1) * 5).padStart(2, '0')}`,
            visual_description: `لقطة حركية تعبر عن: ${s.trim().slice(0, 40)}`,
            audio_voiceover: s.trim(),
            on_screen_text: s.trim().slice(0, 25)
          }))
        };
      }
      return NextResponse.json(parsed, { status: 200 });
    }

    // =========================================================================
    // ACTION 3: REFINE SCRIPT (AI REWRITE)
    // =========================================================================
    if (action === 'refine_script') {
      const systemPrompt = `
أنت خبير كتابة نصوص إعلانية واستجابية مباشرة Direct-Response في فلسطين وبلاد الشام.
المستخدم يريد تعديل أو تحسين هذا السكريبت أو الخطاف الإعلاني بناءً على طلبه.
التزم دائماً باللهجة الفلسطينية البيضاء الطبيعية والمؤثرة المقنعة.
أخرج النص المعدل فقط بدون أي مقدمات أو تعليقات خارجية.
`.trim();

      const userPrompt = `
[النص الإعلاني الحالي]:
${currentScript}

[تعليمات التعديل والتحسين]:
${instruction || 'قم بتحسين الصياغة لتكون أقوى في لفت الانتباه وزيادة الرغبة في الشراء باللهجة الفلسطينية'}

أعد كتابة النص المعدل فقط:
`.trim();

      const refined = await generateGeminiResponse(systemPrompt, userPrompt, 0.6);
      return NextResponse.json({ refinedScript: refined.trim() }, { status: 200 });
    }

    return NextResponse.json({ error: 'إجراء غير معروف' }, { status: 400 });
  } catch (err: any) {
    console.error('COD Studio API error:', err);
    return NextResponse.json({ error: err.message || 'Server error' }, { status: 500 });
  }
}
