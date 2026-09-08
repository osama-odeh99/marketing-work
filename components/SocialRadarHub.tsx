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
  RefreshCw, 
  Copy, 
  Check, 
  ExternalLink, 
  Play, 
  Film,
  Instagram,
  Facebook,
  Award,
  Zap,
  CheckCircle2,
  AlertCircle,
  Share2,
  Lightbulb,
  ArrowRight,
  UserCheck,
  Flame,
  MessageSquare,
  Mic,
  Clock,
  ShieldCheck,
  Camera,
  FileText,
  Layers,
  Target
} from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { ClientRecord } from '@/context/ClientContext';

interface SocialRadarHubProps {
  company: ClientRecord;
  initialUsername?: string;
  initialPlatform?: 'instagram' | 'facebook';
}

interface ScriptScene {
  scene_number?: number;
  scene?: number;
  timing?: string;
  visual_description?: string;
  audio_description?: string;
  on_screen_text?: string;
}

interface ParsedReelScript {
  script_id?: string;
  title: string;
  topic?: string;
  target_audience_segment?: string;
  pace_energy?: string;
  duration_seconds?: number;
  hook: {
    timing?: string;
    visual_action?: string;
    on_screen_text?: string;
    audio_hook?: string;
    psychological_trigger?: string;
  };
  body: ScriptScene[];
  proof?: {
    logical_proof?: string;
    risk_mitigation?: string;
  };
  call_to_action: {
    timing?: string;
    visual_description?: string;
    audio_description?: string;
    on_screen_text?: string;
    action_keyword?: string;
  };
  filming_notes?: string;
}

// Helper to safely parse scripts whether returned as JSON array or text
function parseScriptsSafely(data: any): ParsedReelScript[] | null {
  if (!data) return null;
  if (Array.isArray(data) && data.length > 0 && data[0].hook) {
    return data;
  }
  if (typeof data === 'object' && Array.isArray(data.parsedScripts) && data.parsedScripts.length > 0) {
    return data.parsedScripts;
  }
  if (typeof data === 'string') {
    const s = data.indexOf('[');
    const e = data.lastIndexOf(']');
    if (s !== -1 && e !== -1 && e > s) {
      try {
        const slice = data.slice(s, e + 1);
        const parsed = JSON.parse(slice);
        if (Array.isArray(parsed) && parsed.length > 0 && parsed[0].hook) {
          return parsed;
        }
      } catch {}
    }
  }
  return null;
}

// Helper to format full script for clipboard
function formatFullScriptForCopy(script: ParsedReelScript, index: number): string {
  if (!script) return '';
  const lines: string[] = [];
  lines.push(`🎬 اسكربت ريلز #${index + 1}: ${script.title || 'بدون عنوان'}`);
  if (script.topic) lines.push(`📌 الموضوع: ${script.topic}`);
  if (script.target_audience_segment) lines.push(`🎯 الجمهور المستهدف: ${script.target_audience_segment}`);
  if (script.pace_energy) lines.push(`⚡ طاقة الـ PACE: ${script.pace_energy}`);
  if (script.duration_seconds) lines.push(`⏱️ المدة التقديرية: ${script.duration_seconds} ثانية\n`);

  if (script.hook) {
    lines.push(`========================================`);
    lines.push(`⚡ المشهد 1: الخطاف الصادم (${script.hook.timing || '0 - 3s'}):`);
    if (script.hook.visual_action) lines.push(`🎥 الكاميرا والإخراج: ${script.hook.visual_action}`);
    if (script.hook.on_screen_text) lines.push(`📝 نص الشاشة: "${script.hook.on_screen_text}"`);
    if (script.hook.audio_hook) lines.push(`🎙️ الكلام الصوتي: "${script.hook.audio_hook}"`);
    if (script.hook.psychological_trigger) lines.push(`🧠 المحرك النفسي: ${script.hook.psychological_trigger}\n`);
  }

  if (Array.isArray(script.body) && script.body.length > 0) {
    lines.push(`========================================`);
    lines.push(`🎞️ مشاهد جسم الاسكربت:`);
    script.body.forEach((scene, sIdx) => {
      lines.push(`\n[مشهد #${sIdx + 1} - ${scene.timing || ''}]:`);
      if (scene.visual_description) lines.push(`🎥 الكاميرا: ${scene.visual_description}`);
      if (scene.audio_description) lines.push(`🎙️ الصوت: "${scene.audio_description}"`);
      if (scene.on_screen_text) lines.push(`📝 نص الشاشة: "${scene.on_screen_text}"`);
    });
    lines.push('');
  }

  if (script.proof) {
    lines.push(`========================================`);
    lines.push(`🛡️ البرهان المنطقي ودفع المخاطر:`);
    if (script.proof.logical_proof) lines.push(`📊 الدليل: ${script.proof.logical_proof}`);
    if (script.proof.risk_mitigation) lines.push(`🔒 الضمان: ${script.proof.risk_mitigation}\n`);
  }

  if (script.call_to_action) {
    lines.push(`========================================`);
    lines.push(`🎯 المشهد الختامي والـ CTA (${script.call_to_action.timing || ''}):`);
    if (script.call_to_action.visual_description) lines.push(`🎥 الكاميرا: ${script.call_to_action.visual_description}`);
    if (script.call_to_action.audio_description) lines.push(`🎙️ الصوت: "${script.call_to_action.audio_description}"`);
    if (script.call_to_action.on_screen_text) lines.push(`📝 نص الشاشة: "${script.call_to_action.on_screen_text}"`);
    if (script.call_to_action.action_keyword) lines.push(`💬 الكلمة المفتاحية: [${script.call_to_action.action_keyword}]\n`);
  }

  if (script.filming_notes) {
    lines.push(`========================================`);
    lines.push(`💡 ملاحظات الإخراج والمونتاج: ${script.filming_notes}`);
  }

  return lines.join('\n');
}

