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
  ChevronDown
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

interface ChatThread {
  id: string;
  title: string;
  created: string;
}

export function MarketingConsultant() {
  const { t, language, dir } = useLanguage();
  const { activeClient, getBrandDNASystemPrompt } = useClient();
  const { theme } = useTheme();

  const [threads, setThreads] = useState<ChatThread[]>([]);
  const [activeThreadId, setActiveThreadId] = useState<string>('main_thread');
  const [threadMessagesMap, setThreadMessagesMap] = useState<Record<string, Message[]>>({});
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedPersona, setSelectedPersona] = useState('full_strategist');
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [threadsDropdownOpen, setThreadsDropdownOpen] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const isAutoScrollEnabled = useRef<boolean>(false);

  const personas = [
    {
      id: 'full_strategist',
      name: language === 'ar' ? 'المستشار الشامل' : 'Full Strategist',
      fullName: language === 'ar' ? 'المستشار الاستراتيجي الشامل' : 'Full-Funnel Strategist',
      subtitle: language === 'ar' ? 'صياغة الاستراتيجيات ونمو المتاجر' : '360° Growth Strategy',
      icon: Compass,
      color: 'from-purple-600 to-indigo-600'
    },
    {
      id: 'brand_creator',
      name: language === 'ar' ? 'صانع البراندات' : 'Brand Architect',
      fullName: language === 'ar' ? 'صانع البراندات والمحتوى' : 'Brand & Content Architect',
      subtitle: language === 'ar' ? 'بناء البراند، الكاروسيل والريلز' : 'Branding & Viral Formats',
      icon: Sparkles,
      color: 'from-pink-600 to-rose-600'
    },
    {
      id: 'offer_engineer',
      name: language === 'ar' ? 'مهندس العروض' : 'Offer Engineer',
      fullName: language === 'ar' ? 'مهندس العروض ومسارات البيع' : 'High-Ticket Offer Engineer',
      subtitle: language === 'ar' ? 'العروض التي لا تقاوم وزيادة الـ AOV' : 'Irresistible Offers & Funnels',
      icon: Target,
      color: 'from-cyan-600 to-blue-600'
    },
    {
      id: 'media_buyer',
      name: language === 'ar' ? 'أخصائي الإعلانات' : 'Media Buyer',
      fullName: language === 'ar' ? 'أخصائي الإعلانات والحملات' : 'Meta & TikTok Media Buyer',
      subtitle: language === 'ar' ? 'الخطافات واستهداف الإعلانات' : 'Hooks, Creatives & ROAS Scaling',
      icon: TrendingUp,
      color: 'from-amber-600 to-orange-600'
    },
    {
      id: 'cro_analyst',
      name: language === 'ar' ? 'محلل التحويل' : 'CRO Analyst',
      fullName: language === 'ar' ? 'محلل التحويل والأرقام' : 'Conversion Rate & Unit Economics',
      subtitle: language === 'ar' ? 'تحسين معدل التحويل والربحية' : 'CRO & Funnel Diagnostics',
      icon: FileSpreadsheet,
      color: 'from-emerald-600 to-teal-600'
    }
  ];

  // Load chat history for active workspace on client change
  useEffect(() => {
    if (activeClient) {
      loadMessages();
    }
  }, [activeClient?.id]);

  useEffect(() => {
    if (isAutoScrollEnabled.current) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [threadMessagesMap, isLoading]);

  const loadMessages = async () => {
    if (!activeClient) return;
    try {
      const res = await fetch(`/api/conversations?clientId=${activeClient.id}&module=consultant`);
      if (res.ok) {
        const data = await res.json();
        
        if (data && data.length > 0) {
          const tMap: Record<string, Message[]> = {};
          const generatedThreads: ChatThread[] = [];

          data.forEach((m: any) => {
            const thId = m.conversation_id || 'main_thread';
            if (!tMap[thId]) {
              tMap[thId] = [];
              const firstUserMsg = data.find((msg: any) => (msg.conversation_id || 'main_thread') === thId && msg.role === 'user');
              const title = firstUserMsg 
                ? (firstUserMsg.content.slice(0, 32) + (firstUserMsg.content.length > 32 ? '...' : '')) 
                : (language === 'ar' ? 'المحادثة الرئيسية' : 'Main Conversation');
              
              generatedThreads.push({
                id: thId,
                title,
                created: m.created || new Date().toISOString()
              });
            }
            tMap[thId].push(m);
          });

          setThreads(generatedThreads);
          setThreadMessagesMap(tMap);

          // Select the latest thread or default
          const defaultThId = generatedThreads[0]?.id || 'main_thread';
          setActiveThreadId(defaultThId);
        } else {
          const initialGreeting: Message = {
            role: 'assistant',
            content: language === 'ar' 
              ? `مرحباً بك! أنا مستشارك التسويقي الذكي المربوط بمساحة عمل **${activeClient.name}**.\n\nتم تدريبي على كامل محتوى كورس التسويق الإلكتروني وأحدث استراتيجيات النمو (Full-Funnel Growth, E-commerce, Meta Ads, Hooks, Offers).\n\nكيف يمكنني مساعدتك اليوم في تنمية ومضاعفة نتائج **${activeClient.name}**؟`
              : `Hello! I am your AI Marketing Consultant tailored for **${activeClient.name}**.\n\nHow can I help you scale today?`
          };
          setThreads([{ id: 'main_thread', title: language === 'ar' ? 'المحادثة الرئيسية' : 'Main Thread', created: new Date().toISOString() }]);
          setThreadMessagesMap({ 'main_thread': [initialGreeting] });
          setActiveThreadId('main_thread');
        }
      }
    } catch (err) {
      console.error('Error loading consultant messages:', err);
    }
  };

  const handleStartNewThread = () => {
    isAutoScrollEnabled.current = false;
    const newId = `thread_${Date.now()}`;
    const newThread: ChatThread = {
      id: newId,
      title: language === 'ar' ? `محادثة جديدة (${threads.length + 1})` : `New Chat ${threads.length + 1}`,
      created: new Date().toISOString()
    };

    const initialGreeting: Message = {
      role: 'assistant',
      content: language === 'ar'
        ? `بدأت محادثة جديدة لمساحة **${activeClient?.name}**.\n\nتفضل بطرح أي استشارة تسويقية، خطة إعلانات، أو تحليل ترغب في مناقشته وبنائه!`
        : `Started a fresh chat session for **${activeClient?.name}**.`
    };

    setThreads(prev => [newThread, ...prev]);
    setThreadMessagesMap(prev => ({ ...prev, [newId]: [initialGreeting] }));
    setActiveThreadId(newId);
    setThreadsDropdownOpen(false);

    // Scroll window smoothly to top
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const currentMessages = threadMessagesMap[activeThreadId] || [
    {
      role: 'assistant',
      content: language === 'ar'
        ? `مرحباً بك في مساحة **${activeClient?.name}**! كيف يمكنني مساعدتك اليوم؟`
        : `Welcome to **${activeClient?.name}**! How can I help you today?`
    }
  ];

  const handleSend = async (customPrompt?: string) => {
    const promptToSend = customPrompt || input;
    if (!promptToSend.trim() || isLoading || !activeClient) return;

    isAutoScrollEnabled.current = true;

    const userMessage: Message = {
      role: 'user',
      content: promptToSend,
      conversation_id: activeThreadId
    };

    const updatedMessages = [...currentMessages, userMessage];
    setThreadMessagesMap(prev => ({ ...prev, [activeThreadId]: updatedMessages }));
    if (!customPrompt) setInput('');
    setIsLoading(true);

    // Update thread title if new
    setThreads(prev => prev.map(th => {
      if (th.id === activeThreadId && (th.title.startsWith('محادثة جديدة') || th.title === 'المحادثة الرئيسية')) {
        return { ...th, title: promptToSend.slice(0, 30) + (promptToSend.length > 30 ? '...' : '') };
      }
      return th;
    }));

    // Save user message to PocketBase
    fetch('/api/conversations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        client_id: activeClient.id,
        module: 'consultant',
        role: 'user',
        content: promptToSend,
        conversation_id: activeThreadId
      })
    }).catch(console.error);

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

      if (!res.ok) {
        throw new Error('Failed to fetch consultant response');
      }

      const data = await res.json();

      const assistantMessage: Message = {
        role: 'assistant',
        content: data.response,
        conversation_id: activeThreadId,
        citations: data.citations || []
      };

      setThreadMessagesMap(prev => ({
        ...prev,
        [activeThreadId]: [...updatedMessages, assistantMessage]
      }));

      // Save assistant message to PocketBase
      fetch('/api/conversations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          client_id: activeClient.id,
          module: 'consultant',
          role: 'assistant',
          content: data.response,
          conversation_id: activeThreadId,
          citations: data.citations || []
        })
      }).catch(console.error);
    } catch (err) {
      console.error('Error in consultant chat:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const handleClearHistory = async () => {
    if (!activeClient) return;
    if (!confirm(language === 'ar' ? 'هل أنت متأكد من مسح تاريخ المحادثات لمساحة العمل هذه؟' : 'Clear consultant history?')) return;
    await fetch(`/api/conversations?clientId=${activeClient.id}&module=consultant`, { method: 'DELETE' });
    loadMessages();
  };

  const activeThreadObj = threads.find(t => t.id === activeThreadId) || threads[0];

  return (
    <div className="max-w-6xl mx-auto space-y-4 sm:space-y-6">
      {/* Top Banner & Multi-Thread Selector */}
      <div className="p-4 sm:p-6 rounded-3xl glass-panel relative z-10 bg-white dark:bg-[#0e1224] border border-slate-300 dark:border-white/10 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="p-1.5 rounded-xl bg-purple-100 dark:bg-purple-500/20 text-purple-700 dark:text-purple-400">
                <Sparkles className="w-4 h-4" />
              </span>
              <h1 className="text-base sm:text-lg font-black text-slate-950 dark:text-white tracking-tight">
                {t('consultant_title')}
              </h1>
            </div>
            <p className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-300 font-bold line-clamp-1 sm:line-clamp-none">
              {t('consultant_subtitle')}
            </p>
          </div>

          {/* Multi-Conversation Thread Switcher & Actions */}
          <div className="flex items-center gap-2">
            {/* Thread Dropdown */}
            <div className="relative flex-1 sm:flex-none">
              <button
                onClick={() => setThreadsDropdownOpen(!threadsDropdownOpen)}
                className="w-full sm:w-auto flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-slate-100 dark:bg-[#15192c] border border-slate-300 dark:border-white/15 text-xs font-black text-slate-950 dark:text-white shadow-sm"
              >
                <MessageSquare className="w-3.5 h-3.5 text-purple-600 flex-shrink-0" />
                <span className="truncate max-w-[120px] sm:max-w-[150px]">{activeThreadObj?.title || 'المحادثات'}</span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-500 flex-shrink-0" />
              </button>

              {threadsDropdownOpen && (
                <>
                  <div 
                    className="fixed inset-0 z-40" 
                    onClick={() => setThreadsDropdownOpen(false)} 
                  />
                  <div className={`absolute top-full mt-2 w-72 rounded-2xl shadow-2xl p-2 z-50 bg-white dark:bg-[#121628] border border-slate-300 dark:border-white/20 animate-fade-in ${
                    dir === 'rtl' ? 'right-0' : 'left-0'
                  }`}>
                    <div className="px-3 py-1.5 text-[10px] font-mono font-bold text-slate-500 uppercase flex items-center justify-between">
                      <span>{language === 'ar' ? 'سجل المحادثات' : 'Chat Threads'}</span>
                      <span className="text-purple-600 font-bold">({threads.length})</span>
                    </div>
                    <div className="space-y-1 max-h-56 overflow-y-auto">
                      {threads.map(th => (
                        <button
                          key={th.id}
                          onClick={() => { 
                            isAutoScrollEnabled.current = false;
                            setActiveThreadId(th.id); 
                            setThreadsDropdownOpen(false); 
                          }}
                          className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold text-start transition-colors ${
                            activeThreadId === th.id 
                              ? 'bg-purple-100 dark:bg-purple-600/30 text-purple-950 dark:text-purple-200 font-black' 
                              : 'text-slate-800 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5'
                          }`}
                        >
                          <span className="truncate">{th.title}</span>
                          {activeThreadId === th.id && <Check className="w-3.5 h-3.5 text-purple-600 flex-shrink-0" />}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* New Thread Button */}
            <button
              onClick={handleStartNewThread}
              className="px-3.5 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-black text-xs flex items-center gap-1.5 shadow-md transition-all flex-shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>{language === 'ar' ? 'محادثة جديدة' : 'New Chat'}</span>
            </button>

            <button
              onClick={handleClearHistory}
              title={t('clear_history')}
              className="p-2 rounded-xl bg-slate-100 hover:bg-rose-100 dark:bg-white/5 dark:hover:bg-rose-950/40 text-slate-700 hover:text-rose-600 dark:text-slate-400 transition-colors flex-shrink-0"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* RESPONSIVE STICKY PERSONAS (Horizontal Scroll on Mobile / Grid on Desktop) */}
      {/* ========================================================================= */}
      <div className="sticky top-16 z-20 p-2 sm:p-2.5 rounded-2xl bg-white/95 dark:bg-[#090c18]/95 border border-slate-300 dark:border-white/15 shadow-md backdrop-blur-xl">
        <div className="flex sm:grid sm:grid-cols-3 lg:grid-cols-5 gap-2 overflow-x-auto no-scrollbar py-0.5">
          {personas.map((p) => {
            const Icon = p.icon;
            const isSelected = selectedPersona === p.id;
            return (
              <button
                key={p.id}
                onClick={() => setSelectedPersona(p.id)}
                className={`flex-shrink-0 sm:flex-shrink p-2 sm:p-2.5 rounded-xl text-start transition-all border flex items-center gap-2 ${
                  isSelected
                    ? 'bg-purple-100 dark:bg-[#1c223c] border-purple-600 dark:border-purple-500 shadow-sm scale-[1.02]'
                    : 'bg-slate-50 dark:bg-[#101426] border-slate-200 dark:border-white/10 hover:border-purple-400'
                }`}
              >
                <span className={`p-1.5 rounded-lg bg-gradient-to-tr ${p.color} text-white shadow-sm flex-shrink-0`}>
                  <Icon className="w-3.5 h-3.5" />
                </span>

                <div className="overflow-hidden">
                  <h3 className="font-black text-[11px] text-slate-950 dark:text-white truncate">
                    <span className="sm:hidden">{p.name}</span>
                    <span className="hidden sm:inline">{p.fullName}</span>
                  </h3>
                  <p className="hidden md:block text-[9px] text-slate-600 dark:text-slate-300 font-bold truncate">
                    {p.subtitle}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Template Starters (Only shown when this thread has 1 message) */}
      {currentMessages.length <= 1 && (
        <div className="p-4 sm:p-6 rounded-3xl glass-panel space-y-3 bg-white dark:bg-[#0e1224] border border-slate-300 dark:border-white/10 animate-fade-in">
          <div className="text-center space-y-1">
            <h2 className="text-xs sm:text-sm font-black text-slate-950 dark:text-white">
              {t('select_template_title')}
            </h2>
            <p className="text-[11px] text-slate-600 dark:text-slate-300 font-bold">
              {t('select_template_desc')}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-w-4xl mx-auto pt-1">
            {[
              { text: t('tpl_funnel'), category: 'Conversion & Funnels' },
              { text: t('tpl_hooks'), category: 'Meta Ads' },
              { text: t('tpl_aov'), category: 'Analytics' },
              { text: t('tpl_cold'), category: 'Copywriting' }
            ].map((item, idx) => (
              <button
                key={idx}
                onClick={() => handleSend(item.text)}
                className="p-3 rounded-2xl bg-slate-50 dark:bg-[#12162a] hover:bg-purple-50 dark:hover:bg-[#1a2038] border border-slate-200 dark:border-white/10 text-xs text-slate-950 dark:text-slate-200 text-start transition-all hover:border-purple-500/40 flex items-center justify-between group font-bold shadow-sm"
              >
                <span className="leading-snug text-[11px] sm:text-xs">{item.text}</span>
                <ChevronRight className={`w-3.5 h-3.5 text-slate-400 group-hover:text-purple-600 flex-shrink-0 transition-transform ${dir === 'rtl' ? 'rotate-180' : ''}`} />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Messages Stream */}
      <div className="space-y-3.5">
        {currentMessages.map((msg, index) => (
          <div
            key={index}
            className={`p-4 sm:p-6 rounded-3xl glass-panel transition-all border ${
              msg.role === 'user'
                ? 'bg-purple-50 dark:bg-[#181d33] border-purple-200 dark:border-purple-500/30'
                : 'bg-white dark:bg-[#0c0f1e] border-slate-300 dark:border-white/15 shadow-sm'
            }`}
          >
            {/* Message Header */}
            <div className="flex items-center justify-between pb-2.5 border-b border-slate-200 dark:border-white/10 mb-3">
              <div className="flex items-center gap-2">
                <span className={`w-6 h-6 rounded-xl flex items-center justify-center text-xs font-black ${
                  msg.role === 'user'
                    ? 'bg-purple-700 text-white'
                    : 'bg-gradient-to-tr from-purple-600 to-cyan-500 text-white shadow-md'
                }`}>
                  {msg.role === 'user' ? <User className="w-3 h-3" /> : <Bot className="w-3 h-3" />}
                </span>
                <span className="text-xs font-black text-slate-950 dark:text-white">
                  {msg.role === 'user' ? (language === 'ar' ? 'أنت' : 'You') : (language === 'ar' ? 'المستشار التسويقي الذكي' : 'AI Marketing Consultant')}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleCopy(msg.content, index)}
                  className="p-1.5 rounded-lg bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white text-[11px] font-bold flex items-center gap-1 transition-colors"
                >
                  {copiedIndex === index ? <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedIndex === index ? t('copied_to_clipboard') : (language === 'ar' ? 'نسخ' : 'Copy')}</span>
                </button>
              </div>
            </div>

            {/* Message Body */}
            <div className="text-xs sm:text-sm text-slate-950 dark:text-slate-100 leading-relaxed whitespace-pre-wrap font-sans font-bold">
              {msg.content}
            </div>

            {/* Course Citations */}
            {msg.citations && msg.citations.length > 0 && (
              <div className="mt-3.5 pt-3 border-t border-slate-200 dark:border-white/10 space-y-2">
                <span className="text-[10px] font-mono uppercase tracking-wider text-purple-950 dark:text-purple-300 font-black flex items-center gap-1.5">
                  <BookOpen className="w-3 h-3 text-purple-700 dark:text-purple-400" />
                  {t('course_citations')} ({msg.citations.length})
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {msg.citations.map((c, i) => (
                    <div key={i} className="p-2.5 rounded-xl bg-slate-100 dark:bg-[#14182a] border border-slate-200 dark:border-white/10 space-y-1">
                      <div className="flex items-center justify-between text-[10px]">
                        <span className="font-mono text-cyan-900 dark:text-cyan-400 font-black truncate max-w-[180px]">{c.lecture}</span>
                        <span className="text-slate-600 dark:text-slate-400 font-bold">{(c.score * 100).toFixed(0)}% Match</span>
                      </div>
                      <p className="text-[11px] text-slate-800 dark:text-slate-300 line-clamp-2 leading-tight font-medium">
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
          <div className="p-4 sm:p-6 rounded-3xl glass-panel flex items-center gap-3 text-xs text-purple-700 dark:text-purple-400 font-black animate-pulse bg-white dark:bg-[#101426]">
            <RefreshCw className="w-4 h-4 animate-spin" />
            <span>{t('generating_loader')}</span>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Box */}
      <form onSubmit={(e) => { e.preventDefault(); handleSend(); }} className="sticky bottom-20 md:bottom-6 z-20">
        <div className="p-2 rounded-2xl glass-panel border border-slate-300 dark:border-white/10 shadow-2xl flex items-center gap-2 bg-white/95 dark:bg-[#12141c]/90 backdrop-blur-xl">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t('consultant_placeholder')}
            className="flex-1 px-3 py-2.5 rounded-xl bg-transparent text-xs sm:text-sm text-slate-950 dark:text-white placeholder:text-slate-400 focus:outline-none font-bold"
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="px-4 sm:px-6 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 via-indigo-600 to-cyan-500 text-white font-black text-xs shadow-glow-primary hover:opacity-95 disabled:opacity-40 flex items-center gap-1.5 transition-all flex-shrink-0"
          >
            <Send className={`w-3.5 h-3.5 ${dir === 'rtl' ? 'rotate-180' : ''}`} />
            <span className="hidden sm:inline">{t('generate_btn')}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
