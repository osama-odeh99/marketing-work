import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { generateGeminiResponse } from '@/lib/gemini';
import { searchQdrantKnowledge } from '@/lib/qdrant';

const SECTIONS_META_PATH = path.join(process.cwd(), 'data', 'sections_metadata.json');
const SECTIONS_DIR = path.join(process.cwd(), 'sections');

export async function GET() {
  try {
    if (!fs.existsSync(SECTIONS_META_PATH)) {
      return NextResponse.json({ sections: [] });
    }
    const data = JSON.parse(fs.readFileSync(SECTIONS_META_PATH, 'utf-8'));
    return NextResponse.json({ sections: data });
  } catch (error: any) {
    console.error('Error reading sections metadata:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const { sectionId, query, brandDNA } = body;

    if (!sectionId && !query) {
      return NextResponse.json({ error: 'sectionId or query is required' }, { status: 400 });
    }

    let targetSectionMeta: any = null;
    let sectionContent = '';

    if (fs.existsSync(SECTIONS_META_PATH)) {
      const allSections: any[] = JSON.parse(fs.readFileSync(SECTIONS_META_PATH, 'utf-8'));

      if (sectionId) {
        targetSectionMeta = allSections.find(
          (s) => s.id.toLowerCase() === sectionId.toLowerCase() || s.file_name.toLowerCase().startsWith(sectionId.toLowerCase())
        );
      } else if (query) {
        // Find best match by keyword or title
        targetSectionMeta = allSections.find(
          (s) => s.title.toLowerCase().includes(query.toLowerCase()) || s.id.toLowerCase().includes(query.toLowerCase())
        );
      }
    }

    if (targetSectionMeta) {
      let filePath = path.join(SECTIONS_DIR, targetSectionMeta.file_name);
      if (!fs.existsSync(filePath) && targetSectionMeta.relative_path) {
        filePath = path.join(SECTIONS_DIR, targetSectionMeta.relative_path);
      }
      if (!fs.existsSync(filePath)) {
        const findFile = (dir: string, targetName: string): string | null => {
          try {
            const entries = fs.readdirSync(dir, { withFileTypes: true });
            for (const entry of entries) {
              const fullPath = path.join(dir, entry.name);
              if (entry.isDirectory()) {
                if (entry.name === 'raw_lectures' || entry.name === 'node_modules' || entry.name.startsWith('.')) continue;
                const found = findFile(fullPath, targetName);
                if (found) return found;
              } else if (entry.isFile() && (entry.name === targetName || entry.name.toLowerCase() === targetName.toLowerCase())) {
                return fullPath;
              }
            }
          } catch (e) {}
          return null;
        };
        const discovered = findFile(SECTIONS_DIR, targetSectionMeta.file_name);
        if (discovered) filePath = discovered;
      }

      if (fs.existsSync(filePath)) {
        try {
          const stat = fs.statSync(filePath);
          if (stat.isDirectory()) {
            const files = fs.readdirSync(filePath).filter(f => f.endsWith('.txt')).sort();
            sectionContent = files.map(f => fs.readFileSync(path.join(filePath, f), 'utf-8')).join('\n\n');
          } else {
            sectionContent = fs.readFileSync(filePath, 'utf-8');
          }
        } catch (e) {
          sectionContent = fs.readFileSync(filePath, 'utf-8');
        }
      }
    }

    // Also fetch relevant vector chunks from Qdrant if specific query is provided
    let ragChunks: any[] = [];
    try {
      ragChunks = await searchQdrantKnowledge(query || targetSectionMeta?.title || 'marketing strategy', 4);
    } catch (e) {
      console.warn('Qdrant fallback in section explorer:', e);
    }

    const ragContext = ragChunks.length > 0
      ? ragChunks.map((c, i) => `[مرجع إضافي #${i + 1} (${c.payload.section} - ${c.payload.lecture})]:\n${c.payload.content}`).join('\n\n')
      : '';

    const isMba = targetSectionMeta?.id?.startsWith('MBA_') || targetSectionMeta?.course?.includes('MBA');
    const systemPrompt = `
أنت كبير خبراء التسويق والاستراتيجي المعتمد لدبلومة التسويق وماجستير إدارة الأعمال MBA ("Digital Marketing & MBA Mastery").
مهمتك: تقديم تحليل تفصيلي شامل وعالي القيمة والتطبيق العملي عن أي قسم يُسأل عنه الطالب أو رائد الأعمال.

معلومات القسم المطلوب:
- المعرف: ${targetSectionMeta?.id || 'عام'}
- العنوان: ${targetSectionMeta?.title || 'استراتيجيات التسويق'}
- الكورس: ${targetSectionMeta?.course || (isMba ? 'دبلومة التسويق 3في1 - ماجستير إدارة الأعمال MBA' : 'Digital Marketing Course')}
- إجمالي المحاضرات: ${targetSectionMeta?.total_lectures || 'متعدد'}
- التصنيف: ${targetSectionMeta?.category || 'تسويق ونمو وإدارة أعمال'}

${brandDNA ? `\n[هوية مشروع المستخدم النشط]:\n${brandDNA}\n` : ''}

قواعد الإجابة:
1. ابدأ بملخص تنفيذي مركز عن القيمة الجوهرية لهذا القسم ولماذا تم وضعه في الكورس/الدبلومة.
2. اعرض تفكيكاً شاملاً لأهم المحاضرات والدروس الواردة فيه (Key Lessons Breakdown) مع الشرح المفاهيمي.
3. استخرج الأطر الاستراتيجية والمعادلات التطبيقية (Frameworks / Action Steps) مثل (Unit Economics, Pricing Psychology, 4Ps, SWOT, Segmentation, Sales Management, Cognitive Biases).
4. اربط هذا القسم بشكل مباشر وواضح مع بيزنس المستخدم (كيف يطبقه في مشروعه لزيادة المبيعات، ضبط التكاليف، والتفوق على المنافسين).
5. احرص على استخدام لغة عربية احترافية، ثرية بالمصطلحات الاقتصادية والتسويقية الدقيقة، مع تنسيق نقاط وتنسيق جريء وواضح جداً وممتع للقراءة.
`.trim();

    const userMessage = `
[سؤال المستخدم أو طلب التحليل]:
${query || `أريد تفاصيل شاملة وتحليل تطبيقي كامل للقسم: ${targetSectionMeta?.id} - ${targetSectionMeta?.title}`}

[محتوى مقتطف من ملف السكشن الأصلي]:
${sectionContent ? sectionContent.slice(0, 10000) : 'استخدم المراجع المتوفرة'}

${ragContext ? `\n[مراجع دلالية مسترجعة من قاعدة البيانات]:\n${ragContext}` : ''}
`.trim();

    const aiResponse = await generateGeminiResponse(systemPrompt, userMessage);

    return NextResponse.json({
      section: targetSectionMeta,
      response: aiResponse,
      lecturesCount: targetSectionMeta?.lectures?.length || 0,
      lectures: targetSectionMeta?.lectures || []
    });
  } catch (error: any) {
    console.error('Section Explorer API Error:', error);
    return NextResponse.json({ error: error.message || 'Server error' }, { status: 500 });
  }
}
