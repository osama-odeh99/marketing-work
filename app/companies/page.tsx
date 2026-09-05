'use client';

import React, { useState, useEffect, useRef } from 'react';
import { 
  Briefcase, 
  Plus, 
  Building2, 
  Check, 
  Sparkles, 
  Compass, 
  Send, 
  RefreshCw, 
  Layers, 
  ArrowRight, 
  ExternalLink,
  Bot,
  Target,
  FileText,
  Dna,
  Save,
  Trash2,
  Calendar,
  Radio
} from 'lucide-react';
import { useClient, ClientRecord } from '@/context/ClientContext';
import { useLanguage } from '@/context/LanguageContext';
import { SocialRadarHub } from '@/components/SocialRadarHub';

export default function CompaniesPage() {
  const { clients, activeClient, setActiveClient, createClient, updateClient, refreshClients } = useClient();
  const { language, dir } = useLanguage();

  // Active Company View State
  const [selectedCompany, setSelectedCompany] = useState<ClientRecord | null>(activeClient);
  const [activeTab, setActiveTab] = useState<'specialist' | 'social_radar' | 'strategy' | 'content' | 'brand'>('specialist');

  // New Company Modal
  const [isNewModalOpen, setIsNewModalOpen] = useState(false);
  const [newCompanyName, setNewCompanyName] = useState('');
  const [newCompanyIndustry, setNewCompanyIndustry] = useState('');
  const [newCompanyAudience, setNewCompanyAudience] = useState('');
  const [newCompanyColor, setNewCompanyColor] = useState('#8b5cf6');
  const [isCreating, setIsCreating] = useState(false);

  // Specialist Chat State
  const [specialistQuery, setSpecialistQuery] = useState('');
  const [specialistMessages, setSpecialistMessages] = useState<Array<{ role: 'user' | 'assistant'; content: string }>>([]);
  const [isSpecialistLoading, setIsSpecialistLoading] = useState(false);
  const specialistEndRef = useRef<HTMLDivElement>(null);

  // Strategy State
  const [companyStrategy, setCompanyStrategy] = useState<any>(null);
  const [isGeneratingStrategy, setIsGeneratingStrategy] = useState(false);

  // Brand DNA Form State
  const [editName, setEditName] = useState('');
  const [editIndustry, setEditIndustry] = useState('');
  const [editAudience, setEditAudience] = useState('');
  const [editUsp, setEditUsp] = useState('');
  const [editVoice, setEditVoice] = useState('');
  const [isSavingBrand, setIsSavingBrand] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  // Sync selected company with active client on load
  useEffect(() => {
    if (activeClient && (!selectedCompany || selectedCompany.id !== activeClient.id)) {
      setSelectedCompany(activeClient);
    }
  }, [activeClient]);

  // Load company specific details when company changes
  useEffect(() => {
    if (selectedCompany) {
      setEditName(selectedCompany.name || '');
      setEditIndustry(selectedCompany.industry || '');
      setEditAudience(selectedCompany.target_audience || '');
      setEditUsp(selectedCompany.usp || '');
      setEditVoice(selectedCompany.brand_voice || '');
      
      // Load initial specialist greeting
      setSpecialistMessages([
        {
          role: 'assistant',
          content: language === 'ar'
            ? `مرحباً بك! أنا المستشار الذكي المخصص لشركة **${selectedCompany.name}**.\n\nأنا فاهم مجال عملك (${selectedCompany.industry || 'تسويق عام'})، ومدرب على كامل استراتيجيات كورس التسويق الإلكتروني.\n\nتفضل بالحديث معي عن أي تفاصيل جديدة، وسأقوم تلقائياً بتحديث وحفظ استراتيجيات وهوية ${selectedCompany.name} لتطوير الحملات والمحتوى القادم!`
            : `Hello! I am the dedicated AI Specialist for **${selectedCompany.name}**.`
        }
      ]);

      // Fetch company strategy if exists
      loadCompanyStrategy(selectedCompany.id);
    }
  }, [selectedCompany?.id]);

  useEffect(() => {
    specialistEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [specialistMessages, isSpecialistLoading]);

  const loadCompanyStrategy = async (clientId: string) => {
    try {
      const res = await fetch(`/api/strategy?clientId=${clientId}`);
      if (res.ok) {
        const data = await res.json();
        setCompanyStrategy(data);
      } else {
        setCompanyStrategy(null);
      }
    } catch (e) {
      console.warn('Could not load company strategy:', e);
    }
  };

  const handleSelectCompany = (company: ClientRecord) => {
    setSelectedCompany(company);
    setActiveClient(company);
  };

  const handleCreateCompany = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCompanyName.trim() || isCreating) return;

    setIsCreating(true);
    try {
      const created = await createClient({
        name: newCompanyName.trim(),
        industry: newCompanyIndustry.trim() || 'تسويق عام',
        target_audience: newCompanyAudience.trim() || 'جمهور عام مهتم بمنتجات الشركة',
        brand_voice: 'Direct-Response, Professional, High-Converting',
        usp: 'قيمة فريدة وميزة تنافسية مميزة',
        primary_color: newCompanyColor,
        secondary_color: '#06b6d4',
        website_url: '',
        custom_prompt_rules: 'ركز على خفض تكلفة الاستحواذ CAC وزيادة التحويل والربحية.'
      });

      if (created) {
        setSelectedCompany(created);
        setActiveClient(created);
        setIsNewModalOpen(false);
        setNewCompanyName('');
        setNewCompanyIndustry('');
        setNewCompanyAudience('');
      }
    } catch (err) {
      console.error('Error creating company:', err);
    } finally {
      setIsCreating(false);
    }
  };

  // Send message to company specialist
  const handleSendSpecialist = async (customQ?: string) => {
    const q = customQ || specialistQuery;
    if (!q.trim() || isSpecialistLoading || !selectedCompany) return;

    const userMsg = { role: 'user' as const, content: q };
    setSpecialistMessages(prev => [...prev, userMsg]);
    if (!customQ) setSpecialistQuery('');
    setIsSpecialistLoading(true);

    try {
      const res = await fetch('/api/clients/specialist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientId: selectedCompany.id,
          message: q,
          history: specialistMessages.slice(-6)
        })
      });

      if (res.ok) {
        const data = await res.json();
        setSpecialistMessages(prev => [...prev, { role: 'assistant', content: data.response }]);
        if (data.updatedClient) {
          refreshClients();
        }
      }
    } catch (err) {
      console.error('Specialist error:', err);
    } finally {
      setIsSpecialistLoading(false);
    }
  };

  // Generate marketing strategy for this company
  const handleGenerateStrategy = async () => {
    if (!selectedCompany || isGeneratingStrategy) return;

    setIsGeneratingStrategy(true);
    try {
      const res = await fetch('/api/strategy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientId: selectedCompany.id,
          brandDNA: `
[معلومات الشركة]:
الاسم: ${selectedCompany.name}
المجال: ${selectedCompany.industry}
الجمهور المستهدف: ${selectedCompany.target_audience}
الميزة التنافسية: ${selectedCompany.usp}
نبرة الصوت: ${selectedCompany.brand_voice}
          `.trim()
        })
      });

      if (res.ok) {
        const data = await res.json();
        setCompanyStrategy(data.strategy);
      }
    } catch (e) {
      console.error('Failed generating strategy:', e);
    } finally {
      setIsGeneratingStrategy(false);
    }
  };

  // Save updated Brand DNA
  const handleSaveBrandDNA = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCompany || isSavingBrand) return;

    setIsSavingBrand(true);
    setSavedSuccess(false);
    try {
      await updateClient({
        name: editName,
        industry: editIndustry,
        target_audience: editAudience,
        usp: editUsp,
        brand_voice: editVoice
      });
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch (e) {
      console.error('Failed saving brand DNA:', e);
    } finally {
      setIsSavingBrand(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-fade-in pb-16">
      {/* Header Banner */}
      <div className="p-6 sm:p-8 rounded-3xl glass-panel relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-purple-600/20 via-cyan-600/10 to-transparent rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2.5">
              <span className="p-2.5 rounded-2xl bg-purple-100 dark:bg-purple-600/20 text-purple-700 dark:text-purple-400 border border-purple-300 dark:border-purple-500/30">
                <Building2 className="w-6 h-6" />
              </span>
              <h1 className="text-xl sm:text-2xl font-black text-slate-950 dark:text-white tracking-tight">
                {language === 'ar' ? 'الشركات والمشاريع التي أعمل معها' : 'Client Companies & Workspaces'}
              </h1>
            </div>
            <p className="text-xs text-slate-700 dark:text-slate-300 font-bold max-w-2xl leading-relaxed">
              {language === 'ar'
                ? 'إدارة متكاملة ومستقلة لكل شركة أو براند: ذكاء اصطناعي خاص، أبحاث سوق V-Search، خطة تسويق تفصيلية، ومخطط محتوى للنشر.'
                : 'Manage dedicated workspaces for each business with custom AI specialist, V-Search, and content blueprints.'}
            </p>
          </div>

          <button
            onClick={() => setIsNewModalOpen(true)}
            className="px-5 py-3 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-black text-xs shadow-glow-primary flex items-center gap-2 flex-shrink-0 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>{language === 'ar' ? 'إضافة شركة جديدة' : 'Add New Company'}</span>
          </button>
        </div>
      </div>

      {/* Grid of Companies (المربعات بأسماء الشركات) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-black text-slate-950 dark:text-white flex items-center gap-2">
            <Briefcase className="w-4 h-4 text-purple-600" />
            <span>{language === 'ar' ? `قائمة الشركات المسجلة (${clients.length})` : `Registered Companies (${clients.length})`}</span>
          </h2>
          <span className="text-[11px] text-slate-600 dark:text-slate-400 font-bold">
            {language === 'ar' ? 'انقر على أي شركة لفتح مساحتها وإدارتها' : 'Click to manage company'}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {clients.map((c) => {
            const isSelected = selectedCompany?.id === c.id;
            const isActiveWorkspace = activeClient?.id === c.id;
            return (
              <div
                key={c.id}
                onClick={() => handleSelectCompany(c)}
                className={`p-5 rounded-3xl transition-all cursor-pointer border-2 flex flex-col justify-between space-y-4 shadow-sm hover:shadow-xl hover:-translate-y-0.5 ${
                  isSelected
                    ? 'bg-purple-50/80 dark:bg-[#12162a] border-purple-600 dark:border-purple-500 shadow-md ring-2 ring-purple-400/20'
                    : 'bg-white dark:bg-[#0e1224] border-slate-200 dark:border-white/10 hover:border-purple-400'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <span 
                        className="w-4 h-4 rounded-full shadow-sm flex-shrink-0"
                        style={{ backgroundColor: c.primary_color || '#a855f7' }}
                      />
                      <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-300">
                        {c.industry || 'تسويق'}
                      </span>
                    </div>

                    {isActiveWorkspace && (
                      <span className="text-[10px] font-black px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-500/30 flex items-center gap-1">
                        <Check className="w-3 h-3" />
                        <span>{language === 'ar' ? 'المساحة النشطة' : 'Active'}</span>
                      </span>
                    )}
                  </div>

                  <div>
                    <h3 className="text-base font-black text-slate-950 dark:text-white group-hover:text-purple-600 transition-colors">
                      {c.name}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400 font-bold line-clamp-2 mt-1 leading-relaxed">
                      {c.target_audience || 'لم يُحدد الجمهور بعد'}
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-200 dark:border-white/10 flex items-center justify-between text-xs font-black text-purple-700 dark:text-purple-400">
                  <span>{isSelected ? (language === 'ar' ? 'قيد الإدارة الآن ✓' : 'Currently Managing') : (language === 'ar' ? 'فتح وإدارة الشركة ⚡' : 'Open Company Hub')}</span>
                  <ArrowRight className={`w-4 h-4 ${dir === 'rtl' ? 'rotate-180' : ''}`} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* DEDICATED COMPANY HUB (الخانة الكاملة عند الدخول على الشركة)               */}
      {/* ========================================================================= */}
      {selectedCompany && (
        <div className="p-6 sm:p-8 rounded-3xl glass-panel space-y-6 border-2 border-purple-300 dark:border-purple-500/30 shadow-xl bg-white dark:bg-[#0a0d1a]">
          {/* Company Top Bar */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-white/10">
            <div className="flex items-center gap-3">
              <div 
                className="w-10 h-10 rounded-2xl flex items-center justify-center text-white font-black text-lg shadow-md"
                style={{ backgroundColor: selectedCompany.primary_color || '#8b5cf6' }}
              >
                {selectedCompany.name.slice(0, 1).toUpperCase()}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg sm:text-xl font-black text-slate-950 dark:text-white">
                    {selectedCompany.name}
                  </h2>
                  <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-lg bg-purple-100 dark:bg-purple-950 text-purple-950 dark:text-purple-300">
                    {selectedCompany.industry}
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 font-bold mt-0.5">
                  {language === 'ar' ? 'لوحة التحكم والذكاء الاصطناعي الخاصة بشركة' : 'Dedicated workspace for'} {selectedCompany.name}
                </p>
              </div>
            </div>

            {/* Navigation Tabs for Company */}
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setActiveTab('specialist')}
                className={`px-3.5 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 ${
                  activeTab === 'specialist'
                    ? 'bg-purple-600 text-white shadow-md'
                    : 'bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-300 hover:bg-purple-100'
                }`}
              >
                <Bot className="w-4 h-4" />
                <span>{language === 'ar' ? '🤖 خبير البزنس الذكي' : 'AI Specialist'}</span>
              </button>

              <button
                onClick={() => setActiveTab('social_radar')}
                className={`px-3.5 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 ${
                  activeTab === 'social_radar'
                    ? 'bg-purple-600 text-white shadow-md'
                    : 'bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-300 hover:bg-purple-100'
                }`}
              >
                <Radio className="w-4 h-4" />
                <span>{language === 'ar' ? '📡 الرادار وسحب السوشيال' : 'Social Radar'}</span>
              </button>

              <button
                onClick={() => setActiveTab('strategy')}
                className={`px-3.5 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 ${
                  activeTab === 'strategy'
                    ? 'bg-purple-600 text-white shadow-md'
                    : 'bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-300 hover:bg-purple-100'
                }`}
              >
                <Target className="w-4 h-4" />
                <span>{language === 'ar' ? '📊 خطة التسويق والـ V-Search' : 'V-Search & Strategy'}</span>
              </button>

              <button
                onClick={() => setActiveTab('content')}
                className={`px-3.5 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 ${
                  activeTab === 'content'
                    ? 'bg-purple-600 text-white shadow-md'
                    : 'bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-300 hover:bg-purple-100'
                }`}
              >
                <Calendar className="w-4 h-4" />
                <span>{language === 'ar' ? '📅 مخطط المحتوى والنشر' : 'Content Plan'}</span>
              </button>

              <button
                onClick={() => setActiveTab('brand')}
                className={`px-3.5 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 ${
                  activeTab === 'brand'
                    ? 'bg-purple-600 text-white shadow-md'
                    : 'bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-300 hover:bg-purple-100'
                }`}
              >
                <Dna className="w-4 h-4" />
                <span>{language === 'ar' ? '🧬 هوية البراند' : 'Brand DNA'}</span>
              </button>
            </div>
          </div>

          {/* TAB 1: AI Specialist Chat */}
          {activeTab === 'specialist' && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-purple-50 dark:bg-purple-950/20 border border-purple-200 dark:border-purple-500/20 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Sparkles className="w-4 h-4 text-purple-600" />
                  <p className="text-xs text-slate-800 dark:text-slate-200 font-bold">
                    {language === 'ar'
                      ? `تحدث مع الذكاء الاصطناعي حول ${selectedCompany.name}. سيقوم بفهم تفاصيل عملك وتحديث وحفظ بيانات الشركة تلقائياً في قاعدة البيانات!`
                      : `Chat with AI about ${selectedCompany.name}. Any insights will be automatically saved to PocketBase.`}
                  </p>
                </div>
              </div>

              {/* Quick Prompt Suggestions */}
              <div className="flex flex-wrap gap-2">
                {[
                  `اقترح لي زوايا إعلانية مميزة لـ ${selectedCompany.name} تجلب عملاء بأقل تكلفة.`,
                  `كيف نصيغ عرضاً لا يُقاوم (Grand Slam Offer) لزيادة المبيعات لـ ${selectedCompany.name}؟`,
                  `ما هي أهم 3 مشكلات يواجهها جمهور ${selectedCompany.name} وكيف نستغلها في المحتوى؟`
                ].map((s, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSendSpecialist(s)}
                    className="text-[11px] px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-purple-100 dark:bg-white/5 dark:hover:bg-purple-900/40 text-slate-900 dark:text-slate-200 font-bold transition-all border border-slate-200 dark:border-white/10"
                  >
                    {s}
                  </button>
                ))}
              </div>

              {/* Messages Box */}
              <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
                {specialistMessages.map((msg, i) => (
                  <div
                    key={i}
                    className={`p-4 rounded-2xl border ${
                      msg.role === 'user'
                        ? 'bg-purple-100/70 dark:bg-purple-950/50 border-purple-300 dark:border-purple-500/30'
                        : 'bg-white dark:bg-[#12162a] border-slate-200 dark:border-white/10 shadow-sm'
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-1.5">
                      <span className={`w-5 h-5 rounded-lg flex items-center justify-center text-[10px] font-black ${
                        msg.role === 'user' ? 'bg-purple-700 text-white' : 'bg-gradient-to-tr from-purple-600 to-cyan-500 text-white'
                      }`}>
                        {msg.role === 'user' ? 'U' : 'AI'}
                      </span>
                      <span className="text-[11px] font-black text-slate-950 dark:text-white">
                        {msg.role === 'user' ? (language === 'ar' ? 'أنت' : 'You') : (language === 'ar' ? `خبير ${selectedCompany.name}` : 'Specialist')}
                      </span>
                    </div>
                    <div className="text-xs text-slate-950 dark:text-slate-100 leading-relaxed whitespace-pre-wrap font-sans font-bold">
                      {msg.content}
                    </div>
                  </div>
                ))}

                {isSpecialistLoading && (
                  <div className="p-4 rounded-2xl bg-white dark:bg-[#12162a] border border-purple-200 flex items-center gap-2.5 text-xs text-purple-700 dark:text-purple-300 font-black animate-pulse">
                    <RefreshCw className="w-4 h-4 animate-spin text-purple-600" />
                    <span>{language === 'ar' ? 'جاري التحليل واستخراج الأفكار وحفظ البيانات...' : 'Thinking & updating business insights...'}</span>
                  </div>
                )}
                <div ref={specialistEndRef} />
              </div>

              {/* Input Form */}
              <form onSubmit={(e) => { e.preventDefault(); handleSendSpecialist(); }} className="flex gap-2">
                <input
                  type="text"
                  value={specialistQuery}
                  onChange={(e) => setSpecialistQuery(e.target.value)}
                  placeholder={language === 'ar' ? `اكتب سؤالك أو فكرتك لشركة ${selectedCompany.name}...` : 'Type prompt...'}
                  className="flex-1 px-4 py-3 rounded-2xl glass-input text-xs font-bold placeholder:text-slate-500"
                />
                <button
                  type="submit"
                  disabled={isSpecialistLoading || !specialistQuery.trim()}
                  className="px-6 py-3 rounded-2xl bg-purple-600 hover:bg-purple-700 text-white font-black text-xs shadow-md disabled:opacity-40 flex items-center gap-1.5"
                >
                  {isSpecialistLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Send className={`w-4 h-4 ${dir === 'rtl' ? 'rotate-180' : ''}`} />}
                  <span>{language === 'ar' ? 'إرسال' : 'Send'}</span>
                </button>
              </form>
            </div>
          )}

          {/* TAB: Social Radar & Reels Diagnostics */}
          {activeTab === 'social_radar' && (
            <SocialRadarHub company={selectedCompany} />
          )}

          {/* TAB 2: V-Search & Strategy */}
          {activeTab === 'strategy' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-black text-slate-950 dark:text-white">
                    {language === 'ar' ? `خطة التسويق وأبحاث السوق V-Search لـ ${selectedCompany.name}` : 'Marketing Strategy & V-Search'}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 font-bold">
                    {language === 'ar' ? 'خطة شاملة مبنية على جمهور العميل، المنافسين، وسيكولوجيا الشراء' : 'Tailored marketing strategy'}
                  </p>
                </div>

                <button
                  onClick={handleGenerateStrategy}
                  disabled={isGeneratingStrategy}
                  className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white text-xs font-black flex items-center gap-2 shadow-md hover:opacity-95 disabled:opacity-50"
                >
                  {isGeneratingStrategy ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                  <span>{companyStrategy ? (language === 'ar' ? 'تحديث وتطوير الخطة' : 'Regenerate Strategy') : (language === 'ar' ? 'توليد الخطة بالذكاء الاصطناعي' : 'Generate Strategy')}</span>
                </button>
              </div>

              {companyStrategy ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-5 rounded-2xl bg-slate-50 dark:bg-[#12162a] border border-slate-200 dark:border-white/10 space-y-2">
                    <h4 className="text-xs font-black text-purple-900 dark:text-purple-300">
                      {language === 'ar' ? '🎯 رؤى الجمهور المستهدف وأوجاعه' : 'Audience Insights'}
                    </h4>
                    <p className="text-xs text-slate-800 dark:text-slate-200 font-bold leading-relaxed whitespace-pre-wrap">
                      {companyStrategy.target_audience_insights || companyStrategy.summary || 'جاري إعداد التفاصيل...'}
                    </p>
                  </div>

                  <div className="p-5 rounded-2xl bg-slate-50 dark:bg-[#12162a] border border-slate-200 dark:border-white/10 space-y-2">
                    <h4 className="text-xs font-black text-purple-900 dark:text-purple-300">
                      {language === 'ar' ? '💼 هندسة العرض والتسعير (Grand Slam Offer)' : 'Offer & Pricing'}
                    </h4>
                    <p className="text-xs text-slate-800 dark:text-slate-200 font-bold leading-relaxed whitespace-pre-wrap">
                      {companyStrategy.pricing_and_offers || 'عروض مخصصة لزيادة الـ AOV وتقليل تردد العميل.'}
                    </p>
                  </div>

                  <div className="p-5 rounded-2xl bg-slate-50 dark:bg-[#12162a] border border-slate-200 dark:border-white/10 space-y-2">
                    <h4 className="text-xs font-black text-purple-900 dark:text-purple-300">
                      {language === 'ar' ? '🛡️ الميزة التنافسية والحصانة من حرب الأسعار' : 'Competitor Moat'}
                    </h4>
                    <p className="text-xs text-slate-800 dark:text-slate-200 font-bold leading-relaxed whitespace-pre-wrap">
                      {companyStrategy.competitor_moat || 'بناء هوية فريدة تجعل العميل يقارن قيمتك لا سعرك.'}
                    </p>
                  </div>

                  <div className="p-5 rounded-2xl bg-slate-50 dark:bg-[#12162a] border border-slate-200 dark:border-white/10 space-y-2">
                    <h4 className="text-xs font-black text-purple-900 dark:text-purple-300">
                      {language === 'ar' ? '🚀 زوايا وخطافات الإعلانات' : 'Ad Angles & Hooks'}
                    </h4>
                    <p className="text-xs text-slate-800 dark:text-slate-200 font-bold leading-relaxed whitespace-pre-wrap">
                      {companyStrategy.ad_angles_and_hooks || 'خطافات بصرية ونفسية في أول 3 ثوانٍ لتحقيق أعلى عائد ROAS.'}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="p-12 text-center rounded-2xl bg-slate-50 dark:bg-[#12162a] border-2 border-dashed border-slate-300 dark:border-white/10 space-y-3">
                  <Target className="w-8 h-8 text-purple-600 mx-auto" />
                  <p className="text-xs text-slate-700 dark:text-slate-300 font-bold">
                    {language === 'ar' ? `لم يتم إنشاء خطة تسويقية لـ ${selectedCompany.name} بعد.` : 'No strategy generated yet.'}
                  </p>
                  <button
                    onClick={handleGenerateStrategy}
                    disabled={isGeneratingStrategy}
                    className="px-5 py-2.5 rounded-xl bg-purple-600 text-white font-black text-xs hover:bg-purple-700 transition-colors"
                  >
                    {isGeneratingStrategy ? 'جاري التوليد...' : 'توليد الخطة التسويقية الآن'}
                  </button>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: Content Plan */}
          {activeTab === 'content' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-black text-slate-950 dark:text-white">
                    {language === 'ar' ? `مخطط المحتوى والفيديوهات لـ ${selectedCompany.name}` : 'Content & Publishing Plan'}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 font-bold">
                    {language === 'ar' ? 'أفكار زوايا النشر، الاسكربتات والخطافات لتعرف ما تنشره وتطلقه' : 'Ready ideas and content angles'}
                  </p>
                </div>

                <button
                  onClick={() => handleSendSpecialist(`اقترح لي جدول نشر أسبوعي لشركة ${selectedCompany.name} مع زوايا تصوير وخطافات أول 3 ثوانٍ لكل منشور.`)}
                  className="px-4 py-2.5 rounded-xl bg-purple-600 text-white text-xs font-black flex items-center gap-1.5 shadow-md"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{language === 'ar' ? 'اقتراح جدول محتوى جديد' : 'Generate Content Ideas'}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#12162a] border border-slate-200 dark:border-white/10 space-y-2">
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-purple-100 dark:bg-purple-950 text-purple-900 dark:text-purple-300 font-bold">
                    العمود الأول
                  </span>
                  <h4 className="text-xs font-black text-slate-950 dark:text-white">
                    {language === 'ar' ? 'محتوى حل المشكلة (Problem / Agitate)' : 'Problem Solver'}
                  </h4>
                  <p className="text-[11px] text-slate-700 dark:text-slate-300 font-bold leading-relaxed">
                    تسليط الضوء على الوجع الأكثر إيلاماً لعملاء {selectedCompany.name} وتوضيح سبب فشل الحلول التقليدية.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#12162a] border border-slate-200 dark:border-white/10 space-y-2">
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-900 dark:text-emerald-300 font-bold">
                    العمود الثاني
                  </span>
                  <h4 className="text-xs font-black text-slate-950 dark:text-white">
                    {language === 'ar' ? 'محتوى الإثبات الاجتماعي (Social Proof & Authority)' : 'Social Proof'}
                  </h4>
                  <p className="text-[11px] text-slate-700 dark:text-slate-300 font-bold leading-relaxed">
                    كواليس العمل، قصص نجاح أو تجارب قبل وبعد لإزالة التردد النفسي والشك لدى المشتري.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#12162a] border border-slate-200 dark:border-white/10 space-y-2">
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-rose-100 dark:bg-rose-950 text-rose-900 dark:text-rose-300 font-bold">
                    العمود الثالث
                  </span>
                  <h4 className="text-xs font-black text-slate-950 dark:text-white">
                    {language === 'ar' ? 'محتوى العرض المباشر (Grand Slam Pitch)' : 'Direct Offer'}
                  </h4>
                  <p className="text-[11px] text-slate-700 dark:text-slate-300 font-bold leading-relaxed">
                    عرض محدد مع ضمان وعكس مخاطر ودعوة صريحة ومباشرة لاتخاذ الإجراء (CTA) للطلب الفوري.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: Brand DNA Settings */}
          {activeTab === 'brand' && (
            <form onSubmit={handleSaveBrandDNA} className="space-y-4 max-w-2xl">
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-black text-slate-950 dark:text-white mb-1">
                    {language === 'ar' ? 'اسم الشركة / المشروع:' : 'Company Name:'}
                  </label>
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl glass-input text-xs font-bold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-black text-slate-950 dark:text-white mb-1">
                    {language === 'ar' ? 'مجال النشاط التجاري:' : 'Industry / Niche:'}
                  </label>
                  <input
                    type="text"
                    value={editIndustry}
                    onChange={(e) => setEditIndustry(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl glass-input text-xs font-bold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-black text-slate-950 dark:text-white mb-1">
                    {language === 'ar' ? 'الجمهور المستهدف:' : 'Target Audience:'}
                  </label>
                  <textarea
                    rows={2}
                    value={editAudience}
                    onChange={(e) => setEditAudience(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl glass-input text-xs font-bold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-black text-slate-950 dark:text-white mb-1">
                    {language === 'ar' ? 'الميزة التنافسية والقيمة الفريدة (USP):' : 'Unique Value Proposition:'}
                  </label>
                  <input
                    type="text"
                    value={editUsp}
                    onChange={(e) => setEditUsp(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl glass-input text-xs font-bold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-black text-slate-950 dark:text-white mb-1">
                    {language === 'ar' ? 'نبرة الصوت (Tone of Voice):' : 'Brand Voice:'}
                  </label>
                  <input
                    type="text"
                    value={editVoice}
                    onChange={(e) => setEditVoice(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl glass-input text-xs font-bold"
                  />
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="submit"
                  disabled={isSavingBrand}
                  className="px-6 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-black flex items-center gap-1.5 shadow-md disabled:opacity-40"
                >
                  {isSavingBrand ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  <span>{language === 'ar' ? 'حفظ التعديلات' : 'Save Changes'}</span>
                </button>

                {savedSuccess && (
                  <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                    <Check className="w-4 h-4" />
                    <span>{language === 'ar' ? 'تم الحفظ بنجاح!' : 'Saved successfully!'}</span>
                  </span>
                )}
              </div>
            </form>
          )}
        </div>
      )}

      {/* Modal: Add New Company */}
      {isNewModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-md w-full rounded-3xl bg-white dark:bg-[#0c0f1e] border-2 border-slate-300 dark:border-white/20 p-6 sm:p-8 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-white/10">
              <div className="flex items-center gap-2">
                <Building2 className="w-5 h-5 text-purple-600" />
                <h3 className="text-base font-black text-slate-950 dark:text-white">
                  {language === 'ar' ? 'إضافة شركة أو مشروع جديد' : 'Add New Company'}
                </h3>
              </div>
              <button
                onClick={() => setIsNewModalOpen(false)}
                className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-white/10 text-slate-700 dark:text-slate-300 font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateCompany} className="space-y-3.5">
              <div>
                <label className="block text-xs font-black text-slate-950 dark:text-white mb-1">
                  {language === 'ar' ? 'اسم الشركة / البراند *' : 'Company Name *'}
                </label>
                <input
                  type="text"
                  required
                  value={newCompanyName}
                  onChange={(e) => setNewCompanyName(e.target.value)}
                  placeholder={language === 'ar' ? 'مثال: شركة النور للعطور' : 'e.g. Acme Studio'}
                  className="w-full px-4 py-3 rounded-xl glass-input text-xs font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1">
                  {language === 'ar' ? 'مجال العمل (اختياري):' : 'Industry (Optional):'}
                </label>
                <input
                  type="text"
                  value={newCompanyIndustry}
                  onChange={(e) => setNewCompanyIndustry(e.target.value)}
                  placeholder={language === 'ar' ? 'مثال: تجارة إلكترونية، عطور، خدمات' : 'e.g. E-commerce, SaaS'}
                  className="w-full px-4 py-2.5 rounded-xl glass-input text-xs font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1">
                  {language === 'ar' ? 'الجمهور المستهدف (اختياري):' : 'Target Audience (Optional):'}
                </label>
                <input
                  type="text"
                  value={newCompanyAudience}
                  onChange={(e) => setNewCompanyAudience(e.target.value)}
                  placeholder={language === 'ar' ? 'مثال: شباب في الخليج مهتمون بالعطور الفاخرة' : 'e.g. Young adults'}
                  className="w-full px-4 py-2.5 rounded-xl glass-input text-xs font-bold"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-200 dark:border-white/10">
                <button
                  type="button"
                  onClick={() => setIsNewModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-white/10 text-slate-700 dark:text-slate-300 font-bold text-xs"
                >
                  {language === 'ar' ? 'إلغاء' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={isCreating || !newCompanyName.trim()}
                  className="px-6 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-black text-xs shadow-md disabled:opacity-40 flex items-center gap-1.5"
                >
                  {isCreating ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                  <span>{language === 'ar' ? 'إنشاء وفتح مساحة الشركة' : 'Create & Open'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
