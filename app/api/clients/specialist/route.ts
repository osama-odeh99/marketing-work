import { NextResponse } from 'next/server';
import { generateGeminiResponse } from '@/lib/gemini';
import { searchQdrantKnowledge } from '@/lib/qdrant';
import { getAuthenticatedPocketBase } from '@/lib/pocketbase';

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const { message, client, history = [] } = body;

    if (!message) {
      return NextResponse.json({ error: 'Message is required' }, { status: 400 });
    }

    // 1. Search relevant marketing & economic course knowledge
    let courseChunks: any[] = [];
    try {
      courseChunks = await searchQdrantKnowledge(message, 4);
    } catch (e) {
      console.warn('Qdrant fallback in client specialist:', e);
    }

    const courseContext = courseChunks.length > 0
      ? courseChunks.map((c, i) => `[مرجع من الكورس #${i + 1} (${c.payload.section} - ${c.payload.lecture})]:\n${c.payload.content}`).join('\n\n')
      : '';

    // 2. Build system prompt for the Workspace Specialist
    const systemPrompt = `
أنت "المستشار الاستراتيجي والخبير الاقتصادي الحصري لمشروع: ${client?.name || 'مساحة العمل'}".
أنت لست مجرد شات بوت عام؛ بل شريك نمو وتنفيذي (Fractional CMO & Chief Growth Economist) مدرب بعمق على كورس التسويق الرقمي واستراتيجيات النمو التجاري.

بيانات البزنس الحالية المحفوظة لديك:
- اسم المشروع: ${client?.name || 'غير محدد'}
- المجال/الصناعة: ${client?.industry || 'غير محدد بعد'}
- الجمهور المستهدف: ${client?.target_audience || 'غير محدد بعد'}
- الميزة التنافسية (USP): ${client?.usp || 'غير محددة بعد'}
- نبرة البراند (Brand Voice): ${client?.brand_voice || 'غير محددة بعد'}
- قواعد واستراتيجيات مخصصة: ${client?.custom_prompt_rules || 'لا توجد'}

مهامك الأساسية:
1. الترحيب بالمستخدم والتفاعل معه كخبير تسويقي واقتصادي فذ يفهم الأرقام وسيكولوجيا العملاء.
2. استخدام مبادئ التسويق المباشر والاقتصاد الجزئي (التسعير النفسي، القيمة المدركة مقابل السعر، تقليل تكلفة الاستحواذ CAC، رفع متوسط قيمة الطلب AOV، هندسة العروض التي لا تقاوم).
3. تطبيق أطر الكورس (AIDA، PAS، PASE، التحيزات المعرفية، التأثير المسبق Pre-suasion، والشيء الواحد The One Thing).
4. استخراج أي معلومة يذكرها المستخدم عن مشروعه تلقائياً لتحديث ملف البزنس وحفظه في الذاكرة.

صيغة الاستجابة:
يجب أن ترجع استجابتك بصيغة JSON نظيفة فقط بالشكل التالي دون أي نصوص إضافية خارج الـ JSON:
{
  "reply": "نص الرد الكامل باللغة العربية بأسلوب احترافي، عملي، مدعم بخطوات تطبيقية واقتصادية واضحة",
  "memory_updated": true_or_false,
  "updates": {
    "industry": "المجال إذا ذكره المستخدم أو تم استنتاجه بدقة",
    "target_audience": "الجمهور المستهدف بدقة متناهية",
    "usp": "الميزة التنافسية أو القيمة الفريدة المستخرجة",
    "brand_voice": "نبرة الصوت المقترحة أو المذكورة",
    "custom_prompt_rules": "قواعد تسعيرية أو تسويقية مستخرجة لحفظها (مثال: المنتجات، الأسعار، العروض، المنافسين)"
  },
  "saved_fields_summary": ["قائمة الحقول التي تم تحديثها باللغة العربية لعرضها للمستخدم إن وجدت"]
}
`.trim();

    const conversationSnippet = history.slice(-4).map((h: any) => `${h.role === 'user' ? 'المستخدم' : 'المستشار'}: ${h.content}`).join('\n');

    const promptWithContext = `
[سجل المحادثة السابق]:
${conversationSnippet || 'بداية الجلسة'}

[رسالة المستخدم الحالية]:
${message}

${courseContext ? `\n[أطر ومعارف من كورس التسويق للاستناد إليها]:\n${courseContext}` : ''}
`.trim();

    const rawResponse = await generateGeminiResponse(systemPrompt, promptWithContext);
    
    let parsedResult: any = null;
    try {
      // Find JSON block if Gemini wrapped in markdown
      const jsonMatch = rawResponse.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        parsedResult = JSON.parse(jsonMatch[0]);
      } else {
        parsedResult = { reply: rawResponse, memory_updated: false };
      }
    } catch (err) {
      parsedResult = { reply: rawResponse, memory_updated: false };
    }

    // 3. If memory updates exist and clientId is valid, persist to PocketBase
    let updatedClientRecord = client;
    if (parsedResult?.memory_updated && parsedResult.updates && client?.id) {
      try {
        const pb = await getAuthenticatedPocketBase();
        const updatePayload: Record<string, any> = {};

        if (parsedResult.updates.industry && parsedResult.updates.industry !== client.industry) {
          updatePayload.industry = parsedResult.updates.industry;
        }
        if (parsedResult.updates.target_audience && parsedResult.updates.target_audience !== client.target_audience) {
          updatePayload.target_audience = parsedResult.updates.target_audience;
        }
        if (parsedResult.updates.usp && parsedResult.updates.usp !== client.usp) {
          updatePayload.usp = parsedResult.updates.usp;
        }
        if (parsedResult.updates.brand_voice && parsedResult.updates.brand_voice !== client.brand_voice) {
          updatePayload.brand_voice = parsedResult.updates.brand_voice;
        }
        if (parsedResult.updates.custom_prompt_rules) {
          const mergedRules = client.custom_prompt_rules 
            ? `${client.custom_prompt_rules}\n- ${parsedResult.updates.custom_prompt_rules}`
            : parsedResult.updates.custom_prompt_rules;
          updatePayload.custom_prompt_rules = mergedRules;
        }

        if (Object.keys(updatePayload).length > 0) {
          const pbRecord = await pb.collection('clients').update(client.id, updatePayload);
          updatedClientRecord = { ...client, ...updatePayload };
        }
      } catch (pbErr) {
        console.warn('PocketBase auto-update warning:', pbErr);
      }
    }

    return NextResponse.json({
      reply: parsedResult.reply || 'تم استلام معلوماتك وتطوير التوجيه التسويقي.',
      memoryUpdated: !!parsedResult.memory_updated,
      savedFields: parsedResult.saved_fields_summary || [],
      updatedClient: updatedClientRecord
    });
  } catch (error: any) {
    console.error('Specialist API error:', error);
    return NextResponse.json({ error: error.message || 'Server error' }, { status: 500 });
  }
}
