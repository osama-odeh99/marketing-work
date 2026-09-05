'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { 
  Sparkles, 
  Layers, 
  BookOpen, 
  ArrowUpRight, 
  Briefcase,
  CheckCircle2,
  ListTodo,
  Radio,
  Search,
  Instagram,
  Facebook,
  ArrowRight,
  TrendingUp,
  Crosshair
} from 'lucide-react';
import { useClient } from '@/context/ClientContext';
import { useLanguage } from '@/context/LanguageContext';
import { TaskKanban } from '@/components/TaskKanban';

export default function DashboardPage() {
  const { activeClient } = useClient();
  const { t, dir, language } = useLanguage();
  const router = useRouter();

  const [socialSearchHandle, setSocialSearchHandle] = useState('');
  const [platform, setPlatform] = useState<'instagram' | 'facebook'>('instagram');

  const handleSocialSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!socialSearchHandle.trim()) {
      router.push('/social-radar');
      return;
    }
    const cleanHandle = socialSearchHandle.trim().replace(/^@/, '');
    router.push(`/social-radar?username=${encodeURIComponent(cleanHandle)}&platform=${platform}&auto=true`);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-fade-in pb-12">
      {/* Universal Social Search & Radar Hero Box */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-purple-900/20 via-indigo-900/10 to-transparent border-2 border-purple-300 dark:border-purple-500/30 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-2xl bg-purple-600 text-white shadow-md shadow-purple-500/30">
                <Radio className="w-6 h-6 animate-pulse" />
              </div>
              <div>
                <h2 className="text-lg sm:text-xl font-black text-slate-950 dark:text-white flex items-center gap-2">
                  <span>{language === 'ar' ? 'رادار السوشيال ميديا وتشريح المنافسين (Agent-Reach)' : 'Social Radar & Competitor Intelligence'}</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 font-mono font-black border border-emerald-500/30">
                    LIVE
                  </span>
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 font-bold mt-0.5">
                  {language === 'ar'
                    ? 'ابحث عن أي حساب إنستغرام أو فيسبوك، أو صفحة منافس، لتحليل الريلز، الخطافات، ونقاط الضعف والقوة فوراً بدون أي اشتراكات مدفوعة.'
                    : 'Scrape and audit any Instagram or Facebook profile, reverse-engineer viral reels, and spy on competitors.'}
                </p>
              </div>
            </div>

            {activeClient && (
              <button
                type="button"
                onClick={() => {
                  const defaultName = activeClient.name.toLowerCase().replace(/\s+/g, '_');
                  setSocialSearchHandle(defaultName);
                }}
                className="text-[11px] font-bold px-3 py-1.5 rounded-xl bg-purple-100 hover:bg-purple-200 dark:bg-purple-950/80 text-purple-900 dark:text-purple-300 border border-purple-300 dark:border-purple-500/30 transition-colors"
              >
                {language === 'ar' ? `🔍 فحص حساب [${activeClient.name}]` : `🔍 Audit [${activeClient.name}]`}
              </button>
            )}
          </div>

          {/* Prominent Search Bar */}
          <form onSubmit={handleSocialSearch} className="flex flex-col sm:flex-row gap-2.5 pt-1">
            <div className="flex-1 relative">
              <div className="absolute inset-y-0 start-0 ps-4 flex items-center pointer-events-none text-purple-500">
                <Search className="w-5 h-5" />
              </div>
              <input
                type="text"
                value={socialSearchHandle}
                onChange={(e) => setSocialSearchHandle(e.target.value)}
                placeholder={language === 'ar' ? 'اكتب يوزرنيم الحساب أو المنافس هنا (مثال: @peony_store أو nike)...' : 'Type username or competitor handle (e.g. @brand or sephora)...'}
                className="w-full ps-11 pe-4 py-3.5 rounded-2xl glass-input text-sm font-black text-slate-900 dark:text-white placeholder:text-slate-500 border-2 border-purple-200 dark:border-purple-500/30 shadow-inner focus:border-purple-600"
              />
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPlatform(platform === 'instagram' ? 'facebook' : 'instagram')}
                className="px-3.5 py-3.5 rounded-2xl border border-slate-300 dark:border-white/10 bg-white dark:bg-white/5 text-xs font-black flex items-center gap-1.5 hover:bg-slate-50 dark:hover:bg-white/10 transition-colors"
              >
                {platform === 'instagram' ? (
                  <>
                    <Instagram className="w-4 h-4 text-pink-500" />
                    <span>Instagram</span>
                  </>
                ) : (
                  <>
                    <Facebook className="w-4 h-4 text-blue-500" />
                    <span>Facebook</span>
                  </>
                )}
              </button>

              <button
                type="submit"
                className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-black text-xs sm:text-sm hover:from-purple-700 hover:to-indigo-700 transition-all shadow-lg shadow-purple-600/30 flex items-center justify-center gap-2 whitespace-nowrap"
              >
                <span>{language === 'ar' ? 'افحص الحساب الآن 🚀' : 'Run Live Audit 🚀'}</span>
                <ArrowRight className={`w-4 h-4 ${dir === 'rtl' ? 'rotate-180' : ''}`} />
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Top Quick Actions Grid: Fast, intuitive navigation */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Action 1: Smart Marketing Consultant */}
        <Link
          href="/consultant"
          className="p-6 rounded-3xl bg-white dark:bg-[#0e1224] border-2 border-purple-200 dark:border-purple-500/20 hover:border-purple-500 dark:hover:border-purple-400 space-y-3 group shadow-md hover:shadow-xl transition-all hover:-translate-y-0.5"
        >
          <div className="flex items-center justify-between">
            <div className="p-3 rounded-2xl bg-purple-100 dark:bg-purple-600/20 text-purple-700 dark:text-purple-400 group-hover:scale-110 transition-transform border border-purple-200 dark:border-purple-500/30">
              <Sparkles className="w-6 h-6" />
            </div>
            <span className="p-2 rounded-xl bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-300 group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">
              <ArrowUpRight className={`w-4 h-4 ${dir === 'rtl' ? 'rotate-[-90deg]' : ''}`} />
            </span>
          </div>
          <div>
            <h3 className="text-base font-black text-slate-950 dark:text-white group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">
              {language === 'ar' ? 'المستشار التسويقي الذكي' : 'AI Marketing Consultant'}
            </h3>
            <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-bold mt-1">
              {language === 'ar'
                ? 'استشارات فورية بهندسة التسعير، خفض تكلفة الاستحواذ CAC، وسيكولوجيا التحيزات.'
                : 'Direct-response consulting, pricing economics, and persuasion frameworks.'}
            </p>
          </div>
        </Link>

        {/* Action 2: Social Radar & Competitor Intelligence */}
        <Link
          href="/social-radar"
          className="p-6 rounded-3xl bg-white dark:bg-[#0e1224] border-2 border-pink-200 dark:border-pink-500/20 hover:border-pink-500 dark:hover:border-pink-400 space-y-3 group shadow-md hover:shadow-xl transition-all hover:-translate-y-0.5"
        >
          <div className="flex items-center justify-between">
            <div className="p-3 rounded-2xl bg-pink-100 dark:bg-pink-600/20 text-pink-700 dark:text-pink-400 group-hover:scale-110 transition-transform border border-pink-200 dark:border-pink-500/30">
              <Radio className="w-6 h-6" />
            </div>
            <span className="p-2 rounded-xl bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-300 group-hover:text-pink-600 dark:group-hover:text-pink-400 transition-colors">
              <ArrowUpRight className={`w-4 h-4 ${dir === 'rtl' ? 'rotate-[-90deg]' : ''}`} />
            </span>
          </div>
          <div>
            <h3 className="text-base font-black text-slate-950 dark:text-white group-hover:text-pink-600 dark:group-hover:text-pink-400 transition-colors">
              {language === 'ar' ? 'رادار السوشيال والمنافسين' : 'Social Radar & Spy'}
            </h3>
            <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-bold mt-1">
              {language === 'ar'
                ? 'تشريح ريلزات العميل، تجسس على المنافسين وصناعة اسكربتات فيديوهات فيروسية.'
                : 'Scrape Instagram/FB accounts, reverse-engineer reels, and generate viral scripts.'}
            </p>
          </div>
        </Link>

        {/* Action 3: Course & Sections Search */}
        <Link
          href="/knowledge"
          className="p-6 rounded-3xl bg-white dark:bg-[#0e1224] border-2 border-indigo-200 dark:border-indigo-500/20 hover:border-indigo-500 dark:hover:border-indigo-400 space-y-3 group shadow-md hover:shadow-xl transition-all hover:-translate-y-0.5"
        >
          <div className="flex items-center justify-between">
            <div className="p-3 rounded-2xl bg-indigo-100 dark:bg-indigo-600/20 text-indigo-700 dark:text-indigo-400 group-hover:scale-110 transition-transform border border-indigo-200 dark:border-indigo-500/30">
              <BookOpen className="w-6 h-6" />
            </div>
            <span className="p-2 rounded-xl bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-300 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
              <ArrowUpRight className={`w-4 h-4 ${dir === 'rtl' ? 'rotate-[-90deg]' : ''}`} />
            </span>
          </div>
          <div>
            <h3 className="text-base font-black text-slate-950 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
              {language === 'ar' ? 'قاعدة المعرفة والـ 51 قسماً' : '51 Sections & Knowledge'}
            </h3>
            <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-bold mt-1">
              {language === 'ar'
                ? 'تصفح كل قسم من S01 إلى S51، اسأل الذكاء الاصطناعي عن أي درس، وابحث في 1,755 قطعة معرفية.'
                : 'Explore all 51 sections, ask about any lecture, and semantic search 1,755 chunks.'}
            </p>
          </div>
        </Link>

        {/* Action 4: Companies Hub */}
        <Link
          href="/companies"
          className="p-6 rounded-3xl bg-white dark:bg-[#0e1224] border-2 border-cyan-200 dark:border-cyan-500/20 hover:border-cyan-500 dark:hover:border-cyan-400 space-y-3 group shadow-md hover:shadow-xl transition-all hover:-translate-y-0.5"
        >
          <div className="flex items-center justify-between">
            <div className="p-3 rounded-2xl bg-cyan-100 dark:bg-cyan-600/20 text-cyan-700 dark:text-cyan-400 group-hover:scale-110 transition-transform border border-cyan-200 dark:border-cyan-500/30">
              <Briefcase className="w-6 h-6" />
            </div>
            <span className="p-2 rounded-xl bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-300 group-hover:text-cyan-600 dark:group-hover:text-cyan-400 transition-colors">
              <ArrowUpRight className={`w-4 h-4 ${dir === 'rtl' ? 'rotate-[-90deg]' : ''}`} />
            </span>
          </div>
          <div>
            <h3 className="text-base font-black text-slate-950 dark:text-white group-hover:text-cyan-600 dark:group-hover:text-cyan-400 transition-colors">
              {language === 'ar' ? 'الشركات التي أعمل معها' : 'Client Companies'}
            </h3>
            <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-bold mt-1">
              {language === 'ar'
                ? 'إدارة كافة الشركات والمشاريع، بناء خطة مخصصة لكل براند، وتحديد زوايا المحتوى والنشر.'
                : 'Manage all business workspaces, build custom strategies, and plan company content.'}
            </p>
          </div>
        </Link>
      </div>

      {/* Embedded Smart Task Kanban */}
      <div className="space-y-4 pt-2">
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/10 pb-3">
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-xl bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300">
              <ListTodo className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-base font-black text-slate-950 dark:text-white">
                {t('smart_action_items')}
              </h2>
              <p className="text-xs text-slate-700 dark:text-slate-400 font-bold">
                {t('synced_with_pocketbase')}
              </p>
            </div>
          </div>

          {activeClient && (
            <span className="text-xs font-bold px-3 py-1 rounded-xl bg-purple-100 dark:bg-purple-950 text-purple-950 dark:text-purple-200 border border-purple-300 dark:border-purple-500/30">
              {language === 'ar' ? `المشروع الحالي: ${activeClient.name}` : `Active: ${activeClient.name}`}
            </span>
          )}
        </div>

        <TaskKanban />
      </div>
    </div>
  );
}
