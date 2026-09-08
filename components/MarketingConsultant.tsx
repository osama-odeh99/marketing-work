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
  TrendingUp, 
  Target, 
  Compass, 
  FileSpreadsheet, 
  Plus, 
  Package, 
  ShieldCheck, 
  DollarSign, 
  Lightbulb,
  CornerDownLeft
} from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { useClient } from '@/context/ClientContext';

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

  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedPersona, setSelectedPersona] = useState('full_strategist');
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatScrollContainerRef = useRef<HTMLDivElement>(null);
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

  // Initialize with greeting when activeClient changes
  useEffect(() => {
    initCleanChat();
  }, [activeClient?.id]);

  // Scroll to bottom when messages update
  useEffect(() => {
    if (chatScrollContainerRef.current) {
      chatScrollContainerRef.current.scrollTop = chatScrollContainerRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const initCleanChat = () => {
    // Check if there is cached strategy to mention product count
    let productCount = 0;
    try {
      if (activeClient?.id) {
        const cached = localStorage.getItem(`strategy_cache_${activeClient.id}`);
        if (cached) {
          const parsed = JSON.parse(cached);
          if (parsed.cod_products && Array.isArray(parsed.cod_products)) {
            productCount = parsed.cod_products.length;
          }
        }
      }
    } catch {}

    const greeting = language === 'ar'
      ? `مرحباً بك! أنا مستشارك التسويقي والاقتصادي الذكي لمشروع **${activeClient?.name || 'مشروعك'}**.\n\nأنا مرتبط مباشرة ببيانات المشروع${productCount > 0 ? ` ومطلع على **${productCount} منتجات وزواياها الإعلانية** المسجلة لديك` : ''}، ومدرب على كامل كورسات استراتيجيات التسويق الرقمي، واقتصاديات الوحدة (CAC، LTV، Break-even ROAS، وهندسة العروض التي لا تُقاوم بالدفع عند الاستلام).\n\nكيف يمكنني مساعدتك في خطتك أو إعلاناتك لـ **${activeClient?.name || 'المشروع'}** اليوم؟`
      : `Hello! I am your AI Marketing Consultant customized for **${activeClient?.name || 'your workspace'}**.\n\nHow can I help you scale today?`;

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

    // Retrieve local strategy cache to provide full context
    let currentStrategy = null;
    try {
      const cached = localStorage.getItem(`strategy_cache_${activeClient.id}`);
      if (cached) currentStrategy = JSON.parse(cached);
    } catch {}

    try {
      const res = await fetch('/api/consultant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: promptToSend,
          persona: selectedPersona,
          clientId: activeClient.id,
          brandDNA: getBrandDNASystemPrompt(),
          currentStrategy,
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
      setMessages(prev => [
        ...prev,
        {
          role: 'assistant',
          content: language === 'ar' ? 'تعذر الاتصال بالخادم. يرجى التحقق من اتصالك بالإنترنت.' : 'Network error.'
        }
      ]);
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
    <div className="max-w-4xl mx-auto flex flex-col h-[calc(100dvh-130px)] md:h-[calc(100vh-105px)] animate-fade-in relative">
      
      {/* 1. Header Bar: Persona Selector & Actions (Compact & Clean) */}
      <div className="flex-shrink-0 bg-white/95 dark:bg-[#090a0f]/95 backdrop-blur-xl border border-slate-200 dark:border-white/10 rounded-2xl p-2.5 sm:p-3 mb-2.5 shadow-sm space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="p-1.5 rounded-xl bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300 flex-shrink-0">
              <Sparkles className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <h1 className="text-xs sm:text-sm font-black text-slate-950 dark:text-white leading-tight truncate">
                {language === 'ar' ? 'المستشار التسويقي والاقتصادي الذكي' : 'AI Marketing & Economics Consultant'}
              </h1>
              <span className="text-[10px] text-purple-700 dark:text-purple-400 font-bold block truncate">
                {language === 'ar' ? `المشروع النشط: [${activeClient?.name}]` : `Active: ${activeClient?.name}`}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 flex-shrink-0">
            <button
              onClick={handleStartNewChat}
              className="px-2.5 sm:px-3 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-[11px] sm:text-xs flex items-center gap-1 shadow-sm transition-all"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{language === 'ar' ? 'جديدة' : 'New'}</span>
            </button>

            <button
              onClick={handleClearHistory}
              title={language === 'ar' ? 'مسح المحادثة' : 'Clear Chat'}
              className="p-1.5 rounded-xl bg-slate-100 hover:bg-rose-100 dark:bg-white/10 dark:hover:bg-rose-950/40 text-slate-700 hover:text-rose-600 dark:text-slate-300 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Personas Carousel */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-1">
          {personas.map((p) => {
            const Icon = p.icon;
            const isSelected = selectedPersona === p.id;
            return (
              <button
                key={p.id}
                onClick={() => setSelectedPersona(p.id)}
                className={`flex-shrink-0 px-2.5 py-1 rounded-xl text-[11px] font-bold transition-all flex items-center gap-1.5 border ${
                  isSelected
                    ? 'bg-purple-600 text-white border-purple-600 shadow-sm'
                    : 'bg-slate-50 dark:bg-[#12162a] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-white/10 hover:border-purple-300'
                }`}
              >
                <Icon className="w-3 h-3 flex-shrink-0" />
                <span className="whitespace-nowrap">{p.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Messages Scroll Area (Takes full available height, scrollable) */}
      <div 
        ref={chatScrollContainerRef} 
        className="flex-1 overflow-y-auto min-h-0 space-y-3.5 px-1 sm:px-2 py-2 no-scrollbar"
      >
        {messages.map((msg, index) => (
          <div
            key={index}
            className={`p-4 sm:p-5 rounded-2xl sm:rounded-3xl transition-all border shadow-sm ${
              msg.role === 'user'
                ? 'bg-purple-50/90 dark:bg-[#15192c] border-purple-200 dark:border-purple-500/30 ms-4 sm:ms-12'
                : 'bg-white dark:bg-[#0c0f1e] border-slate-200 dark:border-white/10 me-2 sm:me-8'
            }`}
          >
            {/* Message Header */}
            <div className="flex items-center justify-between pb-2.5 border-b border-slate-100 dark:border-white/10 mb-2.5">
              <div className="flex items-center gap-2">
                <span className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs font-black flex-shrink-0 ${
                  msg.role === 'user'
                    ? 'bg-purple-700 text-white'
                    : 'bg-gradient-to-tr from-purple-600 via-indigo-600 to-cyan-500 text-white shadow-sm'
                }`}>
                  {msg.role === 'user' ? <User className="w-3 h-3" /> : <Bot className="w-3 h-3" />}
                </span>
                <span className="text-xs font-black text-slate-950 dark:text-white">
                  {msg.role === 'user'
                    ? (language === 'ar' ? 'أنت' : 'You')
                    : (language === 'ar' ? `${activePersonaObj.fullName}` : 'AI Consultant')}
                </span>
              </div>

              <button
                onClick={() => handleCopy(msg.content, index)}
                className="px-2 py-0.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-white/10 dark:hover:bg-white/20 text-slate-600 dark:text-slate-300 text-[11px] font-bold flex items-center gap-1 transition-colors"
              >
                {copiedIndex === index ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                <span>{copiedIndex === index ? t('copied_to_clipboard') : (language === 'ar' ? 'نسخ' : 'Copy')}</span>
              </button>
            </div>

            {/* Message Body */}
            <div className="text-xs sm:text-sm text-slate-900 dark:text-slate-100 leading-relaxed whitespace-pre-wrap font-sans font-medium">
              {msg.content}
            </div>

            {/* Citations if available */}
            {msg.citations && msg.citations.length > 0 && (
              <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-white/10 space-y-1.5">
                <span className="text-[10px] font-mono text-purple-900 dark:text-purple-300 font-black flex items-center gap-1">
                  <BookOpen className="w-3 h-3 text-purple-600 dark:text-purple-400" />
                  <span>{language === 'ar' ? `المراجع المعتمدة (${msg.citations.length})` : `Citations (${msg.citations.length})`}</span>
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {msg.citations.map((c, i) => (
                    <div key={i} className="p-2 rounded-xl bg-slate-50 dark:bg-[#12162a] border border-slate-200 dark:border-white/10 text-[10px] space-y-0.5">
                      <div className="flex items-center justify-between text-purple-700 dark:text-purple-400 font-bold">
                        <span className="truncate max-w-[180px]">{c.lecture}</span>
                        <span className="font-mono">{(c.score * 100).toFixed(0)}%</span>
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
          <div className="p-4 rounded-2xl bg-white dark:bg-[#0c0f1e] border-2 border-purple-300 dark:border-purple-500/30 flex items-center gap-2.5 text-xs font-bold text-purple-900 dark:text-purple-300 animate-pulse me-8">
            <RefreshCw className="w-4 h-4 animate-spin text-purple-600 flex-shrink-0" />
            <span>{language === 'ar' ? 'جاري قراءة بيانات المشروع وتوليد الاستشارة...' : 'Generating tailored advice...'}</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* 3. Bottom Input Area: Anchored inside container, above mobile navigation */}
      <div className="flex-shrink-0 pt-2 pb-1 bg-gradient-to-t from-white via-white dark:from-[#090a0f] dark:via-[#090a0f] to-transparent space-y-2">
        
        {/* Quick Suggestion Chips (Shows on fresh/short chat) */}
        {messages.length <= 2 && (
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 px-1">
            {[
              { 
                label: '📦 تحليل منتجات المشروع', 
                q: `حلل لي المنتجات المسجلة لمشروع ${activeClient?.name || ''}، واقترح لي أفضل زاوية إعلانية تحقق مبيعات فورية.` 
              },
              { 
                label: '🎯 خفض تكلفة الاستحواذ CAC', 
                q: `كيف أخفض تكلفة الاستحواذ على العميل CAC لمشروع ${activeClient?.name || ''} بناءً على كورس التسويق؟` 
              },
              { 
                label: '💼 هندسة عرض لا يُقاوم', 
                q: `صغ لي عرضاً لا يُقاوم (Grand Slam Offer) لزيادة الـ AOV وهوامش الربح لمشروع ${activeClient?.name || ''}.` 
              },
              { 
                label: '🛡️ كسر اعتراضات الـ COD', 
                q: `ما هي أفضل صياغة لكسر تردد العميل في الدفع عند الاستلام لمشروع ${activeClient?.name || ''}؟` 
              }
            ].map((chip, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleSend(chip.q)}
                className="flex-shrink-0 text-[10px] sm:text-[11px] px-2.5 py-1 rounded-xl bg-slate-100 hover:bg-purple-100 dark:bg-[#15192c] dark:hover:bg-purple-900/40 text-slate-800 dark:text-slate-200 font-bold border border-slate-200 dark:border-white/15 transition-all shadow-xs"
              >
                {chip.label}
              </button>
            ))}
          </div>
        )}

        {/* Input Bar Form */}
        <form
          onSubmit={(e) => { e.preventDefault(); handleSend(); }}
          className="flex items-end gap-1.5 p-1.5 sm:p-2 rounded-2xl bg-white dark:bg-[#101426] border-2 border-slate-300 dark:border-white/20 shadow-lg focus-within:border-purple-600 dark:focus-within:border-purple-500 transition-colors"
        >
          <textarea
            ref={inputRef}
            rows={1}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={language === 'ar' ? `اطرح أي استشارة تسويقية أو خطة لـ [${activeClient?.name || 'مشروعك'}]...` : `Ask marketing consultant for ${activeClient?.name}...`}
            className="flex-1 max-h-28 min-h-[38px] p-2 bg-transparent text-xs sm:text-sm font-bold text-slate-950 dark:text-white placeholder:text-slate-400 focus:outline-none resize-none leading-relaxed"
          />

          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="p-2.5 sm:p-3 rounded-xl bg-gradient-to-r from-purple-600 via-indigo-600 to-cyan-500 text-white shadow-md hover:opacity-95 disabled:opacity-40 transition-all flex items-center justify-center flex-shrink-0"
            title={language === 'ar' ? 'إرسال' : 'Send'}
          >
            {isLoading ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <Send className={`w-4 h-4 ${dir === 'rtl' ? 'rotate-180' : ''}`} />
            )}
          </button>
        </form>
      </div>

    </div>
  );
}
