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
      <header className="h-16 border-b transition-colors duration-200 sticky top-0 z-[100] px-3 sm:px-6 flex items-center justify-between bg-white/95 dark:bg-[#090a0f]/90 border-slate-200 dark:border-white/5 backdrop-blur-md">
        {/* Left Side: Mobile Menu Button + Client Workspace Selector */}
        <div className="flex items-center gap-2 sm:gap-4 relative z-[110]">
          {/* Hamburger button for Mobile */}
          <button
            onClick={() => setMobileDrawerOpen(true)}
            className="md:hidden p-2 rounded-xl bg-slate-100 dark:bg-white/[0.04] border border-slate-300 dark:border-white/10 text-slate-800 dark:text-slate-200 hover:bg-slate-200"
            title="القائمة"
          >
            <Menu className="w-4 h-4" />
          </button>

          <div className="relative">
            <button
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="flex items-center gap-2 sm:gap-3 px-2.5 sm:px-3.5 py-2 rounded-xl border transition-all text-xs font-bold bg-slate-100 dark:bg-white/[0.04] border-slate-300 dark:border-white/10 text-slate-950 dark:text-white hover:border-purple-500/50 shadow-sm"
            >
              <span 
                className="w-2.5 sm:w-3 h-2.5 sm:h-3 rounded-full flex-shrink-0 shadow-sm"
                style={{ backgroundColor: activeClient?.primary_color || '#a855f7' }}
              />
              <span className="truncate max-w-[110px] sm:max-w-[200px] font-black text-[11px] sm:text-xs">
                {activeClient?.name || t('select_client')}
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-600 dark:text-slate-400 flex-shrink-0" />
            </button>

            {/* Dropdown Menu */}
            {dropdownOpen && (
              <>
                <div 
                  className="fixed inset-0 z-[115]" 
                  onClick={() => setDropdownOpen(false)} 
                />
                <div className={`absolute top-full mt-2 w-72 sm:w-80 rounded-2xl shadow-2xl p-2 z-[120] animate-fade-in border transition-all ${
                  dir === 'rtl' ? 'right-0' : 'left-0'
                } bg-white dark:bg-[#12141c] border-slate-300 dark:border-white/15 text-slate-950 dark:text-slate-100`}>
                <div className="px-3 py-1.5 text-[10px] font-mono font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center justify-between">
                  <span>{t('workspaces')} ({clients.length})</span>
                </div>
                <div className="space-y-1 max-h-64 overflow-y-auto">
                  {clients.map((c) => (
                    <div
                      key={c.id}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold transition-colors group ${
                        activeClient?.id === c.id 
                          ? 'bg-purple-100 dark:bg-purple-600/20 text-purple-950 dark:text-purple-300' 
                          : 'text-slate-800 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5'
                      }`}
                    >
                      <button
                        onClick={() => {
                          setActiveClient(c);
                          setDropdownOpen(false);
                        }}
                        className="flex items-center gap-2.5 overflow-hidden flex-1 text-start"
                      >
                        <span 
                          className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                          style={{ backgroundColor: c.primary_color || '#a855f7' }}
                        />
                        <span className="truncate max-w-[150px] sm:max-w-[170px]">{c.name || 'مساحة عمل'}</span>
                        {activeClient?.id === c.id && <Check className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400 flex-shrink-0" />}
                      </button>

                      {/* Delete Workspace Button */}
                      {clients.length > 1 && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setClientToDelete(c);
                            setDropdownOpen(false);
                          }}
                          title={language === 'ar' ? `حذف مساحة ${c.name}` : `Delete ${c.name}`}
                          className="p-1 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-950/40 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
                <div className="border-t border-slate-200 dark:border-white/5 mt-2 pt-2">
                  <Link
                    href="/new-client"
                    onClick={() => setDropdownOpen(false)}
                    className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-xs font-black text-white bg-gradient-to-r from-purple-600 to-indigo-600 hover:opacity-95 transition-opacity shadow-sm"
                  >
                    <Plus className="w-4 h-4" />
                    <span>{t('add_new_workspace')}</span>
                  </Link>
                </div>
              </div>
            </>
          )}
        </div>

          {/* Industry Badge */}
          {activeClient && (
            <div className="hidden lg:flex items-center gap-2 text-xs bg-slate-100 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 px-3 py-1.5 rounded-lg text-slate-700 dark:text-slate-300 font-bold">
              <span className="text-slate-500 font-mono">{t('industry')}:</span>
              <span className="font-black text-slate-950 dark:text-white">{activeClient.industry || 'Marketing'}</span>
            </div>
          )}
        </div>

        {/* Right Side: Language, Theme Toggles & Quick Links */}
        <div className="flex items-center gap-1.5 sm:gap-2.5">
          {/* Language Toggle */}
          <button
            onClick={toggleLanguage}
            title={language === 'ar' ? 'Switch to English' : 'التحويل إلى العربية'}
            className="flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1.5 rounded-xl border text-[11px] sm:text-xs font-bold transition-all bg-slate-100 dark:bg-white/[0.04] border-slate-300 dark:border-white/10 text-slate-950 dark:text-slate-200 hover:border-purple-500/50 shadow-sm"
          >
            <Languages className="w-3.5 h-3.5 text-purple-700 dark:text-purple-400" />
            <span>{language === 'ar' ? 'EN' : 'العربية'}</span>
          </button>

          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            title={theme === 'dark' ? t('light_mode') : t('dark_mode')}
            className="p-1.5 sm:p-2 rounded-xl border transition-all bg-slate-100 dark:bg-white/[0.04] border-slate-300 dark:border-white/10 text-slate-950 dark:text-slate-200 hover:border-amber-500/50 shadow-sm"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-purple-700" />
            )}
          </button>

          <div className="h-5 w-[1px] bg-slate-300 dark:bg-white/10 mx-1 hidden sm:block" />

          {/* Desktop Quick Links */}
          <Link
            href="/reels"
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition-all bg-slate-100 dark:bg-white/[0.03] border-slate-300 dark:border-white/5 text-pink-700 dark:text-pink-400 hover:text-pink-600"
          >
            <Video className="w-3.5 h-3.5 text-pink-600 dark:text-pink-400" />
            <span>{language === 'ar' ? 'ريلز 7ث' : '7s Reels'}</span>
          </Link>
          <Link
            href="/knowledge"
            className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition-all bg-slate-100 dark:bg-white/[0.03] border-slate-300 dark:border-white/5 text-slate-800 dark:text-slate-300 hover:text-purple-600"
          >
            <Search className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
            <span>{t('search_course_db')}</span>
          </Link>
          <Link
            href="/carousel"
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition-all bg-slate-100 dark:bg-white/[0.03] border-slate-300 dark:border-white/5 text-slate-800 dark:text-slate-300 hover:text-purple-600"
          >
            <Layers className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
            <span>{t('create_carousel')}</span>
          </Link>
          <Link
            href="/consultant"
            className="hidden xs:flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-bold text-[11px] sm:text-xs shadow-glow-primary hover:opacity-95 transition-opacity"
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
