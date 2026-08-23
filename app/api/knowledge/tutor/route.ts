import { NextResponse } from 'next/server';
import { generateGeminiResponse, generateGeminiEmbedding } from '@/lib/gemini';

const QDRANT_URL = process.env.QDRANT_URL || 'http://qdrant-djkhca4iuunz8g27pjwi86p1.62.171.140.170.sslip.io';
const QDRANT_API_KEY = process.env.QDRANT_API_KEY || 'wSAxpCYCBh65Jevwx1nDnpD2EftMocy9';
const COLLECTION_NAME = process.env.QDRANT_COLLECTION_NAME || 'digital_marketing_knowledge';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { 
      query, 
      mode = 'explain', // 'explain' | 'apply_to_workspace'
      lectureContent, 
      lectureTitle,
      brandDNA = '', 
      vsearchStrategy = null,
      language = 'ar' 
    } = body;

    if (!query && !lectureContent) {
      return NextResponse.json({ error: 'Query or lecture content required' }, { status: 400 });
    }

    // 1. Fetch relevant course chunks from Qdrant
    let relevantChunks = '';
    let citations: any[] = [];

    if (query) {
      try {
        const vector = await generateGeminiEmbedding(query);
        if (vector && vector.length > 0) {
          const qRes = await fetch(`${QDRANT_URL}/collections/${COLLECTION_NAME}/points/search`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'api-key': QDRANT_API_KEY
            },
            body: JSON.stringify({
              vector,
              limit: 5,
              with_payload: true
            })
          });

          if (qRes.ok) {
            const data = await qRes.json();
            const hits = data.result || [];
            relevantChunks = hits.map((h: any) => `[Lecture: ${h.payload.lecture} | ${h.payload.section}]\n${h.payload.content}`).join('\n\n---\n\n');
            citations = hits.map((h: any) => ({
              lecture: h.payload.lecture,
              section: h.payload.section,
              category: h.payload.category,
              score: h.score
            }));
          }
        }
      } catch (err) {
        console.warn('Vector search in tutor error:', err);
      }
    }

    let systemPrompt = '';
    let userPrompt = '';

    if (mode === 'apply_to_workspace') {
      systemPrompt = `
You are an Elite AI Chief Marketing Officer and Master Educator.
Your task is to take a specific concept or lecture from the Digital Marketing Course and DIRECTLY APPLY IT to the active client workspace.

WORKSPACE BRAND DNA & CONTEXT:
${brandDNA}

APPROVED V-SEARCH STRATEGY FOR THIS CLIENT:
${vsearchStrategy ? JSON.stringify(vsearchStrategy, null, 2) : 'Use available brand DNA details.'}

COURSE KNOWLEDGE CONTEXT:
${lectureContent || relevantChunks}

INSTRUCTIONS:
1. Explain how this exact marketing lesson applies directly to this client's products, niche, and ideal buyer personas.
2. Provide a concrete, step-by-step Execution Blueprint:
   - Action Items: What to build, write, or launch.
   - Tailored Copywriting & Hooks: Specific headlines/angles matching their brand voice.
   - Psychological Angles: Which of the 23 cognitive biases and 3 brains principles to leverage for this client.
   - Expected Output / Metrics to track.
3. Write in fluent, crystal-clear, structured Arabic with high contrast and bullet points.
      `.trim();

      userPrompt = `
يرجى تطبيق هذا الدرس / المفهوم التسويقي: [${lectureTitle || query}]
بشكل مباشر وتفصيلي على مشروعي ومساحة عملي الحالية. قدم لي خطة تنفيذية مخصصة لمنتجاتي وجمهوري!
      `.trim();

    } else {
      // mode === 'explain'
      systemPrompt = `
You are an Expert AI Marketing Professor and Digital Marketing Course Tutor.
Your mission is to teach and explain digital marketing concepts thoroughly based on the 27 Sections of the comprehensive Digital Marketing Masterclass (including Instagram Reels, Meta & Facebook Ads, 23 Cognitive Biases, 3 Brains, Clickfunnels, Copywriting, SEO, Analytics, and Email Marketing).

COURSE CONTEXT EXTRACTS:
${relevantChunks || lectureContent}

INSTRUCTIONS FOR TEACHING:
1. Deep, crystal-clear explanation of the concept or topic asked by the user.
2. Break it down into structured modules / sub-topics:
   - What it is & why it matters.
   - Key Principles & Formulas from the course (e.g. 7 Rules of content, Hook formulas, Cognitive Biases, 3 Brains, AIDA/PAS).
   - Real-world Examples.
   - Common mistakes to avoid.
3. Mention the relevant course lectures and sections.
4. Conclude with a helpful prompt inviting the user to: "هل ترغب في تطبيق هذا الدرس فورياً على مساحة عملك الحالية بنقرة واحدة؟".
5. Write in professional, engaging, structured Arabic with markdown formatting.
      `.trim();

      userPrompt = `
سؤال المستخدم في الكورس:
${query}
      `.trim();
    }

    const responseText = await generateGeminiResponse(systemPrompt, userPrompt, 0.6);

    return NextResponse.json({
      response: responseText,
      citations,
      mode
    });

  } catch (err: any) {
    console.error('Tutor API error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
