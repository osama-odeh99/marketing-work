'use client';

import React, { useState, useEffect, useRef } from 'react';
import { 
  Compass, 
  Sparkles, 
  Bot, 
  FileText, 
  Calendar, 
  Send, 
  Check, 
  Copy, 
  RefreshCw, 
  Target, 
  ShieldCheck, 
  Video, 
  Trash2,
  Download,
  Users,
  Package,
  Award,
  HelpCircle,
  Zap,
  CheckCircle2
} from 'lucide-react';
import { useClient } from '@/context/ClientContext';
import { useLanguage } from '@/context/LanguageContext';

interface BuyerPersona {
  persona_type: string;
  name_age: string;
  occupation_income: string;
  interests: string;
  goals: string;
  pain_points: string;
  preferred_channels: string;
  decision_factors: string;
}

interface VSearchStrategy {
  id?: string;
  title: string;
  vision_mission?: {
    vision: string;
    mission: string;
  };
  step1_product_definition?: {
    title: string;
    core_purpose: string;
    key_features: string;
    target_user: string;
    unique_value: string;
    use_scenario: string;
  };
  step2_market_segmentation?: {
    demographic: string;
    psychographic: string;
    behavioral: string;
    geographic: string;
    online_presence: string;
    information_sources: string;
    priority_segments: string;
  };
  step3_competitor_analysis?: {
    top_competitors: string;
    competitors_strategies: string;
    weak_competitors: string;
    competitors_mistakes: string;
    market_gaps: string;
    emerging_competitors: string;
  };
  step4_market_validation?: {
    survey_questions: string[];
    survey_distribution: string;
    informal_testing: string;
  };
  buyer_personas?: BuyerPersona[];
  summary?: string;
}

interface ChatMessage {
  id?: string;
  role: 'user' | 'assistant';
  content: string;
  created?: string;
}

