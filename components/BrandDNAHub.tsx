'use client';

import React, { useState, useEffect } from 'react';
import { 
  Dna, 
  Save, 
  Sparkles, 
  Palette, 
  ShieldAlert, 
  Target, 
  MessageSquare, 
  Check
} from 'lucide-react';
import { useClient, ClientRecord } from '@/context/ClientContext';
import { useLanguage } from '@/context/LanguageContext';

export function BrandDNAHub() {
  const { activeClient, updateClient } = useClient();
  const { t } = useLanguage();
  const [formData, setFormData] = useState<Partial<ClientRecord>>({});
  const [isSaved, setIsSaved] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (activeClient) {
      setFormData({
        name: activeClient.name,
        industry: activeClient.industry,
        target_audience: activeClient.target_audience,
        brand_voice: activeClient.brand_voice,
        usp: activeClient.usp,
        primary_color: activeClient.primary_color || '#a855f7',
        secondary_color: activeClient.secondary_color || '#06b6d4',
        website_url: activeClient.website_url,
        custom_prompt_rules: activeClient.custom_prompt_rules
      });
    }
  }, [activeClient]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    await updateClient(formData);
    setIsSaving(false);
    setIsSaved(true);
    try {
      if (typeof window !== 'undefined') {
        const confetti = (await import('canvas-confetti')).default;
        confetti({ particleCount: 40, spread: 60, origin: { y: 0.8 } });
      }
    } catch {}
    setTimeout(() => setIsSaved(false), 3000);
  };

  if (!activeClient) {
    return <div className="p-8 text-center text-slate-400">No active client workspace selected.</div>;
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Top Banner */}
      <div className="p-6 rounded-3xl glass-panel relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5 mb-1.5">
              <span className="p-2 rounded-xl bg-purple-500/20 text-purple-400">
                <Dna className="w-5 h-5" />
              </span>
              <h1 className="text-xl font-bold text-white tracking-tight">{t('brand_dna_title')}</h1>
            </div>
            <p className="text-xs text-slate-400 max-w-2xl leading-relaxed">
              {t('brand_dna_desc')}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleSave}
              disabled={isSaving}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-xs transition-all shadow-lg ${
                isSaved
                  ? 'bg-emerald-500 text-white shadow-emerald-500/30'
                  : 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-glow-primary hover:opacity-95'
              }`}
            >
              {isSaved ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>{t('dna_synchronized')}</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>{isSaving ? t('saving') : t('save_brand_dna')}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Main DNA Form */}
      <form onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left 2 Columns: Core Identity & Messaging */}
        <div className="md:col-span-2 space-y-6">
          {/* Identity Card */}
          <div className="p-6 rounded-3xl glass-panel space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-white/5 text-xs font-bold text-slate-200">
              <Target className="w-4 h-4 text-cyan-400" />
              <span>{t('core_positioning')}</span>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-slate-400 mb-1 font-medium">{t('brand_name')}</label>
                <input
                  type="text"
                  value={formData.name || ''}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl glass-input text-xs"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1 font-medium">{t('market_vertical')}</label>
                <input
                  type="text"
                  value={formData.industry || ''}
                  onChange={(e) => setFormData({ ...formData, industry: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl glass-input text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1 font-medium">{t('target_audience')}</label>
              <textarea
                rows={2}
                value={formData.target_audience || ''}
                onChange={(e) => setFormData({ ...formData, target_audience: e.target.value })}
                placeholder={t('target_audience_placeholder')}
                className="w-full px-3.5 py-2 rounded-xl glass-input text-xs resize-none"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1 font-medium">{t('usp_label')}</label>
              <textarea
                rows={2}
                value={formData.usp || ''}
                onChange={(e) => setFormData({ ...formData, usp: e.target.value })}
                placeholder={t('usp_placeholder')}
                className="w-full px-3.5 py-2 rounded-xl glass-input text-xs resize-none"
              />
            </div>
          </div>

          {/* Tone of Voice & Rules Card */}
          <div className="p-6 rounded-3xl glass-panel space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-white/5 text-xs font-bold text-slate-200">
              <MessageSquare className="w-4 h-4 text-purple-400" />
              <span>{t('voice_and_rules')}</span>
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1 font-medium">{t('brand_voice_traits')}</label>
              <input
                type="text"
                value={formData.brand_voice || ''}
                onChange={(e) => setFormData({ ...formData, brand_voice: e.target.value })}
                placeholder={t('brand_voice_placeholder')}
                className="w-full px-3.5 py-2 rounded-xl glass-input text-xs"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs text-slate-400 font-medium flex items-center gap-1.5">
                  <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
                  {t('custom_prompt_rules')}
                </label>
                <span className="text-[10px] font-mono text-purple-300">{t('injected_every_prompt')}</span>
              </div>
              <textarea
                rows={3}
                value={formData.custom_prompt_rules || ''}
                onChange={(e) => setFormData({ ...formData, custom_prompt_rules: e.target.value })}
                placeholder={t('custom_rules_placeholder')}
                className="w-full px-3.5 py-2 rounded-xl glass-input text-xs resize-none font-mono"
              />
            </div>
          </div>
        </div>

        {/* Right Column: Visual Theme & Live DNA Preview */}
        <div className="space-y-6">
          {/* Brand Palette Card */}
          <div className="p-6 rounded-3xl glass-panel space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-white/5 text-xs font-bold text-slate-200">
              <Palette className="w-4 h-4 text-pink-400" />
              <span>{t('visual_palette')}</span>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs text-slate-400 mb-1 font-medium">{t('primary_color')}</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={formData.primary_color || '#a855f7'}
                    onChange={(e) => setFormData({ ...formData, primary_color: e.target.value })}
                    className="w-9 h-9 rounded-xl bg-transparent border-0 cursor-pointer"
                  />
                  <input
                    type="text"
                    value={formData.primary_color || '#a855f7'}
                    onChange={(e) => setFormData({ ...formData, primary_color: e.target.value })}
                    className="w-full px-3 py-1.5 rounded-xl glass-input text-xs font-mono uppercase"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1 font-medium">{t('secondary_color')}</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={formData.secondary_color || '#06b6d4'}
                    onChange={(e) => setFormData({ ...formData, secondary_color: e.target.value })}
                    className="w-9 h-9 rounded-xl bg-transparent border-0 cursor-pointer"
                  />
                  <input
                    type="text"
                    value={formData.secondary_color || '#06b6d4'}
                    onChange={(e) => setFormData({ ...formData, secondary_color: e.target.value })}
                    className="w-full px-3 py-1.5 rounded-xl glass-input text-xs font-mono uppercase"
                  />
                </div>
              </div>
            </div>

            {/* Live Palette Visualizer */}
            <div className="p-3.5 rounded-2xl bg-black/40 border border-white/5 space-y-2">
              <span className="text-[10px] uppercase font-mono text-slate-400">{t('live_contrast')}</span>
              <div 
                className="h-14 rounded-xl p-3 flex items-center justify-between text-white font-bold text-xs shadow-inner"
                style={{
                  background: `linear-gradient(135deg, ${formData.primary_color || '#a855f7'} 0%, ${formData.secondary_color || '#06b6d4'} 100%)`
                }}
              >
                <span>{t('headline_hook')}</span>
                <span className="text-[10px] bg-black/30 px-2 py-0.5 rounded-full backdrop-blur-sm">{t('cta_button')}</span>
              </div>
            </div>
          </div>

          {/* Quick Info Box */}
          <div className="p-5 rounded-3xl glass-panel text-xs text-slate-400 space-y-2.5">
            <div className="flex items-center gap-2 text-purple-300 font-semibold">
              <Sparkles className="w-4 h-4 text-purple-400" />
              <span>{t('prompt_engine_active')}</span>
            </div>
            <p className="text-[11px] leading-relaxed">
              {t('prompt_engine_info')}
            </p>
          </div>
        </div>
      </form>
    </div>
  );
}