// Helper to format clean teleprompter script for shooting
function formatTeleprompterForCopy(script: ParsedReelScript): string {
  if (!script) return '';
  const lines: string[] = [];
  lines.push(`=== ${script.title || 'اسكربت تصوير ريلز'} ===\n`);
  if (script.hook) {
    lines.push(`[0-3 ثوانٍ - الهوك]:`);
    if (script.hook.on_screen_text) lines.push(`(شاشة: ${script.hook.on_screen_text})`);
    if (script.hook.audio_hook) lines.push(`🗣️ "${script.hook.audio_hook}"\n`);
  }
  if (Array.isArray(script.body)) {
    script.body.forEach((s, idx) => {
      lines.push(`[مشهد ${idx + 1} - ${s.timing || ''}]:`);
      if (s.on_screen_text) lines.push(`(شاشة: ${s.on_screen_text})`);
      if (s.audio_description) lines.push(`🗣️ "${s.audio_description}"\n`);
    });
  }
  if (script.call_to_action) {
    lines.push(`[الختام - ${script.call_to_action.timing || ''}]:`);
    if (script.call_to_action.on_screen_text) lines.push(`(شاشة: ${script.call_to_action.on_screen_text})`);
    if (script.call_to_action.audio_description) lines.push(`🗣️ "${script.call_to_action.audio_description}"`);
  }
  return lines.join('\n');
}

