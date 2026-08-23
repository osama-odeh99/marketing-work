'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

export type Language = 'ar' | 'en';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  dir: 'rtl' | 'ltr';
  t: (key: string) => string;
}

const DICTIONARY: Record<Language, Record<string, string>> = {
  ar: {
    // Brand & App
    'app_name': 'نظام التسويق الذكي',
    'app_tagline': 'منصة نمو البيع المباشر',
    'production_ai': 'ذكاء اصطناعي إنتاجي',
    'active_workspace': 'مساحة العمل النشطة',
    'cloud_services': 'الخدمات السحابية',
    'coolify_live': 'كوليفاي متصل',
    
    // Navigation
    'nav_dashboard': 'لوحة التحكم',
    'nav_strategy': 'الخطة وأبحاث السوق',
    'nav_reels': 'استوديو الريلز 7ث',
    'nav_consultant': 'المستشار الذكي',
    'nav_carousel': 'استوديو الكاروسيل',
    'nav_calendar': 'التقويم الموسمي',
    'nav_brand_dna': 'هوية البراند (DNA)',
    'nav_knowledge': 'قاعدة المعرفة',

    // Strategy Hub
    'strategy_hub_title': 'مركز الخطة التسويقية وأبحاث السوق',
    'strategy_hub_desc': 'مساحة تفاعلية لدراسة السوق والمنافسين، وهندسة العروض، واعتماد خطة تسويقية وخطة محتوى متكاملة مخزنة بقاعدة البيانات.',
    'tab_research_chat': '🤖 أبحاث السوق والشات التفاعلي',
    'tab_approved_strategy': '📊 الخطة التسويقية المعتمدة',
    'tab_content_plan': '📅 خطة واستراتيجية المحتوى',
    'save_and_approve_strategy': '💾 تلخيص واعتماد الخطة وحفظها في قاعدة البيانات',
    'saving_strategy': 'جاري استخراج وهندسة الخطة التسويقية...',
    'strategy_saved_success': 'تم حفظ الخطة التسويقية في قاعدة البيانات بنجاح!',
    'no_strategy_yet': 'لم يتم اعتماد خطة تسويقية بعد. ابدأ محادثة في تبويب أبحاث السوق واضغط على زر الاعتماد.',
    'chat_with_strategy': 'محادثة وتعديل الخطة التسويقية',
    'chat_with_content': 'محادثة وتوليد أفكار المحتوى والريلز',
    'clear_history': 'مسح المحادثة',

    // Strategy Sections
    'sec_summary': 'الملخص التنفيذي وخارطة الطريق',
    'sec_target_audience': 'تحليل الجمهور المستهدف ونقاط الألم (ICP)',
    'sec_pricing_offers': 'هندسة العروض وباقات الأسعار (Offer Stack)',
    'sec_competitor_moat': 'الميزة التنافسية ضد المنافسين في السوق',
    'sec_shooting_guidelines': 'دليل تصوير المنتجات والريلز والإعلانات',
    'sec_ad_angles': 'زوايا الحملات الإعلانية الممولة (Hooks & Angles)',
    'sec_channels': 'توزيع القنوات والميزانيات المقترحة',

    // Header & Actions
    'search_course_db': 'بحث في الكورس',
    'create_carousel': 'إنشاء كاروسيل',
    'ask_consultant': 'استشارة تسويقية',
    'workspaces': 'مساحات العمل',
    'add_new_workspace': 'إضافة مساحة عمل جديدة',
    'select_client': 'اختر العميل',
    'industry': 'المجال',
    'switch_to_arabic': 'العربية',
    'switch_to_english': 'English',
    'light_mode': 'الوضع النهاري',
    'dark_mode': 'الوضع الليلي',

    // Dashboard
    'welcome_back': 'مرحباً بك في',
    'dashboard_subheading': 'دمج 1,796 متجهاً من محاضرات كورس التسويق مع هوية البراند الخاصة بك لبناء مسارات تحويل وكاروسيلات وحملات موسمية استباقية.',
    'launch_consultant': 'بدء الاستشارة الذكية',
    'metric_knowledge_base': 'قاعدة المعرفة',
    'metric_chunks': 'قطعة معرفية',
    'metric_frameworks': 'أطر العمل والخطط',
    'metric_formulas': 'استراتيجية',
    'metric_brand_workspace': 'مساحة البراند',
    'metric_auto_prompt': 'حقن البرومبت مفعل',
    'metric_seasonal_alert': 'تنبيه موسمي مسبق',
    'metric_warning_ready': 'تنبيه 21 يوم جاهز',
    'metric_arab_global': 'مواسم عربية وعالمية',
    'quick_consultant_title': 'المستشار التسويقي الذكي',
    'quick_consultant_desc': 'هندسة صفحات الهبوط، خطافات الإعلانات لجلب الترافيك البارد، ورسائل التواصل التجاري B2B.',
    'quick_carousel_title': 'استوديو الكاروسيل والإعلانات',
    'quick_carousel_desc': 'بناء كاروسيلات إنستغرام ولينكدإن 1080x1350 وتوليد برومبتات Midjourney وتصدير PDF/PNG بضغطة زر.',
    'quick_knowledge_title': 'مستكشف متجهات المعرفة',
    'quick_knowledge_desc': 'بحث دلالي فوري في 626 محاضرة وفلترة أطر العمل التسويقية مع درجات التطابق.',
    'kanban_title': 'خطة العمل والمهام الذكية',
    'kanban_subtitle': 'متزامنة مباشرة مع PocketBase لعميلك',

    // Consultant
    'consultant_title': 'المستشار التسويقي ومحرك RAG الدلالي',
    'consultant_subtitle': 'مدعوم بـ 1,796 متجهاً من محاضرات كورس التسويق ومطعم بهوية البراند للعميل النشط',
    'persona_funnel': 'مهندس التحويل وصفحات الهبوط',
    'persona_funnel_sub': 'صفحات الهبوط Tier-5، صفحات الالتقاط، وتجميع العروض',
    'persona_copywriter': 'كاتب نصوص البيع المباشر',
    'persona_copywriter_sub': 'صيغ AIDA و PAS وعلم النفس السلوكي والخطافات الإعلانية',
    'persona_closer': 'خبير اكتساب العملاء والإغلاق',
    'persona_closer_sub': 'رسائل التواصل البارد DMs، مقترحات B2B، ومحاصرة الاعتراضات',
    'persona_strategist': 'مهندس الاستراتيجيات الشاملة',
    'persona_strategist_sub': 'خطط النمو الشاملة، دراسة السوق، وتوزيع الميزانيات',
    'persona_creator': 'صانع محتوى البراند المخصص',
    'persona_creator_sub': 'أفكار وسكربتات ريلز وفيديوهات مخصصة لمنتجاتك',
    'course_citations': 'المصادر المستند إليها من كورس التسويق',
    'relevance_score': 'درجة التطابق',
    'consultant_placeholder': 'اطلب استراتيجية تسويقية أو خطة مسار تحويل أو اسأل عن أي تفاصيل...',
    'generate_btn': 'توليد',
    'generating_loader': 'جاري استحضار الأطر والاستراتيجيات...',
    'select_template_title': 'اختر نموذجاً تسويقياً جاهزاً أو اسأل أي شيء',
    'select_template_desc': 'يقوم المستشار بدمج استراتيجيات الكورس المثبتة مع هوية البراند لإنتاج حلول عملية فورية.',
    'tpl_funnel': 'ابنِ لي مسار تحويل وصفحة هبوط Tier-5 احترافية لعرضي الأساسي',
    'tpl_hooks': 'اكتب 3 خطافات إعلانية قوية بصيغة AIDA لإعلانات ميتا (Facebook & Instagram Ads)',
    'tpl_aov': 'ضع خطة لاختبار A/B لتقليل نسبة التخلي عن سلة الشراء ومضاعفة قيمة الطلب AOV',
    'tpl_cold': 'صمم تسلسل رسائل تواصل بارد B2B لإغلاق صفقات كبرى باستخدام نموذج PASE',

    // Knowledge Explorer
    'knowledge_title': 'مستكشف متجهات المعرفة والمحاضرات',
    'knowledge_desc': 'بحث دلالي رياضي مباشر في 1,796 قطعة معرفية في Qdrant عبر التضمينات Gemini 3072 أبعاد.',
    'search_knowledge_placeholder': 'ابحث عن أي مفهوم، مثل: معادلة AIDA، إعلانات ميتا، تحسين محركات البحث SEO...',
    'vector_search_btn': 'بحث في المتجهات',
    'searching': 'جاري البحث في 1,796 متجهاً...',
    'match': 'تطابق',
    'words': 'كلمة',
    'actionable_framework': 'إطار عمل تطبيقي',
    'copy_clean_transcript': 'نسخ المحاضرة',
    'copied_to_clipboard': 'تم النسخ للحافظة!',

    // Brand DNA
    'brand_dna_title': 'مستودع هوية البراند (Brand DNA Hub)',
    'brand_dna_desc': 'تحديد النبرة، الجمهور المستهدف، الميزة التنافسية، وحقنها تلقائياً في كافة مخرجات الذكاء الاصطناعي.',
    'save_brand_dna': 'حفظ وتحديث هوية البراند',
    'saving': 'جاري الحفظ...',
    'dna_synchronized': 'تمت المزامنة بنجاح!',
    'core_positioning': 'التموضع والجمهور المستهدف',
    'brand_name': 'اسم البراند',
    'market_vertical': 'المجال / التخصص',
    'target_audience': 'شخصية الجمهور المستهدف (Avatar)',
    'target_audience_placeholder': 'صف بدقة نقاط الألم، المستوى المادي، والرغبات العاطفية للعميل...',
    'usp_label': 'الميزة التنافسية الفريدة (USP)',
    'usp_placeholder': 'ما هي الآلية الأساسية التي تضمن تحول ونجاح العميل؟',
    'voice_and_rules': 'نبرة الصوت وقواعد الذكاء الاصطناعي',
    'brand_voice_traits': 'سمات نبرة الصوت التسويقية',
    'brand_voice_placeholder': 'مثال: مباشر، واثق، يركز على العائد على الاستثمار، بدون لغو...',
    'custom_prompt_rules': 'قواعد التوجيه المخصصة',
    'injected_every_prompt': 'تُحقن تلقائياً في كل استشارة',
    'custom_rules_placeholder': 'مثال: لا تستخدم عبارات مبتذلة، ركز دائماً على صيغة PAS، لا تقترح خصومات تقلل من قيمة البراند...',
    'visual_palette': 'لوحة الألوان والهوية البصرية',
    'primary_color': 'اللون الأساسي للبراند',
    'secondary_color': 'اللون الثانوي التكميلي',
    'live_contrast': 'معاينة التباين المباشر',
    'headline_hook': 'خطاف إعلاني قوي',
    'cta_button': 'زر الإجراء CTA',
    'prompt_engine_active': 'محرك الحقن التلقائي مفعل',
    'prompt_engine_info': 'يتم حقن هذا الـ DNA في كل برومبت تلقائياً لضمان إنتاج مخرجات مخصصة 100% لعميلك.',

    // Carousel
    'carousel_title': 'استوديو الكاروسيل والإعلانات المرئية',
    'carousel_desc': 'توليد كاروسيلات احترافية بقياس 1080x1350 لإنستغرام ولينكدإن، مع برومبتات Midjourney وتصدير PDF/PNG.',
    'carousel_topic_label': 'موضوع الكاروسيل أو الفكرة الإعلانية',
    'carousel_topic_placeholder': 'مثال: 5 أسرار لمضاعفة مبيعات متجرك الإلكتروني باستخدام إعلانات ميتا...',
    'platform': 'المنصة المستهدفة',
    'slide_count': 'عدد الشرائح',
    'slides_4': '4 شرائح (سريع ومركز)',
    'slides_5': '5 شرائح (الموصى به)',
    'slides_6': '6 شرائح (عميق وتفصيلي)',
    'slides_7': '7 شرائح (دليل شامل)',
    'generate_carousel_btn': 'توليد الكاروسيل بالذكاء الاصطناعي',
    'generating_carousel_loader': 'جاري بناء الشرائح وصياغة برومبتات Midjourney...',
    'download_png': 'تحميل الشريحة PNG',
    'export_pdf': 'تصدير الكاروسيل PDF',
    'swipe': 'اسحب للمتابعة ➔',
    'previous_slide': 'السابق',
    'next_slide': 'التالي',
    'midjourney_prompt_title': 'برومبت الصورة الإعلانية (Midjourney v6)',
    'copy_prompt': 'نسخ البرومبت',
    'copied': 'تم النسخ!',
    'midjourney_note': 'انسخ هذا البرومبت في Discord / Midjourney لتوليد خلفية أو صورة إعلانية ملفتة وعالية الدقة.',
    'live_editor_title': 'محرر الشريحة المباشر',
    'tag_badge': 'شارة التصنيف (Tag)',
    'headline': 'العنوان الرئيسي (Headline)',
    'subheadline': 'العنوان الفرعي (Subheadline)',
    'slide_of': 'شريحة {current} من {total}',

    // Calendar
    'calendar_title': 'التقويم الموسمي والتنبيهات المسبقة',
    'calendar_desc': 'نظام إنذار مبكر قبل 21 يوماً من أهم مواسم البيع العربية والعالمية مع خطط حملات مخصصة لبراندك.',
    'early_warning_badge': 'تنبيه {days} يوم جاهز',
    'phase_1': 'المرحلة 1: بناء التشويق وتجميع القائمة (Pre-launch Teaser)',
    'phase_2': 'المرحلة 2: إطلاق العرض الحصري (Offer Launch)',
    'phase_3': 'المرحلة 3: الفرصة الأخيرة واستغلال FOMO (Last Call)',
    'generate_campaign_plan': 'توليد خطة الحملة بالذكاء الاصطناعي',
    'generating_campaign': 'جاري بناء مسار الحملة الموسمي...',

    // Tasks & Kanban
    'smart_action_items': 'المهام التنفيذية والخطوات الذكية',
    'synced_with_pocketbase': 'متزامنة فورياً مع قاعدة بيانات PocketBase السحابية',
    'add_task_placeholder': 'أضف مهمة تسويقية جديدة للمشروع...',
    'add_task_btn': 'إضافة مهمة',
    'high_priority': 'عالية 🔴',
    'med_priority': 'متوسطة 🟡',
    'low_priority': 'منخفضة 🟢',
    'action_items_in_progress': 'المهام قيد التنفيذ',
    'no_pending_tasks': 'لا توجد مهام قيد التنفيذ حالياً، أضف مهمة جديدة للبدء.',
    'completed': 'المهام المنجزة',
    'no_completed_tasks': 'لم يتم إنجاز أي مهام بعد.',
    'ai_generated': 'توليد ذكي',

    // Common
    'cancel': 'إلغاء',
    'save': 'حفظ',
    'delete': 'حذف',
    'loading': 'جاري التحميل...'
  },
  en: {
    // Brand & App
    'app_name': 'AI Marketing OS',
    'app_tagline': 'Direct-Response Growth Engine',
    'production_ai': 'Production AI',
    'active_workspace': 'Active Workspace',
    'cloud_services': 'Cloud Services',
    'coolify_live': 'Coolify Live',
    
    // Navigation
    'nav_dashboard': 'Dashboard',
    'nav_strategy': 'Strategy & Research',
    'nav_reels': '7s Viral Reels',
    'nav_consultant': 'AI Consultant',
    'nav_carousel': 'Carousel Studio',
    'nav_calendar': 'Seasonal Calendar',
    'nav_brand_dna': 'Brand DNA Hub',
    'nav_knowledge': 'Knowledge Base',

    // Strategy Hub
    'strategy_hub_title': 'Marketing Strategy & Market Research Hub',
    'strategy_hub_desc': 'Interactive market research co-pilot, offer engineering, and approved strategy repository synced with PocketBase.',
    'tab_research_chat': '🤖 AI Market Research Co-Pilot',
    'tab_approved_strategy': '📊 Approved Marketing Strategy',
    'tab_content_plan': '📅 Content Strategy & Pillars',
    'save_and_approve_strategy': '💾 Synthesize & Save Strategy to Database',
    'saving_strategy': 'Synthesizing comprehensive strategy...',
    'strategy_saved_success': 'Strategy successfully saved to database!',
    'no_strategy_yet': 'No approved strategy yet. Start brainstorming in the Research tab and click Synthesize.',
    'chat_with_strategy': 'Chat with Marketing Strategy',
    'chat_with_content': 'Chat with Content Strategy & Reels',
    'clear_history': 'Clear Chat History',

    // Strategy Sections
    'sec_summary': 'Executive Summary & Growth Roadmap',
    'sec_target_audience': 'Target Audience & Pain Points (ICP)',
    'sec_pricing_offers': 'Pricing & Offer Stack Architecture',
    'sec_competitor_moat': 'Competitive Moat & Market Gaps',
    'sec_shooting_guidelines': 'Content & Reel Shooting Guidelines',
    'sec_ad_angles': 'Paid Ad Campaign Angles & Hooks',
    'sec_channels': 'Recommended Channels & Budget Priorities',

    // Header & Actions
    'search_course_db': 'Search Course',
    'create_carousel': 'New Carousel',
    'ask_consultant': 'Ask Consultant',
    'workspaces': 'Workspaces',
    'add_new_workspace': 'Add New Workspace',
    'select_client': 'Select Workspace',
    'industry': 'Industry',
    'switch_to_arabic': 'العربية',
    'switch_to_english': 'English',
    'light_mode': 'Light Mode',
    'dark_mode': 'Dark Mode',

    // Dashboard
    'welcome_back': 'Welcome to',
    'dashboard_subheading': 'Synthesizing 1,796 course vectors with your active Brand DNA for conversion funnels, carousels, and seasonal campaigns.',
    'launch_consultant': 'Launch AI Consultant',
    'metric_knowledge_base': 'Knowledge Base',
    'metric_chunks': 'Vectors',
    'metric_frameworks': 'Frameworks',
    'metric_formulas': 'Formulas',
    'metric_brand_workspace': 'Brand DNA',
    'metric_auto_prompt': 'Prompt Injection Active',
    'metric_seasonal_alert': 'Seasonal Alert',
    'metric_warning_ready': '21-Day Ready',
    'metric_arab_global': 'Arab & Global',
    'quick_consultant_title': 'AI Marketing Consultant',
    'quick_consultant_desc': 'Landing page blueprints, cold traffic hooks, and B2B client acquisition workflows.',
    'quick_carousel_title': 'Carousel & Ad Studio',
    'quick_carousel_desc': '1080x1350 visual carousels, Midjourney v6 commercial prompts, and 1-click PDF/PNG exports.',
    'quick_knowledge_title': 'Knowledge Vector Explorer',
    'quick_knowledge_desc': 'Semantic search across 626 course lectures with vector similarity scoring and framework tags.',
    'kanban_title': 'Growth Sprint Kanban',
    'kanban_subtitle': 'Real-time synchronization with PocketBase',

    // Consultant
    'consultant_title': 'AI Marketing Consultant & RAG Engine',
    'consultant_subtitle': 'Powered by 1,796 course vectors in Qdrant and injected with your Brand DNA',
    'persona_funnel': 'Conversion & Funnel Architect',
    'persona_funnel_sub': 'Tier-5 Landing Pages, Squeeze funnels, and Offer Stacking',
    'persona_copywriter': 'Direct-Response Copywriter',
    'persona_copywriter_sub': 'AIDA, PAS formulas, behavioral psychology, and hooks',
    'persona_closer': 'Sales Closer & Outreach',
    'persona_closer_sub': 'Cold DMs, B2B loom scripts, and objection annihilation',
    'persona_strategist': 'Full-Funnel Growth Strategist',
    'persona_strategist_sub': 'Holistic 90-day growth plans, market moats, and budget allocation',
    'persona_creator': 'Brand Content Creator',
    'persona_creator_sub': 'Bespoke short-form video scripts and engagement hooks',
    'course_citations': 'Referenced Course Knowledge',
    'relevance_score': 'Match Score',
    'consultant_placeholder': 'Ask for a funnel strategy, ad angles, or objection frameworks...',
    'generate_btn': 'Generate',
    'generating_loader': 'Synthesizing strategies & frameworks...',
    'select_template_title': 'Select a Direct-Response Template or Ask Anything',
    'select_template_desc': 'The consultant synthesizes verified course frameworks with your active brand DNA.',
    'tpl_funnel': 'Build a Tier-5 high-converting landing page blueprint for my core offer',
    'tpl_hooks': 'Write 3 high-impact AIDA hooks for Meta Ads (Facebook & Instagram)',
    'tpl_aov': 'Design an A/B test plan to reduce cart abandonment and increase AOV',
    'tpl_cold': 'Draft a high-ticket B2B cold outreach sequence using PASE',

    // Knowledge Explorer
    'knowledge_title': 'Knowledge Vector Explorer',
    'knowledge_desc': 'Direct semantic search across 1,796 course vectors in Qdrant via Gemini 3072-dim embeddings.',
    'search_knowledge_placeholder': 'Search any concept: AIDA formula, Meta Ads, SEO, Retargeting...',
    'vector_search_btn': 'Vector Search',
    'searching': 'Searching 1,796 vectors...',
    'match': 'Match',
    'words': 'words',
    'actionable_framework': 'Actionable Framework',
    'copy_clean_transcript': 'Copy Transcript',
    'copied_to_clipboard': 'Copied to Clipboard!',

    // Brand DNA
    'brand_dna_title': 'Brand DNA Hub',
    'brand_dna_desc': 'Manage brand positioning, voice traits, USP, and system-prompt injection rules.',
    'save_brand_dna': 'Save Brand DNA',
    'saving': 'Saving...',
    'dna_synchronized': 'Synchronized!',
    'core_positioning': 'Core Positioning & Audience',
    'brand_name': 'Brand Name',
    'market_vertical': 'Market Vertical',
    'target_audience': 'Target Audience Avatar',
    'target_audience_placeholder': 'Describe pain points, purchasing power, and emotional desires...',
    'usp_label': 'Unique Selling Proposition (USP)',
    'usp_placeholder': 'What is the core mechanism that guarantees customer transformation?',
    'voice_and_rules': 'Voice Traits & AI Guardrails',
    'brand_voice_traits': 'Brand Voice Traits',
    'brand_voice_placeholder': 'e.g. Direct-response, authoritative, high-converting...',
    'custom_prompt_rules': 'Custom Prompt Injection Rules',
    'injected_every_prompt': 'Injected into every AI session',
    'custom_rules_placeholder': 'e.g. Always use PAS, emphasize risk reversal, avoid discount fluff...',
    'visual_palette': 'Visual Palette & Identity',
    'primary_color': 'Primary Brand Color',
    'secondary_color': 'Secondary Accent Color',
    'live_contrast': 'Live Contrast Preview',
    'headline_hook': 'Attention Hook',
    'cta_button': 'CTA Button',
    'prompt_engine_active': 'Prompt Engine Active',
    'prompt_engine_info': 'Injected into every AI query to guarantee 100% brand consistency.',

    // Carousel
    'carousel_title': 'Carousel & Ad Studio',
    'carousel_desc': 'Build 1080x1350 Instagram & LinkedIn carousels with Midjourney v6 commercial prompts and PDF/PNG export.',
    'carousel_topic_label': 'Carousel Topic or Ad Angle',
    'carousel_topic_placeholder': 'e.g. 5 hidden secrets to double e-commerce store sales...',
    'platform': 'Target Platform',
    'slide_count': 'Slide Count',
    'slides_4': '4 Slides (Punchy)',
    'slides_5': '5 Slides (Recommended)',
    'slides_6': '6 Slides (Detailed)',
    'slides_7': '7 Slides (Masterclass)',
    'generate_carousel_btn': 'Generate Carousel',
    'generating_carousel_loader': 'Crafting slides and Midjourney visual prompts...',
    'download_png': 'Download PNG',
    'export_pdf': 'Export PDF',
    'swipe': 'SWIPE ➔',
    'previous_slide': 'Prev',
    'next_slide': 'Next',
    'midjourney_prompt_title': 'Midjourney v6 Ad Prompt',
    'copy_prompt': 'Copy Prompt',
    'copied': 'Copied!',
    'midjourney_note': 'Paste into Discord / Midjourney to render high-conversion commercial visual assets.',
    'live_editor_title': 'Live Slide Editor',
    'tag_badge': 'Tag Badge',
    'headline': 'Headline',
    'subheadline': 'Subheadline',
    'slide_of': 'Slide {current} of {total}',

    // Calendar
    'calendar_title': 'Seasonal Marketing Calendar & Alerts',
    'calendar_desc': '21-day advance warning system for major Arab and Global buying seasons with 3-phase roadmaps.',
    'early_warning_badge': '{days}d Warning Ready',
    'phase_1': 'Phase 1: Pre-launch Teaser & List Building',
    'phase_2': 'Phase 2: Exclusive Offer Launch',
    'phase_3': 'Phase 3: Last Call & FOMO Acceleration',
    'generate_campaign_plan': 'Generate Campaign Roadmap',
    'generating_campaign': 'Generating 3-phase seasonal roadmap...',

    // Tasks & Kanban
    'smart_action_items': 'Smart Execution Roadmap & Tasks',
    'synced_with_pocketbase': 'Synchronized in real-time with PocketBase Cloud',
    'add_task_placeholder': 'Add a new marketing task...',
    'add_task_btn': 'Add Task',
    'high_priority': 'High 🔴',
    'med_priority': 'Medium 🟡',
    'low_priority': 'Low 🟢',
    'action_items_in_progress': 'In Progress Tasks',
    'no_pending_tasks': 'No pending tasks currently. Add a new task to get started.',
    'completed': 'Completed Tasks',
    'no_completed_tasks': 'No completed tasks yet.',
    'ai_generated': 'AI Generated',

    // Common
    'cancel': 'Cancel',
    'save': 'Save',
    'delete': 'Delete',
    'loading': 'Loading...'
  }
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>('ar');

  useEffect(() => {
    const saved = localStorage.getItem('app_language') as Language;
    if (saved && (saved === 'ar' || saved === 'en')) {
      setLanguageState(saved);
      document.documentElement.dir = saved === 'ar' ? 'rtl' : 'ltr';
      document.documentElement.lang = saved;
    } else {
      document.documentElement.dir = 'rtl';
      document.documentElement.lang = 'ar';
    }
  }, []);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('app_language', lang);
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
  };

  const toggleLanguage = () => {
    const next = language === 'ar' ? 'en' : 'ar';
    setLanguage(next);
  };

  const t = (key: string): string => {
    return DICTIONARY[language][key] || DICTIONARY['en'][key] || key;
  };

  const dir = language === 'ar' ? 'rtl' : 'ltr';

  return (
    <LanguageContext.Provider value={{ language, setLanguage, toggleLanguage, dir, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
