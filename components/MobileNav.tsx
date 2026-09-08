'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  Compass, 
  Sparkles, 
  Video, 
  BookOpen,
  Layers,
  Calendar,
  Dna,
  Briefcase,
  Radio,
  X
} from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { useClient } from '@/context/ClientContext';

export function MobileBottomNav() {
  const pathname = usePathname();
  const { t, language } = useLanguage();

  const navItems = [
    {
      label: language === 'ar' ? 'الرئيسية' : 'Home',
      href: '/',
      icon: LayoutDashboard
    },
    {
      label: language === 'ar' ? 'الاستراتيجية' : 'Strategy',
      href: '/strategy',
      icon: Compass
    },
    {
      label: language === 'ar' ? 'المستشار' : 'AI Consultant',
      href: '/consultant',
      icon: Sparkles
    },
    {
      label: language === 'ar' ? 'التقويم' : 'Calendar',
      href: '/calendar',
      icon: Calendar,
      badge: '21d'
    },
    {
      label: language === 'ar' ? 'المعرفة' : 'Knowledge',
      href: '/knowledge',
      icon: BookOpen
    }
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 md:hidden bg-white/95 dark:bg-[#090c18]/95 backdrop-blur-xl border-t border-slate-200 dark:border-white/10 px-2 py-1.5 shadow-2xl flex items-center justify-around print:hidden">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition-all relative ${
              isActive
                ? 'text-purple-600 dark:text-purple-400 font-black'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white font-bold'
            }`}
          >
            <div className={`p-1 rounded-lg transition-transform ${isActive ? 'scale-110 bg-purple-100 dark:bg-purple-600/20' : ''}`}>
              <Icon className="w-5 h-5" />
            </div>
            <span className="text-[10px] leading-tight mt-0.5">{item.label}</span>
            {item.badge && !isActive && (
              <span className="absolute -top-1 right-1 w-2 h-2 rounded-full bg-pink-500 ring-2 ring-white dark:ring-[#090c18]" />
            )}
          </Link>
        );
      })}
    </nav>
  );
}

export function MobileDrawer({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const pathname = usePathname();
  const { t, language, dir } = useLanguage();
  const { activeClient } = useClient();

  if (!isOpen) return null;

  const allNavItems = [
    { label: t('nav_dashboard'), href: '/', icon: LayoutDashboard },
    { label: t('nav_strategy'), href: '/strategy', icon: Compass, badge: 'AI' },
    { label: language === 'ar' ? 'الشركات التي أعمل معها' : 'Client Companies', href: '/companies', icon: Briefcase },
    { label: language === 'ar' ? 'رادار السوشيال والمنافسين' : 'Social Radar & Spy', href: '/social-radar', icon: Radio, badge: 'Agent-Reach' },
    { label: t('nav_consultant'), href: '/consultant', icon: Sparkles, badge: 'Economics' },
    { label: t('nav_calendar'), href: '/calendar', icon: Calendar, badge: '21d' },
    { label: t('nav_brand_dna'), href: '/brand-dna', icon: Dna },
    { label: t('nav_knowledge'), href: '/knowledge', icon: BookOpen, badge: '1,755' }
  ];

  return (
    <div className="fixed inset-0 z-50 md:hidden bg-black/70 backdrop-blur-sm flex justify-start animate-fade-in">
      <div 
        className={`w-4/5 max-w-xs h-full bg-white dark:bg-[#0c0f1e] border-e border-slate-200 dark:border-white/10 p-5 flex flex-col justify-between shadow-2xl animate-slide-in`}
      >
        <div className="space-y-6">
          {/* Header with Close button */}
          <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-white/10">
            <div className="flex items-center gap-2.5">
              <span className="p-2 rounded-xl bg-purple-100 dark:bg-purple-500/20 text-purple-600">
                <Sparkles className="w-5 h-5" />
              </span>
              <div>
                <h2 className="text-sm font-black text-slate-950 dark:text-white leading-none">
                  {t('app_name')}
                </h2>
                <span className="text-[9px] font-mono font-bold text-slate-500">
                  {t('app_subtitle')}
                </span>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-300 hover:bg-slate-200"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Active Workspace badge */}
          {activeClient && (
            <div className="p-3 rounded-2xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10 flex items-center gap-2.5">
              <span 
                className="w-3 h-3 rounded-full flex-shrink-0"
                style={{ backgroundColor: activeClient.primary_color || '#a855f7' }}
              />
              <div className="overflow-hidden">
                <span className="text-[10px] font-mono text-slate-500 font-bold block">
                  {language === 'ar' ? 'مساحة العمل النشطة' : 'Active Workspace'}
                </span>
                <span className="text-xs font-black text-slate-950 dark:text-white truncate block">
                  {activeClient.name}
                </span>
              </div>
            </div>
          )}

          {/* Navigation Links */}
          <nav className="space-y-1.5 overflow-y-auto max-h-[60vh]">
            {allNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onClose}
                  className={`flex items-center justify-between px-3.5 py-3 rounded-xl text-xs font-bold transition-all ${
                    isActive
                      ? 'bg-purple-600 text-white shadow-md'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </div>
                  {item.badge && (
                    <span className={`text-[9px] font-mono px-2 py-0.5 rounded-md ${
                      isActive 
                        ? 'bg-white/20 text-white' 
                        : 'bg-purple-100 dark:bg-purple-600/20 text-purple-900 dark:text-purple-300 font-bold'
                    }`}>
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Footer info */}
        <div className="pt-4 border-t border-slate-200 dark:border-white/10 text-[10px] text-slate-500 text-center font-bold">
          AI Marketing OS • 1,796 Course Vectors
        </div>
      </div>

      {/* Click outside backdrop to close */}
      <div className="flex-1" onClick={onClose} />
    </div>
  );
}
