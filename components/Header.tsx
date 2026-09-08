'use client';

import React, { useState } from 'react';
import { 
  ChevronDown, 
  Plus, 
  Sparkles, 
  Check, 
  Layers, 
  Search, 
  Sun, 
  Moon, 
  Languages,
  Trash2,
  AlertTriangle,
  RefreshCw,
  Video,
  Menu
} from 'lucide-react';
import { useClient, ClientRecord } from '@/context/ClientContext';
import { useLanguage } from '@/context/LanguageContext';
import { useTheme } from '@/context/ThemeContext';
import { MobileDrawer } from '@/components/MobileNav';
import Link from 'next/link';

export function Header() {
  const { clients, activeClient, setActiveClient, deleteClient } = useClient();
  const { language, toggleLanguage, t, dir } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [clientToDelete, setClientToDelete] = useState<ClientRecord | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const handleDeleteConfirm = async () => {
    if (!clientToDelete || isDeleting) return;
    setIsDeleting(true);
    try {
      await deleteClient(clientToDelete.id);
      setClientToDelete(null);
    } catch (err) {
      console.error('Delete error:', err);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      <header className="h-16 border-b transition-colors duration-200 sticky top-0 z-40 px-4 sm:px-6 flex items-center justify-between bg-white/95 dark:bg-[#090a0f]/90 border-slate-200 dark:border-white/5 backdrop-blur-md print:hidden">
        {/* Left Side: Mobile Menu Button + Active Workspace Quick Pill */}
        <div className="flex items-center gap-3">
          {/* Hamburger button for Mobile */}
          <button
            onClick={() => setMobileDrawerOpen(true)}
            className="md:hidden p-2 rounded-xl bg-slate-100 dark:bg-white/[0.04] border border-slate-300 dark:border-white/10 text-slate-800 dark:text-slate-200 hover:bg-slate-200"
            title="القائمة"
          >
            <Menu className="w-5 h-5" />
          </button>


        </div>

        {/* Right Side: Language, Theme Toggles & Core Actions */}
        <div className="flex items-center gap-2">
          {/* Language Toggle */}
          <button
            onClick={toggleLanguage}
            title={language === 'ar' ? 'Switch to English' : 'التحويل إلى العربية'}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition-all bg-slate-100 dark:bg-white/[0.04] border-slate-300 dark:border-white/10 text-slate-950 dark:text-slate-200 hover:border-purple-500/50 shadow-sm"
          >
            <Languages className="w-3.5 h-3.5 text-purple-700 dark:text-purple-400" />
            <span>{language === 'ar' ? 'EN' : 'العربية'}</span>
          </button>

          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            title={theme === 'dark' ? t('light_mode') : t('dark_mode')}
            className="p-2 rounded-xl border transition-all bg-slate-100 dark:bg-white/[0.04] border-slate-300 dark:border-white/10 text-slate-950 dark:text-slate-200 hover:border-amber-500/50 shadow-sm"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-purple-700" />
            )}
          </button>

          <div className="h-5 w-[1px] bg-slate-300 dark:bg-white/10 mx-1 hidden sm:block" />

          {/* Clean Core Actions */}
          <Link
            href="/knowledge"
            className="hidden sm:flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border text-xs font-bold transition-all bg-slate-100 dark:bg-white/[0.03] border-slate-300 dark:border-white/5 text-slate-900 dark:text-slate-200 hover:border-purple-500/40 hover:text-purple-600"
          >
            <Search className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
            <span>{t('search_course_db')}</span>
          </Link>

          <Link
            href="/consultant"
            className="flex items-center gap-1.5 sm:gap-2 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-black text-xs shadow-glow-primary hover:opacity-95 transition-opacity"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{t('ask_consultant')}</span>
          </Link>
        </div>
      </header>

      {/* Mobile Drawer */}
      <MobileDrawer isOpen={mobileDrawerOpen} onClose={() => setMobileDrawerOpen(false)} />

      {/* Delete Confirmation Modal */}
      {clientToDelete && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-md w-full rounded-3xl bg-white dark:bg-[#0e1224] border-2 border-rose-400 dark:border-rose-500/40 p-6 sm:p-8 space-y-6 shadow-2xl animate-fade-in">
            <div className="flex items-center gap-3 text-rose-600 dark:text-rose-400">
              <span className="p-3 rounded-2xl bg-rose-100 dark:bg-rose-950/60 border border-rose-300 dark:border-rose-500/40">
                <AlertTriangle className="w-6 h-6" />
              </span>
              <div>
                <h3 className="text-base font-black text-slate-950 dark:text-white">
                  {language === 'ar' ? 'تأكيد حذف مساحة العمل' : 'Delete Workspace Confirmation'}
                </h3>
                <span className="text-xs font-mono text-rose-600 font-bold">{clientToDelete.name}</span>
              </div>
            </div>

            <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-bold">
              {language === 'ar'
                ? `هل أنت متأكد من حذف مساحة [${clientToDelete.name}] نهائياً؟ سيتم مسح الخطة الاستراتيجية وجميع المحادثات والمهام المرتبطة بها من قاعدة البيانات.`
                : `Are you sure you want to permanently delete workspace [${clientToDelete.name}]? All associated marketing strategies, chats, and tasks will be erased.`}
            </p>

            <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-200 dark:border-white/10">
              <button
                onClick={() => setClientToDelete(null)}
                disabled={isDeleting}
                className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-white/10 dark:hover:bg-white/20 text-slate-800 dark:text-slate-200 font-black text-xs transition-colors"
              >
                {language === 'ar' ? 'إلغاء' : 'Cancel'}
              </button>
              <button
                onClick={handleDeleteConfirm}
                disabled={isDeleting}
                className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-black text-xs flex items-center gap-2 shadow-md transition-colors"
              >
                {isDeleting ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                <span>{language === 'ar' ? 'نعم، حذف مساحة العمل نهائياً' : 'Confirm Delete'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
