'use client';

import React, { useState, useEffect } from 'react';
import { 
  Radio, 
  Search, 
  Sparkles, 
  TrendingUp, 
  Users, 
  Video, 
  Eye, 
  Heart, 
  MessageCircle, 
  RefreshCw, 
  ShieldAlert, 
  CheckCircle2, 
  Copy, 
  Check, 
  ExternalLink, 
  Play, 
  Crosshair, 
  Lightbulb, 
  Film,
  Instagram,
  Facebook,
  Share2,
  MapPin,
  Bookmark,
  BookmarkCheck,
  Plus,
  X,
  Compass,
  Building2,
  Flame,
  Award,
  ArrowRight,
  ArrowUpRight
} from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { ClientRecord } from '@/context/ClientContext';

interface SocialRadarHubProps {
  company: ClientRecord;
  initialUsername?: string;
  initialPlatform?: 'instagram' | 'facebook';
}

interface SavedCompetitor {
  handle: string;
  name?: string;
  platform?: 'instagram' | 'facebook' | 'maps';
  followers?: number | string;
  url?: string;
  savedAt?: string;
}

const PALESTINIAN_CITIES = [
  'عموم فلسطين',
  'رام الله والبيرة',
  'الخليل',
  'نابلس',
  'القدس',
  'بيت لحم',
  'جنين',
  'طولكرم',
  'قلقيلية',
  'أريحا',
  'سلفيت',
  'طوباس',
  'غزة'
];

