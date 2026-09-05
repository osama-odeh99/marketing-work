'use client';

import React, { useState, useEffect, useRef } from 'react';
import { 
  Sparkles, 
  Send, 
  Bot, 
  User, 
  RefreshCw, 
  Copy, 
  Check, 
  Trash2,
  BookOpen,
  ChevronRight,
  TrendingUp,
  Target,
  Layers,
  Compass,
  FileSpreadsheet,
  Plus,
  MessageSquare,
  ChevronDown,
  ArrowDown
} from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { useClient } from '@/context/ClientContext';
import { useTheme } from '@/context/ThemeContext';

interface Message {
  id?: string;
  role: 'user' | 'assistant';
  content: string;
  created?: string;
  conversation_id?: string;
  citations?: Array<{
    lecture: string;
    section: string;
    excerpt: string;
    score: number;
  }>;
}

export function MarketingConsultant() {
  const { t, language, dir } = useLanguage();
  const { activeClient, getBrandDNASystemPrompt } = useClient();
  const { theme } = useTheme();

  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedPersona, setSelectedPersona] = useState('full_strategist');
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const personas = [
    {
      id: 'full_strategist',
      name: language === 'ar' ? 'المستشار الشامل' : 'Full Strategist',
      fullName: language === 'ar' ? 'المستشار الاستراتيجي الشامل' : 'Full-Funnel Strategist',
      subtitle: language === 'ar' ? 'صياغة الاستراتيجيات واقتصاديات النمو' : 'Unit Economics & Growth',
      icon: Compass,
      color: 'from-purple-600 to-indigo-600'
    },
    {
      id: 'offer_engineer',
      name: language === 'ar' ? 'مهندس العروض' : 'Offer Engineer',
      fullName: language === 'ar' ? 'مهندس العروض ومسارات البيع' : 'High-Ticket Offer Engineer',
      subtitle: language === 'ar' ? 'سيكولوجيا التسعير وزيادة الـ AOV' : 'Irresistible Offers & Pricing',
      icon: Target,
      color: 'from-cyan-600 to-blue-600'
    },
    {
      id: 'media_buyer',
      name: language === 'ar' ? 'أخصائي الإعلانات' : 'Media Buyer',
      fullName: language === 'ar' ? 'أخصائي الإعلانات والحملات' : 'Meta & TikTok Media Buyer',
      subtitle: language === 'ar' ? 'اقتصاديات المزاد والخطافات و ROAS' : 'Hooks, Creatives & ROAS',
      icon: TrendingUp,
      color: 'from-amber-600 to-orange-600'
    },
    {
      id: 'cro_analyst',
      name: language === 'ar' ? 'محلل التحويل' : 'CRO Analyst',
      fullName: language === 'ar' ? 'محلل التحويل ومسارات البيع' : 'Conversion Rate & Funnel',
      subtitle: language === 'ar' ? 'تقليل الاحتكاك ومضاعفة التحويل' : 'CRO & Funnel Optimization',
      icon: FileSpreadsheet,
      color: 'from-emerald-600 to-teal-600'
    },
    {
      id: 'brand_creator',
      name: language === 'ar' ? 'صانع البراندات' : 'Brand Architect',
      fullName: language === 'ar' ? 'صانع البراندات والمحتوى' : 'Brand & Viral Storytelling',
      subtitle: language === 'ar' ? 'بناء البراند والسرد القصصي' : 'Branding & Viral Content',
      icon: Sparkles,
      color: 'from-pink-600 to-rose-600'
    }
  ];

  // Initialize with a clean welcome greeting on activeClient change
  useEffect(() => {
    initCleanChat();
  }, [activeClient?.id]);

  // Smooth scroll to bottom on message updates
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const initCleanChat = () => {
    const greeting = language === 'ar'
      ? `مرحباً بك! أنا مستشارك التسويقي الذكي المربوط بمساحة **${activeClient?.name || 'مشروعك'}**.\n\nأنا مدرب بعمق على كامل محاضرات كورس استراتيجيات التسويق الإلكتروني، واقتصاديات الوحدة (CAC، LTV، Break-even ROAS، وهندسة العروض التي لا تُقاوم).\n\nكيف يمكنني مساعدتك في تنمية ومضاعفة أرباح **${activeClient?.name || 'مشروعك'}** اليوم؟`
      : `Hello! I am your AI Marketing Consultant tailored for **${activeClient?.name || 'your workspace'}**.\n\nHow can I help you scale today?`;

    setMessages([
      {
        role: 'assistant',
        content: greeting
      }
    ]);
  };

  const handleStartNewChat = () => {
    initCleanChat();
    setInput('');
    setTimeout(() => inputRef.current?.focus(), 100);
  };

  const handleClearHistory = () => {
    initCleanChat();
  };

  const handleCopy = (content: string, index: number) => {
    navigator.clipboard.writeText(content);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const handleSend = async (customPrompt?: string) => {
    const promptToSend = customPrompt || input;
    if (!promptToSend.trim() || isLoading || !activeClient) return;

    const userMsg: Message = {
      role: 'user',
      content: promptToSend
    };

    setMessages(prev => [...prev, userMsg]);
    if (!customPrompt) setInput('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/consultant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: promptToSend,
          persona: selectedPersona,
          clientId: activeClient.id,
          brandDNA: getBrandDNASystemPrompt(),
          language
        })
      });

      if (res.ok) {
        const data = await res.json();
        const assistantMsg: Message = {
          role: 'assistant',
          content: data.response,
          citations: data.citations || []
        };
        setMessages(prev => [...prev, assistantMsg]);
      } else {
        setMessages(prev => [
          ...prev,
          {
            role: 'assistant',
            content: language === 'ar' ? 'عذراً، حدث خطأ أثناء جلب الاستشارة. يرجى المحاولة مرة أخرى.' : 'Error fetching consultation.'
          }
        ]);
      }
    } catch (e) {
      console.error('Error sending message:', e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const activePersonaObj = personas.find(p => p.id === selectedPersona) || personas[0];

  return (
    <div className="max-w-5xl mx-auto flex flex-col min-h-[calc(100vh-6rem)] pb-32 animate-fade-in relative">
      {/* Top Sticky Bar: Persona Selector & Actions */}
      <div className="sticky top-16 z-30 bg-white/95 dark:bg-[#090a0f]/95 backdrop-blur-xl border-b border-slate-200 dark:border-white/10 py-3 px-2 sm:px-4 space-y-2.5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300">
              <Sparkles className="w-5 h-5" />
            </span>
            <div>
              <h1 className="text-sm sm:text-base font-black text-slate-950 dark:text-white leading-none">
                {language === 'ar' ? 'المستشار التسويقي والاقتصادي الذكي' : 'AI Marketing & Economics Consultant'}
              </h1>
              <span className="text-[11px] text-slate-600 dark:text-slate-400 font-bold">
                {language === 'ar' ? `المشروع النشط: [${activeClient?.name}]` : `Active: ${activeClient?.name}`}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleStartNewChat}
              className="px-3.5 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-black text-xs flex items-center gap-1.5 shadow-sm transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>{language === 'ar' ? 'محادثة جديدة' : 'New Chat'}</span>
            </button>

            <button
              onClick={handleClearHistory}
              title={language === 'ar' ? 'مسح المحادثة' : 'Clear Chat'}
              className="p-2 rounded-xl bg-slate-100 hover:bg-rose-100 dark:bg-white/10 dark:hover:bg-rose-950/40 text-slate-700 hover:text-rose-600 dark:text-slate-300 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Personas Carousel */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
          {personas.map((p) => {
            const Icon = p.icon;
            const isSelected = selectedPersona === p.id;
            return (
              <button
                key={p.id}
                onClick={() => setSelectedPersona(p.id)}
                className={`flex-shrink-0 px-3 py-1.5 rounded-xl text-xs font-black transition-all flex items-center gap-2 border ${
                  isSelected
                    ? 'bg-purple-700 text-white border-purple-700 shadow-sm scale-102'
                    : 'bg-slate-50 dark:bg-[#12162a] text-slate-800 dark:text-slate-200 border-slate-200 dark:border-white/10 hover:border-purple-400'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{p.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Messages Feed (Gemini / Claude Style) */}
      <div ref={chatContainerRef} className="flex-1 space-y-4 py-6 px-2 sm:px-4">
        {messages.map((msg, index) => (
          <div
            key={index}
            className={`p-5 sm:p-6 rounded-3xl transition-all border shadow-sm ${
              msg.role === 'user'
                ? 'bg-purple-50/80 dark:bg-[#15192c] border-purple-200 dark:border-purple-500/30'
                : 'bg-white dark:bg-[#0c0f1e] border-slate-200 dark:border-white/15'
            }`}
          >
            {/* Message Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-white/10 mb-3">
              <div className="flex items-center gap-2">
                <span className={`w-7 h-7 rounded-xl flex items-center justify-center text-xs font-black ${
                  msg.role === 'user'
                    ? 'bg-purple-700 text-white'
                    : 'bg-gradient-to-tr from-purple-600 via-indigo-600 to-cyan-500 text-white shadow-md'
                }`}>
                  {msg.role === 'user' ? <User className="w-3.5 h-3.5" /> : <Bot className="w-3.5 h-3.5" />}
                </span>
                <span className="text-xs font-black text-slate-950 dark:text-white">
                  {msg.role === 'user'
                    ? (language === 'ar' ? 'أنت' : 'You')
                    : (language === 'ar' ? `${activePersonaObj.fullName}` : 'AI Marketing Consultant')}
                </span>
              </div>

              <button
                onClick={() => handleCopy(msg.content, index)}
                className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-white/10 dark:hover:bg-white/20 text-slate-700 dark:text-slate-300 text-xs font-bold flex items-center gap-1.5 transition-colors"
              >
                {copiedIndex === index ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedIndex === index ? t('copied_to_clipboard') : (language === 'ar' ? 'نسخ' : 'Copy')}</span>
              </button>
            </div>

            {/* Message Body */}
            <div className="text-xs sm:text-sm text-slate-950 dark:text-slate-100 leading-relaxed whitespace-pre-wrap font-sans font-bold">
              {msg.content}
            </div>

            {/* Citations */}
            {msg.citations && msg.citations.length > 0 && (
              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-white/10 space-y-2">
                <span className="text-[10px] font-mono uppercase text-purple-900 dark:text-purple-300 font-black flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                  <span>{language === 'ar' ? `المراجع المعتمدة من الكورس (${msg.citations.length})` : `Course Citations (${msg.citations.length})`}</span>
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {msg.citations.map((c, i) => (
                    <div key={i} className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#12162a] border border-slate-200 dark:border-white/10 text-[11px] space-y-1 font-semibold">
                      <div className="flex items-center justify-between text-purple-700 dark:text-purple-400 font-bold">
                        <span className="truncate max-w-[200px]">{c.lecture}</span>
                        <span className="text-[10px] font-mono">{(c.score * 100).toFixed(0)}%</span>
                      </div>
                      <p className="text-slate-600 dark:text-slate-400 line-clamp-2">
                        {c.excerpt}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}

        {isLoading && (
          <div className="p-5 rounded-3xl bg-white dark:bg-[#0c0f1e] border-2 border-purple-300 dark:border-purple-500/30 flex items-center gap-3 text-xs font-black text-purple-900 dark:text-purple-300 animate-pulse">
            <RefreshCw className="w-4 h-4 animate-spin text-purple-600" />
            <span>{language === 'ar' ? 'جاري استدعاء مراجع الكورس وتوليد التحليل التسويقي والاقتصادي...' : 'Synthesizing marketing strategy...'}</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Floating Bottom Input Area (Gemini Style) */}
      <div className="fixed bottom-0 left-0 right-0 md:left-64 z-40 p-3 sm:p-4 bg-gradient-to-t from-white via-white/95 dark:from-[#090a0f] dark:via-[#090a0f]/95 to-transparent backdrop-blur-md">
        <div className="max-w-4xl mx-auto space-y-2">
          {/* Quick Question Starters */}
          {messages.length <= 1 && (
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
              {[
                { label: '🎯 خفض تكلفة الاستحواذ CAC', q: `كيف أخفض تكلفة الاستحواذ على العميل CAC لمشروع ${activeClient?.name} بناءً على كورس التسويق؟` },
                { label: '💼 صياغة عرض لا يُقاوم', q: `صغ لي عرضاً لا يُقاوم (Grand Slam Offer) لزيادة المبيعات والـ AOV لمشروع ${activeClient?.name}.` },
                { label: '🚀 هيكلة حملات إعلانية مربحة', q: `ما هي أفضل هيكلة لحملات ميتا وتيك توك لتحقيق أعلى عائد ROAS لمشروع ${activeClient?.name}؟` },
                { label: '🧠 استخدام التحيزات المعرفية', q: `كيف نستخدم الـ 23 تحيز معرفي ونموذج الأدمغة الـ 3 في نصوص البيع لمشروع ${activeClient?.name}؟` }
              ].map((chip, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSend(chip.q)}
                  className="flex-shrink-0 text-[11px] px-3 py-1.5 rounded-xl bg-white dark:bg-[#15192c] hover:bg-purple-100 dark:hover:bg-purple-900/40 text-slate-900 dark:text-slate-100 font-bold border border-slate-300 dark:border-white/15 shadow-sm transition-all"
                >
                  {chip.label}
                </button>
              ))}
            </div>
          )}

          {/* Clean Input Box */}
          <form
            onSubmit={(e) => { e.preventDefault(); handleSend(); }}
            className="flex items-end gap-2 p-2 rounded-2xl bg-white dark:bg-[#101426] border-2 border-slate-300 dark:border-white/20 shadow-2xl focus-within:border-purple-600 dark:focus-within:border-purple-500 transition-colors"
          >
            <textarea
              ref={inputRef}
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={language === 'ar' ? `اطرح أي استشارة تسويقية أو خطة لـ [${activeClient?.name}] (Enter للإرسال)...` : `Ask marketing consultant for ${activeClient?.name}...`}
              className="flex-1 max-h-32 min-h-[38px] p-2 bg-transparent text-xs sm:text-sm font-bold text-slate-950 dark:text-white placeholder:text-slate-500 focus:outline-none resize-none leading-relaxed"
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="p-3 rounded-xl bg-gradient-to-r from-purple-600 via-indigo-600 to-cyan-500 text-white shadow-md hover:opacity-95 disabled:opacity-40 transition-all flex items-center justify-center flex-shrink-0"
            >
              {isLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Send className={`w-4 h-4 ${dir === 'rtl' ? 'rotate-180' : ''}`} />}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
