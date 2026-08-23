import { NextResponse } from 'next/server';
import { getAuthenticatedPocketBase } from '@/lib/pocketbase';
import { generateGeminiResponse } from '@/lib/gemini';

const DEFAULT_EVENTS = [
  {
    id: 'ev-1',
    title_en: 'White Friday & Black Friday Mega Sale',
    title_ar: 'موسم الجمعة البيضاء والجمعة السوداء (تخفيضات كبرى)',
    date: '2026-11-27',
    advance_notice_days: 21,
    applicable_industries: ['E-commerce', 'Retail', 'SaaS', 'Fashion', 'Electronics'],
    suggested_angles_en: [
      'VIP Early Access VIP list opt-in',
      'Urgency-driven Countdown with Tiered BOGO Bundles',
      'Anti-Discounting Value Stacking & Bonus Packs'
    ],
    suggested_angles_ar: [
      'تسجيل الدخول المبكر لقائمة كبار الشخصيات (VIP Early Access)',
      'عروض العد التنازلي مع باقات شراء واحدة والحصول على الثانية مجاناً',
      'تجميع القيمة الإضافية وحزم المكافآت بدلاً من حرق الأسعار'
    ]
  },
  {
    id: 'ev-2',
    title_en: 'Ramadan Kareem Campaign Season',
    title_ar: 'موسم حملات شهر رمضان المبارك',
    date: '2027-02-18',
    advance_notice_days: 30,
    applicable_industries: ['Food & Beverage', 'Fashion', 'E-commerce', 'Charity', 'Family Services'],
    suggested_angles_en: [
      'Family Gatherings & Iftar Prep Storytelling',
      'Daily Ramadan Special Offers & Gift Guides',
      'Post-Tarawih Peak Engagement Social Carousels'
    ],
    suggested_angles_ar: [
      'قصص التجمعات العائلية والتحضير للإفطار والسحور',
      'عروض يومية رمضانية مميزة وأدلة الهدايا العائلية',
      'كاروسيلات ومنشورات وقت ذروة التفاعل بعد صلاة التراويح'
    ]
  },
  {
    id: 'ev-3',
    title_en: 'Eid Al-Fitr Celebration Sale',
    title_ar: 'تخفيضات واحتفالات عيد الفطر السعيد',
    date: '2027-03-20',
    advance_notice_days: 14,
    applicable_industries: ['Fashion', 'Beauty', 'Gifting', 'Travel & Hospitality', 'Electronics'],
    suggested_angles_en: [
      'Last Chance Express Delivery for Eid Outfits',
      'Eidiya Gift Cards & Bundles',
      'Post-Eid Reset & New Beginnings Offers'
    ],
    suggested_angles_ar: [
      'فرصة أخيرة: توصيل سريع ومضمون لملابس وتجهيزات العيد',
      'بطاقات هدايا وحزم العيدية الرقمية والملموسة',
      'عروض البدايات الجديدة واستعادة النشاط بعد العيد'
    ]
  },
  {
    id: 'ev-4',
    title_en: 'Back to School / University Season',
    title_ar: 'موسم العودة إلى المدارس والجامعات',
    date: '2026-09-01',
    advance_notice_days: 21,
    applicable_industries: ['Education', 'Electronics', 'Stationery', 'Apparel', 'Productivity Apps'],
    suggested_angles_en: [
      'Student Productivity & Setup Starter Kits',
      'Parent Budget-Saver Multi-packs',
      'Skill-Up Challenge for College Students'
    ],
    suggested_angles_ar: [
      'باقات إنتاجية وأجهزة الطلاب للعام الدراسي الجديد',
      'حزم التوفير العائلية الشاملة لأولياء الأمور',
      'تحدي تطوير المهارات لطلاب الجامعات والخريجين'
    ]
  },
  {
    id: 'ev-5',
    title_en: 'Cyber Monday & Tech Week',
    title_ar: 'إثنين الإنترنت وأسبوع التكنولوجيا (Cyber Monday)',
    date: '2026-11-30',
    advance_notice_days: 14,
    applicable_industries: ['SaaS', 'Digital Products', 'Online Courses', 'Gadgets'],
    suggested_angles_en: [
      'Lifetime Deal / Annual Subscription 50% Off',
      'Software Stack Power-Up Bundles',
      'Last Chance of the Year Flash Sale'
    ],
    suggested_angles_ar: [
      'اشتراك سنوي أو مدى الحياة بخصم 50% للبرمجيات والمنتجات الرقمية',
      'حزم مضاعفة الإنتاجية وتكامل الأدوات التسويقية',
      'الفرصة الأخيرة في العام: تخفيضات سريعة 24 ساعة'
    ]
  }
];

export async function GET() {
  try {
    const now = new Date();
    const processedEvents = DEFAULT_EVENTS.map(ev => {
      const targetDate = new Date(ev.date);
      const diffTime = targetDate.getTime() - now.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      const isUrgentNotice = diffDays >= 0 && diffDays <= ev.advance_notice_days;

      return {
        ...ev,
        days_remaining: diffDays,
        is_urgent_notice: isUrgentNotice,
        formatted_date: targetDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
      };
    });

    return NextResponse.json(processedEvents);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const { eventTitle, eventDate, brandDNA = '', language = 'ar' } = await req.json();

    const languageInstruction = language === 'ar'
      ? `
MANDATORY ARABIC LANGUAGE INSTRUCTION:
Write the complete 3-phase campaign roadmap in powerful, fluent, persuasive marketing Arabic (باللغة العربية الفصيحة وبأعلى معايير التخطيط التسويقي).
`
      : `
Write the campaign roadmap in professional English.
`;

    const systemPrompt = `
You are an expert Marketing Campaign Strategist and Growth Director.
Generate a high-converting 3-phase campaign roadmap for the upcoming seasonal event: "${eventTitle}".

${brandDNA}

${languageInstruction}

Generate a concise, actionable campaign roadmap:
1. Phase 1: Pre-Launch / Teaser (14-21 days before) - Hook, VIP waitlist, Lead Magnet.
2. Phase 2: Launch / The Event (Live period) - Scarcity triggers, tiered discounts or value bonuses, Meta Ads & Email broadcast strategy.
3. Phase 3: Last Chance / Post-Event Wrap-up (24-48 hours remaining) - Urgency triggers, cart abandonment sequences.
`.trim();

    const userPrompt = `Create a tailored seasonal campaign for ${eventTitle} (Date: ${eventDate}).`;
    const aiResponse = await generateGeminiResponse(systemPrompt, userPrompt, 0.7);

    return NextResponse.json({ campaign_plan: aiResponse });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
