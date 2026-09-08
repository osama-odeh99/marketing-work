'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  Compass, 
  Sparkles, 
  Calendar, 
  Dna, 
  BookOpen, 
  Plus,
  Briefcase,
  ChevronDown,
  Radio
} from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { useClient } from '@/context/ClientContext';
import { useTheme } from '@/context/ThemeContext';
import { WorkspaceSpecialistModal } from '@/components/WorkspaceSpecialistModal';

export function Sidebar() {
  const pathname = usePathname();
  const { t, language } = useLanguage();
  const { clients, activeClient } = useClient();
  const { theme } = useTheme();

  const [isWorkspaceModalOpen, setIsWorkspaceModalOpen] = React.useState(false);
  const [workspaceModalTab, setWorkspaceModalTab] = React.useState<'switcher' | 'create' | 'chat'>('switcher');

  const navItems = [
    {
      label: t('nav_dashboard'),
      href: '/',
      icon: LayoutDashboard,
      badge: null
    },
    {
      label: t('nav_strategy'),
      href: '/strategy',
      icon: Compass,
      badge: 'AI'
    },
    {
      label: language === 'ar' ? 'الشركات التي أعمل معها' : 'Client Companies',
      href: '/companies',
      icon: Briefcase,
      badge: `${clients.length}`
    },
    {
      label: language === 'ar' ? 'رادار السوشيال والمنافسين' : 'Social Radar & Spy',
      href: '/social-radar',
      icon: Radio,
      badge: 'Agent-Reach'
    },
    {
      label: t('nav_consultant'),
      href: '/consultant',
      icon: Sparkles,
      badge: 'Economics'
    },
    {
      label: t('nav_calendar'),
      href: '/calendar',
      icon: Calendar,
      badge: '21d'
    },
    {
      label: t('nav_brand_dna'),
      href: '/brand-dna',
      icon: Dna,
      badge: null
    },
    {
      label: t('nav_knowledge'),
      href: '/knowledge',
      icon: BookOpen,
      badge: '1,755'
    }
  ];

  return (
    <>
      <aside className="hidden md:flex w-64 border-e flex-shrink-0 flex-col justify-between transition-colors duration-200 select-none bg-white dark:bg-[#090a0f] border-slate-200 dark:border-white/5 print:hidden">
        {/* Top Branding & Navigation */}
        <div className="p-4 space-y-4">
          {/* App Logo */}
          <Link href="/" className="flex items-center gap-3 px-2 py-1 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-purple-600 via-indigo-600 to-cyan-400 p-[1.5px] shadow-glow-primary">
              <div className="w-full h-full rounded-[10px] bg-white dark:bg-[#090a0f] flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-purple-600 dark:text-purple-400" />
              </div>
            </div>
            <div>
              <div className="font-black text-sm text-slate-950 dark:text-white tracking-tight leading-none group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">
                {t('app_name')}
              </div>
              <span className="text-[10px] font-mono font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                {t('app_subtitle')}
              </span>
            </div>
          </Link>

          {/* Interactive Workspace Hub Selector on Sidebar */}
          <div className="p-3 rounded-2xl border-2 transition-all bg-purple-50/80 dark:bg-white/[0.03] border-purple-200 dark:border-white/10 shadow-sm hover:border-purple-400 dark:hover:border-purple-500/40">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[10px] font-mono uppercase text-purple-900 dark:text-purple-300 font-extrabold flex items-center gap-1.5">
                <Briefcase className="w-3 h-3 text-purple-600 dark:text-purple-400" />
                <span>{t('active_workspace')}</span>
              </span>
              <span 
                className="w-2.5 h-2.5 rounded-full shadow-sm"
                style={{ backgroundColor: activeClient?.primary_color || '#a855f7' }}
              />
            </div>

            <button
              onClick={() => {
                setWorkspaceModalTab('switcher');
                setIsWorkspaceModalOpen(true);
              }}
              className="w-full text-start flex items-center justify-between group py-1"
            >
              <div className="truncate flex-1">
                <div className="text-xs font-black text-slate-950 dark:text-white truncate group-hover:text-purple-600 dark:group-hover:text-purple-300 transition-colors">
                  {activeClient?.name || 'اختر مساحة'}
                </div>
                <div className="text-[10px] text-slate-600 dark:text-slate-400 font-bold truncate">
                  {activeClient?.industry || 'تسويق عام'}
                </div>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-500 group-hover:text-purple-600 flex-shrink-0 ms-1" />
            </button>

            {/* Quick action buttons on workspace card */}
            <div className="mt-2 pt-2 border-t border-purple-200/60 dark:border-white/5 flex items-center justify-between text-[11px] font-black">
              <button
                onClick={() => {
                  setWorkspaceModalTab('chat');
                  setIsWorkspaceModalOpen(true);
                }}
                className="text-purple-700 dark:text-purple-400 hover:underline flex items-center gap-1"
              >
                <Sparkles className="w-3 h-3" />
                <span>خبير البزنس</span>
              </button>
              <button
                onClick={() => {
                  setWorkspaceModalTab('create');
                  setIsWorkspaceModalOpen(true);
                }}
                className="text-slate-600 dark:text-slate-400 hover:text-purple-600 dark:hover:text-purple-300 flex items-center gap-0.5 font-bold"
              >
                <Plus className="w-3 h-3" />
                <span>جديدة</span>
              </button>
            </div>
          </div>

          {/* Navigation Items */}
          <nav className="space-y-1">
            {navItems.map((item) => {
              const isActive = pathname === item.href;
              const Icon = item.icon;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                    isActive
                      ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-glow-primary'
                      : 'text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-600 dark:text-slate-400'}`} />
                    <span>{item.label}</span>
                  </div>

                  {item.badge && (
                    <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded-md font-bold ${
                      isActive 
                        ? 'bg-black/30 text-white' 
                        : 'bg-slate-200 dark:bg-white/10 text-slate-800 dark:text-slate-300'
                    }`}>
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom Infrastructure Status */}
        <div className="p-4 border-t border-slate-200 dark:border-white/5 space-y-3">
          <button
            onClick={() => {
              setWorkspaceModalTab('create');
              setIsWorkspaceModalOpen(true);
            }}
            className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-xs font-extrabold text-purple-900 dark:text-purple-300 bg-purple-100 hover:bg-purple-200 dark:bg-purple-600/20 dark:hover:bg-purple-600/30 transition-all border border-purple-300 dark:border-purple-500/30 shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>{t('add_new_workspace')}</span>
          </button>

          <div className="p-3 rounded-xl bg-slate-100 dark:bg-black/40 border border-slate-200 dark:border-white/5 space-y-1.5 text-[10px] font-mono">
            <div className="flex items-center justify-between text-slate-700 dark:text-slate-300 font-bold">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                {language === 'ar' ? 'البيانات المعتمدة' : 'Verified Data'}
              </span>
              <span className="text-emerald-600 dark:text-emerald-400 font-extrabold">{language === 'ar' ? '51 قسماً' : '51 Sections'}</span>
            </div>
            <div className="flex justify-between text-slate-600 dark:text-slate-400 text-[9px] pt-1 border-t border-slate-200 dark:border-white/5 font-semibold">
              <span>Qdrant: 1,755</span>
              <span>PocketBase: 1,755</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Workspace Specialist Modal */}
      <WorkspaceSpecialistModal
        isOpen={isWorkspaceModalOpen}
        onClose={() => setIsWorkspaceModalOpen(false)}
        initialTab={workspaceModalTab}
      />
    </>
  );
}