export function SocialRadarHub({ 
  company, 
  initialUsername = '', 
  initialPlatform = 'instagram' 
}: SocialRadarHubProps) {
  const { language, dir } = useLanguage();

  // Sub-tabs: 'audit' (تشريح الحسابات والريلز) | 'scripts' (مصنع الاسكربتات)
  const [activeSubTab, setActiveSubTab] = useState<'audit' | 'scripts'>('audit');

  // Audit State
  const [usernameInput, setUsernameInput] = useState(initialUsername || '');
  const [selectedPlatform, setSelectedPlatform] = useState<'instagram' | 'facebook'>(initialPlatform);
  const [isAuditing, setIsAuditing] = useState(false);
  const [auditResult, setAuditResult] = useState<any>(null);
  const [auditError, setAuditError] = useState<string | null>(null);

  // Viral Scripts Generator State
  const [scriptTopic, setScriptTopic] = useState('');
  const [isGeneratingScripts, setIsGeneratingScripts] = useState(false);
  const [scriptsResult, setScriptsResult] = useState<any>(null);
  const [selectedScriptIdx, setSelectedScriptIdx] = useState<number>(0);

  // Copy helper
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Run Dissection
  const handleRunAudit = async (e?: React.FormEvent, customHandle?: string) => {
    if (e) e.preventDefault();
    const targetHandle = (customHandle || usernameInput).trim();
    if (!targetHandle || isAuditing) return;

    setIsAuditing(true);
    setAuditError(null);
    try {
      const res = await fetch('/api/social/audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: targetHandle,
          platform: selectedPlatform,
          clientId: company.id,
          businessContext: `اسم المسوق/الشركة: ${company.name} | المجال: ${company.industry} | الجمهور المستهدف: ${company.target_audience}`
        })
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setAuditResult(data);
      } else {
        setAuditError(data.error || 'تعذر تشريح الحساب، يرجى التأكد من كتابة اليوزرنيم بشكل صحيح.');
      }
    } catch (err: any) {
      console.error('Audit failed:', err);
      setAuditError('حدث خطأ أثناء الاتصال بالخادم، يرجى المحاولة مرة أخرى.');
    } finally {
      setIsAuditing(false);
    }
  };

  // Bridge from a specific reel hook directly to the script factory
  const handleBridgeReelToScripts = (reel: any) => {
    const topic = `ريلز تسويقي مستوحى من هوك [${reel.title}]: ${reel.howOsamaCanAdaptHook || reel.hookVisualAndVerbal}`;
    setScriptTopic(topic);
    setActiveSubTab('scripts');
    setTimeout(() => {
      triggerScriptGenerationWithTopic(topic);
    }, 200);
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
          competitorHooks: auditResult?.reels ? JSON.stringify(auditResult.reels.slice(0, 3)) : ''
        })
      });

      if (res.ok) {
        const data = await res.json();
        if (data.parsedScripts && Array.isArray(data.parsedScripts) && data.parsedScripts.length > 0) {
          setScriptsResult(data.parsedScripts);
        } else {
          const parsed = parseScriptsSafely(data.scripts);
          setScriptsResult(parsed || data.scripts);
        }
        setSelectedScriptIdx(0);
      }
    } catch (err) {
      console.error('Script generation failed:', err);
    } finally {
      setIsGeneratingScripts(false);
    }
  };

  const handleGenerateScripts = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (isGeneratingScripts) return;
    const finalTopic = scriptTopic.trim() || `أقوى عرض تسويقي وريلز فيروسي لـ ${company.name}`;
    await triggerScriptGenerationWithTopic(finalTopic);
  };

  // Parse scripts from result state
  const parsedScriptList = parseScriptsSafely(scriptsResult);
  const activeScript = parsedScriptList ? parsedScriptList[selectedScriptIdx] || parsedScriptList[0] : null;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Sub-Tabs Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-2 rounded-2xl bg-slate-100 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setActiveSubTab('audit')}
            className={`px-5 py-2.5 rounded-xl text-xs font-black transition-all flex items-center gap-2 ${
              activeSubTab === 'audit'
                ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md'
                : 'text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-white/10'
            }`}
          >
            <Radio className="w-4 h-4" />
            <span>{language === 'ar' ? '🔍 تشريح أي حساب سوشيال ميديا وريلزاته' : 'Account & Reels Dissection'}</span>
          </button>

          <button
            onClick={() => setActiveSubTab('scripts')}
            className={`px-5 py-2.5 rounded-xl text-xs font-black transition-all flex items-center gap-2 ${
              activeSubTab === 'scripts'
                ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md'
                : 'text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-white/10'
            }`}
          >
            <Film className="w-4 h-4" />
            <span>{language === 'ar' ? '🎬 مصنع اسكربتات الريلز الفيروسية' : 'Viral Scripts Engine'}</span>
            {auditResult?.reels && (
              <span className="px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 font-black text-[10px]">
                {auditResult.reels.length} هوكات جاهزة
              </span>
            )}
          </button>
        </div>

        <span className="text-[11px] font-mono text-purple-700 dark:text-purple-300 font-extrabold px-3 py-1 bg-purple-100 dark:bg-purple-950/60 rounded-xl flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>Live Web Scraping & RAG Verified</span>
        </span>
      </div>

      {/* ========================================================================= */}
      {/* 1. UNIVERSAL SOCIAL MEDIA ACCOUNT & REELS DISSECTION                      */}
      {/* ========================================================================= */}
      {activeSubTab === 'audit' && (
        <div className="space-y-6">
          {/* Main Search & Dissect Form */}
          <form onSubmit={handleRunAudit} className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#101426] border-2 border-slate-200 dark:border-white/10 shadow-sm space-y-4">
            <div>
              <h3 className="text-base sm:text-lg font-black text-slate-950 dark:text-white flex items-center gap-2">
                <span>{language === 'ar' ? 'تشريح حساب السوشيال ميديا وريلزاته الحقيقية' : 'Social Media Account & Reels Dissection'}</span>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 font-bold">
                  حساب شخصي • منافس • صانع محتوى
                </span>
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 font-bold mt-1">
                {language === 'ar'
                  ? 'اكتب أي يوزرنيم (مثل: @aburob، حسابك، حساب متجر، أو أي منافس). يقوم النظام بسحب المتابعين الحقيقيين، والمنشورات، وآخر 10-15 ريلز مع تشريح خطافات أول 3 ثوانٍ وكيفية اقتباسها لزيادة مبيعاتك.'
                  : 'Enter any handle (@aburob, competitor, store, or personal account). Pulls real followers, posts, and last 10-15 reels with 3-second hook analysis.'}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <div className="flex-1 relative">
                <input
                  type="text"
                  value={usernameInput}
                  onChange={(e) => setUsernameInput(e.target.value)}
                  placeholder={language === 'ar' ? 'اكتب اسم الحساب هنا (مثال: aburob أو @aburob أو اسم أي متجر/منافس)...' : 'Enter username e.g. @aburob...'}
                  className="w-full px-4 py-3.5 rounded-2xl glass-input text-sm font-bold placeholder:text-slate-400 border-2 border-slate-200 dark:border-white/10 focus:border-purple-500"
                />
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedPlatform('instagram')}
                  className={`px-4 py-3.5 rounded-2xl text-xs font-black flex items-center gap-1.5 transition-all border ${
                    selectedPlatform === 'instagram'
                      ? 'bg-gradient-to-r from-pink-600 via-purple-600 to-indigo-600 text-white border-transparent shadow-md'
                      : 'bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-white/10'
                  }`}
                >
                  <Instagram className="w-4 h-4" />
                  <span>Instagram</span>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedPlatform('facebook')}
                  className={`px-4 py-3.5 rounded-2xl text-xs font-black flex items-center gap-1.5 transition-all border ${
                    selectedPlatform === 'facebook'
                      ? 'bg-blue-600 text-white border-blue-600 shadow-md'
                      : 'bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-white/10'
                  }`}
                >
                  <Facebook className="w-4 h-4" />
                  <span>Facebook</span>
                </button>

                <button
                  type="submit"
                  disabled={isAuditing || !usernameInput.trim()}
                  className="px-7 py-3.5 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-black text-xs shadow-glow-primary hover:opacity-95 disabled:opacity-40 flex items-center gap-2 flex-shrink-0 cursor-pointer"
                >
                  {isAuditing ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4 text-amber-300 fill-amber-300" />}
                  <span>{language === 'ar' ? 'تشريح الحساب والريلز ⚡' : 'Dissect Account & Reels'}</span>
                </button>
              </div>
            </div>

            {/* Quick Click Badges */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-[11px] font-bold text-slate-500">اقتراحات سريعة للفحص:</span>
              <button
                type="button"
                onClick={() => {
                  setUsernameInput('aburob');
                  handleRunAudit(undefined, 'aburob');
                }}
                className="px-2.5 py-1 rounded-xl bg-purple-50 dark:bg-purple-950/40 hover:bg-purple-100 border border-purple-200 dark:border-purple-800 text-[11px] font-bold text-purple-700 dark:text-purple-300 transition-colors cursor-pointer"
              >
                🔥 @aburob (أحمد أبو الرب)
              </button>
              {company.name && (
                <button
                  type="button"
                  onClick={() => {
                    const h = company.name.toLowerCase().replace(/\s+/g, '_');
                    setUsernameInput(h);
                    handleRunAudit(undefined, h);
                  }}
                  className="px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-white/10 hover:bg-slate-200 border border-slate-200 dark:border-white/10 text-[11px] font-bold text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
                >
                  🏢 حساب مشروعك (@{company.name})
                </button>
              )}
            </div>
          </form>

          {/* Error Message */}
          {auditError && (
            <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200 text-xs font-bold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-600" />
              <span>{auditError}</span>
            </div>
          )}

          {/* Loading Indicator */}
          {isAuditing && (
            <div className="p-12 text-center rounded-3xl bg-white dark:bg-[#101426] border-2 border-purple-300 dark:border-purple-500/20 space-y-4 shadow-xl">
              <div className="relative w-16 h-16 mx-auto">
                <div className="absolute inset-0 rounded-full border-4 border-purple-200 dark:border-purple-900 border-t-purple-600 animate-spin" />
                <Zap className="w-6 h-6 text-amber-400 absolute inset-0 m-auto animate-pulse" />
              </div>
              <div className="space-y-1">
                <h4 className="text-base font-black text-slate-950 dark:text-white">
                  {language === 'ar' ? 'جاري الاتصال وسحب بيانات الحساب والريلز الحقيقية...' : 'Connecting to live social engine...'}
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-400 font-bold max-w-md mx-auto">
                  {language === 'ar'
                    ? 'فحص المتابعين الفعليين، تشريح الكابشن وسيكولوجيا خطافات أول 3 ثوانٍ وتوليد استراتيجية الاستفادة لأسامة عودة...'
                    : 'Scraping authentic stats, bio, and extracting viral 3-second hooks...'}
                </p>
              </div>
            </div>
          )}

          {/* Audit Results View */}
          {auditResult && !isAuditing && (
            <div className="space-y-6">
              {/* Profile Overview Card */}
              <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-purple-500/10 via-indigo-500/5 to-transparent border-2 border-purple-300 dark:border-purple-500/30 space-y-5 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-pink-500 via-purple-600 to-indigo-600 p-[2.5px] shadow-lg flex-shrink-0">
                      <div className="w-full h-full rounded-[14px] bg-white dark:bg-[#090a0f] flex items-center justify-center font-black text-2xl text-purple-600">
                        {auditResult.profile.name ? auditResult.profile.name.slice(0, 1).toUpperCase() : '@'}
                      </div>
                    </div>

                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-lg font-black text-slate-950 dark:text-white">
                          {auditResult.profile.name}
                        </h3>
                        <span className="text-xs font-mono px-2 py-0.5 rounded-lg bg-slate-200 dark:bg-white/10 text-slate-800 dark:text-slate-200 font-bold">
                          @{auditResult.profile.username}
                        </span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 border border-purple-300 dark:border-purple-800">
                          {selectedPlatform.toUpperCase()}
                        </span>
                        {auditResult.profile.profileUrl && (
                          <a
                            href={auditResult.profile.profileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-purple-600 hover:text-purple-700 font-bold inline-flex items-center gap-1 underline ms-1"
                          >
                            <span>فتح الحساب</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}
                      </div>

                      {/* Bio */}
                      <p className="text-xs text-slate-700 dark:text-slate-300 font-semibold leading-relaxed max-w-2xl">
                        {auditResult.profile.bio || 'لا يوجد بايو محدد'}
                      </p>
                    </div>
                  </div>

                  {/* Real Stats Badges */}
                  <div className="grid grid-cols-3 sm:flex sm:items-center gap-4 sm:gap-6 text-center bg-white/70 dark:bg-white/5 p-4 rounded-2xl border border-slate-200 dark:border-white/10">
                    <div>
                      <span className="text-xl sm:text-2xl font-black text-purple-600 dark:text-purple-400 block font-mono">
                        {auditResult.profile.followers}
                      </span>
                      <span className="text-[11px] text-slate-600 dark:text-slate-400 font-bold">متابع (Followers)</span>
                    </div>
                    <div className="border-s border-slate-200 dark:border-white/10 ps-4 sm:ps-6">
                      <span className="text-xl sm:text-2xl font-black text-slate-950 dark:text-white block font-mono">
                        {auditResult.profile.following}
                      </span>
                      <span className="text-[11px] text-slate-600 dark:text-slate-400 font-bold">يتابعهم (Following)</span>
                    </div>
                    <div className="border-s border-slate-200 dark:border-white/10 ps-4 sm:ps-6">
                      <span className="text-xl sm:text-2xl font-black text-slate-950 dark:text-white block font-mono">
                        {auditResult.profile.postsCount}
                      </span>
                      <span className="text-[11px] text-slate-600 dark:text-slate-400 font-bold">منشور (Posts)</span>
                    </div>
                  </div>
                </div>

                {/* Strategic Relationship & Classification Banner */}
                <div className="p-4 rounded-2xl bg-white/90 dark:bg-[#12162a] border border-purple-300 dark:border-purple-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="p-1.5 rounded-xl bg-purple-100 dark:bg-purple-900/60 text-purple-600 dark:text-purple-300">
                      <UserCheck className="w-4 h-4" />
                    </span>
                    <div>
                      <span className="text-xs font-black text-slate-900 dark:text-white block">
                        تصنيف الحساب: {auditResult.profile.category || auditResult.profile.accountType}
                      </span>
                      <span className="text-[11px] text-purple-700 dark:text-purple-300 font-bold">
                        {auditResult.profile.relationshipToOsama}
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      setActiveSubTab('scripts');
                      setScriptTopic(auditResult.factoryTopic || `استراتيجية تفوق مستوحاة من ريلز @${auditResult.profile.username}`);
                    }}
                    className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-black flex items-center gap-1.5 shadow-sm self-start sm:self-auto flex-shrink-0 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>تحويل لمصنع الاسكربتات 🎬</span>
                  </button>
                </div>
              </div>

              {/* 10-15 Scraped Reels & Viral Hooks Showcase */}
              {auditResult.reels && auditResult.reels.length > 0 && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm sm:text-base font-black text-slate-950 dark:text-white flex items-center gap-2">
                      <Flame className="w-5 h-5 text-amber-500" />
                      <span>{language === 'ar' ? `تشريح آخر ${auditResult.reels.length} ريلز مسحوبة وأسرار الخطافات (Hooks):` : `Analyzed Reels & Hooks (${auditResult.reels.length}):`}</span>
                    </h4>
                    <span className="text-xs text-slate-500 font-bold">انقر على أي ريلز لتحويله لاسكربت</span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {auditResult.reels.map((reel: any, idx: number) => (
                      <div 
                        key={idx} 
                        className="p-5 rounded-3xl bg-white dark:bg-[#12162a] border-2 border-slate-200 dark:border-white/10 hover:border-purple-400 dark:hover:border-purple-500/50 transition-all shadow-sm flex flex-col justify-between space-y-4 group"
                      >
                        <div className="space-y-3">
                          {/* Header: Title and Views */}
                          <div className="flex items-start justify-between gap-2">
                            <span className="px-2 py-0.5 rounded-lg bg-purple-100 dark:bg-purple-950 text-purple-800 dark:text-purple-300 font-black text-[11px] font-mono">
                              #{idx + 1}
                            </span>
                            <span className="px-2.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 font-black text-[10px] font-mono flex items-center gap-1">
                              <Eye className="w-3 h-3" />
                              <span>{reel.views}</span>
                            </span>
                          </div>

                          <h5 className="text-xs sm:text-sm font-black text-slate-950 dark:text-white line-clamp-2">
                            {reel.title}
                          </h5>

                          {/* 3-Second Hook */}
                          <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/20 space-y-1">
                            <span className="text-[10px] font-black text-amber-700 dark:text-amber-300 uppercase tracking-wider block flex items-center gap-1">
                              <Zap className="w-3 h-3 fill-amber-500 text-amber-500" />
                              <span>الخطاف في أول 3 ثوانٍ (Hook):</span>
                            </span>
                            <p className="text-xs font-bold text-slate-900 dark:text-amber-100 leading-relaxed">
                              "{reel.hookVisualAndVerbal}"
                            </p>
                          </div>

                          {/* Psychological Trigger */}
                          <div className="flex items-center gap-1.5 text-[11px] font-bold text-purple-700 dark:text-purple-300">
                            <Sparkles className="w-3.5 h-3.5 flex-shrink-0" />
                            <span>المحرك النفسي: {reel.psychologicalTrigger}</span>
                          </div>

                          {/* How Osama Can Adapt This Hook */}
                          <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 space-y-1">
                            <span className="text-[10px] font-black text-emerald-700 dark:text-emerald-300 uppercase tracking-wider block flex items-center gap-1">
                              <Lightbulb className="w-3 h-3 text-emerald-500" />
                              <span>💡 كيف يستفيد أسامة عودة من هذا الهوك:</span>
                            </span>
                            <p className="text-xs font-bold text-slate-800 dark:text-emerald-100 leading-relaxed">
                              {reel.howOsamaCanAdaptHook}
                            </p>
                          </div>
                        </div>

                        {/* Action Bridge Button */}
                        <button
                          onClick={() => handleBridgeReelToScripts(reel)}
                          className="w-full py-2.5 rounded-2xl bg-purple-100 hover:bg-purple-200 dark:bg-purple-900/40 dark:hover:bg-purple-900/60 text-xs font-black text-purple-900 dark:text-purple-200 transition-all flex items-center justify-center gap-2 group-hover:shadow-md cursor-pointer"
                        >
                          <Film className="w-3.5 h-3.5" />
                          <span>كتابة اسكربت ريلز كامل من هذا الهوك 🎬</span>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Comprehensive Diagnostic & Strategic Report */}
              <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#0c0f1e] border-2 border-purple-400 dark:border-purple-500/40 space-y-4 shadow-xl">
                <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-white/10">
                  <div className="flex items-center gap-2.5">
                    <Sparkles className="w-5 h-5 text-purple-600" />
                    <h3 className="text-base sm:text-lg font-black text-slate-950 dark:text-white">
                      {language === 'ar' ? 'التقرير الاستراتيجي والتشريحي المتقدم (Strategic Diagnostic Report)' : 'Diagnostic Report'}
                    </h3>
                  </div>

                  <button
                    onClick={() => handleCopy(auditResult.auditReport, 'audit_rep')}
                    className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-white/10 text-xs font-bold text-slate-800 dark:text-white flex items-center gap-1.5 cursor-pointer"
                  >
                    {copiedId === 'audit_rep' ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                    <span>{copiedId === 'audit_rep' ? 'تم النسخ' : 'نسخ التقرير كاملاً'}</span>
                  </button>
                </div>

                <div className="text-xs sm:text-sm text-slate-950 dark:text-slate-100 leading-relaxed whitespace-pre-wrap font-sans font-medium">
                  {auditResult.auditReport}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* 2. VIRAL REELS SCRIPTS ENGINE (مصنع الاسكربتات)                            */}
      {/* ========================================================================= */}
      {activeSubTab === 'scripts' && (
        <div className="space-y-6">
          <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#101426] border-2 border-purple-400 dark:border-purple-500/30 shadow-lg space-y-6">
            <div>
              <h3 className="text-base sm:text-lg font-black text-slate-950 dark:text-white flex items-center gap-2">
                <Film className="w-5 h-5 text-purple-600" />
                <span>{language === 'ar' ? 'مصنع اسكربتات الريلز الفيروسية (Scene-by-Scene Script Factory)' : 'Viral Scripts Engine'}</span>
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 font-bold mt-1">
                {language === 'ar'
                  ? 'حوّل أي خطاف فيروسي تم تشريحه إلى اسكربت تصوير احترافي فوري (مشهد بمشهد، مع حركة الكاميرا، الكلام الصوتي، والنص المكتوب على الشاشة والـ CTA القاتل وفق تسلسل الأدمغة الثلاثة Triune Brain).'
                  : 'Convert viral hooks into production-ready filming scripts with scene timing and visual directions.'}
              </p>
            </div>

            <form onSubmit={handleGenerateScripts} className="space-y-4">
              <div>
                <label className="text-xs font-black text-slate-800 dark:text-slate-200 block mb-1.5">
                  موضوع الاسكربت أو الهوك المختار:
                </label>
                <input
                  type="text"
                  value={scriptTopic}
                  onChange={(e) => setScriptTopic(e.target.value)}
                  placeholder={language === 'ar' ? 'اكتب موضوع الريلز أو اختر هوك من التبويب السابق...' : 'Enter script topic or hook...'}
                  className="w-full px-4 py-3.5 rounded-2xl glass-input text-xs sm:text-sm font-bold placeholder:text-slate-400 border-2 border-slate-200 dark:border-white/10"
                />
              </div>

              <div className="flex items-center justify-between">
                <button
                  type="submit"
                  disabled={isGeneratingScripts || !scriptTopic.trim()}
                  className="px-8 py-3.5 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-black text-xs shadow-glow-primary hover:opacity-95 disabled:opacity-40 flex items-center gap-2 cursor-pointer"
                >
                  {isGeneratingScripts ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                  <span>{language === 'ar' ? 'توليد اسكربت ريلز كامل مشهد بمشهد 🎬' : 'Generate Production Script'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveSubTab('audit')}
                  className="text-xs font-bold text-purple-600 hover:text-purple-700 flex items-center gap-1 cursor-pointer"
                >
                  <span>العودة لاختيار هوك آخر من تشريح الحساب</span>
                  <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
                </button>
              </div>
            </form>
          </div>

          {/* Script Generation Loading View */}
          {isGeneratingScripts && (
            <div className="p-12 text-center rounded-3xl bg-white dark:bg-[#101426] border-2 border-purple-300 dark:border-purple-500/20 space-y-4 shadow-xl">
              <div className="relative w-16 h-16 mx-auto">
                <div className="absolute inset-0 rounded-full border-4 border-purple-200 dark:border-purple-900 border-t-purple-600 animate-spin" />
                <Film className="w-6 h-6 text-purple-600 absolute inset-0 m-auto animate-pulse" />
              </div>
              <div className="space-y-1">
                <h4 className="text-sm sm:text-base font-black text-slate-950 dark:text-white">
                  جاري كتابة الاسكربت الاحترافي وتوزيع المشاهد وفق نموذج الأدمغة الثلاثة (Triune Brain)...
                </h4>
                <p className="text-xs text-slate-500 font-bold max-w-md mx-auto">
                  هندسة الخطاف (0-3s عقل الزواحف)، المشاعر والقصة (4-25s الدماغ المتوسط)، البرهان المنطقي (26-45s القشرة المخية)، والـ CTA الفوري...
                </p>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* PRODUCTION-READY VISUAL SCRIPT STUDIO (REPLACES RAW JSON DUMP)            */}
          {/* ========================================================================= */}
          {scriptsResult && !isGeneratingScripts && (
            <div className="space-y-6">
              {parsedScriptList && parsedScriptList.length > 0 ? (
                <div className="space-y-6">
                  {/* Script Switcher Tabs & Quick Copy Actions */}
                  <div className="p-4 rounded-3xl bg-white dark:bg-[#101426] border-2 border-purple-400 dark:border-purple-500/30 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-md">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-black text-slate-700 dark:text-slate-300 me-2 flex items-center gap-1.5">
                        <Layers className="w-4 h-4 text-purple-600" />
                        <span>اختر الاسكربت:</span>
                      </span>

                      {parsedScriptList.map((script, idx) => (
                        <button
                          key={idx}
                          onClick={() => setSelectedScriptIdx(idx)}
                          className={`px-4 py-2.5 rounded-2xl text-xs font-black transition-all flex items-center gap-2 border cursor-pointer ${
                            selectedScriptIdx === idx
                              ? 'bg-purple-600 text-white border-purple-600 shadow-md scale-105'
                              : 'bg-slate-50 dark:bg-white/5 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-white/10 hover:bg-purple-50 dark:hover:bg-purple-950/40'
                          }`}
                        >
                          <span>🎬 اسكربت {idx + 1}</span>
                          {script.pace_energy && (
                            <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                              selectedScriptIdx === idx
                                ? 'bg-white/20 text-white'
                                : 'bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300'
                            }`}>
                              {script.pace_energy}
                            </span>
                          )}
                        </button>
                      ))}
                    </div>

                    {/* Fast Copy Actions */}
                    {activeScript && (
                      <div className="flex items-center gap-2 self-start md:self-auto">
                        <button
                          onClick={() => handleCopy(formatTeleprompterForCopy(activeScript), `teleprompter_${selectedScriptIdx}`)}
                          className="px-3.5 py-2 rounded-xl bg-amber-50 dark:bg-amber-950/40 hover:bg-amber-100 border border-amber-300 dark:border-amber-700 text-amber-900 dark:text-amber-200 text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer shadow-sm"
                          title="نسخ نص ملقن التصوير للقراءة المباشرة أمام الكاميرا بدون كود"
                        >
                          {copiedId === `teleprompter_${selectedScriptIdx}` ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Mic className="w-3.5 h-3.5 text-amber-600" />}
                          <span>{copiedId === `teleprompter_${selectedScriptIdx}` ? 'تم نسخ الملقن' : '🎙️ ملقن التصوير (Teleprompter)'}</span>
                        </button>

                        <button
                          onClick={() => handleCopy(formatFullScriptForCopy(activeScript, selectedScriptIdx), `script_${selectedScriptIdx}`)}
                          className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer shadow-sm"
                        >
                          {copiedId === `script_${selectedScriptIdx}` ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                          <span>{copiedId === `script_${selectedScriptIdx}` ? 'تم النسخ' : '📋 نسخ الاسكربت بالكامل'}</span>
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Active Script Details View */}
                  {activeScript && (
                    <div className="space-y-6">
                      {/* Script Header Meta Card */}
                      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-purple-500/10 via-indigo-500/5 to-transparent border-2 border-purple-400 dark:border-purple-500/30 space-y-4 shadow-sm">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="space-y-1">
                            <span className="text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 font-black">
                              {activeScript.pace_energy || 'Direct Response Copywriting'}
                            </span>
                            <h3 className="text-lg sm:text-xl font-black text-slate-950 dark:text-white">
                              {activeScript.title}
                            </h3>
                          </div>

                          <div className="flex items-center gap-3">
                            <span className="px-3 py-1.5 rounded-2xl bg-white dark:bg-white/10 border border-slate-200 dark:border-white/10 text-xs font-black text-slate-800 dark:text-slate-200 flex items-center gap-1.5 font-mono shadow-sm">
                              <Clock className="w-3.5 h-3.5 text-purple-600" />
                              <span>⏱️ {activeScript.duration_seconds || 50} ثانية</span>
                            </span>
                          </div>
                        </div>

                        {activeScript.target_audience_segment && (
                          <div className="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-300">
                            <Target className="w-4 h-4 text-purple-600 flex-shrink-0" />
                            <span><strong>الشريحة المستهدفة:</strong> {activeScript.target_audience_segment}</span>
                          </div>
                        )}
                      </div>

                      {/* Scene 1: The Hook (0 - 3 seconds) */}
                      {activeScript.hook && (
                        <div className="p-6 sm:p-7 rounded-3xl bg-amber-50/70 dark:bg-amber-950/20 border-2 border-amber-400 dark:border-amber-500/40 space-y-4 shadow-md relative overflow-hidden">
                          <div className="flex items-center justify-between border-b border-amber-200 dark:border-amber-900/40 pb-3">
                            <div className="flex items-center gap-2.5">
                              <span className="p-2 rounded-xl bg-amber-500 text-slate-950 font-black">
                                <Zap className="w-4 h-4 fill-slate-950" />
                              </span>
                              <div>
                                <h4 className="text-sm sm:text-base font-black text-amber-950 dark:text-amber-100">
                                  المشهد 1: الخطاف الصادم (Crocodile Brain Hook)
                                </h4>
                                <span className="text-[11px] font-bold text-amber-800 dark:text-amber-300">
                                  ⏱️ {activeScript.hook.timing || '0 - 3 ثوانٍ'} • كسر النمط الفوري (Pattern Interrupt)
                                </span>
                              </div>
                            </div>

                            {activeScript.hook.psychological_trigger && (
                              <span className="text-[11px] font-bold px-3 py-1 rounded-xl bg-amber-200/80 dark:bg-amber-900/60 text-amber-950 dark:text-amber-200">
                                🧠 المحرك: {activeScript.hook.psychological_trigger}
                              </span>
                            )}
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {/* Visual Action */}
                            <div className="p-4 rounded-2xl bg-white dark:bg-[#101426] border border-amber-300 dark:border-amber-700/30 space-y-1.5 shadow-sm">
                              <span className="text-[11px] font-black text-amber-700 dark:text-amber-400 flex items-center gap-1.5">
                                <Camera className="w-3.5 h-3.5" />
                                <span>حركة الكاميرا وتوجيه الإخراج (Visual Action):</span>
                              </span>
                              <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 leading-relaxed">
                                {activeScript.hook.visual_action}
                              </p>
                            </div>

                            {/* On-Screen Text Sticker */}
                            <div className="p-4 rounded-2xl bg-white dark:bg-[#101426] border border-amber-300 dark:border-amber-700/30 space-y-1.5 shadow-sm">
                              <span className="text-[11px] font-black text-amber-700 dark:text-amber-400 flex items-center gap-1.5">
                                <FileText className="w-3.5 h-3.5" />
                                <span>نص الشاشة الصادم (On-Screen Text):</span>
                              </span>
                              <div className="p-2.5 rounded-xl bg-slate-950 text-amber-300 font-black text-xs sm:text-sm text-center border border-amber-400/50 shadow-inner">
                                "{activeScript.hook.on_screen_text}"
                              </div>
                            </div>
                          </div>

                          {/* Spoken Audio Voiceover */}
                          <div className="p-4 rounded-2xl bg-amber-100/90 dark:bg-amber-900/40 border border-amber-300 dark:border-amber-600/40 space-y-1.5">
                            <span className="text-[11px] font-black text-amber-900 dark:text-amber-200 flex items-center gap-1.5">
                              <Mic className="w-3.5 h-3.5 text-amber-700 dark:text-amber-300" />
                              <span>الكلام الصوتي المنطوق (Spoken Audio Hook):</span>
                            </span>
                            <p className="text-sm font-black text-amber-950 dark:text-amber-50 leading-relaxed font-sans">
                              🗣️ "{activeScript.hook.audio_hook}"
                            </p>
                          </div>
                        </div>
                      )}

                      {/* Body Scenes (The Body / Midbrain & Contrast Bias) */}
                      {Array.isArray(activeScript.body) && activeScript.body.length > 0 && (
                        <div className="space-y-4">
                          <h4 className="text-sm sm:text-base font-black text-slate-950 dark:text-white flex items-center gap-2">
                            <Film className="w-4 h-4 text-purple-600" />
                            <span>مشاهد جسم الاسكربت وسرد القصة (The Body - Midbrain Engagement):</span>
                          </h4>

                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            {activeScript.body.map((scene, sIdx) => (
                              <div 
                                key={sIdx} 
                                className="p-5 rounded-3xl bg-white dark:bg-[#12162a] border-2 border-purple-200 dark:border-purple-500/20 hover:border-purple-400 dark:hover:border-purple-500/40 transition-all space-y-3.5 shadow-sm flex flex-col justify-between"
                              >
                                <div className="space-y-3">
                                  <div className="flex items-center justify-between border-b border-slate-100 dark:border-white/5 pb-2">
                                    <span className="px-2.5 py-1 rounded-xl bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 font-black text-xs font-mono">
                                      مشهد #{scene.scene_number || scene.scene || sIdx + 1}
                                    </span>
                                    {scene.timing && (
                                      <span className="text-[10px] font-bold text-slate-500 font-mono">
                                        ⏱️ {scene.timing}
                                      </span>
                                    )}
                                  </div>

                                  {/* Visual */}
                                  <div className="space-y-1">
                                    <span className="text-[10px] font-black text-slate-500 dark:text-slate-400 block flex items-center gap-1">
                                      <Camera className="w-3 h-3 text-purple-600" />
                                      <span>الكاميرا والإخراج:</span>
                                    </span>
                                    <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 leading-relaxed">
                                      {scene.visual_description}
                                    </p>
                                  </div>

                                  {/* Audio */}
                                  <div className="p-3 rounded-2xl bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800/40 space-y-1">
                                    <span className="text-[10px] font-black text-purple-800 dark:text-purple-300 block flex items-center gap-1">
                                      <Mic className="w-3 h-3" />
                                      <span>الكلام الصوتي:</span>
                                    </span>
                                    <p className="text-xs font-bold text-purple-950 dark:text-purple-100 leading-relaxed">
                                      "{scene.audio_description}"
                                    </p>
                                  </div>
                                </div>

                                {/* On-Screen Text */}
                                {scene.on_screen_text && (
                                  <div className="pt-2 border-t border-slate-100 dark:border-white/5">
                                    <span className="text-[10px] font-bold text-slate-500 block mb-1">نص الشاشة:</span>
                                    <div className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-white/10 text-slate-900 dark:text-slate-200 font-bold text-xs text-center">
                                      {scene.on_screen_text}
                                    </div>
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Neocortex Proof & Risk Mitigation (If Available) */}
                      {activeScript.proof && (
                        <div className="p-5 sm:p-6 rounded-3xl bg-blue-50/60 dark:bg-blue-950/20 border-2 border-blue-300 dark:border-blue-500/30 space-y-3 shadow-sm">
                          <div className="flex items-center gap-2 text-blue-900 dark:text-blue-200 font-black text-xs sm:text-sm">
                            <ShieldCheck className="w-4 h-4 text-blue-600" />
                            <span>البرهان المنطقي ودفع المخاطر (Neocortex Proof & Risk Reversal):</span>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                            {activeScript.proof.logical_proof && (
                              <div className="p-3 rounded-2xl bg-white dark:bg-[#101426] border border-blue-200 dark:border-blue-800/30">
                                <strong className="text-blue-800 dark:text-blue-300 block mb-0.5">📊 الدليل والأرقام:</strong>
                                <span className="text-slate-800 dark:text-slate-200 font-bold">{activeScript.proof.logical_proof}</span>
                              </div>
                            )}
                            {activeScript.proof.risk_mitigation && (
                              <div className="p-3 rounded-2xl bg-white dark:bg-[#101426] border border-blue-200 dark:border-blue-800/30">
                                <strong className="text-blue-800 dark:text-blue-300 block mb-0.5">🔒 الضمان وإزالة الشكوك:</strong>
                                <span className="text-slate-800 dark:text-slate-200 font-bold">{activeScript.proof.risk_mitigation}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Closing Scene: Frictionless Call to Action */}
                      {activeScript.call_to_action && (
                        <div className="p-6 sm:p-7 rounded-3xl bg-emerald-50/70 dark:bg-emerald-950/20 border-2 border-emerald-400 dark:border-emerald-500/40 space-y-4 shadow-md">
                          <div className="flex items-center justify-between border-b border-emerald-200 dark:border-emerald-900/40 pb-3">
                            <div className="flex items-center gap-2.5">
                              <span className="p-2 rounded-xl bg-emerald-500 text-slate-950 font-black">
                                <Target className="w-4 h-4" />
                              </span>
                              <div>
                                <h4 className="text-sm sm:text-base font-black text-emerald-950 dark:text-emerald-100">
                                  المشهد الأخير: إغلاق الصفقة والدعوة للإجراء (Frictionless Action Trigger)
                                </h4>
                                <span className="text-[11px] font-bold text-emerald-800 dark:text-emerald-300">
                                  ⏱️ {activeScript.call_to_action.timing || '45 - 50 ثانية'} • استجابة مباشرة خالية من الاحتكاك
                                </span>
                              </div>
                            </div>

                            {activeScript.call_to_action.action_keyword && (
                              <span className="text-xs font-black px-3 py-1 rounded-xl bg-emerald-200 dark:bg-emerald-900 text-emerald-950 dark:text-emerald-100 border border-emerald-300 dark:border-emerald-700">
                                كلمة التعليقات: [{activeScript.call_to_action.action_keyword}]
                              </span>
                            )}
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="p-4 rounded-2xl bg-white dark:bg-[#101426] border border-emerald-300 dark:border-emerald-700/30 space-y-1 shadow-sm">
                              <span className="text-[11px] font-black text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                                <Camera className="w-3.5 h-3.5" />
                                <span>حركة الكاميرا وتوجيه الإخراج:</span>
                              </span>
                              <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 leading-relaxed">
                                {activeScript.call_to_action.visual_description}
                              </p>
                            </div>

                            <div className="p-4 rounded-2xl bg-white dark:bg-[#101426] border border-emerald-300 dark:border-emerald-700/30 space-y-1 shadow-sm">
                              <span className="text-[11px] font-black text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                                <FileText className="w-3.5 h-3.5" />
                                <span>النص المكتوب على الشاشة:</span>
                              </span>
                              <div className="p-2.5 rounded-xl bg-slate-950 text-emerald-300 font-black text-xs sm:text-sm text-center border border-emerald-400/50 shadow-inner">
                                "{activeScript.call_to_action.on_screen_text}"
                              </div>
                            </div>
                          </div>

                          <div className="p-4 rounded-2xl bg-emerald-100/90 dark:bg-emerald-900/40 border border-emerald-300 dark:border-emerald-600/40 space-y-1">
                            <span className="text-[11px] font-black text-emerald-900 dark:text-emerald-200 flex items-center gap-1.5">
                              <Mic className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-300" />
                              <span>الكلام الصوتي المنطوق للـ CTA:</span>
                            </span>
                            <p className="text-sm font-black text-emerald-950 dark:text-emerald-50 leading-relaxed font-sans">
                              🗣️ "{activeScript.call_to_action.audio_description}"
                            </p>
                          </div>
                        </div>
                      )}

                      {/* Filming & Editing Notes */}
                      {activeScript.filming_notes && (
                        <div className="p-5 rounded-3xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 space-y-1.5">
                          <span className="text-xs font-black text-purple-700 dark:text-purple-300 flex items-center gap-1.5">
                            <Lightbulb className="w-3.5 h-3.5" />
                            <span>💡 ملاحظات المخرج والمونتاج (Filming & Sound Effects Notes):</span>
                          </span>
                          <p className="text-xs font-bold text-slate-700 dark:text-slate-300 leading-relaxed">
                            {activeScript.filming_notes}
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ) : (
                /* Fallback for clean markdown or text (NEVER shows raw json) */
                <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#0c0f1e] border-2 border-purple-400 dark:border-purple-500/40 space-y-4 shadow-xl">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-white/10">
                    <div className="flex items-center gap-2">
                      <Film className="w-5 h-5 text-purple-600" />
                      <h3 className="text-sm sm:text-base font-black text-slate-950 dark:text-white">
                        اسكربت التصوير الجاهز (Production-Ready Viral Reel Script)
                      </h3>
                    </div>

                    <button
                      onClick={() => handleCopy(typeof scriptsResult === 'string' ? scriptsResult : JSON.stringify(scriptsResult, null, 2), 'script_full')}
                      className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-white/10 text-xs font-bold text-slate-800 dark:text-white flex items-center gap-1.5 cursor-pointer"
                    >
                      {copiedId === 'script_full' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedId === 'script_full' ? 'تم النسخ' : 'نسخ الاسكربت'}</span>
                    </button>
                  </div>

                  <div className="text-xs sm:text-sm text-slate-950 dark:text-slate-100 leading-relaxed whitespace-pre-wrap font-sans font-medium">
                    {typeof scriptsResult === 'string' ? scriptsResult.replace(/```json/gi, '').replace(/```/gi, '').trim() : JSON.stringify(scriptsResult, null, 2)}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