export function StrategyHub() {
  const { activeClient, getBrandDNASystemPrompt } = useClient();
  const { t, language, dir } = useLanguage();

  const [activeTab, setActiveTab] = useState<'strategy' | 'research' | 'content'>('strategy');
  
  // Research Chat State
  const [researchMessages, setResearchMessages] = useState<ChatMessage[]>([]);
  const [researchInput, setResearchInput] = useState('');
  const [isResearchLoading, setIsResearchLoading] = useState(false);
  const [isSummarizing, setIsSummarizing] = useState(false);

  // Approved Strategy State
  const [savedStrategy, setSavedStrategy] = useState<VSearchStrategy | null>(null);
  const [isStrategyLoading, setIsStrategyLoading] = useState(false);
  const [strategyChatInput, setStrategyChatInput] = useState('');
  const [isStrategyChatLoading, setIsStrategyChatLoading] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Content Plan State
  const [contentMessages, setContentMessages] = useState<ChatMessage[]>([]);
  const [contentInput, setContentInput] = useState('');
  const [isContentLoading, setIsContentLoading] = useState(false);

  const chatEndRef = useRef<HTMLDivElement>(null);
  const printableAreaRef = useRef<HTMLDivElement>(null);

  // Load Strategy and Chat History on Workspace Change
  useEffect(() => {
    if (activeClient) {
      loadStrategy();
      loadResearchChat();
      loadContentChat();
    }
  }, [activeClient]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [researchMessages, contentMessages]);

  const loadStrategy = async () => {
    if (!activeClient) return;
    setIsStrategyLoading(true);
    try {
      const res = await fetch(`/api/strategy?clientId=${activeClient.id}`);
      if (res.ok) {
        const data = await res.json();
        setSavedStrategy(data);
      } else {
        setSavedStrategy(null);
      }
    } catch (err) {
      console.error('Error loading strategy:', err);
      setSavedStrategy(null);
    } finally {
      setIsStrategyLoading(false);
    }
  };

  const loadResearchChat = async () => {
    if (!activeClient) return;
    try {
      const res = await fetch(`/api/conversations?clientId=${activeClient.id}&module=strategy_research`);
      if (res.ok) {
        const data = await res.json();
        if (data.length > 0) {
          setResearchMessages(data);
        } else {
          setResearchMessages([
            {
              role: 'assistant',
              content: language === 'ar'
                ? `مرحباً بك! أنا مستشارك وخبير إطار **V-Search Strategy** المخصص لـ **${activeClient.name}** (${activeClient.industry || 'تسويق ونمو'}).\n\nهدفي هو محاورتك وفهم منتجاتك، وأسعارك، ومنافسيك، لنبني معاً **خطة وتحليل سوق متكاملة (V-Search Strategy Framework)** مطابقة لبيانات مساحة عملك الحالية.\n\nأخبرني: ماذا تبيع بالتحديد وما هي باقاتك وأسعارك الحالية؟`
                : `Welcome to the **V-Search Strategy Framework** Discovery Hub for **${activeClient.name}**!\n\nTell me: What do you sell and what are your current price points?`
            }
          ]);
        }
      }
    } catch (err) {
      console.error('Error loading research chat:', err);
    }
  };

  const loadContentChat = async () => {
    if (!activeClient) return;
    try {
      const res = await fetch(`/api/conversations?clientId=${activeClient.id}&module=content_strategy`);
      if (res.ok) {
        const data = await res.json();
        if (data.length > 0) {
          setContentMessages(data);
        } else {
          setContentMessages([
            {
              role: 'assistant',
              content: language === 'ar'
                ? `مرحباً! هنا استوديو **استراتيجية المحتوى والريلز** لـ **${activeClient.name}**.\n\nاطلب مني توليد ركائز المحتوى (Content Pillars)، أفكار ريلز 7 ثوانٍ، أو اسكربتات فيديوهات تفصيلية مع الخطاف البصري والنص وطريقة التصوير.`
                : `Welcome to the Content & Reels Strategy Studio for **${activeClient.name}**.`
            }
          ]);
        }
      }
    } catch (err) {}
  };

  // Send Message in Research Chat
  const handleSendResearch = async (customText?: string) => {
    const textToSend = customText || researchInput;
    if (!textToSend.trim() || isResearchLoading || !activeClient) return;

    const newHistory: ChatMessage[] = [...researchMessages, { role: 'user', content: textToSend }];
    setResearchMessages(newHistory);
    if (!customText) setResearchInput('');
    setIsResearchLoading(true);

    fetch('/api/conversations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        client_id: activeClient.id,
        module: 'strategy_research',
        role: 'user',
        content: textToSend
      })
    }).catch(console.error);

    try {
      const res = await fetch('/api/strategy/research-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: textToSend,
          history: newHistory,
          brandDNA: getBrandDNASystemPrompt(),
          mode: 'chat',
          language
        })
      });

      if (res.ok) {
        const data = await res.json();
        const assistantMsg: ChatMessage = { role: 'assistant', content: data.response };
        setResearchMessages([...newHistory, assistantMsg]);

        fetch('/api/conversations', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            client_id: activeClient.id,
            module: 'strategy_research',
            role: 'assistant',
            content: data.response
          })
        }).catch(console.error);
      }
    } catch (err) {
      console.error('Research chat error:', err);
    } finally {
      setIsResearchLoading(false);
    }
  };

  // Synthesize & Lock in V-Search Strategy to PocketBase
  const handleSummarizeAndSaveStrategy = async () => {
    if (!activeClient || isSummarizing) return;
    setIsSummarizing(true);
    try {
      const res = await fetch('/api/strategy/research-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          history: researchMessages,
          brandDNA: getBrandDNASystemPrompt(),
          mode: 'summarize_strategy',
          language
        })
      });

      if (res.ok) {
        const data = await res.json();
        if (data.strategy) {
          const saveRes = await fetch('/api/strategy', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              client_id: activeClient.id,
              ...data.strategy
            })
          });

          if (saveRes.ok) {
            const savedData = await saveRes.json();
            setSavedStrategy(savedData);
            setActiveTab('strategy');
          }
        }
      }
    } catch (err) {
      console.error('Failed to summarize V-Search strategy:', err);
    } finally {
      setIsSummarizing(false);
    }
  };

  // Instant 1-Click Generate V-Search Strategy from Brand DNA
  const handleGenerateInstantStrategy = async () => {
    if (!activeClient || isSummarizing) return;
    setIsSummarizing(true);
    try {
      const initialPrompt = [
        {
          role: 'user',
          content: `أريد توليد خطة وتحليل سوق متكاملة وفق إطار V-Search Framework لبراند ${activeClient.name} في مجال ${activeClient.industry || 'التجارة والتسويق'}. الجمهور المستهدف: ${activeClient.target_audience || 'العملاء المهتمين بالجودة'}. ميزتنا الفريدة: ${activeClient.usp || 'جودة وسرعة وخدمة ممتازة'}.`
        }
      ];

      const res = await fetch('/api/strategy/research-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          history: initialPrompt,
          brandDNA: getBrandDNASystemPrompt(),
          mode: 'summarize_strategy',
          language
        })
      });

      if (res.ok) {
        const data = await res.json();
        if (data.strategy) {
          const saveRes = await fetch('/api/strategy', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              client_id: activeClient.id,
              ...data.strategy
            })
          });

          if (saveRes.ok) {
            const savedData = await saveRes.json();
            setSavedStrategy(savedData);
          }
        }
      }
    } catch (err) {
      console.error('Instant strategy generation error:', err);
    } finally {
      setIsSummarizing(false);
    }
  };

  // Chat with Approved Strategy
  const handleSendStrategyChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!strategyChatInput.trim() || isStrategyChatLoading || !activeClient) return;

    const userText = strategyChatInput;
    setStrategyChatInput('');
    setIsStrategyChatLoading(true);

    try {
      const prompt = `
[CONTEXT: CURRENT APPROVED V-SEARCH MARKETING STRATEGY FOR ${activeClient.name}]
${JSON.stringify(savedStrategy, null, 2)}

[USER QUESTION / MODIFICATION REQUEST]
${userText}
      `.trim();

      const res = await fetch('/api/consultant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt,
          persona: 'full_strategist',
          clientId: activeClient.id,
          brandDNA: getBrandDNASystemPrompt(),
          language
        })
      });

      if (res.ok) {
        const data = await res.json();
        setResearchMessages(prev => [
          ...prev,
          { role: 'user', content: userText },
          { role: 'assistant', content: data.response }
        ]);
        setActiveTab('research');
      }
    } catch (err) {
      console.error('Error in strategy chat:', err);
    } finally {
      setIsStrategyChatLoading(false);
    }
  };

  // Send Message in Content Strategy
  const handleSendContent = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!contentInput.trim() || isContentLoading || !activeClient) return;

    const userText = contentInput;
    const newHistory: ChatMessage[] = [...contentMessages, { role: 'user', content: userText }];
    setContentMessages(newHistory);
    setContentInput('');
    setIsContentLoading(true);

    fetch('/api/conversations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        client_id: activeClient.id,
        module: 'content_strategy',
        role: 'user',
        content: userText
      })
    }).catch(console.error);

    try {
      const res = await fetch('/api/consultant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: userText,
          persona: 'brand_creator',
          clientId: activeClient.id,
          brandDNA: getBrandDNASystemPrompt(),
          language
        })
      });

      if (res.ok) {
        const data = await res.json();
        const assistantMsg: ChatMessage = { role: 'assistant', content: data.response };
        setContentMessages([...newHistory, assistantMsg]);

        fetch('/api/conversations', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            client_id: activeClient.id,
            module: 'content_strategy',
            role: 'assistant',
            content: data.response
          })
        }).catch(console.error);
      }
    } catch (err) {
      console.error('Content chat error:', err);
    } finally {
      setIsContentLoading(false);
    }
  };

  const handleCopyText = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleClearHistory = async (module: string) => {
    if (!activeClient) return;
    if (!confirm(language === 'ar' ? 'هل أنت متأكد من مسح تاريخ المحادثة من قاعدة البيانات؟' : 'Are you sure you want to clear chat history?')) return;
    await fetch(`/api/conversations?clientId=${activeClient.id}&module=${module}`, { method: 'DELETE' });
    if (module === 'strategy_research') {
      loadResearchChat();
    } else {
      loadContentChat();
    }
  };

  if (!activeClient) {
    return <div className="p-8 text-center text-slate-500 font-bold">No active workspace selected.</div>;
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in pb-12">
      {/* Top Banner */}
      <div className="p-6 rounded-3xl glass-panel relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-purple-600/20 via-cyan-600/10 to-transparent rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5 mb-1.5">
              <span className="p-2 rounded-xl bg-purple-100 dark:bg-purple-500/20 text-purple-700 dark:text-purple-400">
                <Compass className="w-5 h-5" />
              </span>
              <h1 className="text-xl font-black text-slate-950 dark:text-white tracking-tight">
                {language === 'ar' ? `خطة وتحليل سوق (${activeClient.name})` : `Market Strategy: ${activeClient.name}`}
              </h1>
            </div>
            <p className="text-xs text-slate-700 dark:text-slate-200 max-w-2xl leading-relaxed font-semibold">
              {language === 'ar'
                ? `إطار عمل استراتيجي V-Search مخصص ومربوط مع مساحة عمل [${activeClient.name}] لتحليل المنتجات، تجزئة السوق، المنافسين، وشخصيات المشترين.`
                : `Tailored V-Search framework bound to workspace [${activeClient.name}].`}
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="text-xs font-mono px-3.5 py-1.5 rounded-xl bg-purple-100 dark:bg-purple-950/80 border border-purple-300 dark:border-purple-500/40 text-purple-950 dark:text-purple-300 font-black">
              {savedStrategy ? (language === 'ar' ? '✓ خطة V-Search معتمدة' : '✓ V-Search Strategy Locked') : (language === 'ar' ? 'بانتظار التوليد / الاعتماد' : 'Pending Generation')}
            </span>
          </div>
        </div>
      </div>

      {/* 3 Sub-Tabs Switcher */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 p-1.5 rounded-2xl bg-slate-200 dark:bg-[#121524] border border-slate-300 dark:border-white/10">
        <button
          onClick={() => setActiveTab('strategy')}
          className={`py-3 px-4 rounded-xl text-xs font-black flex items-center justify-center gap-2 transition-all ${
            activeTab === 'strategy'
              ? 'bg-gradient-to-r from-purple-600 via-indigo-600 to-cyan-500 text-white shadow-glow-primary'
              : 'text-slate-800 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
          }`}
        >
          <FileText className="w-4 h-4 text-pink-600 dark:text-pink-300" />
          <span>{language === 'ar' ? '📊 وثيقة V-Search المعتمدة والتحليل' : '📊 Approved V-Search Strategy'}</span>
        </button>

        <button
          onClick={() => setActiveTab('research')}
          className={`py-3 px-4 rounded-xl text-xs font-black flex items-center justify-center gap-2 transition-all ${
            activeTab === 'research'
              ? 'bg-gradient-to-r from-purple-600 via-indigo-600 to-cyan-500 text-white shadow-glow-primary'
              : 'text-slate-800 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
          }`}
        >
          <Bot className="w-4 h-4 text-cyan-700 dark:text-cyan-300" />
          <span>{language === 'ar' ? '🤖 أبحاث السوق والشات التفاعلي' : '🤖 AI Market Co-Pilot'}</span>
        </button>

        <button
          onClick={() => setActiveTab('content')}
          className={`py-3 px-4 rounded-xl text-xs font-black flex items-center justify-center gap-2 transition-all ${
            activeTab === 'content'
              ? 'bg-gradient-to-r from-purple-600 via-indigo-600 to-cyan-500 text-white shadow-glow-primary'
              : 'text-slate-800 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
          }`}
        >
          <Calendar className="w-4 h-4 text-purple-700 dark:text-purple-300" />
          <span>{t('tab_content_plan')}</span>
        </button>
      </div>

      {/* ========================================================================= */}
      {/* TAB 1: APPROVED V-SEARCH STRATEGY DOCUMENT                                */}
      {/* ========================================================================= */}
      {activeTab === 'strategy' && (
        <div className="space-y-6">
          {savedStrategy ? (
            <div className="space-y-6">
              {/* Document Actions Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-white dark:bg-[#121628] border border-slate-300 dark:border-white/10 shadow-sm">
                <div className="flex items-center gap-2 text-xs font-black text-purple-950 dark:text-purple-300">
                  <Award className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                  <span>{language === 'ar' ? `وثيقة V-Search المعتمدة لـ [${activeClient.name}]` : `Approved Strategy for [${activeClient.name}]`}</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleGenerateInstantStrategy}
                    disabled={isSummarizing}
                    className="px-3.5 py-1.5 rounded-xl bg-purple-100 hover:bg-purple-200 dark:bg-purple-600/30 dark:hover:bg-purple-600/50 text-purple-950 dark:text-purple-200 text-xs font-black flex items-center gap-1.5 transition-colors border border-purple-300 dark:border-purple-500/40"
                  >
                    {isSummarizing ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Zap className="w-3.5 h-3.5" />}
                    <span>{language === 'ar' ? 'إعادة التوليد الذكي' : 'Regenerate'}</span>
                  </button>
                  <button
                    onClick={handlePrint}
                    className="px-3.5 py-1.5 rounded-xl bg-cyan-100 hover:bg-cyan-200 dark:bg-cyan-600/20 dark:hover:bg-cyan-600/30 text-cyan-950 dark:text-cyan-200 text-xs font-black flex items-center gap-1.5 transition-colors border border-cyan-300 dark:border-cyan-500/40"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{language === 'ar' ? 'طباعة / تصدير PDF' : 'Print / Export PDF'}</span>
                  </button>
                  <button
                    onClick={() => handleCopyText(JSON.stringify(savedStrategy, null, 2), 'vsearch_raw')}
                    className="px-3.5 py-1.5 rounded-xl bg-slate-200 hover:bg-slate-300 dark:bg-white/10 dark:hover:bg-white/20 text-xs font-black text-slate-950 dark:text-white flex items-center gap-1.5 transition-colors"
                  >
                    {copiedKey === 'vsearch_raw' ? <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedKey === 'vsearch_raw' ? t('copied') : (language === 'ar' ? 'نسخ الخطة' : 'Copy')}</span>
                  </button>
                </div>
              </div>

              {/* Printable Document Container */}
              <div 
                ref={printableAreaRef} 
                className="space-y-8 bg-white dark:bg-[#080b16] text-slate-950 dark:text-white p-6 sm:p-10 rounded-3xl border border-slate-300 dark:border-white/20 shadow-2xl"
              >
                
                {/* Document Header & Title */}
                <div className="text-center space-y-3 pb-6 border-b border-slate-300 dark:border-white/20">
                  <h1 className="text-2xl sm:text-3xl font-black text-slate-950 dark:text-white tracking-tight">
                    {savedStrategy.title || `خطة وتحليل سوق ${activeClient.name} (V-Search Strategy)`}
                  </h1>
                  <div className="inline-flex items-center gap-1.5 text-xs font-mono font-black text-purple-950 dark:text-purple-200 bg-purple-100 dark:bg-purple-950/90 px-4 py-1.5 rounded-full border border-purple-400 dark:border-purple-500/50">
                    <Sparkles className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                    <span>V-Search Strategy Framework</span>
                  </div>
                  <p className="text-xs text-slate-800 dark:text-slate-200 max-w-2xl mx-auto leading-relaxed font-bold">
                    يتضمن هذا المستند التحليل الاستراتيجي الشامل لـ <strong className="text-purple-900 dark:text-purple-300">{activeClient.name}</strong> وفق إطار عمل V-Search لتحويل النشاط التجاري إلى براند متكامل وقابل للتوسع مع التركيز على تجربة العميل والقيمة المدركة.
                  </p>
                </div>

                {/* 1. Vision & Mission (الرؤية والرسالة) */}
                {savedStrategy.vision_mission && (
                  <div className="p-6 rounded-2xl bg-purple-50 dark:bg-[#12162c] border border-purple-300 dark:border-purple-500/50 space-y-3 shadow-md">
                    <h2 className="text-sm font-black text-purple-950 dark:text-purple-300 flex items-center gap-2">
                      <Target className="w-4 h-4 text-purple-700 dark:text-purple-400" />
                      <span>الرؤية والرسالة (Vision & Mission)</span>
                    </h2>
                    <div className="space-y-2 text-xs text-slate-900 dark:text-slate-100 leading-relaxed font-bold">
                      <p>• <strong className="text-purple-950 dark:text-purple-300">الرؤية (Vision):</strong> {savedStrategy.vision_mission.vision}</p>
                      <p>• <strong className="text-purple-950 dark:text-purple-300">الرسالة (Mission):</strong> {savedStrategy.vision_mission.mission}</p>
                    </div>
                  </div>
                )}

                {/* 2. Step 1: Product Definition (تعريف المنتج والقيمة المضافة) */}
                {savedStrategy.step1_product_definition && (
                  <div className="space-y-3">
                    <h2 className="text-sm font-black text-slate-950 dark:text-white flex items-center gap-2">
                      <Package className="w-4 h-4 text-cyan-700 dark:text-cyan-400" />
                      <span>Step 1: Product Definition (تعريف المنتج والقيمة المضافة)</span>
                    </h2>
                    <div className="overflow-x-auto rounded-2xl border-2 border-slate-300 dark:border-white/20 shadow-md">
                      <table className="w-full text-xs text-start border-collapse">
                        <thead>
                          <tr className="bg-purple-200/80 dark:bg-[#1a2038] text-purple-950 dark:text-purple-200 font-black">
                            <th className="p-3.5 border-b-2 border-e border-slate-300 dark:border-white/20 w-1/4">العنصر (Aspect)</th>
                            <th className="p-3.5 border-b-2 border-e border-slate-300 dark:border-white/20 w-1/3">السؤال الأساسي (Question)</th>
                            <th className="p-3.5 border-b-2 border-slate-300 dark:border-white/20">الإجابة والتحليل (Response)</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-300 dark:divide-white/20">
                          <tr className="bg-white dark:bg-[#0f1324]">
                            <td className="p-3.5 font-black border-e border-slate-300 dark:border-white/20 text-purple-950 dark:text-purple-300">1. Title</td>
                            <td className="p-3.5 border-e border-slate-300 dark:border-white/20 font-bold text-slate-800 dark:text-slate-300">ما هو منتجك بالتحديد؟</td>
                            <td className="p-3.5 font-black text-slate-950 dark:text-white">{savedStrategy.step1_product_definition.title}</td>
                          </tr>
                          <tr className="bg-slate-50 dark:bg-[#0a0d1a]">
                            <td className="p-3.5 font-black border-e border-slate-300 dark:border-white/20 text-purple-950 dark:text-purple-300">2. Core Purpose</td>
                            <td className="p-3.5 border-e border-slate-300 dark:border-white/20 font-bold text-slate-800 dark:text-slate-300">ما المشكلة التي يحلها المنتج؟</td>
                            <td className="p-3.5 text-slate-950 dark:text-slate-100 leading-relaxed font-bold">{savedStrategy.step1_product_definition.core_purpose}</td>
                          </tr>
                          <tr className="bg-white dark:bg-[#0f1324]">
                            <td className="p-3.5 font-black border-e border-slate-300 dark:border-white/20 text-purple-950 dark:text-purple-300">3. Key Features</td>
                            <td className="p-3.5 border-e border-slate-300 dark:border-white/20 font-bold text-slate-800 dark:text-slate-300">ما هي الميزات الأساسية؟</td>
                            <td className="p-3.5 text-slate-950 dark:text-slate-100 leading-relaxed font-bold">{savedStrategy.step1_product_definition.key_features}</td>
                          </tr>
                          <tr className="bg-slate-50 dark:bg-[#0a0d1a]">
                            <td className="p-3.5 font-black border-e border-slate-300 dark:border-white/20 text-purple-950 dark:text-purple-300">4. Target User</td>
                            <td className="p-3.5 border-e border-slate-300 dark:border-white/20 font-bold text-slate-800 dark:text-slate-300">لمن هذا المنتج؟</td>
                            <td className="p-3.5 text-slate-950 dark:text-slate-100 leading-relaxed font-bold">{savedStrategy.step1_product_definition.target_user}</td>
                          </tr>
                          <tr className="bg-purple-100 dark:bg-purple-950/80">
                            <td className="p-3.5 font-black border-e border-slate-300 dark:border-white/20 text-purple-950 dark:text-pink-300">5. Unique Value</td>
                            <td className="p-3.5 border-e border-slate-300 dark:border-white/20 text-purple-950 dark:text-white font-black">لماذا يختار العميل متجرك بدلاً من البدائل؟</td>
                            <td className="p-3.5 font-black text-purple-950 dark:text-white leading-relaxed">{savedStrategy.step1_product_definition.unique_value}</td>
                          </tr>
                          <tr className="bg-slate-50 dark:bg-[#0a0d1a]">
                            <td className="p-3.5 font-black border-e border-slate-300 dark:border-white/20 text-purple-950 dark:text-purple-300">6. Use Scenario</td>
                            <td className="p-3.5 border-e border-slate-300 dark:border-white/20 font-bold text-slate-800 dark:text-slate-300">متى وكيف يتم استخدام المنتج؟</td>
                            <td className="p-3.5 text-slate-950 dark:text-slate-100 leading-relaxed font-bold">{savedStrategy.step1_product_definition.use_scenario}</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* 3. Step 2: Market Segmentation (تقسيم السوق والجمهور) */}
                {savedStrategy.step2_market_segmentation && (
                  <div className="space-y-3">
                    <h2 className="text-sm font-black text-slate-950 dark:text-white flex items-center gap-2">
                      <Users className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                      <span>Step 2: Market Segmentation (تقسيم السوق والجمهور المستهدف)</span>
                    </h2>
                    <div className="overflow-x-auto rounded-2xl border-2 border-slate-300 dark:border-white/20 shadow-md">
                      <table className="w-full text-xs text-start border-collapse">
                        <thead>
                          <tr className="bg-purple-200/80 dark:bg-[#1a2038] text-purple-950 dark:text-purple-200 font-black">
                            <th className="p-3.5 border-b-2 border-e border-slate-300 dark:border-white/20 w-1/4">المعيار (Factors)</th>
                            <th className="p-3.5 border-b-2 border-e border-slate-300 dark:border-white/20 w-1/3">التفاصيل (Question)</th>
                            <th className="p-3.5 border-b-2 border-slate-300 dark:border-white/20">تحديد الفئة (Response)</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-300 dark:divide-white/20">
                          <tr className="bg-white dark:bg-[#0f1324]">
                            <td className="p-3.5 font-black border-e border-slate-300 dark:border-white/20 text-emerald-900 dark:text-emerald-300">1. Demographic</td>
                            <td className="p-3.5 border-e border-slate-300 dark:border-white/20 font-bold text-slate-800 dark:text-slate-300">التركيبة الديموغرافية (العمر، الجنس، الدخل، الوظيفة)</td>
                            <td className="p-3.5 text-slate-950 dark:text-slate-100 leading-relaxed font-bold">{savedStrategy.step2_market_segmentation.demographic}</td>
                          </tr>
                          <tr className="bg-slate-50 dark:bg-[#0a0d1a]">
                            <td className="p-3.5 font-black border-e border-slate-300 dark:border-white/20 text-emerald-900 dark:text-emerald-300">2. Psychographic</td>
                            <td className="p-3.5 border-e border-slate-300 dark:border-white/20 font-bold text-slate-800 dark:text-slate-300">نمط الحياة، الاهتمامات، والقيم الشخصية</td>
                            <td className="p-3.5 text-slate-950 dark:text-slate-100 leading-relaxed font-bold">{savedStrategy.step2_market_segmentation.psychographic}</td>
                          </tr>
                          <tr className="bg-white dark:bg-[#0f1324]">
                            <td className="p-3.5 font-black border-e border-slate-300 dark:border-white/20 text-emerald-900 dark:text-emerald-300">3. Behavioral</td>
                            <td className="p-3.5 border-e border-slate-300 dark:border-white/20 font-bold text-slate-800 dark:text-slate-300">سلوك الشراء والولاء للعالمة التجارية</td>
                            <td className="p-3.5 text-slate-950 dark:text-slate-100 leading-relaxed font-bold">{savedStrategy.step2_market_segmentation.behavioral}</td>
                          </tr>
                          <tr className="bg-slate-50 dark:bg-[#0a0d1a]">
                            <td className="p-3.5 font-black border-e border-slate-300 dark:border-white/20 text-emerald-900 dark:text-emerald-300">4. Geographic</td>
                            <td className="p-3.5 border-e border-slate-300 dark:border-white/20 font-bold text-slate-800 dark:text-slate-300">التوزيع الجغرافي والدفع عند الاستلام</td>
                            <td className="p-3.5 text-slate-950 dark:text-slate-100 leading-relaxed font-bold">{savedStrategy.step2_market_segmentation.geographic}</td>
                          </tr>
                          <tr className="bg-white dark:bg-[#0f1324]">
                            <td className="p-3.5 font-black border-e border-slate-300 dark:border-white/20 text-cyan-900 dark:text-cyan-300">5. Online Presence</td>
                            <td className="p-3.5 border-e border-slate-300 dark:border-white/20 font-bold text-slate-800 dark:text-slate-300">المنصات الرقمية المفضلة</td>
                            <td className="p-3.5 font-black text-cyan-950 dark:text-cyan-200 leading-relaxed">{savedStrategy.step2_market_segmentation.online_presence}</td>
                          </tr>
                          <tr className="bg-slate-50 dark:bg-[#0a0d1a]">
                            <td className="p-3.5 font-black border-e border-slate-300 dark:border-white/20 text-emerald-900 dark:text-emerald-300">6. Information Sources</td>
                            <td className="p-3.5 border-e border-slate-300 dark:border-white/20 font-bold text-slate-800 dark:text-slate-300">مصادر الاستلهام والبحث</td>
                            <td className="p-3.5 text-slate-950 dark:text-slate-100 leading-relaxed font-bold">{savedStrategy.step2_market_segmentation.information_sources}</td>
                          </tr>
                          <tr className="bg-emerald-100 dark:bg-emerald-950/60">
                            <td className="p-3.5 font-black border-e border-slate-300 dark:border-white/20 text-emerald-950 dark:text-emerald-300">7. Priority Segments</td>
                            <td className="p-3.5 border-e border-slate-300 dark:border-white/20 text-emerald-950 dark:text-white font-black">الشرائح ذات القيمة الأعلى</td>
                            <td className="p-3.5 font-black text-emerald-950 dark:text-white leading-relaxed">{savedStrategy.step2_market_segmentation.priority_segments}</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* 4. Step 3: Competitor Analysis & Market Gaps (المنافسون والفجوات) */}
                {savedStrategy.step3_competitor_analysis && (
                  <div className="space-y-3">
                    <h2 className="text-sm font-black text-slate-950 dark:text-white flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-amber-700 dark:text-amber-400" />
                      <span>Step 3: Competitor Analysis & Market Gaps (تحليل المنافسين وفجوات السوق)</span>
                    </h2>
                    <div className="overflow-x-auto rounded-2xl border-2 border-slate-300 dark:border-white/20 shadow-md">
                      <table className="w-full text-xs text-start border-collapse">
                        <thead>
                          <tr className="bg-purple-200/80 dark:bg-[#1a2038] text-purple-950 dark:text-purple-200 font-black">
                            <th className="p-3.5 border-b-2 border-e border-slate-300 dark:border-white/20 w-1/4">المحور (Factors)</th>
                            <th className="p-3.5 border-b-2 border-e border-slate-300 dark:border-white/20 w-1/3">السؤال (Question)</th>
                            <th className="p-3.5 border-b-2 border-slate-300 dark:border-white/20">التحليل والفرص (Response)</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-300 dark:divide-white/20">
                          <tr className="bg-white dark:bg-[#0f1324]">
                            <td className="p-3.5 font-black border-e border-slate-300 dark:border-white/20 text-amber-950 dark:text-amber-300">1. Top Competitors</td>
                            <td className="p-3.5 border-e border-slate-300 dark:border-white/20 font-bold text-slate-800 dark:text-slate-300">من هم كبار المنافسين؟</td>
                            <td className="p-3.5 text-slate-950 dark:text-slate-100 leading-relaxed font-bold">{savedStrategy.step3_competitor_analysis.top_competitors}</td>
                          </tr>
                          <tr className="bg-slate-50 dark:bg-[#0a0d1a]">
                            <td className="p-3.5 font-black border-e border-slate-300 dark:border-white/20 text-amber-950 dark:text-amber-300">2. Competitors' Strategies</td>
                            <td className="p-3.5 border-e border-slate-300 dark:border-white/20 font-bold text-slate-800 dark:text-slate-300">نقاط قوة المنافسين الكبار؟</td>
                            <td className="p-3.5 text-slate-950 dark:text-slate-100 leading-relaxed font-bold">{savedStrategy.step3_competitor_analysis.competitors_strategies}</td>
                          </tr>
                          <tr className="bg-white dark:bg-[#0f1324]">
                            <td className="p-3.5 font-black border-e border-slate-300 dark:border-white/20 text-amber-950 dark:text-amber-300">3. Weak Competitors</td>
                            <td className="p-3.5 border-e border-slate-300 dark:border-white/20 font-bold text-slate-800 dark:text-slate-300">من هم المنافسون الضعفاء؟</td>
                            <td className="p-3.5 text-slate-950 dark:text-slate-100 leading-relaxed font-bold">{savedStrategy.step3_competitor_analysis.weak_competitors}</td>
                          </tr>
                          <tr className="bg-slate-50 dark:bg-[#0a0d1a]">
                            <td className="p-3.5 font-black border-e border-slate-300 dark:border-white/20 text-rose-950 dark:text-rose-300">4. Competitors' Mistakes</td>
                            <td className="p-3.5 border-e border-slate-300 dark:border-white/20 font-bold text-slate-800 dark:text-slate-300">ما هي نقاط ضعفهم وأخطاؤهم؟</td>
                            <td className="p-3.5 text-rose-950 dark:text-rose-200 leading-relaxed font-black">{savedStrategy.step3_competitor_analysis.competitors_mistakes}</td>
                          </tr>
                          <tr className="bg-purple-200/90 dark:bg-purple-950/90">
                            <td className="p-3.5 font-black border-e border-slate-300 dark:border-white/20 text-purple-950 dark:text-purple-200">5. Market Gaps</td>
                            <td className="p-3.5 border-e border-slate-300 dark:border-white/20 font-black text-purple-950 dark:text-white">ما الفجوة السوقية التي يمكننا السيطرة عليها؟</td>
                            <td className="p-3.5 font-black text-purple-950 dark:text-white leading-relaxed">{savedStrategy.step3_competitor_analysis.market_gaps}</td>
                          </tr>
                          <tr className="bg-slate-50 dark:bg-[#0a0d1a]">
                            <td className="p-3.5 font-black border-e border-slate-300 dark:border-white/20 text-amber-950 dark:text-amber-300">6. Emerging Competitors</td>
                            <td className="p-3.5 border-e border-slate-300 dark:border-white/20 font-bold text-slate-800 dark:text-slate-300">المنافسون الجدد في السوق؟</td>
                            <td className="p-3.5 text-slate-950 dark:text-slate-100 leading-relaxed font-bold">{savedStrategy.step3_competitor_analysis.emerging_competitors}</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* 5. Step 4: Market Validation (التحقق من السوق وقياس الطلب) */}
                {savedStrategy.step4_market_validation && (
                  <div className="space-y-3">
                    <h2 className="text-sm font-black text-slate-950 dark:text-white flex items-center gap-2">
                      <HelpCircle className="w-4 h-4 text-pink-700 dark:text-pink-400" />
                      <span>Step 4: Market Validation (التحقق من السوق وقياس الطلب)</span>
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="p-5 rounded-2xl bg-slate-100 dark:bg-[#12162a] border-2 border-slate-300 dark:border-white/20 space-y-2.5 shadow-sm">
                        <span className="text-xs font-black text-pink-950 dark:text-pink-300 block">1. استبيان قياس رغبة الشراء (Online Survey)</span>
                        <ul className="space-y-2 text-xs text-slate-950 dark:text-slate-100 font-bold">
                          {savedStrategy.step4_market_validation.survey_questions?.map((q, idx) => (
                            <li key={idx} className="leading-relaxed">• {q}</li>
                          ))}
                        </ul>
                      </div>

                      <div className="p-5 rounded-2xl bg-slate-100 dark:bg-[#12162a] border-2 border-slate-300 dark:border-white/20 space-y-2.5 shadow-sm">
                        <span className="text-xs font-black text-cyan-950 dark:text-cyan-300 block">2. قنوات الوصول للجمهور (Survey Distribution)</span>
                        <p className="text-xs text-slate-950 dark:text-slate-100 leading-relaxed whitespace-pre-wrap font-bold">
                          {savedStrategy.step4_market_validation.survey_distribution}
                        </p>
                      </div>

                      <div className="p-5 rounded-2xl bg-slate-100 dark:bg-[#12162a] border-2 border-slate-300 dark:border-white/20 space-y-2.5 shadow-sm">
                        <span className="text-xs font-black text-emerald-950 dark:text-emerald-300 block">3. الاختبار الميداني السريع (Informal Testing)</span>
                        <p className="text-xs text-slate-950 dark:text-slate-100 leading-relaxed whitespace-pre-wrap font-bold">
                          {savedStrategy.step4_market_validation.informal_testing}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* 6. Buyer Personas (شخصيات العميل المثالي) */}
                {savedStrategy.buyer_personas && savedStrategy.buyer_personas.length > 0 && (
                  <div className="space-y-3">
                    <h2 className="text-sm font-black text-slate-950 dark:text-white flex items-center gap-2">
                      <Users className="w-4 h-4 text-purple-700 dark:text-purple-400" />
                      <span>شخصيات العميل المثالي (Buyer Personas)</span>
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {savedStrategy.buyer_personas.map((bp, idx) => (
                        <div key={idx} className="p-5 rounded-2xl bg-slate-50 dark:bg-[#12162a] border-2 border-purple-300 dark:border-purple-500/40 space-y-3 shadow-lg">
                          <div className="flex items-center justify-between pb-3 border-b-2 border-slate-200 dark:border-white/20">
                            <div>
                              <span className="text-[10px] uppercase font-mono font-black text-purple-950 dark:text-purple-300">
                                Persona {idx + 1}: {bp.persona_type}
                              </span>
                              <h3 className="text-xs font-black text-slate-950 dark:text-white mt-0.5">
                                {bp.name_age}
                              </h3>
                            </div>
                            <span className="text-[10px] font-black text-slate-800 dark:text-slate-300 bg-slate-200 dark:bg-white/10 px-2.5 py-1 rounded-md">{bp.occupation_income}</span>
                          </div>

                          <div className="space-y-2.5 text-xs">
                            <div>
                              <span className="text-[11px] font-black text-slate-900 dark:text-slate-300 block mb-0.5">🎯 الأهداف (Goals):</span>
                              <p className="text-slate-950 dark:text-slate-100 font-bold leading-relaxed">{bp.goals}</p>
                            </div>
                            <div>
                              <span className="text-[11px] font-black text-rose-950 dark:text-rose-400 block mb-0.5">⚠️ نقاط الألم (Pain Points):</span>
                              <p className="text-slate-950 dark:text-slate-100 font-bold leading-relaxed">{bp.pain_points}</p>
                            </div>
                            <div>
                              <span className="text-[11px] font-black text-cyan-950 dark:text-cyan-300 block mb-0.5">📱 القنوات المفضلة:</span>
                              <p className="text-slate-950 dark:text-slate-100 font-bold leading-relaxed">{bp.preferred_channels}</p>
                            </div>
                            <div>
                              <span className="text-[11px] font-black text-emerald-950 dark:text-emerald-300 block mb-0.5">🏆 عوامل اتخاذ القرار:</span>
                              <p className="text-slate-950 dark:text-white font-black leading-relaxed">{bp.decision_factors}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              </div>

              {/* Chat with Strategy to Modify */}
              <div className="p-6 rounded-3xl glass-panel space-y-4 border-purple-300 dark:border-purple-500/30 bg-purple-50/70 dark:bg-purple-950/20">
                <div className="flex items-center gap-2 text-xs font-black text-purple-950 dark:text-purple-300">
                  <Sparkles className="w-4 h-4 text-purple-700 dark:text-purple-400" />
                  <span>{t('chat_with_strategy')}</span>
                </div>
                <form onSubmit={handleSendStrategyChat} className="flex gap-3">
                  <input
                    type="text"
                    value={strategyChatInput}
                    onChange={(e) => setStrategyChatInput(e.target.value)}
                    placeholder={language === 'ar' ? 'اطلب تعديل بند، إضافة فئة أسعار، أو إضافة شخصية عميل جديدة...' : 'Ask for strategy refinement or new persona...'}
                    className="flex-1 px-4 py-2.5 rounded-xl glass-input text-xs font-bold"
                  />
                  <button
                    type="submit"
                    disabled={isStrategyChatLoading || !strategyChatInput.trim()}
                    className="px-5 py-2.5 rounded-xl bg-purple-700 hover:bg-purple-600 text-white font-black text-xs flex items-center gap-1.5 shadow-sm"
                  >
                    {isStrategyChatLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Send className={`w-3.5 h-3.5 ${dir === 'rtl' ? 'rotate-180' : ''}`} />}
                    <span>{language === 'ar' ? 'تعديل الخطة' : 'Refine'}</span>
                  </button>
                </form>
              </div>
            </div>
          ) : (
            <div className="p-12 text-center rounded-3xl glass-panel space-y-5">
              <div className="w-16 h-16 rounded-3xl bg-purple-100 dark:bg-purple-600/20 text-purple-700 dark:text-purple-400 flex items-center justify-center mx-auto border border-purple-300 dark:border-purple-500/30">
                <Compass className="w-8 h-8" />
              </div>
              <div className="space-y-2">
                <h3 className="text-base font-black text-slate-950 dark:text-white">
                  {language === 'ar' ? `لا توجد خطة V-Search معتمدة لـ [${activeClient.name}] بعد` : `No V-Search strategy yet for [${activeClient.name}]`}
                </h3>
                <p className="text-xs text-slate-700 dark:text-slate-200 max-w-md mx-auto leading-relaxed font-bold">
                  {language === 'ar'
                    ? `يمكنك توليد خطة وتحليل سوق استراتيجي مخصص فورياً بناءً على هوية ومجال [${activeClient.name}]، أو بدء محادثة استكشافية تفاعلية.`
                    : `Generate a tailored V-Search strategy from Brand DNA or start an interactive discovery session.`}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  onClick={handleGenerateInstantStrategy}
                  disabled={isSummarizing}
                  className="px-6 py-3 rounded-2xl bg-gradient-to-r from-purple-600 via-indigo-600 to-cyan-500 text-white font-black text-xs shadow-glow-primary hover:opacity-95 flex items-center gap-2"
                >
                  {isSummarizing ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
                  <span>{language === 'ar' ? `⚡ توليد خطة V-Search ذكية لـ ${activeClient.name}` : `Generate V-Search Strategy`}</span>
                </button>

                <button
                  onClick={() => setActiveTab('research')}
                  className="px-6 py-3 rounded-2xl bg-slate-200 hover:bg-slate-300 dark:bg-white/5 dark:hover:bg-white/10 text-slate-950 dark:text-slate-200 font-black text-xs border border-slate-300 dark:border-white/10"
                >
                  {language === 'ar' ? '💬 بدء شات أبحاث السوق الاستكشافي' : 'Interactive Research Chat'}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: INTERACTIVE V-SEARCH RESEARCH CHAT                                 */}
      {/* ========================================================================= */}
      {activeTab === 'research' && (
        <div className="space-y-4">
          {/* Quick Guided Prompts */}
          <div className="flex flex-wrap gap-2">
            {[
              { label: 'Step 1: تعريف المنتج والقيمة المحلولة', prompt: 'لنبدأ بالخطوة 1 (Product Definition): حلل منتجي وحدد المشكلة التي يحلها والميزات الثلاث وتجربة الاستخدام' },
              { label: 'Step 2: تقسيم السوق والمنصات (Segmentation)', prompt: 'لننتقل للخطوة 2 (Market Segmentation): حدد التركيبة الديموغرافية والنفسية، وأفضل المنصات (Instagram/TikTok/WhatsApp)' },
              { label: 'Step 3: تحليل المنافسين والفجوة السوقية (Gaps)', prompt: 'لنحلل الخطوة 3 (Competitor Gaps): ما هي نقاط ضعف المنافسين وأخطاؤهم وكيف نتميز عنهم؟' },
              { label: 'Step 4 & Personas: التحقق وشخصيات المشترين', prompt: 'لنصمم أسئلة الاستبيان (Step 4) وشخصيات المشترين: شخصية المشتري الذاتي + شخصية مشتري الهدايا' }
            ].map((btn, i) => (
              <button
                key={i}
                onClick={() => handleSendResearch(btn.prompt)}
                className="text-[11px] px-3.5 py-1.5 rounded-xl bg-slate-200 dark:bg-white/[0.05] hover:bg-slate-300 dark:hover:bg-white/10 border border-slate-300 dark:border-white/10 text-slate-950 dark:text-slate-200 transition-all font-bold"
              >
                {btn.label}
              </button>
            ))}
          </div>

          {/* Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl glass-panel">
            <div className="flex items-center gap-2 text-xs text-slate-900 dark:text-slate-200 font-bold">
              <Sparkles className="w-4 h-4 text-purple-700 dark:text-purple-400" />
              <span>{language === 'ar' ? `حاور المستشار الذكي لـ [${activeClient.name}]، ثم اضغط اعتماد لتوليد الوثيقة وحفظها:` : 'Chat and finalize your V-Search document:'}</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => handleClearHistory('strategy_research')}
                title={t('clear_history')}
                className="p-2 rounded-xl bg-slate-200 hover:bg-rose-100 dark:bg-white/5 dark:hover:bg-rose-950/40 text-slate-700 hover:text-rose-600 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
              <button
                onClick={handleSummarizeAndSaveStrategy}
                disabled={isSummarizing || researchMessages.length < 2}
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-pink-600 via-purple-600 to-cyan-600 text-white font-black text-xs shadow-glow-primary hover:opacity-95 disabled:opacity-40 flex items-center gap-2 transition-all"
              >
                {isSummarizing ? <RefreshCw className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                <span>{isSummarizing ? (language === 'ar' ? 'جاري بناء وثيقة V-Search...' : 'Generating Document...') : (language === 'ar' ? '💾 اعتماد وتوليد وثيقة V-Search وحفظها' : 'Synthesize V-Search Strategy')}</span>
              </button>
            </div>
          </div>

          {/* Chat Messages Stream */}
          <div className="p-6 rounded-3xl glass-panel min-h-[480px] max-h-[600px] overflow-y-auto space-y-4">
            {researchMessages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex gap-3.5 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.role === 'assistant' && (
                  <div className="w-8 h-8 rounded-xl bg-purple-100 dark:bg-purple-600/30 text-purple-700 dark:text-purple-300 flex-shrink-0 flex items-center justify-center border border-purple-300 dark:border-purple-500/30 mt-1">
                    <Bot className="w-4 h-4" />
                  </div>
                )}

                <div
                  className={`max-w-[85%] p-4 rounded-2xl text-xs leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md font-bold'
                      : 'bg-slate-100 dark:bg-[#141828] border border-slate-300 dark:border-white/10 text-slate-950 dark:text-slate-100 whitespace-pre-wrap font-bold'
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            ))}
            {isResearchLoading && (
              <div className="flex gap-3 items-center text-xs text-purple-700 dark:text-purple-400 p-2 font-black">
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>{language === 'ar' ? 'جاري تحليل بيانات مساحة العمل وصياغة توصيات V-Search...' : 'Analyzing and researching...'}</span>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Chat Input */}
          <form onSubmit={(e) => { e.preventDefault(); handleSendResearch(); }} className="flex gap-3">
            <input
              type="text"
              value={researchInput}
              onChange={(e) => setResearchInput(e.target.value)}
              placeholder={language === 'ar' ? `أخبرني بتفاصيل منتجات ${activeClient.name}، أسعارها، ما يميزك، ونقاط ضعف المنافسين...` : 'Describe products, prices, competitor weaknesses...'}
              className="flex-1 px-4 py-3 rounded-2xl glass-input text-xs font-bold"
            />
            <button
              type="submit"
              disabled={isResearchLoading || !researchInput.trim()}
              className="px-6 py-3 rounded-2xl bg-gradient-to-r from-purple-600 to-cyan-600 text-white font-black text-xs shadow-glow-primary hover:opacity-95 disabled:opacity-40 flex items-center gap-2"
            >
              <Send className={`w-4 h-4 ${dir === 'rtl' ? 'rotate-180' : ''}`} />
              <span>{t('generate_btn')}</span>
            </button>
          </form>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 3: CONTENT STRATEGY, REELS & VIDEO SCRIPTS STUDIO                     */}
      {/* ========================================================================= */}
      {activeTab === 'content' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 rounded-2xl glass-panel">
            <div className="flex items-center gap-2 text-xs text-slate-900 dark:text-slate-200 font-black">
              <Video className="w-4 h-4 text-pink-700 dark:text-pink-400" />
              <span>{language === 'ar' ? `استوديو توليد أفكار وسكربتات الريلز لـ [${activeClient.name}]` : 'Content & Reel Script Generation'}</span>
            </div>
            <button
              onClick={() => handleClearHistory('content_strategy')}
              title={t('clear_history')}
              className="p-2 rounded-xl bg-slate-200 hover:bg-rose-100 dark:bg-white/5 dark:hover:bg-rose-950/40 text-slate-700 hover:text-rose-600 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>

          {/* Content Chat Stream */}
          <div className="p-6 rounded-3xl glass-panel min-h-[480px] max-h-[600px] overflow-y-auto space-y-4">
            {contentMessages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex gap-3.5 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.role === 'assistant' && (
                  <div className="w-8 h-8 rounded-xl bg-pink-100 dark:bg-pink-600/30 text-pink-700 dark:text-pink-300 flex-shrink-0 flex items-center justify-center border border-pink-300 dark:border-pink-500/30 mt-1">
                    <Video className="w-4 h-4" />
                  </div>
                )}

                <div
                  className={`max-w-[82%] p-4 rounded-2xl text-xs leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-gradient-to-r from-pink-600 to-purple-600 text-white shadow-md font-bold'
                      : 'bg-slate-100 dark:bg-[#141828] border border-slate-300 dark:border-white/10 text-slate-950 dark:text-slate-100 whitespace-pre-wrap font-bold'
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            ))}
            {isContentLoading && (
              <div className="flex gap-3 items-center text-xs text-pink-700 dark:text-pink-400 p-2 font-black">
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>{language === 'ar' ? 'جاري صياغة اسكربتات الريلز وأفكار الفيديوهات...' : 'Crafting reel scripts & content pillars...'}</span>
              </div>
            )}
          </div>

          {/* Content Chat Input */}
          <form onSubmit={handleSendContent} className="flex gap-3">
            <input
              type="text"
              value={contentInput}
              onChange={(e) => setContentInput(e.target.value)}
              placeholder={language === 'ar' ? `اطلب اسكربت ريلز أو أفكار فيديوهات لـ ${activeClient.name}...` : 'Ask for reel scripts or content ideas...'}
              className="flex-1 px-4 py-3 rounded-2xl glass-input text-xs font-bold"
            />
            <button
              type="submit"
              disabled={isContentLoading || !contentInput.trim()}
              className="px-6 py-3 rounded-2xl bg-gradient-to-r from-pink-600 to-purple-600 text-white font-black text-xs shadow-glow-primary hover:opacity-95 disabled:opacity-40 flex items-center gap-2"
            >
              <Send className={`w-4 h-4 ${dir === 'rtl' ? 'rotate-180' : ''}`} />
              <span>{t('generate_btn')}</span>
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
