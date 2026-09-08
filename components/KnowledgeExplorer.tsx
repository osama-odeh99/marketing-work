'use client';

import React, { useState, useEffect, useRef } from 'react';
import { 
  BookOpen, 
  Search, 
  Sparkles, 
  ChevronRight, 
  Copy, 
  Check, 
  Languages, 
  RefreshCw,
  Eye,
  FileText,
  Target,
  Bot,
  Zap,
  PlayCircle,
  Brain,
  ShieldCheck,
  Send,
  Layers,
  GraduationCap,
  Lightbulb,
  ArrowRight,
  ChevronDown
} from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { useClient } from '@/context/ClientContext';

interface SectionMeta {
  id: string;
  file_name: string;
  title: string;
  course?: string;
  category: string;
  total_lectures: number;
  lectures: any[];
  relative_path?: string;
}

interface KnowledgeHit {
  id: string;
  score: number;
  payload: {
    course_title: string;
    section: string;
    lecture: string;
    category: string;
    category_ar?: string;
    is_framework: boolean;
    content: string;
    word_count: number;
    token_count?: number;
    chunk_index?: number;
  };
}

const CATEGORIES = [
  { id: 'All', labelAr: '🌟 كافة المحاضرات (7,000+ وحدة معرفية)', labelEn: 'All Chunks (7,000+)' },
  { id: 'Financial & Operations', labelAr: '💰 الإدارة المالية والتشغيل والميزانية', labelEn: 'Finance & Operations' },
  { id: 'Product & Pricing', labelAr: '🏷️ استراتيجيات المنتج والتسعير', labelEn: 'Product & Pricing' },
  { id: 'Sales & Customer Success', labelAr: '🤝 مهارات البيع وخدمة العملاء', labelEn: 'Sales & Retention' },
  { id: 'STP & Branding', labelAr: '🎯 تقسيم السوق والبراندنج والتموضع', labelEn: 'STP & Branding' },
  { id: 'Competitive Strategy & SWOT', labelAr: '⚔️ تحليل المنافسين وسوات والاستراتيجية', labelEn: 'Competitors & SWOT' },
  { id: 'HR & Management', labelAr: '👥 إدارة الموارد البشرية والقيادة', labelEn: 'HR & Management' },
  { id: 'Economics & Consumer Behavior', labelAr: '📊 الاقتصاد وسلوك المستهلك', labelEn: 'Economics & Behavior' },
  { id: 'Strategy', labelAr: '🎯 استراتيجية السوق ونمو البزنس', labelEn: 'Strategy & Growth' },
  { id: 'Copywriting', labelAr: '✍️ كتابة الإعلانات والإقناع النفسي', labelEn: 'Copywriting & Psychology' },
  { id: 'Meta Ads', labelAr: '🚀 إعلانات ميتا وتيك توك وجوجل', labelEn: 'Meta & Paid Ads' },
  { id: 'Conversion & Funnels', labelAr: '⚡ مسارات التحويل والصفحات', labelEn: 'Funnels & Landing Pages' },
  { id: 'Cognitive Biases', labelAr: '🧠 التحيزات المعرفية وسيكولوجيا القرار', labelEn: 'Cognitive Biases' }
];