export function SocialRadarHub({ 
  company, 
  initialUsername = '', 
  initialPlatform = 'instagram' 
}: SocialRadarHubProps) {
  const { language, dir } = useLanguage();

  // Sub-tabs: 'audit' | 'discovery' | 'competitors' | 'scripts'
  const [activeSubTab, setActiveSubTab] = useState<'audit' | 'discovery' | 'competitors' | 'scripts'>('competitors');

  // Client Audit State
  const [auditUsername, setAuditUsername] = useState(initialUsername);
  const [auditPlatform, setAuditPlatform] = useState<'instagram' | 'facebook'>(initialPlatform);
  const [isAuditing, setIsAuditing] = useState(false);
  const [auditResult, setAuditResult] = useState<any>(null);

  // Competitor Spy State
  const [competitorInput, setCompetitorInput] = useState('');
  const [isSpying, setIsSpying] = useState(false);
  const [spyResult, setSpyResult] = useState<any>(null);

  // Palestine Competitor Discovery State
  const [showDiscoveryModal, setShowDiscoveryModal] = useState(true);
  const [discoveryCity, setDiscoveryCity] = useState('عموم فلسطين');
  const [discoveryNiche, setDiscoveryNiche] = useState(company.industry || '');
  const [discoveryPlatform, setDiscoveryPlatform] = useState<'all' | 'instagram' | 'facebook' | 'maps'>('all');
  const [isDiscovering, setIsDiscovering] = useState(false);
  const [discoveredCompetitors, setDiscoveredCompetitors] = useState<any[]>([]);

  // Saved Competitors Bookmark State (Persisted in localStorage per company)
  const [savedCompetitors, setSavedCompetitors] = useState<SavedCompetitor[]>([]);

  // Viral Scripts Generator State
  const [scriptTopic, setScriptTopic] = useState('');
  const [isGeneratingScripts, setIsGeneratingScripts] = useState(false);
  const [scriptsResult, setScriptsResult] = useState<string | null>(null);

  // Copy helper
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Load saved competitors from localStorage
  useEffect(() => {
    if (!company?.id) return;
    try {
      const stored = localStorage.getItem(`saved_competitors_${company.id}`);
      if (stored) {
        setSavedCompetitors(JSON.parse(stored));
      } else {
        setSavedCompetitors([]);
      }
    } catch (e) {
      console.error('Error loading saved competitors:', e);
    }
  }, [company?.id]);

  // Persist saved competitors
  const saveCompetitorsToStorage = (newList: SavedCompetitor[]) => {
    setSavedCompetitors(newList);
    try {
      localStorage.setItem(`saved_competitors_${company.id}`, JSON.stringify(newList));
    } catch (e) {
      console.error('Error saving competitors:', e);
    }
  };

  const handleToggleSaveCompetitor = (comp: any) => {
    const handle = (comp.profile?.username || comp.handle || comp.username || '').replace(/^@/, '').trim();
    if (!handle) return;

    const exists = savedCompetitors.some(c => c.handle.toLowerCase() === handle.toLowerCase());
    let updated: SavedCompetitor[];
    if (exists) {
      updated = savedCompetitors.filter(c => c.handle.toLowerCase() !== handle.toLowerCase());
    } else {
      updated = [
        ...savedCompetitors,
        {
          handle,
          name: comp.name || comp.profile?.username || handle,
          platform: comp.platform || 'instagram',
          followers: comp.profile?.followers || comp.followers,
          url: comp.profile?.profileUrl || comp.url || `https://instagram.com/${handle}`,
          savedAt: new Date().toISOString()
        }
      ];
    }
    saveCompetitorsToStorage(updated);
  };

  const isCompetitorSaved = (handle: string) => {
    const clean = handle.replace(/^@/, '').trim().toLowerCase();
    return savedCompetitors.some(c => c.handle.toLowerCase() === clean);
  };

  const addHandleToInput = (handle: string) => {
    const clean = handle.replace(/^@/, '').trim();
    if (!clean) return;
    const current = competitorInput
      .split(',')
      .map(s => s.trim().replace(/^@/, ''))
      .filter(Boolean);

    if (!current.includes(clean)) {
      current.push(clean);
      setCompetitorInput(current.join(', '));
    }
  };

  // Run Client Audit
  const handleRunAudit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const handle = auditUsername.trim() || company.name.toLowerCase().replace(/\s+/g, '_');
    if (!handle || isAuditing) return;

    setIsAuditing(true);
    try {
      const res = await fetch('/api/social/audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: handle,
          platform: auditPlatform,
          clientId: company.id,
          businessContext: `اسم الشركة: ${company.name} | المجال: ${company.industry} | الجمهور: ${company.target_audience}`
        })
      });

      if (res.ok) {
        const data = await res.json();
        setAuditResult(data);
      }
    } catch (err) {
      console.error('Audit failed:', err);
    } finally {
      setIsAuditing(false);
    }
  };

  // Run Competitor Spy
  const handleRunSpy = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!competitorInput.trim() || isSpying) return;

    setIsSpying(true);
    try {
      const res = await fetch('/api/social/competitors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          competitors: competitorInput,
          clientNiche: company.industry || 'تسويق عام',
          clientName: company.name
        })
      });

      if (res.ok) {
        const data = await res.json();
        setSpyResult(data);
      }
    } catch (err) {
      console.error('Spy failed:', err);
    } finally {
      setIsSpying(false);
    }
  };

  // Run Palestine Competitor Discovery
  const handleRunDiscovery = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setIsDiscovering(true);
    try {
      const res = await fetch('/api/social/find-competitors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          niche: discoveryNiche || company.industry || 'تسويق ومبيعات',
          city: discoveryCity,
          platform: discoveryPlatform,
          clientContext: company.name
        })
      });

      if (res.ok) {
        const data = await res.json();
        setDiscoveredCompetitors(data.competitors || []);
      }
    } catch (err) {
      console.error('Competitor discovery error:', err);
    } finally {
      setIsDiscovering(false);
    }
  };

  // Direct Execution of Script Generation
  const triggerScriptGenerationWithTopic = async (topicToGenerate: string) => {
    setIsGeneratingScripts(true);
    try {
      const res = await fetch('/api/social/scripts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientName: company.name,
          industry: company.industry,
          topic: topicToGenerate,
          targetAudience: company.target_audience,
          auditFindings: auditResult?.auditReport ? auditResult.auditReport.slice(0, 1000) : '',
          competitorHooks: spyResult?.spyReport ? spyResult.spyReport.slice(0, 1000) : ''
        })
      });

      if (res.ok) {
        const data = await res.json();
        setScriptsResult(data.scripts);
      }
    } catch (err) {
      console.error('Script generation failed:', err);
    } finally {
      setIsGeneratingScripts(false);
    }
  };

  // Bridge to Script Factory from Competitor Report
  const handleBridgeToScripts = (topicOverride?: string) => {
    const targetTopic = topicOverride || spyResult?.factoryTopic || `استراتيجية التفوق على المنافسين وتقديم عروض قيمة لا تقاوم لـ ${company.name}`;
    setScriptTopic(targetTopic);
    setActiveSubTab('scripts');
    setTimeout(() => {
      triggerScriptGenerationWithTopic(targetTopic);
    }, 200);
  };

  // Generate Viral Scripts from Scripts Tab
  const handleGenerateScripts = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (isGeneratingScripts) return;
    const finalTopic = scriptTopic.trim() || `أفضل منتجات وعروض ${company.name}`;
    await triggerScriptGenerationWithTopic(finalTopic);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Sub-Tabs Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-2 rounded-2xl bg-slate-100 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setActiveSubTab('audit')}
            className={`px-4 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-2 ${
              activeSubTab === 'audit'
                ? 'bg-purple-600 text-white shadow-md'
                : 'text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-white/10'
            }`}
          >
            <Radio className="w-4 h-4" />
            <span>{language === 'ar' ? '🔍 تشريح حساب العميل وريلزاته' : 'Client Account Audit'}</span>
          </button>

          <button
            onClick={() => setActiveSubTab('discovery')}
            className={`px-4 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-2 ${
              activeSubTab === 'discovery'
                ? 'bg-emerald-600 text-white shadow-md'
                : 'text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-white/10'
            }`}
          >
            <Compass className="w-4 h-4" />
            <span>{language === 'ar' ? '🇵🇸 البحث عن منافسين في فلسطين' : 'Palestine Competitors'}</span>
          </button>

          <button
            onClick={() => setActiveSubTab('competitors')}
            className={`px-4 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-2 ${
              activeSubTab === 'competitors'
                ? 'bg-purple-600 text-white shadow-md'
                : 'text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-white/10'
            }`}
          >
            <Crosshair className="w-4 h-4" />
            <span>{language === 'ar' ? '🕵️‍♂️ رادار تجسس المنافسين' : 'Competitor Spy Radar'}</span>
            {savedCompetitors.length > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-amber-400 text-slate-950 font-black text-[10px]">
                {savedCompetitors.length}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveSubTab('scripts')}
            className={`px-4 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-2 ${
              activeSubTab === 'scripts'
                ? 'bg-purple-600 text-white shadow-md'
                : 'text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-white/10'
            }`}
          >
            <Film className="w-4 h-4" />
            <span>{language === 'ar' ? '🎬 مصنع اسكربتات الريلز' : 'Viral Scripts Engine'}</span>
          </button>
        </div>

        <span className="text-[11px] font-mono text-purple-700 dark:text-purple-300 font-extrabold px-3 py-1 bg-purple-100 dark:bg-purple-950/60 rounded-xl flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>Live Scraper & RAG Verified</span>
        </span>
      </div>

      {/* ========================================================================= */}
      {/* 1. CLIENT ACCOUNT & REELS AUDIT                                           */}
      {/* ========================================================================= */}
      {activeSubTab === 'audit' && (
        <div className="space-y-6">
          {/* Input Form */}
          <form onSubmit={handleRunAudit} className="p-6 rounded-3xl bg-white dark:bg-[#101426] border-2 border-slate-200 dark:border-white/10 shadow-sm space-y-4">
            <div>
              <h3 className="text-sm font-black text-slate-950 dark:text-white">
                {language === 'ar' ? `تشريح حساب ${company.name} وريلزاته السابقة` : `Audit ${company.name} & Reels`}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 font-bold mt-0.5">
                {language === 'ar'
                  ? 'يقوم النظام بسحب البيانات الحية وتحليل الخطاف (Hook Rate) في أول 3 ثوانٍ وسيكولوجيا الكابشن لاكتشاف نقاط الضعف وفرص النمو.'
                  : 'Scrapes posts, analyzes 3-second hook rate and copy psychology using course frameworks.'}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <div className="flex-1 relative">
                <input
                  type="text"
                  value={auditUsername}
                  onChange={(e) => setAuditUsername(e.target.value)}
                  placeholder={language === 'ar' ? 'اكتب يوزرنيم الحساب (مثال: my_brand أو @username)...' : 'Enter username e.g. @brand...'}
                  className="w-full px-4 py-3 rounded-2xl glass-input text-xs font-bold placeholder:text-slate-400"
                />
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setAuditPlatform('instagram')}
                  className={`px-4 py-3 rounded-2xl text-xs font-black flex items-center gap-1.5 transition-all border ${
                    auditPlatform === 'instagram'
                      ? 'bg-pink-600 text-white border-pink-600 shadow-sm'
                      : 'bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-white/10'
                  }`}
                >
                  <Instagram className="w-4 h-4" />
                  <span>Instagram</span>
                </button>

                <button
                  type="button"
                  onClick={() => setAuditPlatform('facebook')}
                  className={`px-4 py-3 rounded-2xl text-xs font-black flex items-center gap-1.5 transition-all border ${
                    auditPlatform === 'facebook'
                      ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                      : 'bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-white/10'
                  }`}
                >
                  <Facebook className="w-4 h-4" />
                  <span>Facebook</span>
                </button>

                <button
                  type="submit"
                  disabled={isAuditing}
                  className="px-6 py-3 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-black text-xs shadow-glow-primary hover:opacity-95 disabled:opacity-40 flex items-center gap-2 flex-shrink-0"
                >
                  {isAuditing ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
                  <span>{language === 'ar' ? 'تشريح الحساب ⚡' : 'Audit Account'}</span>
                </button>
              </div>
            </div>
          </form>

          {/* Loading Indicator */}
          {isAuditing && (
            <div className="p-12 text-center rounded-3xl bg-white dark:bg-[#101426] border border-purple-300 dark:border-purple-500/20 space-y-3">
              <RefreshCw className="w-8 h-8 animate-spin text-purple-600 mx-auto" />
              <h4 className="text-sm font-black text-slate-950 dark:text-white">
                {language === 'ar' ? 'جاري الاتصال وسحب المنشورات والريلز الحقيقية...' : 'Connecting to scraper & fetching live media...'}
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-400 font-bold">
                {language === 'ar' ? 'فحص الخطافات البصرية وتحليل سيكولوجيا التفاعل بواسطة Gemini...' : 'Analyzing hooks & psychological engagement...'}
              </p>
            </div>
          )}

          {/* Audit Results View */}
          {auditResult && !isAuditing && (
            <div className="space-y-6">
              {/* Profile Overview Card */}
              <div className="p-6 rounded-3xl bg-gradient-to-r from-purple-500/10 via-indigo-500/5 to-transparent border-2 border-purple-300 dark:border-purple-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-pink-500 via-purple-600 to-indigo-600 p-[2px] shadow-md">
                    <div className="w-full h-full rounded-[14px] bg-white dark:bg-[#090a0f] flex items-center justify-center font-black text-xl text-purple-600">
                      {auditResult.profile.username.slice(0, 1).toUpperCase()}
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-black text-slate-950 dark:text-white">
                        @{auditResult.profile.username}
                      </h3>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-purple-200 dark:bg-purple-900/60 text-purple-950 dark:text-purple-200 font-bold">
                        {auditPlatform.toUpperCase()}
                      </span>
                      {auditResult.profile.profileUrl && (
                        <a
                          href={auditResult.profile.profileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[11px] text-purple-600 hover:text-purple-700 font-bold inline-flex items-center gap-1 underline"
                        >
                          <span>فتح الحساب</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                    <p className="text-xs text-slate-700 dark:text-slate-300 font-bold mt-1 line-clamp-1">
                      {auditResult.profile.bio || 'لا يوجد بايو محدد'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-6 text-center">
                  <div>
                    <span className="text-lg font-black text-slate-950 dark:text-white block">
                      {typeof auditResult.profile.followers === 'number' ? auditResult.profile.followers.toLocaleString() : auditResult.profile.followers}
                    </span>
                    <span className="text-[11px] text-slate-600 dark:text-slate-400 font-bold">متابع</span>
                  </div>
                  <div className="border-s border-slate-200 dark:border-white/10 ps-6">
                    <span className="text-lg font-black text-slate-950 dark:text-white block">
                      {auditResult.posts?.length || 0}
                    </span>
                    <span className="text-[11px] text-slate-600 dark:text-slate-400 font-bold">ريلز وبوست مفحوص</span>
                  </div>
                </div>
              </div>

              {/* Deep Diagnostic AI Report */}
              <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#0c0f1e] border-2 border-purple-400 dark:border-purple-500/40 space-y-4 shadow-xl">
                <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-white/10">
                  <div className="flex items-center gap-2.5">
                    <Sparkles className="w-5 h-5 text-purple-600" />
                    <h3 className="text-sm sm:text-base font-black text-slate-950 dark:text-white">
                      {language === 'ar' ? 'تقرير التشريح التشخيصي وخطافات الريلز (Reels Diagnostics)' : 'Diagnostic Report'}
                    </h3>
                  </div>

                  <button
                    onClick={() => handleCopy(auditResult.auditReport, 'audit_rep')}
                    className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-white/10 text-xs font-bold text-slate-800 dark:text-white flex items-center gap-1.5"
                  >
                    {copiedId === 'audit_rep' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedId === 'audit_rep' ? 'تم النسخ' : 'نسخ التقرير'}</span>
                  </button>
                </div>

                <div className="text-xs sm:text-sm text-slate-950 dark:text-slate-100 leading-relaxed whitespace-pre-wrap font-sans font-bold">
                  {auditResult.auditReport}
                </div>
              </div>

              {/* Scraped Media Cards */}
              <div className="space-y-3">
                <h4 className="text-xs font-black text-slate-950 dark:text-white flex items-center gap-2">
                  <Video className="w-4 h-4 text-purple-600" />
                  <span>{language === 'ar' ? 'الريلز والمنشورات المسحوبة من الحساب:' : 'Scraped Posts & Reels:'}</span>
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {auditResult.posts?.map((p: any, idx: number) => (
                    <div key={idx} className="p-4 rounded-2xl bg-slate-50 dark:bg-[#12162a] border border-slate-200 dark:border-white/10 flex flex-col justify-between space-y-3">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-[11px] font-mono font-bold text-purple-700 dark:text-purple-300">
                          <span className="flex items-center gap-1">
                            <Eye className="w-3.5 h-3.5" />
                            <span>{p.views?.toLocaleString()}</span>
                          </span>
                          <span className="flex items-center gap-1">
                            <Heart className="w-3.5 h-3.5 text-rose-500" />
                            <span>{p.likes?.toLocaleString()}</span>
                          </span>
                        </div>
                        <p className="text-xs text-slate-900 dark:text-slate-100 line-clamp-3 font-semibold leading-relaxed">
                          "{p.caption}"
                        </p>
                      </div>

                      <button
                        onClick={() => {
                          setActiveSubTab('scripts');
                          setScriptTopic(`إعادة صياغة وتطوير ريلز: ${p.caption.slice(0, 40)}`);
                        }}
                        className="w-full py-1.5 rounded-xl bg-purple-100 hover:bg-purple-200 dark:bg-purple-900/40 text-[11px] font-black text-purple-900 dark:text-purple-300 transition-colors flex items-center justify-center gap-1"
                      >
                        <Sparkles className="w-3 h-3" />
                        <span>تحويل لاسكربت فيروسي 🎬</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* 2. PALESTINE COMPETITOR DISCOVERY ENGINE                                  */}
      {/* ========================================================================= */}
      {activeSubTab === 'discovery' && (
        <div className="space-y-6">
          <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#101426] border-2 border-emerald-300 dark:border-emerald-500/30 shadow-lg space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-white/5">
              <div>
                <h3 className="text-base font-black text-slate-950 dark:text-white flex items-center gap-2">
                  <Compass className="w-5 h-5 text-emerald-600" />
                  <span>{language === 'ar' ? 'محرك استكشاف وتحديد المنافسين في السوق الفلسطيني 🇵🇸' : 'Palestine Local Competitor Discovery'}</span>
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 font-bold mt-1">
                  {language === 'ar'
                    ? 'ابحث عن المتاجر والصفحات المنافسة في أي مدينة فلسطينية عبر إنستغرام وفيسبوك وخرائط Google، ثم انقلهم فوراً لرادار التجسس.'
                    : 'Search local competitors across Palestinian cities on Instagram, Facebook & Google Maps.'}
                </p>
              </div>

              <span className="px-3 py-1 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 font-extrabold text-xs self-start sm:self-auto">
                السوق الفلسطيني فقط 🇵🇸
              </span>
            </div>

            {/* Discovery Inputs */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-black text-slate-800 dark:text-slate-200 block">
                  المدينة الفلسطينية:
                </label>
                <select
                  value={discoveryCity}
                  onChange={(e) => setDiscoveryCity(e.target.value)}
                  className="w-full px-4 py-3 rounded-2xl text-xs font-bold glass-input bg-white dark:bg-[#0c101f] border-2 border-slate-200 dark:border-white/10"
                >
                  {PALESTINIAN_CITIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <label className="text-xs font-black text-slate-800 dark:text-slate-200 block">
                  المجال أو نوع المنتجات / الخدمات:
                </label>
                <input
                  type="text"
                  value={discoveryNiche}
                  onChange={(e) => setDiscoveryNiche(e.target.value)}
                  placeholder="مثال: عطور، ملابس نسائية، مطاعم وبرجر، أحذية، مستحضرات تجميل..."
                  className="w-full px-4 py-3 rounded-2xl text-xs font-bold glass-input border-2 border-slate-200 dark:border-white/10"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-black text-slate-800 dark:text-slate-200 block">
                  المنصة المستهدفة:
                </label>
                <select
                  value={discoveryPlatform}
                  onChange={(e) => setDiscoveryPlatform(e.target.value as any)}
                  className="w-full px-4 py-3 rounded-2xl text-xs font-bold glass-input bg-white dark:bg-[#0c101f] border-2 border-slate-200 dark:border-white/10"
                >
                  <option value="all">كل المنصات (إنستغرام + فيسبوك + خرائط)</option>
                  <option value="instagram">Instagram فقط</option>
                  <option value="facebook">Facebook فقط</option>
                  <option value="maps">خرائط Google Maps</option>
                </select>
              </div>
            </div>

            {/* Quick Niche Suggestion Pills */}
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <span className="text-[11px] font-bold text-slate-500">أمثلة سريعة لاختيار المجال:</span>
              {[
                { label: 'وكالات تسويق وإعلانات 📣', val: 'وكالات تسويق رقمي وإعلانات' },
                { label: 'عطور ومستحضرات تجميل 🧴', val: 'عطور ومستحضرات تجميل' },
                { label: 'أزياء ومحلات ملابس 👗', val: 'أزياء ومحلات ملابس' },
                { label: 'مطاعم وبرجر وكافيهات 🍔', val: 'مطاعم وبرجر' },
                { label: 'أجهزة وإلكترونيات 📱', val: 'أجهزة كهربائية وإلكترونيات' }
              ].map((p, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setDiscoveryNiche(p.val)}
                  className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-emerald-100 dark:bg-white/5 dark:hover:bg-emerald-950/40 text-[10px] font-bold text-slate-700 hover:text-emerald-800 dark:text-slate-300 dark:hover:text-emerald-300 transition-all border border-slate-200 dark:border-white/10"
                >
                  {p.label}
                </button>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
              <span className="text-xs text-slate-500 font-bold">
                💡 جاري البحث في {discoveryCity} لمجال "{discoveryNiche || company.industry}".
              </span>

              <button
                type="button"
                onClick={handleRunDiscovery}
                disabled={isDiscovering}
                className="px-6 py-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-black text-xs flex items-center justify-center gap-2 shadow-glow-primary transition-all disabled:opacity-40"
              >
                {isDiscovering ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
                <span>{isDiscovering ? 'جاري البحث في فلسطين...' : 'بحث واستخراج المنافسين 🚀'}</span>
              </button>
            </div>

            {/* Results Grid */}
            {discoveredCompetitors.length > 0 && (
              <div className="pt-6 border-t border-slate-200 dark:border-white/10 space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-black text-slate-950 dark:text-white">
                    تم العثور على {discoveredCompetitors.length} منافس في {discoveryCity}:
                  </h4>
                  <span className="text-xs text-emerald-600 dark:text-emerald-400 font-bold">
                    انقر على أي منافس لإضافته لرادار التجسس والهندسة
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {discoveredCompetitors.map((disc, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-2xl bg-slate-50 dark:bg-[#0c101f] border-2 border-slate-200 dark:border-white/10 flex flex-col justify-between space-y-3 hover:border-emerald-400 transition-all shadow-sm"
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-black text-slate-950 dark:text-white truncate">
                            {disc.name}
                          </span>
                          <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300">
                            {disc.platform}
                          </span>
                        </div>
                        <p className="text-xs font-mono text-purple-600 dark:text-purple-400 font-bold">
                          @{disc.handle}
                        </p>
                        <p className="text-xs text-slate-600 dark:text-slate-400 font-medium line-clamp-2">
                          {disc.snippet}
                        </p>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200 dark:border-white/5">
                        <a
                          href={disc.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs font-bold text-slate-600 hover:text-purple-600 dark:text-slate-300 flex items-center gap-1"
                        >
                          <span>فتح الصفحة</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>

                        <button
                          type="button"
                          onClick={() => {
                            addHandleToInput(disc.handle);
                            setActiveSubTab('competitors');
                          }}
                          className="px-3 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-black text-xs flex items-center gap-1 shadow-sm transition-transform active:scale-95"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>إضافة للتجسس 🚀</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 3. COMPETITOR SPY RADAR                                                   */}
      {/* ========================================================================= */}
      {activeSubTab === 'competitors' && (
        <div className="space-y-6">
          {/* Main Competitor Bar & Discovery Trigger */}
          <form onSubmit={handleRunSpy} className="p-6 rounded-3xl bg-white dark:bg-[#101426] border-2 border-slate-200 dark:border-white/10 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-black text-slate-950 dark:text-white flex items-center gap-2">
                  <Crosshair className="w-4 h-4 text-purple-600" />
                  <span>{language === 'ar' ? 'رادار تجسس المنافسين والهندسة العكسية' : 'Competitor Spy & Reverse Engineering'}</span>
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 font-bold mt-0.5">
                  {language === 'ar'
                    ? 'أدخل يوزرات 1 إلى 4 منافسين لك. يسحب النظام الفيديوهات الأكثر تفاعلاً ويكتشف أسرار نجاحهم ونقاط ضعفهم بدقة تامة.'
                    : 'Enter 1-4 competitor handles. Scrapes viral reels and extracts their strategic blueprints.'}
                </p>
              </div>

              {/* Palestine Competitor Finder Trigger Button */}
              <button
                type="button"
                onClick={() => setShowDiscoveryModal(!showDiscoveryModal)}
                className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 hover:from-emerald-500 hover:to-teal-600 text-white font-black text-xs shadow-md transition-all flex items-center gap-2 self-start sm:self-auto"
              >
                <Compass className="w-4 h-4" />
                <span>{language === 'ar' ? '🔍 استكشاف منافسين في فلسطين 🇵🇸' : 'Explore Competitors in Palestine'}</span>
                {showDiscoveryModal && <span className="text-[10px] bg-white/20 px-1.5 py-0.5 rounded">مفتوح</span>}
              </button>
            </div>

            {/* Palestine Competitor Discovery Accordion/Panel */}
            {showDiscoveryModal && (
              <div className="p-5 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/20 border-2 border-emerald-300 dark:border-emerald-500/30 space-y-4 animate-in fade-in slide-in-from-top-2 duration-200">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-emerald-600" />
                    <h4 className="text-xs font-black text-emerald-950 dark:text-emerald-300">
                      {language === 'ar' ? 'محرك استكشاف المنافسين في المدن الفلسطينية 🇵🇸' : 'Palestine Local Market Discovery'}
                    </h4>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowDiscoveryModal(false)}
                    className="p-1 rounded-lg hover:bg-emerald-100 dark:hover:bg-emerald-900/40 text-emerald-800 dark:text-emerald-300"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
                  {/* City Selector */}
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block">
                      المدينة الفلسطينية:
                    </label>
                    <select
                      value={discoveryCity}
                      onChange={(e) => setDiscoveryCity(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl text-xs font-bold glass-input bg-white dark:bg-[#0d1222]"
                    >
                      {PALESTINIAN_CITIES.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>

                  {/* Niche / Product Input */}
                  <div className="space-y-1 sm:col-span-2">
                    <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block">
                      المجال / نوع المنتجات أو الخدمات:
                    </label>
                    <input
                      type="text"
                      value={discoveryNiche}
                      onChange={(e) => setDiscoveryNiche(e.target.value)}
                      placeholder="مثال: عطور، ملابس نسائية، مطاعم وبرجر، أحذية، عقارات..."
                      className="w-full px-3 py-2 rounded-xl text-xs font-bold glass-input"
                    />
                  </div>

                  {/* Platform Filter */}
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block">
                      المنصة:
                    </label>
                    <select
                      value={discoveryPlatform}
                      onChange={(e) => setDiscoveryPlatform(e.target.value as any)}
                      className="w-full px-3 py-2 rounded-xl text-xs font-bold glass-input bg-white dark:bg-[#0d1222]"
                    >
                      <option value="all">كل المنصات (انستغرام + فيسبوك + خرائط)</option>
                      <option value="instagram">Instagram فقط</option>
                      <option value="facebook">Facebook فقط</option>
                      <option value="maps">خرائط Google Maps</option>
                    </select>
                  </div>
                </div>

                {/* Quick Niche Suggestion Pills */}
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <span className="text-[11px] font-bold text-slate-500">أمثلة سريعة:</span>
                  {[
                    { label: 'وكالات تسويق وإعلانات 📣', val: 'وكالات تسويق رقمي وإعلانات' },
                    { label: 'عطور ومستحضرات تجميل 🧴', val: 'عطور ومستحضرات تجميل' },
                    { label: 'أزياء وملابس نسائية 👗', val: 'أزياء ومحلات ملابس' },
                    { label: 'مطاعم وبرجر وكافيهات 🍔', val: 'مطاعم وبرجر' },
                    { label: 'أجهزة وإلكترونيات 📱', val: 'أجهزة كهربائية وإلكترونيات' }
                  ].map((p, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setDiscoveryNiche(p.val)}
                      className="px-2 py-0.5 rounded-lg bg-slate-100 hover:bg-emerald-100 dark:bg-white/5 dark:hover:bg-emerald-950/40 text-[10px] font-bold text-slate-700 hover:text-emerald-800 dark:text-slate-300 dark:hover:text-emerald-300 transition-all border border-slate-200 dark:border-white/10"
                    >
                      {p.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center justify-between pt-1">
                  <p className="text-[11px] text-slate-600 dark:text-slate-400 font-medium">
                    يتم استخراج المتاجر والصفحات الأكثر نشاطاً في {discoveryCity} لمجال "{discoveryNiche || company.industry}".
                  </p>
                  <button
                    type="button"
                    onClick={handleRunDiscovery}
                    disabled={isDiscovering}
                    className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs flex items-center gap-1.5 shadow-sm disabled:opacity-40"
                  >
                    {isDiscovering ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Search className="w-3.5 h-3.5" />}
                    <span>{isDiscovering ? 'جاري البحث في فلسطين...' : 'بحث عن المنافسين 🚀'}</span>
                  </button>
                </div>

                {/* Discovered Results Table / Cards */}
                {discoveredCompetitors.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-emerald-200 dark:border-emerald-800/40 space-y-2">
                    <div className="flex items-center justify-between text-xs font-black text-slate-900 dark:text-white">
                      <span>تم العثور على {discoveredCompetitors.length} منافس في {discoveryCity}:</span>
                      <span className="text-[11px] text-emerald-700 dark:text-emerald-400 font-bold">اضغط لإضافتهم للرادار</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5 max-h-72 overflow-y-auto pr-1">
                      {discoveredCompetitors.map((disc, dIdx) => (
                        <div
                          key={dIdx}
                          className="p-3 rounded-xl bg-white dark:bg-[#10172c] border border-emerald-200 dark:border-emerald-900/50 flex flex-col justify-between space-y-2 shadow-sm"
                        >
                          <div>
                            <div className="flex items-center justify-between gap-1">
                              <span className="text-xs font-black text-slate-900 dark:text-white truncate">
                                {disc.name}
                              </span>
                              <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-300">
                                {disc.platform}
                              </span>
                            </div>
                            <p className="text-[11px] font-mono text-purple-600 dark:text-purple-400 font-bold mt-0.5">
                              @{disc.handle}
                            </p>
                            <p className="text-[10px] text-slate-500 dark:text-slate-400 font-bold line-clamp-2 mt-1">
                              {disc.snippet}
                            </p>
                          </div>

                          <div className="flex items-center justify-between gap-1.5 pt-1 border-t border-slate-100 dark:border-white/5">
                            <a
                              href={disc.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[10px] font-bold text-slate-600 hover:text-purple-600 dark:text-slate-300 flex items-center gap-1"
                            >
                              <span>زيارة</span>
                              <ArrowUpRight className="w-3 h-3" />
                            </a>

                            <button
                              type="button"
                              onClick={() => addHandleToInput(disc.handle)}
                              className="px-2.5 py-1 rounded-lg bg-purple-100 hover:bg-purple-200 dark:bg-purple-900/40 text-purple-900 dark:text-purple-300 font-black text-[10px] flex items-center gap-1 transition-all"
                            >
                              <Plus className="w-3 h-3" />
                              <span>إضافة للتجسس</span>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Saved Competitors Quick Chips (Bookmarks) */}
            {savedCompetitors.length > 0 && (
              <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-1 text-[11px] font-black text-amber-900 dark:text-amber-300">
                  <Bookmark className="w-3.5 h-3.5 fill-current" />
                  <span>المنافسون المحفوظون لديك ({savedCompetitors.length}):</span>
                </div>

                <div className="flex flex-wrap gap-1.5 flex-1">
                  {savedCompetitors.map((saved, sIdx) => (
                    <span
                      key={sIdx}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-white dark:bg-white/10 text-xs font-bold text-slate-800 dark:text-slate-200 border border-amber-300 dark:border-amber-500/30 shadow-xs"
                    >
                      <button
                        type="button"
                        onClick={() => addHandleToInput(saved.handle)}
                        className="hover:text-purple-600 font-mono text-[11px]"
                        title="أضف إلى شريط التجسس"
                      >
                        @{saved.handle}
                      </button>
                      <a
                        href={saved.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-slate-400 hover:text-purple-600"
                        title="فتح الحساب للتحقق"
                      >
                        <ExternalLink className="w-2.5 h-2.5" />
                      </a>
                      <button
                        type="button"
                        onClick={() => handleToggleSaveCompetitor(saved)}
                        className="text-slate-400 hover:text-rose-500 p-0.5"
                        title="حذف من المحفوظات"
                      >
                        <X className="w-2.5 h-2.5" />
                      </button>
                    </span>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const allSaved = savedCompetitors.map(s => s.handle).join(', ');
                    setCompetitorInput(allSaved);
                  }}
                  className="text-[10px] font-black px-2 py-1 rounded-lg bg-amber-200 dark:bg-amber-950 text-amber-900 dark:text-amber-200 hover:opacity-80"
                >
                  تحديد الكل للتجسس
                </button>
              </div>
            )}

            {/* Competitor Usernames Input & Spy Button */}
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={competitorInput}
                onChange={(e) => setCompetitorInput(e.target.value)}
                placeholder={language === 'ar' ? 'يوزرات المنافسين مفصولة بفاصلة (مثال: competitor1, competitor2)...' : 'Competitor usernames separated by commas...'}
                className="flex-1 px-4 py-3 rounded-2xl glass-input text-xs font-bold placeholder:text-slate-400"
              />

              <button
                type="submit"
                disabled={isSpying || !competitorInput.trim()}
                className="px-6 py-3 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-black text-xs shadow-glow-primary hover:opacity-95 disabled:opacity-40 flex items-center gap-2 flex-shrink-0"
              >
                {isSpying ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Crosshair className="w-4 h-4" />}
                <span>{language === 'ar' ? 'بدء التجسس والهندسة 🚀' : 'Spy Competitors'}</span>
              </button>
            </div>
          </form>

          {/* Spying In Progress */}
          {isSpying && (
            <div className="p-12 text-center rounded-3xl bg-white dark:bg-[#101426] border border-purple-300 dark:border-purple-500/20 space-y-3">
              <RefreshCw className="w-8 h-8 animate-spin text-purple-600 mx-auto" />
              <h4 className="text-sm font-black text-slate-950 dark:text-white">
                {language === 'ar' ? 'جاري فحص حسابات المنافسين وسحب الريلز الأكثر مشاهدة بدقة...' : 'Connecting to scraper & parsing competitor metrics...'}
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-400 font-bold">
                {language === 'ar' ? 'تفكيك الاستراتيجية وسيكولوجيا الخطافات والربط بمعادلات التسويق المعتمدة...' : 'Reverse-engineering content strategy and conversion hooks...'}
              </p>
            </div>
          )}

          {/* Spying Results */}
          {spyResult && !isSpying && (
            <div className="space-y-6">
              {/* Detailed Verified Competitor Cards */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-black text-slate-950 dark:text-white flex items-center gap-2">
                    <Users className="w-4 h-4 text-purple-600" />
                    <span>{language === 'ar' ? 'الملفات الشخصية للمنافسين والريلز الأقوى (بيانات مؤكدة مع روابط التحقق):' : 'Competitor Profiles & Viral Reels:'}</span>
                  </h4>
                  <span className="text-[11px] text-slate-500 font-bold">
                    انقر على "عرض الحساب" للتحقق بنفسك على انستغرام ↗
                  </span>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {spyResult.competitors?.map((c: any, i: number) => {
                    const handle = c.profile?.username || `competitor_${i + 1}`;
                    const saved = isCompetitorSaved(handle);
                    const profileUrl = c.profile?.profileUrl || `https://instagram.com/${handle}`;

                    return (
                      <div
                        key={i}
                        className="p-5 rounded-3xl bg-white dark:bg-[#11162d] border-2 border-slate-200 dark:border-white/10 shadow-sm space-y-4 hover:border-purple-300 transition-all"
                      >
                        {/* Competitor Header */}
                        <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100 dark:border-white/5">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-pink-500 to-purple-600 p-[2px]">
                              <div className="w-full h-full rounded-[14px] bg-white dark:bg-[#0c0f1e] flex items-center justify-center font-black text-lg text-purple-600">
                                {handle.slice(0, 1).toUpperCase()}
                              </div>
                            </div>

                            <div>
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-sm font-black text-slate-950 dark:text-white font-mono">
                                  @{handle}
                                </span>
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-pink-100 dark:bg-pink-950/60 text-pink-700 dark:text-pink-300">
                                  Instagram
                                </span>
                              </div>

                              {/* Direct Verification Link (As Requested) */}
                              <a
                                href={profileUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 text-xs font-black text-purple-600 hover:text-purple-700 dark:text-purple-400 mt-1 underline hover:no-underline"
                              >
                                <span>عرض الحساب على Instagram للتحقق</span>
                                <ExternalLink className="w-3.5 h-3.5" />
                              </a>
                            </div>
                          </div>

                          {/* Bookmark Button */}
                          <button
                            type="button"
                            onClick={() => handleToggleSaveCompetitor(c)}
                            className={`p-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                              saved
                                ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-300 border border-amber-300'
                                : 'bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-400 hover:text-amber-600'
                            }`}
                            title={saved ? 'إلغاء حفظ المنافس' : 'حفظ المنافس في قائمتك'}
                          >
                            <Bookmark className={`w-4 h-4 ${saved ? 'fill-current text-amber-500' : ''}`} />
                            <span className="hidden sm:inline">{saved ? 'محفوظ' : 'حفظ'}</span>
                          </button>
                        </div>

                        {/* Verified Numbers */}
                        <div className="grid grid-cols-3 gap-2 text-center p-3 rounded-2xl bg-slate-50 dark:bg-white/[0.03]">
                          <div>
                            <span className="text-sm font-black text-slate-950 dark:text-white block font-mono">
                              {c.profile?.followers ? Number(c.profile.followers).toLocaleString() : 'غير معلن'}
                            </span>
                            <span className="text-[10px] text-slate-500 font-bold">متابع</span>
                          </div>
                          <div className="border-x border-slate-200 dark:border-white/10">
                            <span className="text-sm font-black text-slate-950 dark:text-white block font-mono">
                              {c.profile?.following ? Number(c.profile.following).toLocaleString() : '-'}
                            </span>
                            <span className="text-[10px] text-slate-500 font-bold">يتابعهم</span>
                          </div>
                          <div>
                            <span className="text-sm font-black text-slate-950 dark:text-white block font-mono">
                              {c.profile?.postsCount ? Number(c.profile.postsCount).toLocaleString() : (c.topPosts?.length || '-')}
                            </span>
                            <span className="text-[10px] text-slate-500 font-bold">منشورات</span>
                          </div>
                        </div>

                        {/* Competitor Bio */}
                        {c.profile?.bio && (
                          <div className="p-3 rounded-2xl bg-purple-50/50 dark:bg-purple-950/20 border border-purple-200/60 dark:border-purple-900/30">
                            <span className="text-[10px] font-bold text-purple-800 dark:text-purple-300 block mb-0.5">البايو التعريفي:</span>
                            <p className="text-xs text-slate-800 dark:text-slate-200 font-medium italic leading-relaxed">
                              "{c.profile.bio}"
                            </p>
                          </div>
                        )}

                        {/* Viral Reels Breakdown */}
                        <div className="space-y-2.5">
                          <span className="text-[11px] font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                            <Flame className="w-3.5 h-3.5 text-rose-500" />
                            <span>الفيديوهات الأكثر انتشاراً وسر تحويلها للعملاء:</span>
                          </span>

                          <div className="space-y-2">
                            {c.topPosts?.map((p: any, pIdx: number) => {
                              const reelUrl = p.url || profileUrl;
                              return (
                                <div
                                  key={pIdx}
                                  className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[#0e1327] border border-slate-200 dark:border-white/10 space-y-2"
                                >
                                  {/* Stats & Watch Link */}
                                  <div className="flex items-center justify-between text-xs font-mono font-bold">
                                    <div className="flex items-center gap-3 text-purple-700 dark:text-purple-300">
                                      <span className="flex items-center gap-1">
                                        <Eye className="w-3.5 h-3.5" />
                                        <span>{p.views?.toLocaleString()} مشاهدة</span>
                                      </span>
                                      <span className="flex items-center gap-1 text-rose-500">
                                        <Heart className="w-3.5 h-3.5" />
                                        <span>{p.likes?.toLocaleString()}</span>
                                      </span>
                                    </div>

                                    {/* Direct Watch Link */}
                                    <a
                                      href={reelUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="px-2.5 py-1 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-black text-[10px] flex items-center gap-1 shadow-xs"
                                    >
                                      <Play className="w-2.5 h-2.5 fill-current" />
                                      <span>مشاهدة الفيديو على انستغرام ↗</span>
                                    </a>
                                  </div>

                                  {/* Reel Content Snippet */}
                                  <p className="text-xs text-slate-900 dark:text-slate-100 font-semibold line-clamp-2">
                                    "{p.caption}"
                                  </p>

                                  {/* Deep Tactical Breakdown */}
                                  <div className="pt-1.5 border-t border-slate-200/60 dark:border-white/5 grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                                    <div className="bg-amber-50 dark:bg-amber-950/30 p-2 rounded-xl border border-amber-200/50 dark:border-amber-900/30">
                                      <span className="font-bold text-amber-900 dark:text-amber-300 block text-[10px]">
                                        ⚡ الخطاف البصري والنصي:
                                      </span>
                                      <p className="text-slate-800 dark:text-slate-200 font-medium line-clamp-2 mt-0.5">
                                        {p.hookAnalysis || 'جذب الانتباه المباشر بحركة أو سؤال غير متوقع.'}
                                      </p>
                                    </div>

                                    <div className="bg-emerald-50 dark:bg-emerald-950/30 p-2 rounded-xl border border-emerald-200/50 dark:border-emerald-900/30">
                                      <span className="font-bold text-emerald-900 dark:text-emerald-300 block text-[10px]">
                                        🎯 سر تحويله لعملاء ومبيعات:
                                      </span>
                                      <p className="text-slate-800 dark:text-slate-200 font-medium line-clamp-2 mt-0.5">
                                        {p.conversionReason || 'إثارة حاجة ملحة ودعوة واضحة للطلب الفوري.'}
                                      </p>
                                    </div>
                                  </div>

                                  {/* Counter-Attack Action */}
                                  <button
                                    type="button"
                                    onClick={() => handleBridgeToScripts(`صناعة ريلز مضاد يتفوق على منافسنا @${handle} في موضوع: ${p.caption.slice(0, 50)}`)}
                                    className="w-full py-1.5 rounded-xl bg-purple-100 hover:bg-purple-200 dark:bg-purple-900/40 text-purple-950 dark:text-purple-200 font-black text-[11px] flex items-center justify-center gap-1.5 transition-all"
                                  >
                                    <Sparkles className="w-3.5 h-3.5" />
                                    <span>توليد اسكربت ريلز مضاد لهذا الفيديو في المصنع 🎬</span>
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Reverse Engineering Full Report */}
              <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#0c0f1e] border-2 border-purple-400 dark:border-purple-500/40 space-y-4 shadow-xl">
                <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-white/10">
                  <div className="flex items-center gap-2.5">
                    <Crosshair className="w-5 h-5 text-purple-600" />
                    <h3 className="text-sm sm:text-base font-black text-slate-950 dark:text-white">
                      {language === 'ar' ? 'تقرير الهندسة العكسية وخطة الهجوم التنافسي المعتمدة (SWOT & Kotler Frameworks)' : 'Competitor Reverse-Engineering Report'}
                    </h3>
                  </div>

                  <button
                    onClick={() => handleCopy(spyResult.spyReport, 'spy_rep')}
                    className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-white/10 text-xs font-bold text-slate-800 dark:text-white flex items-center gap-1.5"
                  >
                    {copiedId === 'spy_rep' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedId === 'spy_rep' ? 'تم النسخ' : 'نسخ التقرير'}</span>
                  </button>
                </div>

                <div className="text-xs sm:text-sm text-slate-950 dark:text-slate-100 leading-relaxed whitespace-pre-wrap font-sans font-bold">
                  {spyResult.spyReport}
                </div>
              </div>

              {/* Call-to-Action Bridge to Reels Script Factory */}
              <div className="p-6 rounded-3xl bg-gradient-to-r from-purple-700 via-indigo-700 to-purple-900 text-white shadow-xl space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-white/20 text-white text-[11px] font-black">
                        الخطوة التالية المباشرة
                      </span>
                      <h4 className="text-base font-black">
                        🎬 جاهز للتفوق عليهم عملياً؟ انقل الاستراتيجية فوراً لمصنع اسكربتات الريلز!
                      </h4>
                    </div>
                    <p className="text-xs text-purple-100 font-medium">
                      بناءً على نقاط ضعف المنافسين التي كشفناها، سيقوم المصنع بكتابة 3 اسكربتات كاملة جاهزة للتصوير بكامل زوايا الخطاف والتصوير والـ CTA.
                    </p>
                    {spyResult.factoryTopic && (
                      <p className="text-xs bg-black/20 p-2.5 rounded-xl text-purple-200 font-bold mt-2">
                        💡 الزاوية المقترحة: "{spyResult.factoryTopic}"
                      </p>
                    )}
                  </div>

                  <button
                    onClick={() => handleBridgeToScripts(spyResult.factoryTopic)}
                    className="px-6 py-4 rounded-2xl bg-white hover:bg-purple-50 text-purple-950 font-black text-sm shadow-2xl flex items-center justify-center gap-2 flex-shrink-0 transition-transform active:scale-95"
                  >
                    <span>الانتقال لمصنع الاسكربتات وتوليد الفيديوهات 🚀</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* 3. VIRAL REELS SCRIPTS GENERATOR (SCRIPT FACTORY)                         */}
      {/* ========================================================================= */}
      {activeSubTab === 'scripts' && (
        <div className="space-y-6">
          <form onSubmit={handleGenerateScripts} className="p-6 rounded-3xl bg-white dark:bg-[#101426] border-2 border-slate-200 dark:border-white/10 shadow-sm space-y-4">
            <div>
              <h3 className="text-sm font-black text-slate-950 dark:text-white flex items-center gap-2">
                <Film className="w-4 h-4 text-purple-600" />
                <span>{language === 'ar' ? `مصنع اسكربتات الريلز الفيروسية لـ ${company.name}` : `Viral Reels Scripts Engine`}</span>
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 font-bold mt-0.5">
                {language === 'ar'
                  ? 'توليد اسkربتات كاملة جاهزة للتصوير مبنية على أوجاع الجمهور وفجوات المنافسين ومعادلات الكورس (AIDA / PAS).'
                  : 'Produces ready-to-shoot scripts with visual hooks, voiceover lines, and direct CTAs.'}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={scriptTopic}
                onChange={(e) => setScriptTopic(e.target.value)}
                placeholder={language === 'ar' ? 'حدد الموضوع أو الزاوية التنافسية (مثال: كشف عيوب منتجات السوق وعرض الحل الحصري)...' : 'Topic or angle to highlight in reels...'}
                className="flex-1 px-4 py-3 rounded-2xl glass-input text-xs font-bold placeholder:text-slate-400"
              />

              <button
                type="submit"
                disabled={isGeneratingScripts}
                className="px-6 py-3 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-black text-xs shadow-glow-primary hover:opacity-95 disabled:opacity-40 flex items-center gap-2 flex-shrink-0"
              >
                {isGeneratingScripts ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Film className="w-4 h-4" />}
                <span>{language === 'ar' ? 'توليد 3 اسكربتات تصوير 🎬' : 'Generate Scripts'}</span>
              </button>
            </div>
          </form>

          {isGeneratingScripts && (
            <div className="p-12 text-center rounded-3xl bg-white dark:bg-[#101426] border border-purple-300 dark:border-purple-500/20 space-y-3">
              <RefreshCw className="w-8 h-8 animate-spin text-purple-600 mx-auto" />
              <h4 className="text-sm font-black text-slate-950 dark:text-white">
                {language === 'ar' ? 'جاري صياغة اسكربتات الريلز وهندسة الخطافات البصرية والنصية...' : 'Writing viral script scenes...'}
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-400 font-bold">
                {language === 'ar' ? 'تطبيق نماذج الكورس المعتمدة (PAS، الخطاف البصري، دعوة الفعل القوية)...' : 'Applying course frameworks...'}
              </p>
            </div>
          )}

          {scriptsResult && !isGeneratingScripts && (
            <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#0c0f1e] border-2 border-purple-400 dark:border-purple-500/40 space-y-4 shadow-xl">
              <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-white/10">
                <div className="flex items-center gap-2.5">
                  <Film className="w-5 h-5 text-purple-600" />
                  <h3 className="text-sm sm:text-base font-black text-slate-950 dark:text-white">
                    {language === 'ar' ? `اسكربتات الريلز الجاهزة للتصوير لـ [${company.name}]` : 'Ready-to-Shoot Reels Scripts'}
                  </h3>
                </div>

                <button
                  onClick={() => handleCopy(scriptsResult, 'scripts_rep')}
                  className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-white/10 text-xs font-bold text-slate-800 dark:text-white flex items-center gap-1.5"
                >
                  {copiedId === 'scripts_rep' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedId === 'scripts_rep' ? 'تم النسخ' : 'نسخ جميع الاسكربتات'}</span>
                </button>
              </div>

              <div className="text-xs sm:text-sm text-slate-950 dark:text-slate-100 leading-relaxed whitespace-pre-wrap font-sans font-bold">
                {scriptsResult}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
