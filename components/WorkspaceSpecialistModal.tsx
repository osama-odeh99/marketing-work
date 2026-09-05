'use client';

import React, { useState } from 'react';
import { 
  X, 
  Sparkles, 
  Send, 
  Check, 
  Plus, 
  Trash2, 
  Bot, 
  User, 
  RefreshCw, 
  Briefcase, 
  ChevronRight, 
  Database,
  Lightbulb,
  Building,
  Target,
  DollarSign
} from 'lucide-react';
import { useClient, ClientRecord } from '@/context/ClientContext';
import { useLanguage } from '@/context/LanguageContext';

interface WorkspaceModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: 'switcher' | 'create' | 'chat';
}

export function WorkspaceSpecialistModal({ isOpen, onClose, initialTab = 'switcher' }: WorkspaceModalProps) {
  const { clients, activeClient, setActiveClient, createClient, updateClient, deleteClient } = useClient();
  const { language } = useLanguage();

  const [activeTab, setActiveTab] = useState<'switcher' | 'create' | 'chat'>(initialTab);
  
  // Simplified creation form (only name required)
  const [newWorkspaceName, setNewWorkspaceName] = useState('');
  const [newWorkspaceIndustry, setNewWorkspaceIndustry] = useState('');
  const [newWorkspaceNotes, setNewWorkspaceNotes] = useState('');
  const [newWorkspaceColor, setNewWorkspaceColor] = useState('#a855f7');
  const [isCreating, setIsCreating] = useState(false);

  // Chat Specialist State
  const [chatMessages, setChatMessages] = useState<Array<{ role: 'user' | 'assistant'; content: string; savedBadge?: string[] }>>([
    {
      role: 'assistant',
      content: `مرحباً بك! أنا مستشارك الاستراتيجي والاقتصادي المخصص لمشروع [${activeClient?.name || 'مساحة العمل'}].\n\nأخبرني بما تعرفه عن مشروعك (مثل: منتجاتك، أسعارك، جمهورك، أو التحديات التسويقية)، وسأقوم بتقديم خطط تطبيقية مبنية على كورس التسويق وحفظ بيانات مشروعك تلقائياً في ملفك لتطوير خطط مستمرة.`
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isChatLoading, setIsChatLoading] = useState(false);

  if (!isOpen) return null;

  const handleCreateWorkspace = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWorkspaceName.trim() || isCreating) return;

    setIsCreating(true);
    try {
      const created = await createClient({
        name: newWorkspaceName.trim(),
        industry: newWorkspaceIndustry.trim() || 'تسويق عام وتجارة',
        target_audience: newWorkspaceNotes.trim() || '',
        brand_voice: 'Direct-Response, Value-Driven',
        usp: '',
        primary_color: newWorkspaceColor,
        secondary_color: '#06b6d4',
        website_url: '',
        custom_prompt_rules: newWorkspaceNotes.trim() ? `ملاحظات أولية: ${newWorkspaceNotes.trim()}` : ''
      });

      if (created) {
        setActiveClient(created);
        setNewWorkspaceName('');
        setNewWorkspaceIndustry('');
        setNewWorkspaceNotes('');
        setActiveTab('chat');
        setChatMessages([
          {
            role: 'assistant',
            content: `مبروك إنشاء مساحة العمل الجديدة: **${created.name}**! 🚀\n\nأنا الآن جاهز لمساعدتك. أخبرني بما تعرفه عن هذا المشروع (منتجات، أسعار، قنوات بيع، أو استفسار اقتصادي)، وسأقوم ببناء الخطة وحفظ بيانات البزنس مباشرة.`
          }
        ]);
      }
    } catch (err) {
      console.error('Failed to create workspace:', err);
    } finally {
      setIsCreating(false);
    }
  };

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || isChatLoading || !activeClient) return;

    const userText = inputMessage.trim();
    setInputMessage('');
    const newHistory = [...chatMessages, { role: 'user' as const, content: userText }];
    setChatMessages(newHistory);
    setIsChatLoading(true);

    try {
      const res = await fetch('/api/clients/specialist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userText,
          client: activeClient,
          history: newHistory
        })
      });

      if (res.ok) {
        const data = await res.json();
        setChatMessages(prev => [
          ...prev,
          {
            role: 'assistant',
            content: data.reply,
            savedBadge: data.savedFields && data.savedFields.length > 0 ? data.savedFields : undefined
          }
        ]);

        if (data.updatedClient) {
          updateClient(data.updatedClient);
        }
      } else {
        setChatMessages(prev => [
          ...prev,
          { role: 'assistant', content: 'حدث خطأ أثناء معالجة طلبك، يرجى المحاولة مرة أخرى.' }
        ]);
      }
    } catch (err) {
      console.error('Chat error:', err);
    } finally {
      setIsChatLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-fade-in">
      <div className="bg-white dark:bg-[#0b0e1a] border border-slate-300 dark:border-white/10 rounded-3xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        
        {/* Modal Top Header */}
        <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-white/10 flex items-center justify-between bg-slate-50 dark:bg-white/[0.02]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-600 p-0.5 shadow-md flex items-center justify-center text-white">
              <Briefcase className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-slate-950 dark:text-white">
                مساحات العمل وخبير البزنس المخصص
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 font-bold">
                المساحة الحالية: <span className="text-purple-600 dark:text-purple-400 font-extrabold">{activeClient?.name}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Tabs */}
            <div className="flex items-center bg-slate-200 dark:bg-white/10 p-1 rounded-xl text-xs font-black">
              <button
                onClick={() => setActiveTab('switcher')}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  activeTab === 'switcher' 
                    ? 'bg-white dark:bg-[#121626] text-purple-600 dark:text-purple-300 shadow-sm' 
                    : 'text-slate-700 dark:text-slate-300 hover:text-slate-950'
                }`}
              >
                المساحات ({clients.length})
              </button>
              <button
                onClick={() => setActiveTab('create')}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  activeTab === 'create' 
                    ? 'bg-white dark:bg-[#121626] text-purple-600 dark:text-purple-300 shadow-sm' 
                    : 'text-slate-700 dark:text-slate-300 hover:text-slate-950'
                }`}
              >
                + إضافة جديدة
              </button>
              <button
                onClick={() => setActiveTab('chat')}
                className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${
                  activeTab === 'chat' 
                    ? 'bg-purple-600 text-white shadow-sm' 
                    : 'text-slate-700 dark:text-slate-300 hover:text-slate-950'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>خبير المساحة</span>
              </button>
            </div>

            <button
              onClick={onClose}
              className="p-2 rounded-xl text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-white/10 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 min-h-[420px]">
          
          {/* TAB 1: SWITCH WORKSPACE */}
          {activeTab === 'switcher' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-slate-500 uppercase tracking-wider">
                  اختر مساحة العمل للتبديل الفوري
                </span>
                <button
                  onClick={() => setActiveTab('create')}
                  className="text-xs font-black text-purple-600 dark:text-purple-400 hover:underline flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>إضافة مساحة جديدة</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {clients.map((c) => {
                  const isCurrent = activeClient?.id === c.id;
                  return (
                    <div
                      key={c.id}
                      onClick={() => {
                        setActiveClient(c);
                      }}
                      className={`p-4 rounded-2xl border-2 transition-all cursor-pointer flex flex-col justify-between group ${
                        isCurrent
                          ? 'border-purple-600 bg-purple-50/60 dark:bg-purple-950/20 shadow-md'
                          : 'border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-white/[0.02] hover:border-slate-300 dark:hover:border-white/20'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-2.5">
                          <span 
                            className="w-3.5 h-3.5 rounded-full flex-shrink-0 shadow-sm ring-2 ring-white dark:ring-black"
                            style={{ backgroundColor: c.primary_color || '#a855f7' }}
                          />
                          <div>
                            <h3 className="text-sm font-black text-slate-950 dark:text-white group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">
                              {c.name}
                            </h3>
                            <p className="text-[11px] text-slate-600 dark:text-slate-400 font-bold">
                              {c.industry || 'تسويق عام'}
                            </p>
                          </div>
                        </div>

                        {isCurrent ? (
                          <span className="px-2 py-0.5 rounded-md bg-purple-600 text-white text-[10px] font-black flex items-center gap-1">
                            <Check className="w-3 h-3" />
                            <span>النشطة</span>
                          </span>
                        ) : (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setActiveClient(c);
                            }}
                            className="text-xs font-bold text-slate-500 group-hover:text-purple-600 transition-colors"
                          >
                            تفعيل
                          </button>
                        )}
                      </div>

                      {c.target_audience && (
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-2 line-clamp-1">
                          🎯 {c.target_audience}
                        </p>
                      )}

                      <div className="mt-3 pt-3 border-t border-slate-200 dark:border-white/5 flex items-center justify-between">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveClient(c);
                            setActiveTab('chat');
                          }}
                          className="text-[11px] font-black text-purple-600 dark:text-purple-400 hover:underline flex items-center gap-1"
                        >
                          <Sparkles className="w-3 h-3" />
                          <span>تحدث مع خبير هذا البزنس</span>
                        </button>

                        {clients.length > 1 && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              if (confirm(`هل أنت متأكد من حذف مساحة "${c.name}"؟`)) {
                                deleteClient(c.id);
                              }
                            }}
                            className="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                            title="حذف"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 2: CREATE WORKSPACE (SIMPLE & FLEXIBLE) */}
          {activeTab === 'create' && (
            <form onSubmit={handleCreateWorkspace} className="max-w-xl mx-auto space-y-5 py-2">
              <div className="p-4 rounded-2xl bg-purple-50 dark:bg-purple-950/20 border border-purple-200 dark:border-purple-500/20 text-purple-950 dark:text-purple-200 text-xs font-bold leading-relaxed flex items-start gap-3">
                <Lightbulb className="w-5 h-5 text-purple-600 flex-shrink-0 mt-0.5" />
                <div>
                  <div className="font-black text-sm mb-0.5">إضافة سريعة ومرنة</div>
                  اكتب فقط ما تعرفه حالياً عن مشروعك (اسم المشروع هو الإجباري فقط). يمكنك لاحقاً محادثة الذكاء الاصطناعي ليقوم هو بإكمال وفهم وتحديث بيانات البزنس تلقائياً!
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Building className="w-3.5 h-3.5 text-purple-600" />
                  <span>اسم المشروع / مساحة العمل <span className="text-rose-600">*</span></span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="مثال: متجر أصايل للعطور، عيادات النخبة، أكاديمية البرمجة..."
                  value={newWorkspaceName}
                  onChange={(e) => setNewWorkspaceName(e.target.value)}
                  className="w-full px-4 py-3 rounded-2xl border bg-white dark:bg-[#121626] border-slate-300 dark:border-white/15 text-slate-950 dark:text-white font-bold text-sm focus:border-purple-600 outline-none shadow-sm"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Target className="w-3.5 h-3.5 text-cyan-600" />
                    <span>المجال أو التخصص (اختياري)</span>
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">اختياري</span>
                </label>
                <input
                  type="text"
                  placeholder="مثال: عطور، تجارة إلكترونية، خدمات طبية، كورس رقمي..."
                  value={newWorkspaceIndustry}
                  onChange={(e) => setNewWorkspaceIndustry(e.target.value)}
                  className="w-full px-4 py-3 rounded-2xl border bg-white dark:bg-[#121626] border-slate-300 dark:border-white/15 text-slate-950 dark:text-white font-bold text-sm focus:border-purple-600 outline-none shadow-sm"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <DollarSign className="w-3.5 h-3.5 text-emerald-600" />
                    <span>أي تفاصيل أو ملاحظات تعرفها (اختياري)</span>
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">اختياري</span>
                </label>
                <textarea
                  rows={3}
                  placeholder="اكتب أي معلومات مبدئية: أسعار منتجاتك، جمهورك، أو أي شيء تعرفه... أو اتركها فارغة لتكملها مع المستشار الذكي."
                  value={newWorkspaceNotes}
                  onChange={(e) => setNewWorkspaceNotes(e.target.value)}
                  className="w-full px-4 py-3 rounded-2xl border bg-white dark:bg-[#121626] border-slate-300 dark:border-white/15 text-slate-950 dark:text-white font-bold text-xs focus:border-purple-600 outline-none shadow-sm resize-none"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  لون الهوية المميز لمساحة العمل
                </label>
                <div className="flex items-center gap-3">
                  {['#a855f7', '#06b6d4', '#10b981', '#f59e0b', '#ec4899', '#3b82f6'].map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setNewWorkspaceColor(color)}
                      className={`w-7 h-7 rounded-full transition-transform ${
                        newWorkspaceColor === color ? 'scale-125 ring-2 ring-offset-2 ring-purple-600' : 'opacity-80 hover:opacity-100'
                      }`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200 dark:border-white/10 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setActiveTab('switcher')}
                  className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-white/10 text-slate-800 dark:text-slate-200 font-black text-xs"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={isCreating || !newWorkspaceName.trim()}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-black text-xs shadow-md hover:opacity-95 flex items-center gap-2"
                >
                  {isCreating ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                  <span>إنشاء المساحة والبدء فوراً</span>
                </button>
              </div>
            </form>
          )}

          {/* TAB 3: WORKSPACE AI SPECIALIST CHAT WITH MEMORY PERSISTENCE */}
          {activeTab === 'chat' && (
            <div className="flex flex-col h-[520px]">
              <div className="p-3 mb-3 rounded-2xl bg-gradient-to-r from-purple-600/10 via-indigo-600/10 to-cyan-500/10 border border-purple-500/20 flex items-center justify-between text-xs font-bold">
                <div className="flex items-center gap-2">
                  <Bot className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                  <span className="text-slate-900 dark:text-slate-100">
                    مستشار النمو الاقتصادي لمشروع: <strong className="text-purple-600 dark:text-purple-400 font-black">{activeClient?.name}</strong>
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-[10px] font-mono text-emerald-600 dark:text-emerald-400 font-bold bg-emerald-50 dark:bg-emerald-950/50 px-2 py-0.5 rounded-md border border-emerald-500/30">
                  <Database className="w-3 h-3" />
                  <span>الذاكرة الحية مفعلة (PocketBase)</span>
                </div>
              </div>

              {/* Chat Message List */}
              <div className="flex-1 overflow-y-auto space-y-3 p-2">
                {chatMessages.map((msg, index) => (
                  <div
                    key={index}
                    className={`flex items-start gap-2.5 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    {msg.role === 'assistant' && (
                      <div className="w-7 h-7 rounded-xl bg-purple-600 text-white flex items-center justify-center flex-shrink-0 mt-0.5 shadow-sm">
                        <Bot className="w-4 h-4" />
                      </div>
                    )}

                    <div className={`max-w-[85%] rounded-2xl p-3.5 text-xs font-bold leading-relaxed space-y-2 ${
                      msg.role === 'user'
                        ? 'bg-purple-600 text-white shadow-md'
                        : 'bg-slate-100 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10 text-slate-900 dark:text-slate-100'
                    }`}>
                      <div className="whitespace-pre-wrap">{msg.content}</div>

                      {/* Saved fields badge */}
                      {msg.savedBadge && (
                        <div className="mt-2 pt-2 border-t border-purple-200/40 dark:border-white/10 flex items-center gap-1.5 text-[10px] text-emerald-700 dark:text-emerald-400 font-extrabold">
                          <Check className="w-3.5 h-3.5" />
                          <span>تم حفظ التحديثات في ملف البزنس: {msg.savedBadge.join('، ')}</span>
                        </div>
                      )}
                    </div>

                    {msg.role === 'user' && (
                      <div className="w-7 h-7 rounded-xl bg-slate-800 text-white flex items-center justify-center flex-shrink-0 mt-0.5">
                        <User className="w-4 h-4" />
                      </div>
                    )}
                  </div>
                ))}

                {isChatLoading && (
                  <div className="flex items-center gap-2 text-xs text-purple-600 dark:text-purple-400 font-black p-3">
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>خبير البزنس يحلل المعطيات الاقتصادية والتسويقية ويحفظ التحديثات...</span>
                  </div>
                )}
              </div>

              {/* Chat Input Bar */}
              <div className="pt-3 border-t border-slate-200 dark:border-white/10 flex items-center gap-2">
                <input
                  type="text"
                  placeholder="أخبر المستشار عن منتجك، سعره، جمهورك، أو اسأله كيف تسوق لمشروعك..."
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSendMessage();
                  }}
                  className="flex-1 px-4 py-3 rounded-2xl border bg-white dark:bg-[#121626] border-slate-300 dark:border-white/15 text-slate-950 dark:text-white font-bold text-xs focus:border-purple-600 outline-none shadow-sm"
                />
                <button
                  onClick={handleSendMessage}
                  disabled={isChatLoading || !inputMessage.trim()}
                  className="px-5 py-3 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-black text-xs shadow-md hover:opacity-95 flex items-center gap-2 disabled:opacity-50"
                >
                  <Send className="w-4 h-4 rtl:rotate-180" />
                  <span>إرسال</span>
                </button>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
