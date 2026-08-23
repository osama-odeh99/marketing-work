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
  Video,
  Brain,
  ShieldCheck,
  Send
} from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { useClient } from '@/context/ClientContext';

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
  { id: 'All', labelAr: '🌟 كافة الأقسام (996 درس)', labelEn: 'All Lectures' },
  { id: 'Social & Reels', labelAr: '📱 إنستغرام والريلز (Instagram & Reels)', labelEn: 'Instagram & Reels' },
  { id: 'Meta Ads', labelAr: '🚀 إعلانات ميتا وفيسبوك (Meta & Facebook Ads)', labelEn: 'Meta & Facebook Ads' },
  { id: 'Cognitive Biases', labelAr: '🧠 الـ 23 تحيز معرفي (Cognitive Biases)', labelEn: '23 Cognitive Biases' },
  { id: '3 Brains & Strategy', labelAr: '🎯 الأجزاء الـ 3 للدماغ واستراتيجية V-Search', labelEn: '3 Brains & Strategy' },
  { id: 'Copywriting', labelAr: '✍️ كتابة الإعلانات والكوبي رايتنج (Copywriting)', labelEn: 'Copywriting' },
  { id: 'Email Marketing', labelAr: '✉️ التسويق بالبريد والأتمتة (Email Marketing)', labelEn: 'Email Marketing' },
  { id: 'Conversion & Funnels', labelAr: '⚡ مسارات التحويل والفانلز (Clickfunnels)', labelEn: 'Funnels & Landing Pages' },
  { id: 'SEO & Google', labelAr: '🔍 محركات البحث وإعلانات جوجل (SEO & Google)', labelEn: 'SEO & Google Ads' },
  { id: 'Analytics', labelAr: '📊 التحليلات وقياس الأداء (Analytics & GA4)', labelEn: 'Analytics' }
];

export function KnowledgeExplorer() {
  const { t, language, dir } = useLanguage();
  const { activeClient, getBrandDNASystemPrompt } = useClient();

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

  useEffect(() => {
    handleSearch('');
  }, [selectedCategory]);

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
      // Fetch V-search strategy for this workspace if exists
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

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-fade-in pb-16">
      {/* Top Banner */}
      <div className="p-6 sm:p-8 rounded-3xl glass-panel relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-purple-600/20 via-cyan-600/10 to-transparent rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 space-y-2">
          <div className="flex items-center gap-2.5">
            <span className="p-2.5 rounded-2xl bg-purple-100 dark:bg-purple-600/20 text-purple-700 dark:text-purple-400 border border-purple-300 dark:border-purple-500/30">
              <BookOpen className="w-5 h-5" />
            </span>
            <h1 className="text-xl sm:text-2xl font-black text-slate-950 dark:text-white tracking-tight">
              {language === 'ar' ? 'مستكشف متجهات المعرفة والمحاضرات (Vector Knowledge RAG)' : 'Digital Marketing Knowledge & RAG Explorer'}
            </h1>
          </div>
          <p className="text-xs text-slate-700 dark:text-slate-200 max-w-3xl leading-relaxed font-bold">
            {language === 'ar'
              ? 'مكتبة شاملة لـ 27 قسماً و 996 درساً تسويقياً مفهرسة رياضياً في Qdrant (إنستغرام، ريلز، إعلانات فيسبوك، الـ 23 تحيز معرفي، أجزاء الدماغ الثلاثة، الكوبي رايتنج، والفانلز). مع مستشار ذكي يشرح لك ويطبق أي درس فورياً على مشروعك الحالي.'
              : 'Indexed 27 sections & 996 masterclass lectures in Qdrant with AI Course Tutor and Workspace Application Engine.'}
          </p>
        </div>
      </div>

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
            { label: '📱 استراتيجية إنستغرام والريلز الفيروسية', q: 'اشرحلي استراتيجية إنستغرام وصناعة الريلز وقواعد المحتوى الـ 7 من الكورس' },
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
            placeholder={language === 'ar' ? 'ابحث في كافة المحاضرات (مثال: انستغرام، ريلز، فيسبوك ادز، تحيزات معرفية، كوبي رايتنج)...' : 'Search lectures, concepts, frameworks...'}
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
            {language === 'ar' ? 'جرب البحث بكلمات أخرى مثل "انستغرام"، "ريلز"، "فيسبوك ادز"، "تحيزات"، أو "كوبي رايتنج".' : 'Try broader keywords.'}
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
  );
}
