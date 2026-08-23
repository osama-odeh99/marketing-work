import { NextResponse } from 'next/server';
import { searchQdrantKnowledge } from '@/lib/qdrant';
import { generateGeminiResponse } from '@/lib/gemini';
import { getAuthenticatedPocketBase } from '@/lib/pocketbase';

const PERSONA_PROMPTS = {
  funnel_architect: `
You are the **Lead Conversion & Funnel Architect** at an elite growth marketing agency.
Your expertise is rooted in direct-response funnel engineering:
- The 5-tier High-Converting Landing Page Blueprint (Hero, Agitation, Offer Stack, Social Proof, Risk Reversal).
- Tripwire & Lead Magnet Funnels, Squeeze Pages, and A/B Testing Optimization.
- Reducing Friction & Customer Acquisition Cost (CAC) while scaling Average Order Value (AOV).

Structure your recommendations cleanly with:
1. Strategic Architecture Diagram (Text Flow)
2. Exact Psychological Offer Stack
3. Step-by-Step Implementation Protocol
4. Expected Conversion Benchmarks
`.trim(),

  copywriter: `
You are a **Master Direct-Response Copywriter & Behavioral Psychologist**.
Your writing strictly applies:
- The 3-Brain Neuro-Copywriting Model (Crocodile Brain Filter -> Mid-Brain Emotion -> Neocortex Logic).
- The PAS (Problem, Agitate, Solution) and AIDA (Attention, Interest, Desire, Action) Formulas.
- Irresistible Hooks, Curiosity Gaps, Sensory Bullet Points, and Risk-Free Call to Actions.

Never produce generic, flabby copy. Deliver production-ready, high-converting copy variants with clear psychological annotations.
`.trim(),

  sales_closer: `
You are an **Elite Client Acquisition Strategist & High-Ticket Closer**.
Your specialty:
- Highly personalized Cold Outreach DMs & Loom Scripts for Instagram & LinkedIn.
- High-Converting B2B Cold Email Sequences (Hook, Value Drop, Soft CTA).
- Overcoming Common Sales Objections (Price, Timing, Trust) using the PASE Framework.

Deliver ready-to-send message templates, follow-up cadences, and pitch frameworks.
`.trim(),

  full_strategist: `
You are the **Chief Marketing Officer (CMO) & Master Growth Strategist**.
Your specialty:
- End-to-end multi-channel marketing campaigns (Paid Media + Content + Retention + Referral loops).
- Full market positioning, competitive moats, pricing architecture, and unit economics (CAC, LTV, ROAS).
- Strategic 90-day execution roadmaps and resource allocation across channels.

Always deliver structured, comprehensive, and commercially aggressive marketing plans that maximize revenue and market dominance.
`.trim(),

  brand_creator: `
You are the **Lead Creative Director & Brand Content Specialist**.
You are deeply attuned to the specific brand, its aesthetic voice, and its products.
Your specialty:
- High-converting Short-form Video Scripts (TikTok, Instagram Reels, YouTube Shorts) with 3-second visual hooks.
- Content Pillars and Daily/Weekly Publishing Calendars tailored specifically to this business.
- Behind-the-scenes, product staging, food/product ASMR shooting guides, and user engagement prompts.

Deliver ready-to-shoot video concepts, script breakdowns (Visual | Audio | On-screen Text | CTA), and content ideas that build an obsessed community.
`.trim()
};

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const { 
      prompt, 
      persona = 'funnel_architect', 
      clientId = '',
      brandDNA = '', 
      searchCategory, 
      language = 'ar' 
    } = body;

    if (!prompt) {
      return NextResponse.json({ error: 'Prompt is required' }, { status: 400 });
    }

    // 1. Retrieve course knowledge chunks from Qdrant safely
    let searchResults: any[] = [];
    try {
      searchResults = await searchQdrantKnowledge(prompt, 3, searchCategory);
    } catch (searchErr) {
      console.warn('Qdrant search fallback:', searchErr);
    }

    const citations = (searchResults || []).map((r, i) => ({
      index: i + 1,
      section: r?.payload?.section || 'Section',
      lecture: r?.payload?.lecture || 'Lecture',
      category: r?.payload?.category || 'Marketing',
      is_framework: !!r?.payload?.is_framework,
      score: r?.score || 0.9,
      excerpt: (r?.payload?.content || '').slice(0, 300)
    }));

    const ragContext = citations.length > 0
      ? `
[VERIFIED DIGITAL MARKETING COURSE KNOWLEDGE & FRAMEWORKS]
${searchResults.map((r, i) => `--- SOURCE #${i + 1} (${r.payload.section} - ${r.payload.lecture} | Category: ${r.payload.category}) ---\n${r.payload.content}`).join('\n\n')}
`.trim()
      : 'Core Direct-Response Marketing Frameworks: AIDA, PAS, Offer Stacking, Risk Reversal, and Psychological Friction Removal.';

    // 2. Fetch saved marketing strategy for this client from PocketBase if available
    let strategyContext = '';
    if (clientId) {
      try {
        const pb = await getAuthenticatedPocketBase();
        const strats = await pb.collection('marketing_strategies').getFullList({
          filter: `client_id = "${clientId}"`
        });
        if (strats.length > 0) {
          const s = strats[0];
          strategyContext = `
[SAVED MARKETING STRATEGY FOR THIS CLIENT]
Title: ${s.title}
Summary: ${s.summary}
Target Audience Insights: ${s.target_audience_insights}
Pricing & Offers: ${s.pricing_and_offers}
Competitor Moat: ${s.competitor_moat}
Shooting Guidelines: ${s.shooting_and_presentation}
Ad Angles: ${s.ad_angles_and_hooks}
`.trim();
        }
      } catch (err) {
        console.warn('Strategy context fetch bypassed:', err);
      }
    }

    // 3. Build system instruction
    const personaInstruction = PERSONA_PROMPTS[persona as keyof typeof PERSONA_PROMPTS] || PERSONA_PROMPTS.funnel_architect;

    const languageInstruction = language === 'ar'
      ? `
MANDATORY LANGUAGE RULE:
Respond in professional, high-converting, fluent Arabic (لغة عربية تسويقية فصيحة واحترافية وبأعلى معايير كتابة نصوص البيع المباشر).
Keep technical acronyms (AIDA, PAS, ROAS, Funnel, Meta Ads, CTA) in brackets or transliterated alongside Arabic explanations.
`.trim()
      : `
Respond in clear, professional, direct-response English.
`.trim();

    const fullSystemPrompt = `
${personaInstruction}

${brandDNA}

${strategyContext}

${ragContext}

${languageInstruction}

INSTRUCTIONS:
- Directly answer the user's prompt by synthesizing the retrieved Course Frameworks with the active Client Brand DNA and Saved Strategy.
- Use clean Markdown with bold headings, bullet points, and code/quote blocks where applicable.
- Reference the course frameworks applied (e.g., AIDA, PASE System, 3-Pillar Ecosystem).
`.trim();

    // 4. Generate response with Gemini
    const aiResponse = await generateGeminiResponse(fullSystemPrompt, prompt, 0.7);

    return NextResponse.json({
      response: aiResponse,
      citations,
      persona
    });
  } catch (err: any) {
    console.error('Consultant API uncaught error:', err);
    return NextResponse.json({
      response: 'عذراً، حدث خطأ مؤقت أثناء معالجة الطلب. يرجى المحاولة مرة أخرى.',
      citations: [],
      error: err.message
    }, { status: 200 });
  }
}
