import { NextResponse } from 'next/server';
import { scrapeSocialLiveAccount } from '@/lib/socialLiveScraper';
import { generateGeminiResponse } from '@/lib/gemini';
import { searchQdrantKnowledge } from '@/lib/qdrant';

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const { 
      username, 
      platform = 'instagram', 
      clientId = '', 
      businessContext = 'أسامة عودة - خبير نمو المتاجر والتسويق الرقمي' 
    } = body;

    if (!username) {
      return NextResponse.json({ error: 'يرجى إدخال اسم الحساب (Username) للبدء في التشريح.' }, { status: 400 });
    }

    const cleanUser = username.replace(/^@/, '').trim();

    // 1. Live scraping of account details, real stats, and 10-15 reels
    const liveResult = await scrapeSocialLiveAccount(cleanUser, platform, businessContext);

    if (!liveResult || !liveResult.profile) {
      return NextResponse.json({ 
        error: `تعذر جلب بيانات الحساب [@${cleanUser}] تلقائياً. يرجى التأكد من صحة اليوزرنيم وأن الحساب عام (Public).` 
      }, { status: 404 });
    }

    const { profile, reels } = liveResult;

    // 2. Query Qdrant for viral hooks, retention rate, and 3-Brains copywriting frameworks
    let ragChunks: any[] = [];
    try {
      ragChunks = await searchQdrantKnowledge('Instagram Reels hooks viral direct response copywriting retention rate 3 brains crocodile brain', 4);
    } catch (e) {
      console.warn('Qdrant fallback in social audit:', e);
    }

    const ragContext = ragChunks.map((c, i) => `[مرجع أكاديمي #${i+1} (${c.payload.section || 'كورس التسويق'} - ${c.payload.lecture || 'الريلز'}): ${c.payload.content}`).join('\n\n');

    // 3. Craft the rigorous diagnostic system prompt
    const systemPrompt = `
أنت كبير استراتيجيي التسويق التنافسي ونمو الأعمال وصناعة الريلز الفيروسي (Viral Reels & Business Growth Master)، ومستشار معتمد على نموذج الـ 3 Brains (عقل الزواحف، العاطفي، والمنطقي) ومعادلات Direct Response Copywriting.

المهمة:
تشريح استخباري واستراتيجي متقدم وصريح لحساب [@${profile.username}] (${profile.name}) بناءً على **البيانات والأرقام والريلز الحقيقية المسحوبة أدناه حصراً**.

⚠️ قواعد صارمة واجبة الالتزام:
1. **لا تفترض أبداً أن الحساب هو وكالة تسويق رقمي أو يقدم خدمات تسويقية إذا لم يكن هذا مجاله الحقيقي!**
   - إذا كان الحساب لصانع محتوى ترفيهي/يوتيوبر/مؤثر (مثل أحمد أبو الرب أو غيره)، اذكر ذلك صراحة، وبيّن أن محتواه ليس منافساً لخدمات التسويق، وإنما نقوم بتشريح **هندسة خطافاته الفيروسية (Viral Hooks)** وطرق اصطياده لاهتمام الملايين لكي يتعلم منها أسامة عودة ويطبقها في مجال التسويق ونمو المتاجر.
   - إذا كان الحساب لمتجر إلكتروني، حلل أداءه كمتجر وأين يخسر مبيعات، وكيف يمكن لأسامة تقديم خدماته له لسد هذه الفجوة.
   - إذا كان الحساب منافساً حقيقياً في التسويق، حلل عروضه ونقاط ضعفه.
2. اعتمد بالكامل على الأرقام الحقيقية المذكورة: عدد المتابعين (${profile.followers})، يتابعهم (${profile.following})، المنشورات (${profile.postsCount})، والبايو الحقيقي.
3. استشهد بالريلزات الحقيقية المسحوبة أدناه في تحليلك.

${ragContext ? `[أطر ومراجع الكورس المعتمدة]:\n${ragContext}\n` : ''}

عليك تقديم تقرير تشريحي احترافي باللغة العربية بتنسيق Markdown متقن يتضمن الأقسام التالية:
### 1. بطاقة الهوية والتصنيف الاستراتيجي (Account Identity & Position)
- تصنيف الحساب الدقيق ونوع جمهوره الفعلي.
- توضيح طبيعة العلاقة مع أسامة عودة (هل هو منافس، عميل محتمل، أم صانع محتوى فيروسي للاقتباس؟).

### 2. تشريح الخطافات ومعدل الاحتفاظ (Hook Rate & 3-Second Retention Analysis)
- تحليل كيف يفتتح فيديوهاته في أول 3 ثوانٍ (الخطاف البصري والكلامي).
- تقييم قوة الخطافات من 100 وشرح كيف تجبر المشاهد على التوقف عن التمرير (Stop The Scroll).

### 3. سيكولوجيا التفاعل وإثارة عقل البقاء (Crocodile Brain Triggers)
- ما هي المحركات النفسية الأساسية التي يعتمد عليها (الفضول، الجدل، الصدمة، السرد القصصي، التحدي، الفكاهة)؟ مع أمثلة من ريلزاته الحقيقية.

### 4. فجوات المحتوى ونقاط الضعف والتسريب (Content Gaps & Leakage Points)
- ما الذي ينقصه في المحتوى؟ أين توجد نقاط ضعف أو فرص ضائعة يمكن التفوق عليه من خلالها؟

### 5. دليل أسامة عودة لتحويل هذه الهوكات إلى مبيعات وعقود لمتاجر وشركات (Adaptation Blueprint)
- كيف يأخذ أسامة عودة أنجح هوكات هذا الحساب ويحولها لصناعة محتوى تسويقي احترافي يجذب أصحاب المتاجر والشركات في فلسطين والمنطقة.

### 6. 3 أفكار ريلز حصرية خارقة جاهزة للتصوير لـ أسامة عودة:
- لكل فكرة:
  * **العنوان**:
  * **الخطاف البصري والكلامي (أول 3 ثوانٍ)**:
  * **الزاوية النفسية المستخدمة**:
  * **سيناريو العرض القاتل والـ CTA**:
`.trim();

    const reelsSummary = reels.map((r, i) => `
ريلز #${i + 1}:
- العنوان/الموضوع: ${r.title}
- المشاهدات: ${r.views}
- الخطاف البصري والكلامي: ${r.hookVisualAndVerbal}
- المحرك النفسي: ${r.psychologicalTrigger}
- سر الانتشار: ${r.whyItWentViral}
- اقتباس أسامة للهوك: ${r.howOsamaCanAdaptHook}
`).join('\n---\n');

    const userMessage = `
[بيانات الحساب الحقيقية المسحوبة من السوشيال ميديا]:
- اسم المستخدم: @${profile.username}
- الاسم الكامل: ${profile.name}
- عدد المتابعين الفعلي: ${profile.followers}
- عدد الحسابات المتابَعة: ${profile.following}
- إجمالي المنشورات: ${profile.postsCount}
- البايو والوصف: ${profile.bio}
- التصنيف الحقيقي: ${profile.category} (${profile.accountType})
- الرابط: ${profile.profileUrl}
- العلاقة بأسامة عودة: ${profile.relationshipToOsama}

[الريلز والمنشورات الفعلية المسحوبة (${reels.length} ريلز)]:
${reelsSummary}
`.trim();

    const auditReport = await generateGeminiResponse(systemPrompt, userMessage, 0.6);

    // Create a punchy factory topic for instant bridge to Script Factory
    const factoryTopic = reels.length > 0 
      ? `تحويل هوك ريلز [${reels[0].title}] الفيروسي إلى إعلان لنمو المتاجر وزيادة المبيعات`
      : `استراتيجية ريلز فيروسية مستوحاة من خطافات @${profile.username}`;

    return NextResponse.json({
      success: true,
      isLiveSuccess: true,
      profile,
      reels,
      auditReport,
      factoryTopic
    });
  } catch (error: any) {
    console.error('Social Audit API Error:', error);
    return NextResponse.json({ error: error.message || 'حدث خطأ أثناء فحص الحساب.' }, { status: 500 });
  }
}
