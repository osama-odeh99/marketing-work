import { NextResponse } from 'next/server';
import { scrapeInstagramLive, scrapeFacebookLive } from '@/lib/opencli';
import { generateGeminiResponse } from '@/lib/gemini';
import { searchQdrantKnowledge } from '@/lib/qdrant';

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const { 
      username, 
      platform = 'instagram', 
      clientId = '', 
      businessContext = '' 
    } = body;

    if (!username) {
      return NextResponse.json({ error: 'يرجى إدخال اسم الحساب (Username) للبدء في الفحص.' }, { status: 400 });
    }

    const cleanUser = username.replace(/^@/, '').trim();

    // 1. Fetch live profile & real reels/posts using the browser session
    let liveResult: { profile: any; posts: any[] } | null = null;

    if (platform === 'instagram') {
      liveResult = await scrapeInstagramLive(cleanUser);
    } else {
      liveResult = await scrapeFacebookLive(cleanUser);
    }

    if (!liveResult || !liveResult.profile) {
      return NextResponse.json({ 
        error: `تعذر جلب بيانات الحساب [@${cleanUser}] تلقائياً من ${platform}. يرجى التأكد من صحة اليوزرنيم وأن الحساب عام (Public) وليس مغلقاً.` 
      }, { status: 404 });
    }

    const { profile, posts } = liveResult;

    // 2. Fetch relevant course frameworks from Qdrant knowledge base
    let ragChunks: any[] = [];
    try {
      ragChunks = await searchQdrantKnowledge('Instagram Reels hooks viral direct response copywriting retention rate', 4);
    } catch (e) {
      console.warn('Qdrant fallback in social audit:', e);
    }

    const ragContext = ragChunks.map((c, i) => `[مرجع من الكورس #${i+1}]: ${c.payload.content}`).join('\n\n');

    // 3. Determine actual business/account context
    // Only use client businessContext if the audited username belongs to that client
    const isMatchingClient = businessContext && (
      businessContext.toLowerCase().includes(cleanUser.toLowerCase()) || 
      cleanUser.toLowerCase().includes('peony')
    );

    const effectiveContext = isMatchingClient
      ? `[سياق مشروع العميل المعتمد]:\n${businessContext}`
      : `[مجال الحساب المفحوص المستخرج من البايو]:\nالاسم: ${profile.name}\nالمجال/التصنيف: ${profile.category || 'صانع محتوى / مسوق'}\nالبايو: ${profile.bio}`;

    // 4. Generate deep diagnostic report via Gemini with REAL data
    const systemPrompt = `
أنت كبير خبراء تشريح ونمو حسابات السوشيال ميديا وصناعة الريلز الفيروسي، ومستشار نمو معتمد على كورس التسويق الإلكتروني الحديث ونموذج الـ 3 Brains ومعادلات AIDA و PAS.

المهمة:
تحليل دقيق، صريح، وعالي القيمة لحساب [@${profile.username}] (${profile.name}) بناءً على **البيانات والريلز الحقيقية المسحوبة من حسابه فقط**.
إياك أن تخترع أو تتحدث عن منتجات أو مجالات أخرى غير مجاله الحقيقي المكتوب في البايو والريلز!

${effectiveContext}

${ragContext ? `[مراجع الكورس المعتمدة]:\n${ragContext}\n` : ''}

عليك تقديم تقرير تشخيصي متقدم وجريء بتنسيق Markdown احترافي:
1. **التقييم العام ونقاط الخطاف (Hook Rate Analysis)**: تقييم أول 3 ثوانٍ في الفيديوهات من 100 مع تحليل أسلوب البدايات.
2. **تشريح الكابشن وسيكولوجيا النصوص**: هل تخاطب عقل البقاء (Crocodile Brain) وتثير الفضول، أم أنها نصوص تقليدية؟ اذكر أمثلة من كابشن ريلزاته الحقيقية المعروضة أدناه.
3. **أهم 3 أخطاء تسببت في تسريب المشاهدات والتفاعل**.
4. **توصيات عملية فورية لرفع التفاعل والـ Conversion** (تغيير الهوك، زوايا الطرح، هندسة الـ CTA).
5. **النمط الرابح (Winning Format)**: تحديد أفضل فكرة فيديو رابحة في مجاله يجب تكرارها أسبوعياً.
`.trim();

    const reelsContextText = posts && posts.length > 0
      ? posts.map((p, idx) => `
#${idx + 1} - النوع: ${p.isVideo ? 'Reel (ريلز)' : 'منشور'}
رابط المحتوى: ${p.url}
النص / الكابشن الحقيقي:
"${p.caption}"
`).join('\n---\n')
      : 'لم يتم العثور على ريلزات عامة أو الحساب لا يحتوي على فيديوهات حديثة.';

    const userMessage = `
[بيانات الحساب الحقيقية المسحوبة]:
- اليوزرنيم: @${profile.username}
- الاسم الكامل: ${profile.name}
- عدد المتابعين الفعلي: ${profile.followers}
- الحسابات المتابَعة: ${profile.following}
- إجمالي المنشورات: ${profile.postsCount}
- البايو والوصف: ${profile.bio}

[عينة من الريلزات والمنشورات الفعلية المنشورة على الحساب (${posts.length} ريلز/بوست)]:
${reelsContextText}
`.trim();

    const auditReport = await generateGeminiResponse(systemPrompt, userMessage, 0.7);

    return NextResponse.json({
      success: true,
      isLiveSuccess: true,
      profile,
      posts,
      auditReport
    });
  } catch (error: any) {
    console.error('Social Audit API Error:', error);
    return NextResponse.json({ error: error.message || 'حدث خطأ أثناء فحص الحساب.' }, { status: 500 });
  }
}
