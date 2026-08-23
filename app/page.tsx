'use client';

import React from 'react';
import Link from 'next/link';
import { 
  Sparkles, 
  Layers, 
  CalendarDays, 
  BookOpen, 
  Dna, 
  ArrowUpRight, 
  Zap,
  Flame
} from 'lucide-react';
import { useClient } from '@/context/ClientContext';
import { useLanguage } from '@/context/LanguageContext';
import { TaskKanban } from '@/components/TaskKanban';

export default function DashboardPage() {
  const { activeClient } = useClient();
  const { t, dir } = useLanguage();

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-fade-in">
      {/* Top Welcome Banner */}
      <div className="p-8 rounded-3xl glass-panel relative overflow-hidden">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-gradient-to-bl from-purple-600/20 via-cyan-600/10 to-transparent rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-300 text-xs font-mono font-semibold">
              <Zap className="w-3.5 h-3.5 fill-purple-400 text-purple-400" />
              <span>{t('production_ai')}</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
              {t('welcome_back')} <span className="gradient-text-primary">{activeClient?.name || 'Workspace'}</span>
            </h1>
            <p className="text-xs text-slate-400 max-w-2xl leading-relaxed">
              {t('dashboard_subheading')}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/consultant"
              className="px-5 py-3 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-bold text-xs shadow-glow-primary hover:opacity-95 transition-all flex items-center gap-2 flex-shrink-0"
            >
              <Sparkles className="w-4 h-4" />
              <span>{t('launch_consultant')}</span>
            </Link>
          </div>
        </div>
      </div>

      {/* 4 Metric Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1 */}
        <div className="p-5 rounded-3xl glass-panel space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono text-slate-400 uppercase">{t('metric_knowledge_base')}</span>
            <div className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400">
              <BookOpen className="w-4 h-4" />
            </div>
          </div>
          <div>
            <span className="text-2xl font-extrabold text-white">1,796</span>
            <span className="text-xs text-slate-400 ms-1.5 font-mono">{t('metric_chunks')}</span>
          </div>
          <p className="text-[11px] text-cyan-300 font-medium">Qdrant Vector DB (3072-dim)</p>
        </div>

        {/* Metric 2 */}
        <div className="p-5 rounded-3xl glass-panel space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono text-slate-400 uppercase">{t('metric_frameworks')}</span>
            <div className="p-2 rounded-xl bg-purple-500/10 text-purple-400">
              <Flame className="w-4 h-4" />
            </div>
          </div>
          <div>
            <span className="text-2xl font-extrabold text-white">189</span>
            <span className="text-xs text-slate-400 ms-1.5 font-mono">{t('metric_formulas')}</span>
          </div>
          <p className="text-[11px] text-purple-300 font-medium">AIDA, PAS, PASE, Funnels</p>
        </div>

        {/* Metric 3 */}
        <div className="p-5 rounded-3xl glass-panel space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono text-slate-400 uppercase">{t('metric_brand_workspace')}</span>
            <div className="p-2 rounded-xl bg-pink-500/10 text-pink-400">
              <Dna className="w-4 h-4" />
            </div>
          </div>
          <div>
            <span className="text-base font-bold text-white truncate block">{activeClient?.name}</span>
            <span className="text-[11px] text-slate-400 truncate block">{activeClient?.industry}</span>
          </div>
          <p className="text-[11px] text-pink-300 font-medium">{t('metric_auto_prompt')}</p>
        </div>

        {/* Metric 4 */}
        <div className="p-5 rounded-3xl glass-panel space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono text-slate-400 uppercase">{t('metric_seasonal_alert')}</span>
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400">
              <CalendarDays className="w-4 h-4" />
            </div>
          </div>
          <div>
            <span className="text-sm font-bold text-white block">White Friday / Cyber Week</span>
            <span className="text-[11px] text-amber-400 font-mono font-semibold">{t('metric_warning_ready')}</span>
          </div>
          <p className="text-[11px] text-slate-400 font-medium">{t('metric_arab_global')}</p>
        </div>
      </div>

      {/* Quick Launch Action Tiles */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <Link
          href="/consultant"
          className="p-6 rounded-3xl glass-panel glass-panel-hover border-white/5 space-y-3 group"
        >
          <div className="flex items-center justify-between">
            <div className="p-3 rounded-2xl bg-purple-500/10 text-purple-400 group-hover:scale-110 transition-transform">
              <Sparkles className="w-6 h-6" />
            </div>
            <ArrowUpRight className={`w-4 h-4 text-slate-500 group-hover:text-purple-400 transition-colors ${
              dir === 'rtl' ? 'rotate-[-90deg]' : ''
            }`} />
          </div>
          <h3 className="text-sm font-bold text-white group-hover:text-purple-300 transition-colors">
            {t('quick_consultant_title')}
          </h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            {t('quick_consultant_desc')}
          </p>
        </Link>

        <Link
          href="/carousel"
          className="p-6 rounded-3xl glass-panel glass-panel-hover border-white/5 space-y-3 group"
        >
          <div className="flex items-center justify-between">
            <div className="p-3 rounded-2xl bg-pink-500/10 text-pink-400 group-hover:scale-110 transition-transform">
              <Layers className="w-6 h-6" />
            </div>
            <ArrowUpRight className={`w-4 h-4 text-slate-500 group-hover:text-pink-400 transition-colors ${
              dir === 'rtl' ? 'rotate-[-90deg]' : ''
            }`} />
          </div>
          <h3 className="text-sm font-bold text-white group-hover:text-pink-300 transition-colors">
            {t('quick_carousel_title')}
          </h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            {t('quick_carousel_desc')}
          </p>
        </Link>

        <Link
          href="/knowledge"
          className="p-6 rounded-3xl glass-panel glass-panel-hover border-white/5 space-y-3 group"
        >
          <div className="flex items-center justify-between">
            <div className="p-3 rounded-2xl bg-cyan-500/10 text-cyan-400 group-hover:scale-110 transition-transform">
              <BookOpen className="w-6 h-6" />
            </div>
            <ArrowUpRight className={`w-4 h-4 text-slate-500 group-hover:text-cyan-400 transition-colors ${
              dir === 'rtl' ? 'rotate-[-90deg]' : ''
            }`} />
          </div>
          <h3 className="text-sm font-bold text-white group-hover:text-cyan-300 transition-colors">
            {t('quick_knowledge_title')}
          </h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            {t('quick_knowledge_desc')}
          </p>
        </Link>
      </div>

      {/* Embedded Smart Task Kanban */}
      <div className="space-y-4 pt-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-white">{t('smart_action_items')}</h2>
            <p className="text-xs text-slate-400">{t('synced_with_pocketbase')}</p>
          </div>
        </div>
        <TaskKanban />
      </div>
    </div>
  );
}
