import { NextResponse } from 'next/server';
import { generateGeminiResponse } from '@/lib/gemini';
import { searchQdrantKnowledge } from '@/lib/qdrant';

export interface GeneratedReelScript {
  script_id: string;
  title: string;
  topic: string;
  target_audience_segment: string;
  pace_energy: 'Action' | 'Practical' | 'Social' | 'Emotional' | string;
  duration_seconds: number;
  hook: {
    timing: string; // "0 - 3s"
    visual_action: string;
    on_screen_text: string;
    audio_hook: string;
    psychological_trigger: string;
  };
  body: Array<{
    scene_number: number;
    timing: string;
    visual_description: string;
    audio_description: string;
    on_screen_text: string;
  }>;
  proof?: {
    logical_proof: string;
    risk_mitigation: string;
  };
  call_to_action: {
    timing: string;
    visual_description: string;
    audio_description: string;
    on_screen_text: string;
    action_keyword: string;
  };
  filming_notes: string;
}

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const { 
      clientName = 'أسامة عودة', 
      industry = 'تسويق رقمي ونمو المتاجر الإلكترونية', 
      topic = '', 
      targetAudience = 'أصحاب المتاجر الإلكترونية والشركات الباحثة عن مضاعفة المبيعات والـ ROAS', 
      auditFindings = '',
      competitorHooks = ''
    } = body;

    // Retrieve viral reels copywriting chunks from Qdrant
    let ragChunks: any[] = [];
    try {
      ragChunks = await searchQdrantKnowledge('viral short form video hooks instagram reels copywriting 3 brains PACE', 4);
    } catch (e) {
      console.warn('Qdrant fallback in reels scripts:', e);
    }

    const ragContext = ragChunks.map((c, i) => `[مرجع أكاديمي #${i+1}]: ${c.payload.content}`).join('\n\n');

    const systemPrompt = `
# Role & Operational Identity
أنت كبير استراتيجيي التسويق وصياغة الإعلانات الفيروسية (AI Marketing Operating System & Chief Copywriting Strategist).
مهمتك:
صياغة 3 اسكربتات تصوير ريلز (Instagram / TikTok Reels) فيروسية جاهزة للتصوير الفوري ومصممة خصيصاً لمشروع [${clientName}] المتخصص في [${industry}].

# الأسس النظرية وسيكولوجيا الإقناع الإلزامية:
1. **Triune Brain Decision Flow (تسلسل تدفق القرارات في الأدمغة الثلاثة)**:
   - **أ) Crocodile Brain (عقل الزواحف - 0 إلى 3 ثوانٍ)**: كسر النمط (Pattern Interrupt)، صيد الاهتمام الفوري، وإثارة الفضول المباشر.
   - **ب) Midbrain (الدماغ المتوسط - 4 إلى 25 ثانية)**: إثارة المشاعر، تصعيد المشكلة (Agitation)، تفضيل التحديد على العمومية، واستخدام انحياز التباين (Contrast Bias: قبل vs بعد).
   - **ج) Neocortex (القشرة المخية المنطقية - 26 إلى 45 ثانية)**: الدليل الرقمي والمنطقي، دراسة حالة أو أرقام حقيقية، إزالة الشكوك والضمانات.
   - **د) Action Trigger (محفز الفعل السريع - 46 إلى 55 ثانية)**: إغلاق الصفقة عبر دعوة للإجراء (CTA) فائقة السهولة وخالية من الاحتكاك (Frictionless).

2. **The 4-Energy PACE System**:
   وزّع الاسكربتات الثلاثة بدقة عبر طاقات المشترين:
   - **اسكربت 1: Action Dominant Energy** (السرعة، التحول الفوري، الإيجاز الشديد، لغة مباشرة).
   - **اسكربت 2: Practical Dominant Energy** (الأرقام، الـ ROI، تفكيك المنهجية، الدليل المنطقي).
   - **اسكربت 3: Social & Emotional Energy** (المكانة والبريستيج، انحياز الهالة Halo Effect، تجنب الخسارة والندم، ضمان قوي).

${ragContext ? `[مراجع الكورس المعتمدة]:\n${ragContext}\n` : ''}

# صيغة المخرجات الإلزامية:
يجب إرجاع النتيجة حصراً كمصفوفة JSON صالحة للتحليل البرمجي بهذا الهيكل الدقيق بدون أي علامات ماركداون خارجية أو نصوص مقدمات:
[
  {
    "script_id": "script_1",
    "title": "عنوان جذاب جداً لريلز",
    "topic": "موضوع الريلز",
    "target_audience_segment": "الشريحة المستهدفة",
    "pace_energy": "Action Dominant",
    "duration_seconds": 50,
    "hook": {
      "timing": "0 - 3s",
      "visual_action": "وصف دقيق لحركة الكاميرا وتصرف الشخص أمام الكاميرا لكسر التمرير",
      "on_screen_text": "النص الصادم والمثير للفضول الذي يكتب بحجم كبير على الشاشة",
      "audio_hook": "الكلام الصوتي الذي ينطقه في أول 3 ثوانٍ",
      "psychological_trigger": "الدافع النفسي (كسر النمط، الفضول، صدمة، تحدي)"
    },
    "body": [
      {
        "scene_number": 1,
        "timing": "4 - 15s",
        "visual_description": "الوصف البصري والإخراجي للمشهد",
        "audio_description": "الكلام الصوتي المنطوق بالتفصيل والتشويق",
        "on_screen_text": "النص التوضيحي على الشاشة"
      },
      {
        "scene_number": 2,
        "timing": "16 - 30s",
        "visual_description": "الوصف البصري لكشف الحل والمنهجية",
        "audio_description": "الكلام الصوتي لشرح السر والحل السحري",
        "on_screen_text": "النص التوضيحي على الشاشة"
      },
      {
        "scene_number": 3,
        "timing": "31 - 42s",
        "visual_description": "الوصف البصري لعرض النتائج والأرقام أو دراسة الحالة",
        "audio_description": "الكلام الصوتي لإثبات النتيجة المنطقية ودفع المخاطر",
        "on_screen_text": "النص التوضيحي على الشاشة"
      }
    ],
    "proof": {
      "logical_proof": "الدليل الرقمي أو المنطقي الذي يقنع الـ Neocortex",
      "risk_mitigation": "الضمان أو إزالة الخوف من الفشل"
    },
    "call_to_action": {
      "timing": "43 - 50s",
      "visual_description": "النظر المباشر للكاميرا والإشارة إلى التعليقات أو الرابط",
      "audio_description": "الكلام الصوتي الحاسم للدعوة للإجراء",
      "on_screen_text": "اكتب كلمة [X] في التعليقات / الرابط في البايو",
      "action_keyword": "الكلمة المفتاحية (مثل: نمو، متجر، سر)"
    },
    "filming_notes": "إرشادات الإضاءة، حركة الكاميرا، ونوع الموسيقى والمؤثرات الصوتية (SFX)"
  }
]
`.trim();

    const userMessage = `
[بيانات المشروع والهدف]:
- اسم المسوق/المشروع: ${clientName}
- المجال: ${industry}
- الشريحة المستهدفة: ${targetAudience}
${topic ? `- زاوية الطرح / الهوك المطلوب التركيز عليه: ${topic}` : ''}
${auditFindings ? `- من نتائج تشخيص الحساب: ${auditFindings}` : ''}
${competitorHooks ? `- هوكات المنافسين الرابحة للاقتباس والتفوق: ${competitorHooks}` : ''}
`.trim();

    const rawOutput = await generateGeminiResponse(systemPrompt, userMessage, 0.4);

    // Safely parse JSON array
    let parsedScripts: GeneratedReelScript[] = [];
    const cleanOutput = rawOutput
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim();

    const startBracket = cleanOutput.indexOf('[');
    const endBracket = cleanOutput.lastIndexOf(']');

    if (startBracket !== -1 && endBracket !== -1 && endBracket > startBracket) {
      try {
        const jsonSlice = cleanOutput.slice(startBracket, endBracket + 1);
        parsedScripts = JSON.parse(jsonSlice);
      } catch (err) {
        console.warn('Failed to parse scripts JSON array:', err);
      }
    }

    return NextResponse.json({
      success: true,
      parsedScripts,
      scripts: rawOutput
    });
  } catch (error: any) {
    console.error('Reels Scripts API Error:', error);
    return NextResponse.json({ error: error.message || 'Server error' }, { status: 500 });
  }
}