export function KnowledgeExplorer() {
  const { t, language, dir } = useLanguage();
  const { activeClient, getBrandDNASystemPrompt } = useClient();

  // Top Tabs: 'sections' vs 'vector'
  const [activeTab, setActiveTab] = useState<'sections' | 'vector'>('sections');

  // 88 Sections State
  const [sections, setSections] = useState<SectionMeta[]>([]);
  const [isLoadingSections, setIsLoadingSections] = useState(true);
  const [selectedCourse, setSelectedCourse] = useState<'All' | 'Digital' | 'MBA' | 'COD'>('All');
  const [sectionSearch, setSectionSearch] = useState('');
  const [selectedSectionCategory, setSelectedSectionCategory] = useState<string>('All');
  const [activeSection, setActiveSection] = useState<SectionMeta | null>(null);
  
  // Section AI Specialist Ask State
  const [sectionAiQuery, setSectionAiQuery] = useState('');
  const [sectionAiResponse, setSectionAiResponse] = useState<string | null>(null);
  const [isSectionAiLoading, setIsSectionAiLoading] = useState(false);
  const sectionAiResponseRef = useRef<HTMLDivElement>(null);

  // Vector Search State
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [results, setResults] = useState<KnowledgeHit[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [selectedChunk, setSelectedChunk] = useState<KnowledgeHit | null>(null);
  const [viewMode, setViewMode] = useState<'arabic' | 'english'>('arabic');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [translationsCache, setTranslationsCache] = useState<Record<string, string>>({});
  const [isTranslating, setIsTranslating] = useState(false);

  // AI Course Tutor & Workspace Application State
  const [tutorQuery, setTutorQuery] = useState('');
  const [tutorResponse, setTutorResponse] = useState<string | null>(null);
  const [isTutorLoading, setIsTutorLoading] = useState(false);
  const [appliedLessonTitle, setAppliedLessonTitle] = useState<string | null>(null);
  const tutorResponseRef = useRef<HTMLDivElement>(null);

  // Load 51 sections metadata on mount
  useEffect(() => {
    fetchSections();
  }, []);

  const fetchSections = async () => {
    setIsLoadingSections(true);
    try {
      const res = await fetch('/api/knowledge/sections');
      if (res.ok) {
        const data = await res.json();
        setSections(data.sections || []);
      }
    } catch (e) {
      console.error('Error fetching sections metadata:', e);
    } finally {
      setIsLoadingSections(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'vector') {
      handleSearch('');
    }
  }, [selectedCategory, activeTab]);

  const handleSearch = async (customQuery?: string) => {
    const q = customQuery !== undefined ? customQuery : query;
    setIsSearching(true);
    try {
      const res = await fetch('/api/rag/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: q,
          limit: 18,
          category: selectedCategory !== 'All' ? selectedCategory : undefined
        })
      });

      if (res.ok) {
        const data = await res.json();
        setResults(data.results || []);
      }
    } catch (e) {
      console.error('Error searching Qdrant knowledge:', e);
    } finally {
      setIsSearching(false);
    }
  };

  const handleTranslateChunk = async (chunk: KnowledgeHit) => {
    if (translationsCache[chunk.id]) return;

    setIsTranslating(true);
    try {
      const res = await fetch('/api/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: chunk.payload.content,
          targetLang: 'ar',
          context: `Digital Marketing Strategy Course Lecture: ${chunk.payload.lecture}`
        })
      });

      if (res.ok) {
        const data = await res.json();
        setTranslationsCache(prev => ({
          ...prev,
          [chunk.id]: data.translatedText
        }));
      }
    } catch (e) {
      console.error('Failed to translate lecture chunk:', e);
    } finally {
      setIsTranslating(false);
    }
  };

  const handleOpenChunk = (chunk: KnowledgeHit) => {
    setSelectedChunk(chunk);
    if (!translationsCache[chunk.id]) {
      handleTranslateChunk(chunk);
    }
  };

  const handleCopyText = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Ask AI Section Specialist
  const handleAskSectionAi = async (section: SectionMeta, customQ?: string) => {
    const q = customQ || sectionAiQuery;
    setIsSectionAiLoading(true);
    setSectionAiResponse(null);

    try {
      const res = await fetch('/api/knowledge/sections', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sectionId: section.id,
          query: q,
          brandDNA: getBrandDNASystemPrompt()
        })
      });

      if (res.ok) {
        const data = await res.json();
        setSectionAiResponse(data.response);
        setTimeout(() => sectionAiResponseRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
      }
    } catch (err) {
      console.error('Section AI error:', err);
    } finally {
      setIsSectionAiLoading(false);
    }
  };

  // AI Course Tutor: Ask Question or Explain Topic
  const handleAskTutor = async (customQuestion?: string) => {
    const q = customQuestion || tutorQuery;
    if (!q.trim() || isTutorLoading) return;

    setIsTutorLoading(true);
    setTutorResponse(null);
    setAppliedLessonTitle(null);

    try {
      const res = await fetch('/api/knowledge/tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: q,
          mode: 'explain',
          brandDNA: getBrandDNASystemPrompt(),
          language
        })
      });

      if (res.ok) {
        const data = await res.json();
        setTutorResponse(data.response);
        setTimeout(() => tutorResponseRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
      }
    } catch (err) {
      console.error('Tutor error:', err);
    } finally {
      setIsTutorLoading(false);
    }
  };

  // AI 1-Click: Apply Lecture to Active Workspace
  const handleApplyToWorkspace = async (chunk: KnowledgeHit) => {
    if (!activeClient || isTutorLoading) return;

    setIsTutorLoading(true);
    setTutorResponse(null);
    setAppliedLessonTitle(chunk.payload.lecture);

    try {
      let strat = null;
      try {
        const sRes = await fetch(`/api/strategy?clientId=${activeClient.id}`);
        if (sRes.ok) strat = await sRes.json();
      } catch (e) {}

      const res = await fetch('/api/knowledge/tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: chunk.payload.lecture,
          mode: 'apply_to_workspace',
          lectureContent: chunk.payload.content,
          lectureTitle: chunk.payload.lecture,
          brandDNA: getBrandDNASystemPrompt(),
          vsearchStrategy: strat,
          language
        })
      });

      if (res.ok) {
        const data = await res.json();
        setTutorResponse(data.response);
        setTimeout(() => tutorResponseRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
      }
    } catch (err) {
      console.error('Apply to workspace error:', err);
    } finally {
      setIsTutorLoading(false);
    }
  };

  // Filter sections by course, search and category
  const filteredSections = sections.filter(sec => {
    const isMba = sec.id.startsWith('MBA_');
    const isCod = sec.id.startsWith('COD_');
    if (selectedCourse === 'Digital' && (isMba || isCod)) return false;
    if (selectedCourse === 'MBA' && !isMba) return false;
    if (selectedCourse === 'COD' && !isCod) return false;

    const matchesQuery = !sectionSearch || 
      sec.title.toLowerCase().includes(sectionSearch.toLowerCase()) || 
      sec.id.toLowerCase().includes(sectionSearch.toLowerCase()) ||
      sec.category.toLowerCase().includes(sectionSearch.toLowerCase());
    
    const matchesCat = selectedSectionCategory === 'All' || sec.category.includes(selectedSectionCategory);
    return matchesQuery && matchesCat;
  });

  const sectionCategoriesList = ['All', ...Array.from(new Set(sections.map(s => s.category)))];

  const totalDigitalCount = sections.filter(s => !s.id.startsWith('MBA_') && !s.id.startsWith('COD_')).length;
  const totalMbaCount = sections.filter(s => s.id.startsWith('MBA_')).length;
  const totalCodCount = sections.filter(s => s.id.startsWith('COD_')).length;

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-fade-in pb-16">
      {/* Top Banner */}
      <div className="p-6 sm:p-8 rounded-3xl glass-panel relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-purple-600/20 via-cyan-600/10 to-transparent rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 space-y-3">
          <div className="flex items-center gap-2.5">
            <span className="p-2.5 rounded-2xl bg-purple-100 dark:bg-purple-600/20 text-purple-700 dark:text-purple-400 border border-purple-300 dark:border-purple-500/30">
              <BookOpen className="w-6 h-6" />
            </span>
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-950 dark:text-white tracking-tight">
                {language === 'ar' ? 'مستكشف أقسام الكورس والمتجهات المعرفية' : 'Digital Marketing & MBA Knowledge Explorer'}
              </h1>
              <p className="text-xs text-slate-700 dark:text-slate-300 font-bold mt-1">
                {language === 'ar'
                  ? `${sections.length || 81} قسماً شاملاً وأكثر من 7,000 وحدة معرفية مفهرسة بروابط رياضية في Qdrant و PocketBase. استكشف أي قسم، اسأل عن تفاصيله، أو ابحث بالمتجهات وطبق الدروس فورياً على براندك.`
                  : `${sections.length || 81} curated sections & 7,000+ knowledge chunks indexed in Qdrant & PocketBase with instant section queries.`}
              </p>
            </div>
          </div>

          {/* Mode Switcher Tabs */}
          <div className="flex items-center gap-3 pt-2">
            <button
              onClick={() => setActiveTab('sections')}
              className={`px-5 py-2.5 rounded-2xl text-xs font-black transition-all flex items-center gap-2 ${
                activeTab === 'sections'
                  ? 'bg-purple-600 text-white shadow-lg scale-102 shadow-purple-500/20'
                  : 'bg-white dark:bg-white/10 text-slate-800 dark:text-slate-200 hover:bg-purple-50 border border-slate-300 dark:border-white/10'
              }`}
            >
              <Layers className="w-4 h-4" />
              <span>{language === 'ar' ? `📚 تصفح الأقسام الـ ${sections.length || 81} بالتفصيل` : `${sections.length || 81} Sections Explorer`}</span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-white/20 text-white">
                {sections.length || 81}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('vector')}
              className={`px-5 py-2.5 rounded-2xl text-xs font-black transition-all flex items-center gap-2 ${
                activeTab === 'vector'
                  ? 'bg-purple-600 text-white shadow-lg scale-102 shadow-purple-500/20'
                  : 'bg-white dark:bg-white/10 text-slate-800 dark:text-slate-200 hover:bg-purple-50 border border-slate-300 dark:border-white/10'
              }`}
            >
              <Zap className="w-4 h-4" />
              <span>{language === 'ar' ? '⚡ البحث الدلالي بالمتجهات والمحاضرات' : 'Vector & Semantic Search'}</span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-white/20 text-white">
                7,000+
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* TAB 1: SECTIONS EXPLORER                                                  */}
      {/* ========================================================================= */}
      {activeTab === 'sections' && (
        <div className="space-y-6">
          {/* Course Switcher Filter Tabs */}
          <div className="flex flex-wrap items-center gap-2.5 p-1.5 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 w-fit">
            <button
              onClick={() => { setSelectedCourse('All'); setSelectedSectionCategory('All'); }}
              className={`px-4 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-2 ${
                selectedCourse === 'All'
                  ? 'bg-purple-600 text-white shadow-sm'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-white/60 dark:hover:bg-white/10'
              }`}
            >
              <span>🌟 {language === 'ar' ? 'كافة الكورسات' : 'All Courses'}</span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-black/15 dark:bg-white/20">
                {sections.length || 81}
              </span>
            </button>
            <button
              onClick={() => { setSelectedCourse('Digital'); setSelectedSectionCategory('All'); }}
              className={`px-4 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-2 ${
                selectedCourse === 'Digital'
                  ? 'bg-purple-600 text-white shadow-sm'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-white/60 dark:hover:bg-white/10'
              }`}
            >
              <span>🎓 {language === 'ar' ? 'دبلومة التسويق الرقمي A-Z' : 'Digital Marketing Course'}</span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-black/15 dark:bg-white/20">
                {totalDigitalCount || 51}
              </span>
            </button>
            <button
              onClick={() => { setSelectedCourse('MBA'); setSelectedSectionCategory('All'); }}
              className={`px-4 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-2 ${
                selectedCourse === 'MBA'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-white/60 dark:hover:bg-white/10'
              }`}
            >
              <span>💼 {language === 'ar' ? 'ماجستير إدارة الأعمال MBA (3في1)' : 'MBA & Business Course'}</span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-black/15 dark:bg-white/20">
                {totalMbaCount || 30}
              </span>
            </button>
            <button
              onClick={() => { setSelectedCourse('COD'); setSelectedSectionCategory('All'); }}
              className={`px-4 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-2 ${
                selectedCourse === 'COD'
                  ? 'bg-cyan-600 text-white shadow-sm'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-white/60 dark:hover:bg-white/10'
              }`}
            >
              <span>🛒 {language === 'ar' ? 'التجارة الإلكترونية والدفع عند الاستلام (COD)' : 'COD E-commerce Series'}</span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-black/15 dark:bg-white/20">
                {totalCodCount || 7}
              </span>
            </button>
          </div>

          {/* Section Search Bar & Category Filters */}
          <div className="space-y-3">
            <div className="flex gap-2.5">
              <div className="relative flex-1">
                <input
                  type="text"
                  value={sectionSearch}
                  onChange={(e) => setSectionSearch(e.target.value)}
                  placeholder={language === 'ar' ? 'ابحث في أسماء الأقسام الـ 81 (مثال: MBA، الإدارة المالية، سوات، التسعير، Facebook Ads)...' : 'Search by section name, ID (e.g. S01, MBA_S02), or category...'}
                  className="w-full pl-10 pr-4 py-3.5 rounded-2xl glass-input text-xs font-black placeholder:text-slate-500 shadow-sm"
                />
                <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              </div>
              {sectionSearch && (
                <button
                  onClick={() => setSectionSearch('')}
                  className="px-4 py-3.5 rounded-2xl bg-slate-200 dark:bg-white/10 text-slate-700 dark:text-slate-300 font-bold text-xs"
                >
                  {language === 'ar' ? 'مسح' : 'Clear'}
                </button>
              )}
            </div>

            {/* Category Pills */}
            <div className="flex flex-wrap gap-2">
              {sectionCategoriesList.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedSectionCategory(cat)}
                  className={`px-3 py-1.5 rounded-xl text-[11px] font-black transition-all border ${
                    selectedSectionCategory === cat
                      ? 'bg-purple-700 text-white border-purple-700 shadow-sm'
                      : 'bg-white dark:bg-[#12162a] text-slate-800 dark:text-slate-300 border-slate-300 dark:border-white/10 hover:border-purple-400'
                  }`}
                >
                  {cat === 'All' ? (language === 'ar' ? '🌟 كافة التصنيفات' : 'All Categories') : cat}
                </button>
              ))}
            </div>
          </div>

          {/* Sections Grid */}
          {isLoadingSections ? (
            <div className="p-16 text-center rounded-3xl glass-panel space-y-3">
              <RefreshCw className="w-8 h-8 animate-spin text-purple-600 mx-auto" />
              <p className="text-xs font-black text-slate-800 dark:text-slate-200">
                {language === 'ar' ? 'جاري تحميل الأقسام من قاعدة المعرفة...' : 'Loading Sections...'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredSections.map((sec) => {
                const isMba = sec.id.startsWith('MBA_');
                return (
                  <div
                    key={sec.id}
                    onClick={() => {
                      setActiveSection(sec);
                      setSectionAiResponse(null);
                      setSectionAiQuery('');
                    }}
                    className={`p-5 rounded-2xl bg-white dark:bg-[#0e1224] border-2 ${
                      isMba
                        ? 'border-emerald-200 dark:border-emerald-500/20 hover:border-emerald-500 dark:hover:border-emerald-500'
                        : 'border-slate-200 dark:border-white/15 hover:border-purple-500 dark:hover:border-purple-500'
                    } transition-all flex flex-col justify-between space-y-4 shadow-md group cursor-pointer hover:shadow-xl hover:-translate-y-0.5`}
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          <span className={`text-[11px] font-mono px-2.5 py-1 rounded-lg font-black border ${
                            isMba
                              ? 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-950 dark:text-emerald-300 border-emerald-300 dark:border-emerald-500/30'
                              : 'bg-purple-100 dark:bg-purple-950/80 text-purple-950 dark:text-purple-300 border-purple-300 dark:border-purple-500/30'
                          }`}>
                            {sec.id}
                          </span>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                            isMba
                              ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/40'
                              : 'bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-800/40'
                          }`}>
                            {isMba ? 'MBA' : 'تسويق'}
                          </span>
                        </div>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-white/10">
                          {sec.total_lectures} {language === 'ar' ? 'محاضرة' : 'lectures'}
                        </span>
                      </div>

                      <h3 className={`font-black text-sm text-slate-950 dark:text-white ${
                        isMba ? 'group-hover:text-emerald-600 dark:group-hover:text-emerald-400' : 'group-hover:text-purple-600 dark:group-hover:text-purple-400'
                      } transition-colors leading-snug`}>
                        {sec.title}
                      </h3>

                      <p className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                        {sec.category} • {sec.lectures.slice(0, 3).map((l: any) => typeof l === 'string' ? l : l?.title || '').filter(Boolean).join(' • ')}...
                      </p>
                    </div>

                    <div className={`pt-3 border-t border-slate-100 dark:border-white/10 flex items-center justify-between text-xs font-black ${
                      isMba ? 'text-emerald-700 dark:text-emerald-400' : 'text-purple-700 dark:text-purple-400'
                    } group-hover:translate-x-1 transition-transform`}>
                      <span>{language === 'ar' ? 'عرض التفاصيل واسأل الـ AI' : 'View & Ask AI'}</span>
                      <ArrowRight className={`w-4 h-4 ${dir === 'rtl' ? 'rotate-180' : ''}`} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Detailed Section Modal / Drawer with Dedicated AI Specialist */}
          {activeSection && (
            <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
              <div className="max-w-3xl w-full max-h-[90vh] overflow-y-auto rounded-3xl bg-white dark:bg-[#0c0f1e] border-2 border-slate-300 dark:border-white/20 p-6 sm:p-8 space-y-6 shadow-2xl">
                {/* Header */}
                <div className="flex items-start justify-between pb-4 border-b border-slate-200 dark:border-white/15">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-black px-2.5 py-0.5 rounded-lg bg-purple-100 dark:bg-purple-950/80 text-purple-950 dark:text-purple-300 border border-purple-300">
                        {activeSection.id}
                      </span>
                      <span className="text-xs font-bold text-slate-600 dark:text-slate-400">
                        {activeSection.category}
                      </span>
                    </div>
                    <h2 className="text-lg font-black text-slate-950 dark:text-white mt-1">
                      {activeSection.title}
                    </h2>
                    <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                      {language === 'ar' 
                        ? `يحتوي هذا القسم على ${activeSection.total_lectures} محاضرة متخصصة من الكورس الأصلي.`
                        : `This section contains ${activeSection.total_lectures} masterclass lectures.`}
                    </p>
                  </div>

                  <button
                    onClick={() => setActiveSection(null)}
                    className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-white/10 dark:hover:bg-white/20 text-slate-700 dark:text-slate-300 font-bold"
                  >
                    ✕
                  </button>
                </div>

                {/* AI Interactive Analysis for This Section */}
                <div className="p-5 rounded-2xl bg-purple-50/80 dark:bg-purple-950/30 border-2 border-purple-300 dark:border-purple-500/30 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Brain className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                      <h4 className="text-xs font-black text-slate-950 dark:text-white">
                        {language === 'ar' ? `🤖 اسأل الذكاء الاصطناعي عن قسم [${activeSection.title}]` : `Ask AI About ${activeSection.title}`}
                      </h4>
                    </div>

                    {activeClient && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-lg bg-purple-200 dark:bg-purple-900/60 text-purple-950 dark:text-purple-200">
                        {language === 'ar' ? `مربوط بمشروع: ${activeClient.name}` : `Tied to: ${activeClient.name}`}
                      </span>
                    )}
                  </div>

                  {/* Quick Question Chips */}
                  <div className="flex flex-wrap gap-2 pt-1">
                    {[
                      { label: '⚡ لخص لي أهم الاستراتيجيات العملية', q: `لخص لي أهم الاستراتيجيات التسويقية والتطبيقية في قسم ${activeSection.title} بشكل نقاط مباشرة قابلة للتنفيذ.` },
                      { label: '🎯 كيف أطبق هذا القسم على مشروعي الحالي؟', q: `بناء على هوية مشروعي المحددة، كيف أطبق دروس قسم ${activeSection.title} خطوة بخطوة لزيادة المبيعات والتحويل؟` },
                      { label: '💡 استخرج المعادلات والأطر البيعية المذكورة', q: `ما هي الأطر والمعادلات التسويقية أو الاقتصادية (Frameworks) الواردة في قسم ${activeSection.title}؟` }
                    ].map((btn, idx) => (
                      <button
                        key={idx}
                        onClick={() => {
                          setSectionAiQuery(btn.q);
                          handleAskSectionAi(activeSection, btn.q);
                        }}
                        className="text-[11px] px-3 py-1.5 rounded-xl bg-white dark:bg-[#15192c] hover:bg-purple-100 dark:hover:bg-purple-900/50 border border-purple-200 dark:border-white/10 text-slate-900 dark:text-slate-100 font-bold transition-all shadow-sm"
                      >
                        {btn.label}
                      </button>
                    ))}
                  </div>

                  {/* Custom Question Form */}
                  <form onSubmit={(e) => { e.preventDefault(); handleAskSectionAi(activeSection); }} className="flex gap-2 pt-1">
                    <input
                      type="text"
                      value={sectionAiQuery}
                      onChange={(e) => setSectionAiQuery(e.target.value)}
                      placeholder={language === 'ar' ? `اكتب أي سؤال خاص بقسم [${activeSection.title}]...` : 'Ask any question regarding this section...'}
                      className="flex-1 px-4 py-2.5 rounded-xl glass-input text-xs font-bold placeholder:text-slate-500"
                    />
                    <button
                      type="submit"
                      disabled={isSectionAiLoading || !sectionAiQuery.trim()}
                      className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-black text-xs shadow-md disabled:opacity-40 flex items-center gap-1.5"
                    >
                      {isSectionAiLoading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Send className={`w-3.5 h-3.5 ${dir === 'rtl' ? 'rotate-180' : ''}`} />}
                      <span>{language === 'ar' ? 'اسأل' : 'Ask'}</span>
                    </button>
                  </form>

                  {/* AI Response Box */}
                  {isSectionAiLoading && (
                    <div className="p-4 rounded-xl bg-white dark:bg-[#0e1224] border border-purple-200 dark:border-purple-500/20 flex items-center gap-2.5 text-xs font-bold text-purple-900 dark:text-purple-300 animate-pulse">
                      <RefreshCw className="w-4 h-4 animate-spin text-purple-600" />
                      <span>{language === 'ar' ? 'جاري تحليل محتوى القسم واستخراج التفاصيل التطبيقية...' : 'Analyzing section content...'}</span>
                    </div>
                  )}

                  {sectionAiResponse && (
                    <div ref={sectionAiResponseRef} className="p-5 rounded-2xl bg-white dark:bg-[#0a0d1a] border-2 border-purple-400 dark:border-purple-500/40 space-y-3 shadow-lg">
                      <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-white/10">
                        <span className="text-xs font-black text-purple-900 dark:text-purple-300 flex items-center gap-1.5">
                          <Check className="w-4 h-4 text-emerald-500" />
                          {language === 'ar' ? `تحليل الذكاء الاصطناعي لقسم [${activeSection.title}]` : 'Section Analysis'}
                        </span>
                        <button
                          onClick={() => handleCopyText(sectionAiResponse, 'sec_res')}
                          className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-white/10 text-xs font-bold text-slate-800 dark:text-white flex items-center gap-1"
                        >
                          {copiedId === 'sec_res' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                          <span>{copiedId === 'sec_res' ? t('copied') : (language === 'ar' ? 'نسخ' : 'Copy')}</span>
                        </button>
                      </div>
                      <div className="text-xs text-slate-950 dark:text-slate-100 leading-relaxed whitespace-pre-wrap font-sans font-bold">
                        {sectionAiResponse}
                      </div>
                    </div>
                  )}
                </div>

                {/* Lectures Breakdown List */}
                <div className="space-y-3">
                  <h3 className="text-xs font-black text-slate-950 dark:text-white flex items-center gap-2">
                    <FileText className="w-4 h-4 text-purple-600" />
                    <span>{language === 'ar' ? 'فهرس محاضرات هذا القسم (Lectures Breakdown):' : 'Lectures in this section:'}</span>
                  </h3>

                  <div className="max-h-60 overflow-y-auto space-y-2 pr-1">
                    {activeSection.lectures.map((lec: any, idx) => {
                      const lecTitle = typeof lec === 'string' ? lec : (lec?.title || `محاضرة #${idx + 1}`);
                      return (
                        <div
                          key={idx}
                          className="p-3 rounded-xl bg-slate-50 dark:bg-[#12162a] border border-slate-200 dark:border-white/10 flex items-center justify-between text-xs hover:border-purple-400 transition-colors"
                        >
                          <div className="flex items-center gap-2.5">
                            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-purple-100 dark:bg-purple-950 text-purple-900 dark:text-purple-300">
                              #{idx + 1}
                            </span>
                            <span className="font-bold text-slate-900 dark:text-slate-100">
                              {lecTitle}
                            </span>
                          </div>
                          <button
                            onClick={() => {
                              const q = `اشرحلي بالتفصيل درس "${lecTitle}" من قسم ${activeSection.title} وكيف أطبقه على براندي.`;
                              setSectionAiQuery(q);
                              handleAskSectionAi(activeSection, q);
                            }}
                            className="px-2.5 py-1 rounded-lg bg-purple-100 hover:bg-purple-200 dark:bg-purple-900/40 text-[10px] font-black text-purple-900 dark:text-purple-300"
                          >
                            {language === 'ar' ? 'اسأل عن هذا الدرس' : 'Ask'}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: VECTOR SEARCH & TUTOR                                              */}
      {/* ========================================================================= */}
      {activeTab === 'vector' && (
        <div className="space-y-6">
          {/* AI Tutor & Learning Box */}
          <div className="p-6 rounded-3xl glass-panel space-y-4 border-2 border-purple-400 dark:border-purple-500/40 bg-purple-50/60 dark:bg-purple-950/20 shadow-lg">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="p-2 rounded-xl bg-purple-600 text-white shadow-md">
                  <Brain className="w-4 h-4" />
                </span>
                <div>
                  <h3 className="text-xs font-black text-slate-950 dark:text-white">
                    {language === 'ar' ? '🤖 المستشار التعليمي الذكي للكورس (AI Marketing Tutor)' : 'AI Marketing Tutor'}
                  </h3>
                  <p className="text-[11px] text-slate-700 dark:text-slate-300 font-bold">
                    {language === 'ar' ? 'اسأل عن أي مفهوم في الكورس ليشرحه لك بعمق أو ليطبقه فورياً على مشروعك:' : 'Ask about any concept to learn or apply:'}
                  </p>
                </div>
              </div>

              {activeClient && (
                <span className="text-[11px] font-bold px-3 py-1 rounded-xl bg-purple-200 dark:bg-purple-900/60 text-purple-950 dark:text-purple-200 border border-purple-300 dark:border-purple-500/40">
                  {language === 'ar' ? `المساحة النشطة: [${activeClient.name}]` : `Workspace: ${activeClient.name}`}
                </span>
              )}
            </div>

            {/* Quick Question Chips */}
            <div className="flex flex-wrap gap-2 pt-1">
              {[
                { label: '🎯 استراتيجية إنستغرام وصناعة المحتوى الفيروسي', q: 'اشرحلي استراتيجية إنستغرام وصناعة المحتوى الفيروسي وقواعد الانتشار من الكورس' },
                { label: '🚀 هيكلة حملات فيسبوك وميتا إدز (ROAS)', q: 'كيف اهيكل حملات اعلانات فيسبوك وميتا لتحقيق اعلى عائد ROAS بناء على شرح الكورس' },
                { label: '🧠 الـ 23 تحيز معرفي في البيع والتسويق', q: 'اشرحلي الـ 23 تحيز معرفي واستخداماتها في الاقناع النفسي وزيادة المبيعات' },
                { label: '🎯 أجزاء الدماغ الـ 3 وطاقة العملاء', q: 'اشرحلي كيف اخاطب الاجزاء الثلاثة للدماغ في نصوصي الاعلانية وعروض البيع' },
                { label: '✍️ معادلات الكوبي رايتنج (AIDA & PAS)', q: 'اشرحلي معادلات كتابة النصوص الاعلانية AIDA و PAS وكيف اصيغ هوك لا يقاوم' }
              ].map((chip, idx) => (
                <button
                  key={idx}
                  onClick={() => { setTutorQuery(chip.q); handleAskTutor(chip.q); }}
                  className="text-[11px] px-3 py-1.5 rounded-xl bg-white dark:bg-[#15192c] hover:bg-purple-100 dark:hover:bg-purple-900/40 border border-purple-300 dark:border-white/10 text-slate-950 dark:text-slate-200 font-black transition-all shadow-sm"
                >
                  {chip.label}
                </button>
              ))}
            </div>

            {/* Tutor Form */}
            <form onSubmit={(e) => { e.preventDefault(); handleAskTutor(); }} className="flex gap-2.5">
              <input
                type="text"
                value={tutorQuery}
                onChange={(e) => setTutorQuery(e.target.value)}
                placeholder={language === 'ar' ? 'اكتب أي موضوع أو سؤال في التسويق تود دراسته أو تطبيقه على براندك...' : 'Ask tutor about any marketing topic...'}
                className="flex-1 px-4 py-3 rounded-2xl glass-input text-xs font-black placeholder:text-slate-500"
              />
              <button
                type="submit"
                disabled={isTutorLoading || !tutorQuery.trim()}
                className="px-6 py-3 rounded-2xl bg-gradient-to-r from-purple-600 via-indigo-600 to-cyan-500 text-white font-black text-xs shadow-glow-primary hover:opacity-95 disabled:opacity-40 flex items-center gap-2"
              >
                {isTutorLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Send className={`w-4 h-4 ${dir === 'rtl' ? 'rotate-180' : ''}`} />}
                <span>{language === 'ar' ? 'اسأل المستشار' : 'Ask'}</span>
              </button>
            </form>

            {/* Tutor Response Container */}
            {isTutorLoading && (
              <div className="p-6 rounded-2xl bg-white dark:bg-[#0e1224] border border-purple-300 dark:border-purple-500/30 flex items-center gap-3 text-xs font-black text-purple-900 dark:text-purple-300 animate-pulse">
                <RefreshCw className="w-4 h-4 animate-spin text-purple-600" />
                <span>{language === 'ar' ? 'جاري استخراج المعرفة من متجهات الكورس وصياغة الشرح والتطبيق العملي...' : 'Retrieving knowledge vectors and synthesizing...'}</span>
              </div>
            )}

            {tutorResponse && (
              <div ref={tutorResponseRef} className="p-6 rounded-2xl bg-white dark:bg-[#0a0d1a] border-2 border-purple-400 dark:border-purple-500/40 space-y-4 shadow-xl">
                <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-white/15">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-xs font-black text-purple-950 dark:text-purple-300">
                      {appliedLessonTitle 
                        ? (language === 'ar' ? `🎯 خطة تطبيق درس [${appliedLessonTitle}] على مساحة [${activeClient?.name}]` : `Application Plan: ${appliedLessonTitle}`)
                        : (language === 'ar' ? '🎓 شرح المستشار من واقع كورس التسويق الإلكتروني' : 'Course Tutor Response')}
                    </span>
                  </div>
                  <button
                    onClick={() => handleCopyText(tutorResponse, 'tutor_ans')}
                    className="px-3 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-white/10 dark:hover:bg-white/20 text-xs font-bold text-slate-800 dark:text-white flex items-center gap-1.5"
                  >
                    {copiedId === 'tutor_ans' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedId === 'tutor_ans' ? t('copied') : (language === 'ar' ? 'نسخ الشرح' : 'Copy')}</span>
                  </button>
                </div>

                <div className="text-xs text-slate-950 dark:text-slate-100 leading-relaxed whitespace-pre-wrap font-sans font-bold">
                  {tutorResponse}
                </div>
              </div>
            )}
          </div>

          {/* Main Search Bar */}
          <div className="flex gap-2.5">
            <div className="relative flex-1">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                placeholder={language === 'ar' ? 'ابحث في كافة المحاضرات (مثال: انستغرام، فيسبوك ادز، تحيزات معرفية، كوبي رايتنج)...' : 'Search lectures, concepts, frameworks...'}
                className="w-full pl-10 pr-4 py-3.5 rounded-2xl glass-input text-xs font-black placeholder:text-slate-500 shadow-sm"
              />
              <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            </div>
            <button
              onClick={() => handleSearch()}
              disabled={isSearching}
              className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-black text-xs shadow-glow-primary hover:opacity-95 disabled:opacity-40 flex items-center gap-2 transition-all"
            >
              {isSearching ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
              <span>{language === 'ar' ? 'بحث بالمتجهات' : 'Vector Search'}</span>
            </button>
          </div>

          {/* Categories Tabs */}
          <div className="flex flex-wrap gap-2 pb-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-black transition-all border ${
                  selectedCategory === cat.id
                    ? 'bg-purple-700 text-white border-purple-700 shadow-md scale-105'
                    : 'bg-white dark:bg-[#12162a] text-slate-800 dark:text-slate-300 border-slate-300 dark:border-white/10 hover:border-purple-400'
                }`}
              >
                {language === 'ar' ? cat.labelAr : cat.labelEn}
              </button>
            ))}
          </div>

          {/* Results Grid */}
          {isSearching ? (
            <div className="p-16 text-center rounded-3xl glass-panel space-y-3">
              <RefreshCw className="w-8 h-8 animate-spin text-purple-600 mx-auto" />
              <p className="text-xs font-black text-slate-800 dark:text-slate-200">
                {language === 'ar' ? 'جاري البحث في قاعدة بيانات Qdrant والمتجهات الرياضية...' : 'Searching vector index...'}
              </p>
            </div>
          ) : results.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {results.map((hit) => (
                <div
                  key={hit.id}
                  className="p-5 rounded-2xl bg-white dark:bg-[#0e1224] border-2 border-slate-300 dark:border-white/15 hover:border-purple-500/60 dark:hover:border-purple-500/60 transition-all flex flex-col justify-between space-y-3.5 shadow-md group"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-purple-100 dark:bg-purple-950/80 text-purple-950 dark:text-purple-300 font-extrabold border border-purple-300 dark:border-purple-500/30">
                        {hit.payload.section}
                      </span>
                      <span className="text-[10px] font-mono text-emerald-700 dark:text-emerald-400 font-black">
                        {(hit.score * 100).toFixed(0)}% تطابق
                      </span>
                    </div>

                    <h3 className="font-black text-xs text-slate-950 dark:text-white group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors line-clamp-1">
                      {hit.payload.lecture}
                    </h3>

                    <p className="text-[11px] text-slate-700 dark:text-slate-300 line-clamp-3 leading-relaxed font-semibold">
                      {hit.payload.content}
                    </p>
                  </div>

                  <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-white/10">
                    <div className="flex items-center justify-between gap-2">
                      <button
                        onClick={() => handleOpenChunk(hit)}
                        className="text-[11px] font-black text-purple-700 dark:text-purple-400 hover:underline flex items-center gap-1"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>{language === 'ar' ? 'عرض والترجمة' : 'View & Translate'}</span>
                      </button>

                      <button
                        onClick={() => handleApplyToWorkspace(hit)}
                        title={language === 'ar' ? `تطبيق هذا الدرس على مساحة [${activeClient?.name || ''}]` : 'Apply to workspace'}
                        className="px-2.5 py-1 rounded-lg bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-black text-[10px] shadow-sm hover:opacity-95 flex items-center gap-1"
                      >
                        <Zap className="w-3 h-3" />
                        <span>{language === 'ar' ? '🎯 طبق على مشروعي' : 'Apply to Brand'}</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-16 text-center rounded-3xl glass-panel space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-purple-100 dark:bg-purple-600/20 text-purple-700 dark:text-purple-400 flex items-center justify-center mx-auto">
                <BookOpen className="w-7 h-7" />
              </div>
              <h3 className="text-sm font-black text-slate-950 dark:text-white">
                {language === 'ar' ? 'لم يتم العثور على نتائج للبحث المحدد' : 'No lectures found'}
              </h3>
              <p className="text-xs text-slate-700 dark:text-slate-300 max-w-sm mx-auto font-bold">
                {language === 'ar' ? 'جرب البحث بكلمات أخرى مثل "انستغرام"، "فيسبوك ادز"، "تحيزات"، أو "كوبي رايتنج".' : 'Try broader keywords.'}
              </p>
            </div>
          )}

          {/* Modal / Detailed Viewer */}
          {selectedChunk && (
            <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
              <div className="max-w-3xl w-full max-h-[85vh] overflow-y-auto rounded-3xl bg-white dark:bg-[#0c0f1e] border-2 border-slate-300 dark:border-white/20 p-6 sm:p-8 space-y-6 shadow-2xl">
                <div className="flex items-start justify-between pb-4 border-b border-slate-200 dark:border-white/15">
                  <div>
                    <span className="text-[10px] font-mono font-bold text-purple-900 dark:text-purple-300 uppercase">
                      {selectedChunk.payload.section} • {selectedChunk.payload.category}
                    </span>
                    <h2 className="text-base font-black text-slate-950 dark:text-white mt-1">
                      {selectedChunk.payload.lecture}
                    </h2>
                  </div>

                  <button
                    onClick={() => setSelectedChunk(null)}
                    className="p-2 rounded-xl bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white font-bold"
                  >
                    ✕
                  </button>
                </div>

                {/* Language Switcher */}
                <div className="flex items-center justify-between gap-3">
                  <div className="flex gap-2">
                    <button
                      onClick={() => setViewMode('arabic')}
                      className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all ${
                        viewMode === 'arabic'
                          ? 'bg-purple-700 text-white shadow-sm'
                          : 'bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {language === 'ar' ? 'الترجمة العربية التسويقية' : 'Arabic Translation'}
                    </button>
                    <button
                      onClick={() => setViewMode('english')}
                      className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all ${
                        viewMode === 'english'
                          ? 'bg-purple-700 text-white shadow-sm'
                          : 'bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {language === 'ar' ? 'النص الأصلي (English)' : 'Original English'}
                    </button>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => handleApplyToWorkspace(selectedChunk)}
                      className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white text-xs font-black flex items-center gap-1.5 shadow-sm"
                    >
                      <Zap className="w-3.5 h-3.5" />
                      <span>{language === 'ar' ? `🎯 تطبيق على ${activeClient?.name || 'مشروعي'}` : 'Apply to Brand'}</span>
                    </button>

                    <button
                      onClick={() => handleCopyText(viewMode === 'arabic' ? (translationsCache[selectedChunk.id] || selectedChunk.payload.content) : selectedChunk.payload.content, selectedChunk.id)}
                      className="p-2 rounded-xl bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-300"
                    >
                      {copiedId === selectedChunk.id ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Content Display */}
                <div className="p-6 rounded-2xl bg-slate-50 dark:bg-[#121628] border border-slate-200 dark:border-white/10 text-xs text-slate-950 dark:text-slate-100 leading-relaxed whitespace-pre-wrap font-sans font-bold">
                  {viewMode === 'arabic' ? (
                    isTranslating ? (
                      <div className="flex items-center gap-2 text-purple-700 dark:text-purple-400">
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>{language === 'ar' ? 'جاري صياغة الترجمة العربية التسويقية الدقيقة...' : 'Translating lecture...'}</span>
                      </div>
                    ) : (
                      translationsCache[selectedChunk.id] || selectedChunk.payload.content
                    )
                  ) : (
                    selectedChunk.payload.content
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
