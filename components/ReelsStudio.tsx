'use client';

import React, { useState } from 'react';
import { 
  Video, 
  Sparkles, 
  Send, 
  Copy, 
  Check, 
  RefreshCw, 
  Brain, 
  Target, 
  Layers, 
  Eye, 
  Play, 
  Flame, 
  Award,
  Hash,
  Heart,
  Share2,
  Bookmark,
  MessageCircle
} from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { useClient } from '@/context/ClientContext';

export function ReelsStudio() {
  const { t, language, dir } = useLanguage();
  const { activeClient, getBrandDNASystemPrompt } = useClient();

  const [topic, setTopic] = useState('');
  const [bRollIdea, setBRollIdea] = useState('وأنا شغال وبكتب على اللابتوب بتركيز');
  const [reelGoal, setReelGoal] = useState('sales_and_leads');
  const [customDialect, setCustomDialect] = useState('palestinian');
  const [generatedOutput, setGeneratedOutput] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const BROLL_PRESETS = [
    { id: 'laptop', label: '💻 وأنا شغال وبكتب على اللابتوب بتركيز', icon: '💻' },
    { id: 'coffee_reading', label: '☕ وأنا بقرأ كتاب وبشرب قهوة بمكان هادئ', icon: '☕' },
    { id: 'packing', label: '📦 وأنا بجهز وبغلف طلبات العملاء والبكجات الفخمة', icon: '📦' },
    { id: 'walking', label: '🚶‍♂️ وأنا ماشي بالشارع أو طالع من اجتماع شغل', icon: '🚶‍♂️' },
    { id: 'product_close', label: '✨ استعراض جمالي وفخم لتفاصيل المنتج وتجربة الفتح', icon: '✨' }
  ];

  const GOALS = [
    { id: 'sales_and_leads', label: '💰 مبيعات وجلب عملاء مباشر (Direct Sales)' },
    { id: 'engagement_curiosity', label: '🔥 انتشار وفضول فيروسي (Viral Views)' },
    { id: 'authority_education', label: '🏆 ترسيخ الهيبة وبناء البراند (Authority)' },
    { id: 'mistakes_secrets', label: '⚠️ كشف أسرار وأخطاء كارثية بالسوق (Mistakes)' }
  ];

  const handleGenerate = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!topic.trim() || isGenerating || !activeClient) return;

    setIsGenerating(true);
    setGeneratedOutput(null);

    try {
      // Fetch V-search strategy for this workspace if exists
      let strat = null;
      try {
        const sRes = await fetch(`/api/strategy?clientId=${activeClient.id}`);
        if (sRes.ok) strat = await sRes.json();
      } catch (e) {}

      const res = await fetch('/api/reels/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic,
          reelGoal,
          bRollIdea,
          brandDNA: getBrandDNASystemPrompt(),
          vsearchStrategy: strat,
          customDialect
        })
      });

      if (res.ok) {
        const data = await res.json();
        setGeneratedOutput(data.reel_strategy);
      }
    } catch (err) {
      console.error('Failed to generate reels strategy:', err);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  if (!activeClient) {
    return <div className="p-8 text-center text-slate-500 font-bold">No active workspace selected.</div>;
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-fade-in pb-16">
      {/* Top Banner */}
      <div className="p-6 sm:p-8 rounded-3xl glass-panel relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-pink-600/20 via-purple-600/10 to-transparent rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 space-y-2">
          <div className="flex items-center gap-2.5">
            <span className="p-2.5 rounded-2xl bg-pink-100 dark:bg-pink-600/20 text-pink-700 dark:text-pink-400 border border-pink-300 dark:border-pink-500/30">
              <Video className="w-5 h-5" />
            </span>
            <h1 className="text-xl sm:text-2xl font-black text-slate-950 dark:text-white tracking-tight">
              {language === 'ar' ? `استوديو ريلز الـ 6-7 ثواني والكابشن الفيروسي (${activeClient.name})` : `7-Second Viral Reels & Storytelling Studio: ${activeClient.name}`}
            </h1>
          </div>
          <p className="text-xs text-slate-700 dark:text-slate-200 max-w-3xl leading-relaxed font-bold">
            {language === 'ar'
              ? `صمم ريلزات الـ 7 ثواني الذكية بصرياً مع هوك صادم يوقف التصفح، وكابشن قصصي يخاطب الأجزاء الثلاثة للدماغ (الغريزي، العاطفي، والمنطقي)، مع تطبيق التحيزات المعرفية الـ 23 وبلهجة فلسطينية عفوية قريبة من القلب.`
              : `6-7 second b-roll viral reels engine with 3 Brains Storytelling Captions and 23 Cognitive Biases in authentic Palestinian dialect.`}
          </p>
        </div>
      </div>

      {/* Main Workspace Configuration Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Form: Controls & Inputs */}
        <div className="lg:col-span-7 space-y-6">
          <form onSubmit={handleGenerate} className="p-6 rounded-3xl glass-panel space-y-5 border-2 border-slate-300 dark:border-white/15 shadow-lg">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-white/10">
              <h2 className="text-xs font-black text-slate-950 dark:text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-pink-600" />
                <span>{language === 'ar' ? 'إعدادات وصناعة الريلز' : 'Reel Configuration'}</span>
              </h2>
              <span className="text-[11px] font-bold px-3 py-1 rounded-xl bg-pink-100 dark:bg-pink-950/80 text-pink-950 dark:text-pink-300 border border-pink-300 dark:border-pink-500/30">
                🇵🇸 {language === 'ar' ? 'لهجة فلسطينية عفوية' : 'Palestinian Dialect'}
              </span>
            </div>

            {/* Topic Input */}
            <div className="space-y-1.5">
              <label className="block text-xs font-black text-slate-900 dark:text-slate-200">
                {language === 'ar' ? '1. ما هو موضوع أو فكرة الريلز؟' : 'Reel Topic / Offer'}
              </label>
              <textarea
                rows={3}
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder={language === 'ar' ? `مثال: خطأ بضيع مبيعات المتاجر، أو بكج الشنطة والهدايا الفاخرة، أو ليش لا تطلب تصميم بـ 400 شيكل، أو سر البيتزا الإيطالية...` : 'Describe the hook topic or product value...'}
                className="w-full px-4 py-3 rounded-2xl glass-input text-xs font-black placeholder:text-slate-500 resize-none shadow-sm"
              />
            </div>

            {/* B-Roll Scene Presets */}
            <div className="space-y-1.5">
              <label className="block text-xs font-black text-slate-900 dark:text-slate-200">
                {language === 'ar' ? '2. نوع لقطة الـ B-Roll (مدة 6-7 ثواني):' : 'B-Roll Clip Scene (6-7s)'}
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {BROLL_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setBRollIdea(preset.label)}
                    className={`p-3 rounded-xl text-[11px] font-black text-start transition-all border ${
                      bRollIdea === preset.label
                        ? 'bg-pink-100 dark:bg-[#201830] border-pink-500 text-pink-950 dark:text-pink-200 shadow-sm'
                        : 'bg-slate-100 dark:bg-[#121628] border-slate-300 dark:border-white/10 text-slate-800 dark:text-slate-300 hover:border-pink-300'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Reel Goal */}
            <div className="space-y-1.5">
              <label className="block text-xs font-black text-slate-900 dark:text-slate-200">
                {language === 'ar' ? '3. الهدف التسويقي من الفيديو:' : 'Marketing Goal'}
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {GOALS.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setReelGoal(g.id)}
                    className={`p-3 rounded-xl text-[11px] font-black text-start transition-all border ${
                      reelGoal === g.id
                        ? 'bg-purple-100 dark:bg-[#1e1b38] border-purple-500 text-purple-950 dark:text-purple-200 shadow-sm'
                        : 'bg-slate-100 dark:bg-[#121628] border-slate-300 dark:border-white/10 text-slate-800 dark:text-slate-300 hover:border-purple-300'
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isGenerating || !topic.trim()}
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-pink-600 via-purple-600 to-cyan-500 text-white font-black text-xs shadow-glow-primary hover:opacity-95 disabled:opacity-40 flex items-center justify-center gap-2 transition-all"
            >
              {isGenerating ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Flame className="w-4 h-4" />}
              <span>{isGenerating ? (language === 'ar' ? 'جاري هندسة الهوك والكابشن الفيروسي بالتحيزات الـ 23...' : 'Generating Viral Reel...') : (language === 'ar' ? `⚡ توليد سكربت وكابشن الريلز لـ ${activeClient.name}` : 'Generate 7s Viral Reel')}</span>
            </button>
          </form>
        </div>

        {/* Right Preview: 9:16 Mockup & Psychological Rules */}
        <div className="lg:col-span-5 space-y-6">
          {/* 9:16 Mobile Reel Preview */}
          <div className="p-6 rounded-3xl glass-panel space-y-4 border-2 border-slate-300 dark:border-white/15 shadow-xl">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-slate-950 dark:text-white flex items-center gap-2">
                <Play className="w-4 h-4 text-pink-600" />
                <span>{language === 'ar' ? 'معاينة شاشة الريلز (6-7 ثواني)' : '9:16 Reel Preview'}</span>
              </span>
              <span className="text-[10px] font-mono font-bold text-slate-500">9:16 Aspect</span>
            </div>

            <div className="relative aspect-[9/16] max-w-[260px] mx-auto rounded-3xl overflow-hidden bg-slate-900 border-4 border-slate-800 shadow-2xl flex flex-col justify-between p-4 text-white">
              {/* Top Bar */}
              <div className="flex items-center justify-between text-[10px] font-bold z-10">
                <span className="bg-black/40 px-2 py-0.5 rounded-full">Reels</span>
                <span className="bg-pink-600 px-2 py-0.5 rounded-full text-[9px]">0:07s</span>
              </div>

              {/* Center On-Screen Hook Overlay */}
              <div className="my-auto text-center space-y-2 z-10 px-2">
                <div className="p-3.5 rounded-2xl bg-black/70 backdrop-blur-md border border-white/20 shadow-2xl">
                  <span className="text-[11px] font-black text-yellow-300 leading-snug block">
                    {topic ? `"${topic.slice(0, 55)}..."` : '"الهوك الصادم اللي بوقف التصفح خلال أول ثانيتين..."'}
                  </span>
                </div>
                <span className="text-[10px] font-black text-pink-400 bg-black/60 px-3 py-1 rounded-full inline-block border border-pink-500/40">
                  👇 اقرأ الكابشن بالتفصيل
                </span>
              </div>

              {/* Bottom Actions & User Profile */}
              <div className="space-y-2 z-10">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="w-6 h-6 rounded-full bg-purple-500 flex items-center justify-center text-[10px] font-black">P</span>
                    <span className="text-[10px] font-bold truncate max-w-[120px]">{activeClient.name}</span>
                  </div>
                  <div className="flex flex-col items-center gap-1 text-[10px]">
                    <Heart className="w-4 h-4 text-pink-500 fill-pink-500" />
                    <MessageCircle className="w-4 h-4" />
                    <Share2 className="w-4 h-4" />
                  </div>
                </div>
              </div>

              {/* Dark Gradient Overlay */}
              <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/80 pointer-events-none" />
            </div>
          </div>
        </div>
      </div>

      {/* Generated Strategy Output Section */}
      {generatedOutput && (
        <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#0a0d18] border-2 border-pink-400 dark:border-pink-500/40 space-y-6 shadow-2xl">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-white/15">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse" />
              <h2 className="text-base font-black text-slate-950 dark:text-white">
                {language === 'ar' ? `🎬 استراتيجية وسكربت الريلز المكتمل لـ [${activeClient.name}]` : `Complete Viral Reel Script: ${activeClient.name}`}
              </h2>
            </div>

            <button
              onClick={() => handleCopy(generatedOutput, 'all_reel')}
              className="px-4 py-2 rounded-xl bg-pink-600 hover:bg-pink-500 text-white font-black text-xs flex items-center gap-1.5 shadow-md transition-all"
            >
              {copiedKey === 'all_reel' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedKey === 'all_reel' ? t('copied') : (language === 'ar' ? 'نسخ السكربت والكابشن بالكامل' : 'Copy All')}</span>
            </button>
          </div>

          <div className="text-xs text-slate-950 dark:text-slate-100 leading-relaxed whitespace-pre-wrap font-sans font-bold">
            {generatedOutput}
          </div>
        </div>
      )}
    </div>
  );
}
