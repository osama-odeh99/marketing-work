'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Dna, 
  Sparkles, 
  Bot, 
  Edit3, 
  ArrowLeft, 
  Check, 
  RefreshCw, 
  Target, 
  Palette, 
  MessageSquare, 
  ShieldAlert,
  ArrowRight,
  Globe
} from 'lucide-react';
import { useClient } from '@/context/ClientContext';
import { useLanguage } from '@/context/LanguageContext';
import confetti from 'canvas-confetti';
import Link from 'next/link';

export default function NewClientPage() {
  const router = useRouter();
  const { createClient } = useClient();
  const { language, dir, t } = useLanguage();

  const [activeTab, setActiveTab] = useState<'ai' | 'manual'>('ai');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // AI Co-Pilot Input
  const [aiInput, setAiInput] = useState({
    businessDescription: '',
    country: '',
    priceRange: '',
    targetGoal: ''
  });

  // Client Data Form
  const [clientForm, setClientForm] = useState({
    name: '',
    industry: '',
    target_audience: '',
    brand_voice: 'Direct-Response, Conversational, High-Impact',
    usp: '',
    primary_color: '#a855f7',
    secondary_color: '#06b6d4',
    website_url: '',
    custom_prompt_rules: ''
  });

  const handleGenerateAI = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiInput.businessDescription.trim() || isGenerating) return;

    setIsGenerating(true);
    try {
      const res = await fetch('/api/clients/generate-brand', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          businessDescription: aiInput.businessDescription,
          country: aiInput.country,
          priceRange: aiInput.priceRange,
          targetGoal: aiInput.targetGoal,
          language
        })
      });

      if (res.ok) {
        const data = await res.json();
        setClientForm({
          name: data.name || '',
          industry: data.industry || '',
          target_audience: data.target_audience || '',
          brand_voice: data.brand_voice || '',
          usp: data.usp || '',
          primary_color: data.primary_color || '#a855f7',
          secondary_color: data.secondary_color || '#06b6d4',
          website_url: data.website_url || '',
          custom_prompt_rules: data.custom_prompt_rules || ''
        });
        setActiveTab('manual'); // Switch to review & save
      }
    } catch (err) {
      console.error('Failed to generate brand DNA:', err);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSaveWorkspace = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientForm.name.trim() || isSaving) return;

    setIsSaving(true);
    try {
      const created = await createClient(clientForm);
      if (created) {
        try {
          if (typeof window !== 'undefined') {
            confetti({ particleCount: 60, spread: 70, origin: { y: 0.7 } });
          }
        } catch {}
        setTimeout(() => {
          router.push('/brand-dna');
        }, 1200);
      }
    } catch (err) {
      console.error('Failed to save client:', err);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-fade-in pb-12">
      {/* Top Header Navigation */}
      <div className="flex items-center justify-between">
        <Link
          href="/"
          className="flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white px-3.5 py-2 rounded-xl bg-white/[0.03] border border-white/5 hover:bg-white/10 transition-all"
        >
          <ArrowLeft className={`w-4 h-4 ${dir === 'rtl' ? 'rotate-180' : ''}`} />
          <span>{language === 'ar' ? 'العودة للوحة التحكم' : 'Back to Dashboard'}</span>
        </Link>
        <span className="text-xs font-mono text-purple-300 font-bold bg-purple-950/40 border border-purple-500/20 px-3 py-1 rounded-lg">
          {language === 'ar' ? 'إنشاء مساحة عمل مستقلة' : 'New Workspace Hub'}
        </span>
      </div>

      {/* Hero Banner */}
      <div className="p-8 rounded-3xl glass-panel relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-purple-600/20 via-pink-600/10 to-transparent rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 space-y-3">
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-xl bg-purple-500/20 text-purple-400">
              <Dna className="w-6 h-6" />
            </span>
            <h1 className="text-2xl font-extrabold text-white tracking-tight">
              {language === 'ar' ? 'إضافة مساحة عمل براند جديد' : 'Create New Brand Workspace'}
            </h1>
          </div>
          <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
            {language === 'ar'
              ? 'صمم براندك التسويقي بالكامل إما عبر الباحث الذكي (AI Co-Pilot) الذي يحلل السوق والجمهور المستهدف تلقائياً، أو عبر الإدخال اليدوي المباشر.'
              : 'Design your marketing brand profile using AI Discovery Co-Pilot or manual input.'}
          </p>
        </div>
      </div>

      {/* Mode Switcher Tabs */}
      <div className="grid grid-cols-2 gap-3 p-1.5 rounded-2xl bg-black/40 border border-white/10 max-w-xl mx-auto">
        <button
          type="button"
          onClick={() => setActiveTab('ai')}
          className={`py-3 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2.5 transition-all ${
            activeTab === 'ai'
              ? 'bg-gradient-to-r from-purple-600 via-purple-500 to-indigo-600 text-white shadow-glow-primary'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <Bot className="w-4 h-4 text-cyan-300" />
          <span>{language === 'ar' ? '🤖 الباحث الذكي للبراند (AI Co-Pilot)' : '🤖 AI Brand Strategist'}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('manual')}
          className={`py-3 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2.5 transition-all ${
            activeTab === 'manual'
              ? 'bg-purple-600/30 text-purple-200 border border-purple-500/40 shadow-sm'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <Edit3 className="w-4 h-4 text-purple-400" />
          <span>{language === 'ar' ? '✍️ الإدخال المباشر / مراجعة الحقول' : '✍️ Manual Setup & Review'}</span>
        </button>
      </div>

      {/* Tab 1: AI Brand Discovery Form */}
      {activeTab === 'ai' && (
        <form onSubmit={handleGenerateAI} className="p-8 rounded-3xl glass-panel space-y-6 max-w-3xl mx-auto">
          <div className="p-5 rounded-2xl bg-purple-950/20 border border-purple-500/20 space-y-2">
            <div className="flex items-center gap-2 text-purple-300 font-bold text-xs">
              <Sparkles className="w-4 h-4 text-purple-400" />
              <span>{language === 'ar' ? 'كيف يعمل الباحث والمستكشف الذكي؟' : 'How AI Discovery Works'}</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              {language === 'ar'
                ? 'أخبر الذكاء الاصطناعي ببساطة عما تبيعه (سوبرماركت ومخبز، متجر ملابس، دورات تعليمية، عقارات...) والبلد والهدف، وسيقوم بدراسة السوق، وصياغة الميزة التنافسية (USP)، وشخصية العميل المستهدف، ونبرة الصوت، وألوان البراند المناسبة تلقائياً!'
                : 'Simply describe what you sell, location, and price point. The AI will engineer a complete Brand DNA profile with USP, Avatar persona, and brand guidelines.'}
            </p>
          </div>

          <div>
            <label className="block text-xs font-bold text-white mb-2">
              {language === 'ar' ? 'ماذا تبيع أو ما هي فكرة مشروعك بالتفصيل؟ *' : 'Describe your business or offer in detail *'}
            </label>
            <textarea
              rows={4}
              required
              value={aiInput.businessDescription}
              onChange={(e) => setAiInput({ ...aiInput, businessDescription: e.target.value })}
              placeholder={language === 'ar' ? 'مثال: سوبرماركت ومخبز محلي يقدم بيتزا إيطالية مميزة ومعجنات طازجة ومبيعاته جيدة بدون إعلانات في عمان، نريد إطلاق خدمة التوصيل وتوسيع قاعدة العملاء ومضاعفة الأرباح...' : 'e.g. A local bakery & supermarket with famous fresh pizza and bakery items, looking to scale delivery in Amman...'}
              className="w-full px-4 py-3 rounded-2xl glass-input text-xs leading-relaxed resize-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                {language === 'ar' ? 'الدولة / المدينة المستهدفة' : 'Target Region / Country'}
              </label>
              <input
                type="text"
                value={aiInput.country}
                onChange={(e) => setAiInput({ ...aiInput, country: e.target.value })}
                placeholder={language === 'ar' ? 'مثال: الأردن، السعودية، الإمارات، مصر...' : 'e.g. Jordan, Saudi Arabia, UAE...'}
                className="w-full px-4 py-2.5 rounded-xl glass-input text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                {language === 'ar' ? 'المستوى السعري للمنتجات' : 'Price Point'}
              </label>
              <input
                type="text"
                value={aiInput.priceRange}
                onChange={(e) => setAiInput({ ...aiInput, priceRange: e.target.value })}
                placeholder={language === 'ar' ? 'مثال: اقتصادي، متوسط، فاخر (Premium)...' : 'e.g. Affordable, Mid-tier, Premium...'}
                className="w-full px-4 py-2.5 rounded-xl glass-input text-xs"
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={isGenerating || !aiInput.businessDescription.trim()}
              className="px-8 py-3.5 rounded-2xl bg-gradient-to-r from-purple-600 via-pink-600 to-cyan-500 text-white font-bold text-xs shadow-glow-primary hover:opacity-95 disabled:opacity-40 flex items-center gap-2.5 transition-all"
            >
              {isGenerating ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              <span>{isGenerating ? (language === 'ar' ? 'جاري تحليل السوق وهندسة البراند...' : 'Analyzing Market & Brand...') : (language === 'ar' ? 'توليد واستخراج هوية البراند بالذكاء الاصطناعي ➔' : 'Generate Brand DNA ➔')}</span>
            </button>
          </div>
        </form>
      )}

      {/* Tab 2: Manual Setup & Review Form */}
      {activeTab === 'manual' && (
        <form onSubmit={handleSaveWorkspace} className="space-y-6 max-w-4xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Column 1: Core Positioning */}
            <div className="p-6 rounded-3xl glass-panel space-y-4">
              <div className="flex items-center gap-2 pb-2 border-b border-white/5 text-xs font-bold text-slate-200">
                <Target className="w-4 h-4 text-cyan-400" />
                <span>{t('core_positioning')}</span>
              </div>

              <div>
                <label className="block text-xs text-slate-300 mb-1 font-medium">{t('brand_name')} *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Pizza & Bakery Express"
                  value={clientForm.name}
                  onChange={(e) => setClientForm({ ...clientForm, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl glass-input text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-slate-300 mb-1 font-medium">{t('market_vertical')}</label>
                  <input
                    type="text"
                    placeholder="e.g. Food & Beverage"
                    value={clientForm.industry}
                    onChange={(e) => setClientForm({ ...clientForm, industry: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl glass-input text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1 font-medium">{t('website_url')}</label>
                  <input
                    type="text"
                    placeholder="https://..."
                    value={clientForm.website_url}
                    onChange={(e) => setClientForm({ ...clientForm, website_url: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl glass-input text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-300 mb-1 font-medium">{t('target_audience')}</label>
                <textarea
                  rows={3}
                  placeholder={t('target_audience_placeholder')}
                  value={clientForm.target_audience}
                  onChange={(e) => setClientForm({ ...clientForm, target_audience: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl glass-input text-xs resize-none"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-300 mb-1 font-medium">{t('usp_label')}</label>
                <textarea
                  rows={3}
                  placeholder={t('usp_placeholder')}
                  value={clientForm.usp}
                  onChange={(e) => setClientForm({ ...clientForm, usp: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl glass-input text-xs resize-none"
                />
              </div>
            </div>

            {/* Column 2: Tone & Colors */}
            <div className="p-6 rounded-3xl glass-panel space-y-4">
              <div className="flex items-center gap-2 pb-2 border-b border-white/5 text-xs font-bold text-slate-200">
                <MessageSquare className="w-4 h-4 text-purple-400" />
                <span>{t('voice_and_rules')}</span>
              </div>

              <div>
                <label className="block text-xs text-slate-300 mb-1 font-medium">{t('brand_voice_traits')}</label>
                <input
                  type="text"
                  value={clientForm.brand_voice}
                  onChange={(e) => setClientForm({ ...clientForm, brand_voice: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl glass-input text-xs"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-300 mb-1 font-medium">{t('custom_prompt_rules')}</label>
                <textarea
                  rows={3}
                  value={clientForm.custom_prompt_rules}
                  onChange={(e) => setClientForm({ ...clientForm, custom_prompt_rules: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl glass-input text-xs resize-none font-mono"
                />
              </div>

              {/* Colors */}
              <div className="grid grid-cols-2 gap-3 pt-2">
                <div>
                  <label className="block text-xs text-slate-300 mb-1 font-medium">{t('primary_color')}</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={clientForm.primary_color}
                      onChange={(e) => setClientForm({ ...clientForm, primary_color: e.target.value })}
                      className="w-9 h-9 rounded-xl bg-transparent border-0 cursor-pointer"
                    />
                    <input
                      type="text"
                      value={clientForm.primary_color}
                      onChange={(e) => setClientForm({ ...clientForm, primary_color: e.target.value })}
                      className="w-full px-2.5 py-1.5 rounded-lg glass-input text-xs font-mono"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1 font-medium">{t('secondary_color')}</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={clientForm.secondary_color}
                      onChange={(e) => setClientForm({ ...clientForm, secondary_color: e.target.value })}
                      className="w-9 h-9 rounded-xl bg-transparent border-0 cursor-pointer"
                    />
                    <input
                      type="text"
                      value={clientForm.secondary_color}
                      onChange={(e) => setClientForm({ ...clientForm, secondary_color: e.target.value })}
                      className="w-full px-2.5 py-1.5 rounded-lg glass-input text-xs font-mono"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <button
              type="submit"
              disabled={isSaving || !clientForm.name.trim()}
              className="px-8 py-3.5 rounded-2xl bg-gradient-to-r from-purple-600 via-indigo-600 to-cyan-500 text-white font-bold text-xs shadow-glow-primary hover:opacity-95 disabled:opacity-40 flex items-center gap-2 transition-all"
            >
              {isSaving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
              <span>{isSaving ? 'Saving...' : (language === 'ar' ? '💾 حفظ وإنشاء مساحة العمل وتفعيلها الآن' : 'Save & Activate Workspace')}</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
