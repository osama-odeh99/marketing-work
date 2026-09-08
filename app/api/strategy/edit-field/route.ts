import { NextResponse } from 'next/server';
import { searchQdrantKnowledge } from '@/lib/qdrant';
import { generateGeminiResponse } from '@/lib/gemini';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      fieldKey,
      fieldLabel,
      stepTitle = '',
      currentValue = '',
      instruction = '',
      brandDNA = '',
      language = 'ar'
    } = body;

    if (!fieldLabel && !currentValue) {
      return NextResponse.json({ error: 'Field details are required' }, { status: 400 });
    }

    // 1. Search vector database for grounding on this strategic element
    let ragKnowledge = '';
    try {
      const searchQuery = `${stepTitle} ${fieldLabel} ${instruction}`.trim();
      const docs = await searchQdrantKnowledge(searchQuery, 3);
      if (docs && docs.length > 0) {
        ragKnowledge = docs.map((d: any) => d.content).join('\n---\n');
      }
    } catch (e) {
      console.warn('RAG search skipped for edit-field:', e);
    }

    // 2. Build Expert Prompt
    const systemPrompt = `
أنت خبير استراتيجي أول في التسويق الرقمي وهندسة الاستراتيجيات البيعية والتجارة الإلكترونية بنظام الدفع عند الاستلام (COD) وكتابة الإعلانات الاستجابية المباشرة (Direct-Response Copywriting).
أنت متدرب بعمق على:
1. إطار عمل V-Search الاستراتيجي (Product Definition, Market Segmentation, Competitor Analysis, Market Validation, Buyer Personas).
2. استراتيجيات التجارة الإلكترونية، اختيار المنتج الرابح، صياغة عروض القيمة التي لا تقاوم، استهداف المشاعر ونقاط الألم، وإعلانات ميتا وتيك توك الموجهة للتحويل.

مهمتك المحددة:
المستخدم يطلب تحسين أو إعادة صياغة هذا الحقل/المربع المحدد من وثيقة استراتيجيته التسويقية بناءً على توجيهاته.

القواعد الصارمة:
1. اكتب الإجابة باللغة العربية بأسلوب استراتيجي، ثاقب، مقنع، ومبني على البيانات وسيكولوجية المستهلك.
2. التزم بالمعلومات الخاصة بالبراند وسياق العمل المحدد له أدناه.
3. التزم تماماً بتوجيهات المستخدم الإضافية (إن وجدت).
4. أخرج **فقط** النص النهائي المصاغ لهذا المربع.
5. لا تكتب أي مقدمات مثل "إليك التعديل" أو "بالتأكيد" أو علامات تنصيص اقتباس، ولا تضع تعليقات في النهاية. نريد النص الصافي الجاهز للوضع داخل مربع الجدول مباشرة.
`.trim();

    const userPrompt = `
[سياق البراند ومساحة العمل]
${brandDNA || 'شركة متخصصة في تقديم حلول وخدمات تسويقية وتجارة إلكترونية.'}

[سياق المعرفة الأكاديمية والعملية من الكورسات]:
${ragKnowledge ? ragKnowledge.slice(0, 2500) : 'استخدم مبادئ الكوبي رايتنج واختيار المنتجات الرابحة وتحليل المنافسين وفجوات السوق.'}

[المربع/الحقل المستهدف]:
- القسم: ${stepTitle || 'استراتيجية التسويق'}
- اسم العنصر والسؤال: ${fieldLabel} (رمز الحقل: ${fieldKey})

[النص الحالي المسجل في المربع]:
"${currentValue}"

[توجيه المستخدم لتعديل أو تطوير هذه الإجابة]:
${instruction ? instruction : 'قم بتحسين الصياغة لتكون أكثر احترافية وقوة وإقناعاً، مع التركيز على القيمة العالية وحل المشاكل الحقيقية للعميل المستهدف.'}

المطلوب: أعد كتابة نص هذا المربع بأعلى جودة ممكنة (النص النهائي فقط بدون أي زيادات):
`.trim();

    const refinedValue = await generateGeminiResponse(systemPrompt, userPrompt, 0.6);

    // Clean up if markdown codeblocks or quotes wrap the output
    let cleanOutput = refinedValue.trim();
    if (cleanOutput.startsWith('```') && cleanOutput.endsWith('```')) {
      cleanOutput = cleanOutput.replace(/^```[a-z]*\n?/i, '').replace(/\n?```$/i, '').trim();
    }
    // Remove wrapping quotes if present
    if ((cleanOutput.startsWith('"') && cleanOutput.endsWith('"')) || (cleanOutput.startsWith('«') && cleanOutput.endsWith('»'))) {
      cleanOutput = cleanOutput.slice(1, -1).trim();
    }

    return NextResponse.json({
      success: true,
      fieldKey,
      refinedValue: cleanOutput
    });
  } catch (err: any) {
    console.error('Error refining strategy field:', err);
    return NextResponse.json({ error: err.message || 'Failed to refine field' }, { status: 500 });
  }
}
