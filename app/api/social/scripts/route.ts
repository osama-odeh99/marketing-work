import { NextResponse } from 'next/server';
import { generateGeminiResponse } from '@/lib/gemini';
import { searchQdrantKnowledge } from '@/lib/qdrant';

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const { 
      clientName = 'مشروعي', 
      industry = 'تجارة وتسويق', 
      topic = '', 
      targetAudience = 'العملاء المهتمون', 
      auditFindings = '',
      competitorHooks = ''
    } = body;

    // Retrieve viral reels copywriting chunks from Qdrant
    let ragChunks: any[] = [];
    try {
      ragChunks = await searchQdrantKnowledge('viral short form video hooks instagram reels script structure', 4);
    } catch (e) {
      console.warn('Qdrant fallback in reels scripts:', e);
    }

    const ragContext = ragChunks.map((c, i) => `[مرجع #${i+1}]: ${c.payload.content}`).join('\n\n');

    const systemPrompt = `
أنت المخرج الإبداعي ومؤلف اسكربتات الريلز الأكثر مبيعاً (Lead Direct-Response Video Copywriter).
مهمتك:
كتابة 3 اسكربتات ريلز (Instagram / TikTok Reels) فيروسية ومحكمة ومجهزة بالكامل للتصوير الفوري لمشروع [${clientName}] المتخصص في [${industry}].

${ragContext ? `[أطر الكورس المعتمدة]:\n${ragContext}\n` : ''}

القواعد الإلزامية لكل اسكربت:
1. **الخطاف (أول ثانيتين إلى 3 ثوانٍ - Hook)**:
   - لقطة بصرية لافتة (Visual Action).
   - نص مكتوب على الشاشة (On-screen Text) يكسر التمرير.
   - الكلمات المنطوقة بالصوت (Audio Hook) تثير فضول عقل البقاء (Crocodile Brain).
2. **جسم الاسكربت (20 - 35 ثانية - The Body)**:
   - تصعيد المشكلة وسرد القصة أو الفائدة (Agitation & Value Drop).
   - تقسيم المشاهد (Scene 1, Scene 2, Scene 3).
3. **الدعوة للإجراء (The Close & CTA - 5 ثوانٍ)**:
   - دعوة صريحة ومباشرة (اكتب كلمة في التعليقات / الرابط في البايو / راسلنا الآن).

نسق المخرجات بشكل واضح ومنسق بصيغة JSON قابلة للقراءة أو Markdown ببطاقات واضحة وجريئة.
`.trim();

    const userMessage = `
[معلومات المشروع والجمهور]:
اسم المشروع: ${clientName}
المجال: ${industry}
الجمهور المستهدف: ${targetAudience}
${topic ? `الموضوع المحدد المطلوب: ${topic}` : ''}
${auditFindings ? `نتائج فحص الحساب السابقة: ${auditFindings}` : ''}
${competitorHooks ? `زوايا المنافسين الرابحة: ${competitorHooks}` : ''}
`.trim();

    const scripts = await generateGeminiResponse(systemPrompt, userMessage, 0.7);

    return NextResponse.json({
      success: true,
      scripts
    });
  } catch (error: any) {
    console.error('Reels Scripts API Error:', error);
    return NextResponse.json({ error: error.message || 'Server error' }, { status: 500 });
  }
}
