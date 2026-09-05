"""
Pipeline Configuration and Domain Filtering Rules
"""
from dataclasses import dataclass, field
from pathlib import Path
from typing import Dict, List, Set


@dataclass
class ETLConfig:
    # Directories: 'sections' is the sole canonical clean data source
    input_dir: Path = Path("sections")
    output_dir: Path = Path("output")
    categories_output_dir: Path = Path("output/categories")

    # Chunking parameters
    target_tokens: int = 600
    overlap_tokens: int = 60  # 10% overlap
    min_tokens: int = 40      # Ignore residual micro-chunks
    approx_chars_per_token: float = 4.0  # Fallback calculation if tiktoken is not used

    # Default metadata
    default_course_title: str = "Digital Marketing Strategy Course"

    # Supported subtitle extensions
    supported_extensions: Set[str] = field(default_factory=lambda: {".vtt", ".srt", ".txt"})

    # Technical WordPress Setup Blacklist (Lectures to EXCLUDE)
    # Target purely technical setup / hostings / server administration
    technical_wp_blacklist: List[str] = field(default_factory=lambda: [
        "cpanel",
        "install wordpress",
        "installing wordpress",
        "php version",
        "php settings",
        "php.ini",
        "phpmyadmin",
        "mysql database",
        "create database",
        "wp-config",
        "filezilla",
        "ftp upload",
        "ftp client",
        "nameserver",
        "pointing domain",
        "dns records",
        "dns propagation",
        "hostgator setup",
        "bluehost setup",
        "godaddy setup",
        "xampp",
        "wamp",
        "localhost setup",
        "ssl certificate installation",
        "installing theme file",
        "theme installation via zip",
        "plugin installation basics"
    ])

    # Domain Category Mapping & Keywords
    category_keywords: Dict[str, List[str]] = field(default_factory=lambda: {
        "Conversion & Funnels": [
            "funnel", "conversion", "landing page", "squeeze page", "lead magnet",
            "a/b test", "split test", "cro", "conversion rate", "checkout", "upsell",
            "downsell", "opt-in", "bounce rate", "call to action", "cta", "tripwire",
            "vsl", "sales page", "friction", "offer stack", "social proof", "urgency"
        ],
        "Copywriting": [
            "copywriting", "headline", "aida", "pas framework", "hook", "storytelling",
            "value proposition", "bullet points", "objection", "persuasion", "copy formula",
            "sales copy", "subhead", "copy framework", "benefit vs feature", "emotional triggers",
            "avatar research", "3-brain", "crocodile brain", "neocortex", "core emotions"
        ],
        "Meta Ads": [
            "meta ads", "facebook ads", "instagram ads", "meta pixel", "cbo", "abo",
            "lookalike", "custom audience", "ad creative", "roas", "cpc", "ctr",
            "ad set", "business manager", "retargeting", "campaign structure", "broad targeting",
            "facebook pixel", "facebook events", "conversion ad"
        ],
        "Google Ads": [
            "google ads", "search ads", "adwords", "keyword match", "search intent",
            "quality score", "pmax", "performance max", "negative keywords",
            "bidding strategy", "cpc", "ad rank", "cpa target", "keyword planner"
        ],
        "SEO": [
            "seo", "search engine optimization", "backlinks", "keyword research",
            "on-page seo", "technical seo", "meta description", "title tag",
            "search console", "indexing", "ranking", "serp", "domain authority",
            "internal linking", "anchor text", "core web vitals", "sitemap", "surfer seo"
        ],
        "Analytics": [
            "analytics", "google analytics", "ga4", "utm", "event tracking",
            "conversion tracking", "attribution", "tag manager", "gtm", "metrics",
            "kpi", "roi", "data stream", "funnel exploration", "cohort analysis"
        ],
        "AI Marketing": [
            "ai marketing", "chatgpt", "prompt engineering", "ai copywriting",
            "llm", "claude", "automated marketing", "ai prompt", "prompt template",
            "gpt-4", "generative ai", "prompt basics"
        ],
        "Midjourney": [
            "midjourney", "prompt formula", "aspect ratio", "--ar", "--v 6",
            "--style raw", "photorealistic", "image generation", "ad creative design",
            "lighting style", "composition prompt", "midjourney parameters", "blend", "stylize"
        ],
        "Email Marketing": [
            "email marketing", "welcome sequence", "broadcast", "open rate",
            "click through rate", "autoresponder", "segmentation", "deliverability",
            "drip campaign", "newsletter", "abandoned cart email", "mailchimp", "mailster"
        ],
        "Financial & Operations": [
            "المالية", "الميزانية", "قائمة الدخل", "التدفق النقدي", "نقطة التعادل", "التشغيل",
            "المخزون", "الموردون", "السيولة", "الربحية", "accounting", "finance", "budget", "operations", "cash flow", "break-even"
        ],
        "HR & Management": [
            "الموارد البشرية", "التوظيف", "فريق العمل", "الاحتفاظ بالموظفين", "hr", "human resources", "recruitment", "management"
        ],
        "Economics & Consumer Behavior": [
            "البيئة الاقتصادية", "التضخم", "الناتج المحلي", "سلوك المستهلك", "ماسلو", "crm",
            "سلوك المستهلك", "macroeconomics", "consumer behavior", "inflation"
        ],
        "Competitive Strategy & SWOT": [
            "المنافسين", "تحليل سوات", "سوات", "swot", "قوة تفاوضية", "الفرص والتهديدات",
            "نقاط القوة", "نقاط الضعف", "competitors", "competitive analysis"
        ],
        "STP & Branding": [
            "تقسيم السوق", "الاستهداف", "الصورة الذهنية", "البراندنج", "العلامة التجارية",
            "positioning", "branding", "segmentation", "targeting", "stp"
        ],
        "Product & Pricing": [
            "المنتج", "التسعير", "السعر", "تطوير المنتج", "دورة حياة المنتج", "pricing", "product strategy", "skimming", "penetration"
        ],
        "Sales & Customer Success": [
            "مهارات البيع", "إدارة البيع", "فريق البيع", "البيع الشخصي", "التسويق المباشر",
            "رضا العملاء", "خدمة العملاء", "sales management", "closing", "customer satisfaction", "direct marketing"
        ],
        "Strategic Marketing Planning": [
            "التسويق الاستراتيجي", "الخطة التسويقية", "ماركتنج بلان", "خطة تسويق", "اخلاقيات التسويق",
            "marketing plan", "strategic marketing"
        ]
    })

    # Actionable Framework / Methodology Detectors (Sets is_framework: True)
    framework_indicators: List[str] = field(default_factory=lambda: [
        "framework", "blueprint", "formula", "methodology", "step 1", "step 2",
        "step-by-step", "3-step", "4-step", "5-step", "pillar", "checklist",
        "the golden rule", "rule of thumb", "cheat sheet", "template",
        "hierarchy", "system", "architecture", "playbook", "heuristic", "strategy matrix",
        "pase system", "aida", "pas", "okrs", "rules of",
        "تحليل سوات", "سوات", "swot", "هرم ماسلو", "فور بيز", "4ps", "المزيج التسويقي",
        "المزيج الترويجي", "نقطة التعادل", "قائمة الدخل", "نموذج التواصل", "stp", "مصفوفة"
    ])

    # Speech filler words to strip
    filler_words: List[str] = field(default_factory=lambda: [
        r"\bum\b", r"\buh\b", r"\ber\b", r"\bah\b", r"\byou know\b",
        r"\blike I said\b", r"\bas I said\b", r"\bso basically\b",
        r"\bkind of\b", r"\bsort of\b", r"\bas you can see\b",
        r"\bliterally\b", r"\bbasically\b"
    ])

    # Common intro / outro fluff phrases in video courses
    intro_outro_phrases: List[str] = field(default_factory=lambda: [
        r"(?i)welcome back to (this|the) (course|lecture|video|section)",
        r"(?i)hello and welcome (back )?(to this|to the)? (lecture|video|course)?",
        r"(?i)in this video,? (we are|we're|I am|I'm) going to (talk about|show you|cover|discuss)",
        r"(?i)in this lecture,? (we are|we're|I am|I'm) going to (talk about|show you|cover|discuss)",
        r"(?i)without further ado,? let's (dive in|get started|jump right in)",
        r"(?i)let's get started with (this|the) (video|lecture)",
        r"(?i)see you in the next (video|lecture|section)",
        r"(?i)thank you (very much )?for watching( this video)?",
        r"(?i)thanks for watching",
        r"(?i)catch you in the next (one|video|lecture)",
        r"(?i)bye for now",
        r"(?i)don't forget to (rate|review|leave a review)",
        r"(?i)I'll see you in the next (video|lecture)"
    ])
