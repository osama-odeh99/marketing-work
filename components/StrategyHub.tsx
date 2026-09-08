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
  CheckCircle2,
  Edit3,
  Wand2,
  X,
  ShoppingCart,
  FileDown,
  Plus,
  Flame,
  Lightbulb,
  Eye,
  ArrowRight,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  MessageSquareQuote,
  Clapperboard,
  Share2,
  Sliders,
  Mic,
  Film,
  Megaphone,
  AlertCircle,
  Save
} from 'lucide-react';
import { useClient } from '@/context/ClientContext';
import { useLanguage } from '@/context/LanguageContext';

export interface CODProductAngle {
  benefits?: string;
  features?: string;
  pain_points?: string;
  goals?: string;
  objections?: string;
  emotions?: string;
  faqs?: Array<{ question: string; answer: string }>;
  unconventional_angle?: string;
}

export interface StoryboardScene {
  scene_number: number;
  duration: string;
  visual_description: string;
  audio_voiceover: string;
  on_screen_text?: string;
}

export interface PersonaAdScript {
  version_number: number;
  version_title: string;
  duration?: string;
  style_type?: string;
  hook: string;
  story_or_problem: string;
  solution_and_features: string;
  offer_and_guarantee: string;
  call_to_action: string;
  full_script: string;
  clean_voiceover?: string;
  storyboard?: StoryboardScene[];
}

export interface CODProductAdScript {
  id: string;
  version_number: number;
  title: string;
  duration: string;
  angle_type?: string;
  hook: string;
  body: string;
  cta_and_guarantee: string;
  full_script: string;
}

export interface PersonaScriptsGroup {
  persona_type: string;
  scripts: PersonaAdScript[];
}

export interface CODProduct {
  id: string;
  name: string;
  category?: string;
  price_offer?: string;
  core_problem?: string;
  key_features?: string;
  created_at: string;
  angles?: CODProductAngle;
  scripts?: CODProductAdScript[];
  persona_scripts?: PersonaScriptsGroup[];
}

interface BuyerPersona {
  persona_type: string;
  name_age: string;
  occupation_income: string;
  interests: string;
  goals: string;
  pain_points: string;
  preferred_channels: string;
  decision_factors: string;
  decision_trigger?: string;
  pain_fear?: string;
  pace_energy?: string;
  core_objection?: string;
  video_hook?: string;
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
  cod_products?: CODProduct[];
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

  const [activeTab, setActiveTab] = useState<'strategy' | 'cod_studio' | 'research'>('strategy');
  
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

  // Inline manual & AI editing states for strategy boxes
  const [editingPath, setEditingPath] = useState<string | null>(null);
  const [editingValue, setEditingValue] = useState<string>('');
  const [isSavingInline, setIsSavingInline] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // COD Product Studio State
  const [expandedProductId, setExpandedProductId] = useState<string | null>(null);
  const [isNewProductModalOpen, setIsNewProductModalOpen] = useState(false);
  const [newProductForm, setNewProductForm] = useState({
    name: '',
    category: '',
    price_offer: '',
    core_problem: '',
    key_features: ''
  });
  const [generatingAnglesProductId, setGeneratingAnglesProductId] = useState<string | null>(null);

  // Clean 3 Scripts for Product State
  const [selectedProductDuration, setSelectedProductDuration] = useState<Record<string, '15s' | '30s' | '60s'>>({});
  const [selectedProductPersona, setSelectedProductPersona] = useState<Record<string, string>>({});
  const [generating3ScriptsProductId, setGenerating3ScriptsProductId] = useState<string | null>(null);
  const [editingScriptKey, setEditingScriptKey] = useState<string | null>(null);
  const [editingScriptText, setEditingScriptText] = useState<string>('');

  // Advanced Script & Content Studio State (Lectures 3-8)
  const [contentSubTab, setContentSubTab] = useState<'video_scripts' | 'social_posts' | 'custom_gpt' | 'chat'>('video_scripts');
  const [selectedDialect, setSelectedDialect] = useState<'palestinian' | 'egyptian' | 'gulf' | 'msa'>('palestinian');
  const [selectedScriptType, setSelectedScriptType] = useState<'direct_fast_30' | 'direct_sales' | 'comparison_vs' | 'before_after' | 'indirect_sales' | 'storytelling'>('direct_fast_30');
  const [selectedProductId, setSelectedProductId] = useState<string>('');
  const [selectedPersonaId, setSelectedPersonaId] = useState<string>('');

  const [scriptForm, setScriptForm] = useState({
    name: '',
    category: '',
    price_offer: '',
    core_problem: '',
    key_features: '',
    contact_cta: '',
    target_audience: '',
    story_hero: ''
  });

  const [readinessAudit, setReadinessAudit] = useState<{
    score: number;
    isReady: boolean;
    missingItems: Array<{ key: string; label: string; whyNeeded: string }>;
    suggestions: Record<string, string>;
  } | null>(null);
  const [isAuditing, setIsAuditing] = useState(false);

  const [isGeneratingScript, setIsGeneratingScript] = useState(false);
  const [generatedScript, setGeneratedScript] = useState<any | null>(null);
  const [activeScriptView, setActiveScriptView] = useState<'voiceover' | 'storyboard'>('voiceover');
  const [editableVoiceover, setEditableVoiceover] = useState<string>('');
  const [isSyncingStoryboard, setIsSyncingStoryboard] = useState(false);

  // Persona Scripts Matrix Advanced States
  const [selectedPersonaDuration, setSelectedPersonaDuration] = useState<Record<string, '30s' | '60s' | 'mixed'>>({});
  const [personaScriptView, setPersonaScriptView] = useState<Record<string, 'voiceover' | 'storyboard' | 'full_script' | 'structure'>>({});
  const [editingPersonaVoiceover, setEditingPersonaVoiceover] = useState<Record<string, string>>({});
  const [isSyncingPersonaStoryboard, setIsSyncingPersonaStoryboard] = useState<Record<string, boolean>>({});

  // Social Posts State
  const [isGeneratingSocialPosts, setIsGeneratingSocialPosts] = useState(false);
  const [generatedSocialPosts, setGeneratedSocialPosts] = useState<any[]>([]);

  // Custom GPT State
  const [customGptForm, setCustomGptForm] = useState({
    brand_name: '',
    specialty: '',
    sales_channel: '',
    support_hours: 'يومياً من 9:00 صباحاً حتى 9:00 مساءً بتوقيت القدس والقاهرة',
    educational_content_note: 'فيديوهات ومنشورات المنصة التعليمية والشروحات المعتمدة'
  });
  const [isGeneratingCustomGpt, setIsGeneratingCustomGpt] = useState(false);
  const [generatedCustomGpt, setGeneratedCustomGpt] = useState<any | null>(null);

  // Strategy ref to prevent any stale closures across async handlers
  const savedStrategyRef = useRef<VSearchStrategy | null>(null);
  useEffect(() => {
    savedStrategyRef.current = savedStrategy;
  }, [savedStrategy]);

  const hasInitializedExpandedRef = useRef(false);

  const [aiModal, setAiModal] = useState<{
    isOpen: boolean;
    path: string;
    fieldKey: string;
    fieldLabel: string;
    stepTitle: string;
    currentValue: string;
    instruction: string;
    generatedValue: string | null;
    isLoading: boolean;
  }>({
    isOpen: false,
    path: '',
    fieldKey: '',
    fieldLabel: '',
    stepTitle: '',
    currentValue: '',
    instruction: '',
    generatedValue: null,
    isLoading: false
  });

  // Helper to update and save any single field value in the strategy
  const handleSaveFieldValue = async (path: string, newValue: string) => {
    const currentStrat = savedStrategyRef.current || savedStrategy;
    if (!currentStrat || !activeClient) return;
    setIsSavingInline(true);
    try {
      const parts = path.split('.');
      const updated = JSON.parse(JSON.stringify(currentStrat));
      let curr = updated;
      for (let i = 0; i < parts.length - 1; i++) {
        const p = parts[i];
        if (!curr[p]) {
          curr[p] = isNaN(Number(parts[i + 1])) ? {} : [];
        }
        curr = curr[p];
      }
      curr[parts[parts.length - 1]] = newValue;

      savedStrategyRef.current = updated;
      setSavedStrategy(updated);

      const res = await fetch('/api/strategy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          client_id: activeClient.id,
          title: updated.title || 'V-Search Marketing Strategy',
          ...updated
        })
      });

      if (res.ok) {
        const data = await res.json();
        savedStrategyRef.current = data;
        setSavedStrategy(data);
        setEditingPath(null);
        setAiModal(prev => ({ ...prev, isOpen: false }));
        setToastMessage(language === 'ar' ? '✓ تم حفظ التعديل بنجاح في قاعدة البيانات' : '✓ Successfully saved');
        setTimeout(() => setToastMessage(null), 3500);
      } else {
        alert(language === 'ar' ? 'فشل حفظ التعديل' : 'Failed to save field');
      }
    } catch (err) {
      console.error('Error saving field value:', err);
    } finally {
      setIsSavingInline(false);
    }
  };

  const handleGenerateAiField = async () => {
    if (!aiModal.fieldLabel && !aiModal.currentValue) return;
    setAiModal(prev => ({ ...prev, isLoading: true }));
    try {
      const res = await fetch('/api/strategy/edit-field', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fieldKey: aiModal.fieldKey,
          fieldLabel: aiModal.fieldLabel,
          stepTitle: aiModal.stepTitle,
          currentValue: aiModal.currentValue,
          instruction: aiModal.instruction,
          brandDNA: getBrandDNASystemPrompt(),
          language
        })
      });

      if (res.ok) {
        const data = await res.json();
        setAiModal(prev => ({
          ...prev,
          generatedValue: data.refinedValue || '',
          isLoading: false
        }));
      } else {
        alert(language === 'ar' ? 'حدث خطأ أثناء التوليد بالذكاء الاصطناعي' : 'Error generating AI refinement');
        setAiModal(prev => ({ ...prev, isLoading: false }));
      }
    } catch (err) {
      console.error('AI field error:', err);
      setAiModal(prev => ({ ...prev, isLoading: false }));
    }
  };

  const handleApplyAiField = async () => {
    if (aiModal.generatedValue !== null) {
      await handleSaveFieldValue(aiModal.path, aiModal.generatedValue);
    }
  };

  const renderEditableField = (
    path: string,
    fieldKey: string,
    fieldLabel: string,
    stepTitle: string,
    currentValue: string,
    textClassName?: string
  ) => {
    const isEditing = editingPath === path;

    if (isEditing) {
      return (
        <div className="space-y-2 py-1 w-full animate-fade-in" onClick={(e) => e.stopPropagation()}>
          <textarea
            value={editingValue}
            onChange={(e) => setEditingValue(e.target.value)}
            rows={Math.max(2, Math.min(8, Math.ceil((editingValue || '').length / 45)))}
            className="w-full p-3 rounded-xl text-xs font-bold bg-white dark:bg-[#161b30] border-2 border-purple-500 text-slate-950 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-400 shadow-inner resize-y leading-relaxed"
            autoFocus
          />
          <div className="flex flex-wrap items-center gap-2 no-print cell-action-btns">
            <button
              onClick={() => handleSaveFieldValue(path, editingValue)}
              disabled={isSavingInline}
              className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs flex items-center gap-1 shadow-sm transition-all"
            >
              {isSavingInline ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
              <span>{language === 'ar' ? 'حفظ' : 'Save'}</span>
            </button>
            <button
              onClick={() => setEditingPath(null)}
              className="px-3 py-1.5 rounded-lg bg-slate-200 hover:bg-slate-300 dark:bg-white/10 dark:hover:bg-white/20 text-slate-800 dark:text-slate-200 font-bold text-xs flex items-center gap-1 transition-all"
            >
              <X className="w-3.5 h-3.5" />
              <span>{language === 'ar' ? 'إلغاء' : 'Cancel'}</span>
            </button>
            <button
              onClick={() => {
                setEditingPath(null);
                setAiModal({
                  isOpen: true,
                  path,
                  fieldKey,
                  fieldLabel,
                  stepTitle,
                  currentValue: editingValue,
                  instruction: '',
                  generatedValue: null,
                  isLoading: false
                });
              }}
              className="px-3 py-1.5 rounded-lg bg-purple-100 hover:bg-purple-200 dark:bg-purple-950/70 dark:hover:bg-purple-900/80 text-purple-900 dark:text-purple-300 font-black text-xs flex items-center gap-1.5 border border-purple-300 dark:border-purple-600/40 transition-all ms-auto"
            >
              <Wand2 className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
              <span>{language === 'ar' ? 'تعديل بالـ AI' : 'Ask AI'}</span>
            </button>
          </div>
        </div>
      );
    }

    return (
      <div className="group relative rounded-xl p-1.5 -m-1.5 transition-all hover:bg-purple-500/10 dark:hover:bg-purple-500/15">
        <div className={textClassName || "text-slate-950 dark:text-slate-100 leading-relaxed font-bold"}>
          {currentValue || <span className="text-slate-400 italic">--</span>}
        </div>

        <div className="mt-2 pt-1 border-t border-slate-200/60 dark:border-white/10 flex items-center gap-1.5 opacity-80 group-hover:opacity-100 transition-opacity no-print cell-action-btns">
          <button
            title={language === 'ar' ? 'تعديل يدوي' : 'Edit Manually'}
            onClick={() => {
              setEditingPath(path);
              setEditingValue(currentValue || '');
            }}
            className="px-2 py-1 rounded-md bg-slate-200/80 hover:bg-purple-100 dark:bg-white/5 dark:hover:bg-purple-900/40 text-[11px] font-black text-slate-700 dark:text-slate-300 hover:text-purple-600 dark:hover:text-purple-300 flex items-center gap-1 transition-colors"
          >
            <Edit3 className="w-3 h-3" />
            <span>{language === 'ar' ? 'تعديل يدوي' : 'Edit'}</span>
          </button>
          <button
            title={language === 'ar' ? 'إعادة صياغة بالذكاء الاصطناعي' : 'AI Rewrite'}
            onClick={() => {
              setAiModal({
                isOpen: true,
                path,
                fieldKey,
                fieldLabel,
                stepTitle,
                currentValue: currentValue || '',
                instruction: '',
                generatedValue: null,
                isLoading: false
              });
            }}
            className="px-2 py-1 rounded-md bg-purple-100/90 hover:bg-purple-200 dark:bg-purple-950/60 dark:hover:bg-purple-900/80 text-[11px] font-black text-purple-900 dark:text-purple-300 flex items-center gap-1 border border-purple-300/60 dark:border-purple-600/40 transition-colors"
          >
            <Wand2 className="w-3 h-3 text-purple-600 dark:text-purple-400" />
            <span>{language === 'ar' ? 'بالـ AI' : 'AI Rewrite'}</span>
          </button>
          <button
            title={language === 'ar' ? 'نسخ النص' : 'Copy'}
            onClick={() => handleCopyText(currentValue || '', path)}
            className="p-1 rounded-md hover:bg-slate-200 dark:hover:bg-white/10 text-slate-500 dark:text-slate-400 transition-colors ms-auto"
          >
            {copiedKey === path ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
          </button>
        </div>
      </div>
    );
  };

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

    // 1. Immediately hydrate from local offline cache if available
    try {
      if (typeof window !== 'undefined') {
        const cached = localStorage.getItem(`strategy_cache_${activeClient.id}`);
        if (cached) {
          const parsed = JSON.parse(cached);
          savedStrategyRef.current = parsed;
          setSavedStrategy(parsed);
        }
      }
    } catch (e) {
      console.warn('Failed to parse local strategy cache:', e);
    }

    // 2. Fetch fresh from server
    try {
      const res = await fetch(`/api/strategy?clientId=${activeClient.id}`);
      if (res.ok) {
        const data = await res.json();
        if (data) {
          savedStrategyRef.current = data;
          setSavedStrategy(data);
          try {
            if (typeof window !== 'undefined') {
              localStorage.setItem(`strategy_cache_${activeClient.id}`, JSON.stringify(data));
            }
          } catch {}
        }
      }
    } catch (err) {
      console.warn('Network request failed, running on offline cache:', err);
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

  // Auto-expand first COD product on initial load & seed scriptForm defaults
  useEffect(() => {
    if (!hasInitializedExpandedRef.current && savedStrategy?.cod_products && savedStrategy.cod_products.length > 0) {
      setExpandedProductId(savedStrategy.cod_products[0].id);
      hasInitializedExpandedRef.current = true;
    }

    if (activeClient) {
      setCustomGptForm(prev => ({
        ...prev,
        brand_name: prev.brand_name || activeClient.name,
        specialty: prev.specialty || activeClient.industry || 'التجارة والتسويق الرقمي'
      }));
    }

    if (savedStrategy) {
      if (savedStrategy.cod_products && savedStrategy.cod_products.length > 0) {
        const p = savedStrategy.cod_products[0];
        const persona = savedStrategy.buyer_personas?.[0];
        const painPoints = p.angles?.pain_points || p.core_problem || p.angles?.unconventional_angle || '';
        const features = p.key_features || p.angles?.features || p.angles?.benefits || (p.angles?.objections ? 'حديد صلب مقوى مقصوص بالليزر، دهان حراري إلكتروستاتيكي مقاوم للصدأ، تثبيت مباشر على مسامير الشاسيه بدون تخريم لعدم إبطال التست، تصميم دقيق لا يحجب الإضاءة' : '');
        const category = p.category || activeClient?.industry || 'إكسسوارات وحماية الشاحنات';
        const priceOffer = p.price_offer || 'عرض خاص مع فحص ومعاينة كاملة قبل الدفع وتوصيل للموقع';
        const contactCta = (activeClient?.website_url ? `الطلب عبر الموقع: ${activeClient.website_url}` : 'الطلب المباشر أو عبر رسائل الصفحة');

        setSelectedProductId(prev => prev || p.id);
        if (persona) setSelectedPersonaId(prev => prev || persona.persona_type);

        const targetAudience = persona
          ? `${persona.persona_type} (${persona.name_age}): دوافع الشراء: ${persona.goals || persona.decision_trigger || ''} — المخاوف: ${persona.pain_fear || persona.pain_points || ''}`
          : '';

        setScriptForm(prev => ({
          ...prev,
          name: prev.name || p.name,
          category: prev.category || category,
          price_offer: prev.price_offer || priceOffer,
          core_problem: prev.core_problem || painPoints,
          key_features: prev.key_features || features,
          contact_cta: prev.contact_cta || contactCta,
          target_audience: prev.target_audience || targetAudience,
          story_hero: prev.story_hero || persona?.name_age || ''
        }));
      } else if (savedStrategy.step1_product_definition?.title) {
        const s1 = savedStrategy.step1_product_definition;
        setScriptForm(prev => ({
          ...prev,
          name: prev.name || s1.title,
          core_problem: prev.core_problem || s1.core_purpose || '',
          key_features: prev.key_features || s1.key_features || '',
          contact_cta: prev.contact_cta || (activeClient?.website_url ? `الطلب عبر الموقع: ${activeClient.website_url}` : ''),
          target_audience: prev.target_audience || s1.target_user || ''
        }));
      }
    }
  }, [savedStrategy, activeClient]);

  // Handle product selection & auto-pull deep psychology angles
  const handleSelectProduct = (productId?: string, personaId?: string) => {
    if (!productId || !savedStrategy?.cod_products) return;
    const p = savedStrategy.cod_products.find(item => item.id === productId);
    if (!p) return;

    setSelectedProductId(p.id);

    const painPoints = p.angles?.pain_points 
      || p.core_problem 
      || p.angles?.unconventional_angle 
      || '';

    const features = p.key_features 
      || p.angles?.features 
      || p.angles?.benefits 
      || (p.angles?.objections ? 'حديد صلب مقوى مقصوص بالليزر، دهان حراري إلكتروستاتيكي مقاوم للصدأ، تثبيت مباشر على مسامير الشاسيه بدون تخريم لعدم إبطال التست، تصميم دقيق لا يحجب الإضاءة' : '');

    const category = p.category 
      || activeClient?.industry 
      || 'إكسسوارات وحماية الشاحنات';

    const priceOffer = p.price_offer 
      || 'عرض خاص مع فحص ومعاينة كاملة قبل الدفع وتوصيل للموقع';

    const contactCta = scriptForm.contact_cta 
      || (activeClient?.website_url ? `الطلب عبر الموقع: ${activeClient.website_url}` : 'الطلب المباشر أو عبر رسائل الصفحة');

    const targetPersonaType = personaId || selectedPersonaId;
    const matchedPersona = savedStrategy?.buyer_personas?.find(b => b.persona_type === targetPersonaType) 
      || savedStrategy?.buyer_personas?.[0];

    const targetAudience = matchedPersona 
      ? `${matchedPersona.persona_type} (${matchedPersona.name_age}): دوافع الشراء: ${matchedPersona.goals || matchedPersona.decision_trigger || ''} — المخاوف ونقاط الألم: ${matchedPersona.pain_fear || matchedPersona.pain_points || ''}`
      : (scriptForm.target_audience || 'المحترفون وأصحاب العمل');

    const storyHero = matchedPersona?.name_age || scriptForm.story_hero || '';

    if (matchedPersona) {
      setSelectedPersonaId(matchedPersona.persona_type);
    }

    const updated = {
      ...scriptForm,
      name: p.name,
      category,
      price_offer: priceOffer,
      core_problem: painPoints,
      key_features: features,
      contact_cta: contactCta,
      target_audience: targetAudience,
      story_hero: storyHero
    };

    setScriptForm(updated);
    handleAuditReadiness(updated, selectedScriptType);
    setToastMessage(language === 'ar' ? `✓ تم سحب نقاط الألم والمواصفات لمنتج "${p.name}" بنجاح` : '✓ Product data synced');
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Handle buyer persona selection ("مين العميل اللي بدنا نكتبله")
  const handleSelectPersona = (personaType: string) => {
    setSelectedPersonaId(personaType);
    const matchedPersona = savedStrategy?.buyer_personas?.find(b => b.persona_type === personaType);
    if (!matchedPersona) return;

    const targetAudience = `${matchedPersona.persona_type} (${matchedPersona.name_age}): دوافع الشراء: ${matchedPersona.goals || matchedPersona.decision_trigger || ''} — المخاوف ونقاط الألم: ${matchedPersona.pain_fear || matchedPersona.pain_points || ''}`;
    const storyHero = matchedPersona.name_age || '';

    const updated = {
      ...scriptForm,
      target_audience: targetAudience,
      story_hero: storyHero
    };

    setScriptForm(updated);
    handleAuditReadiness(updated, selectedScriptType);
    setToastMessage(language === 'ar' ? `✓ تم تحديد العميل المستهدف: ${matchedPersona.name_age || matchedPersona.persona_type}` : '✓ Persona selected');
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Audit Readiness for Video Script (Pre-Flight Auditor)
  const handleAuditReadiness = async (formData = scriptForm, type = selectedScriptType) => {
    setIsAuditing(true);
    try {
      const res = await fetch('/api/strategy/script-studio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'audit_readiness',
          scriptType: type,
          productData: formData,
          brandDNA: getBrandDNASystemPrompt(),
          vSearchContext: savedStrategy ? JSON.stringify(savedStrategy) : ''
        })
      });
      if (res.ok) {
        const data = await res.json();
        setReadinessAudit(data);
      }
    } catch (err) {
      console.error('Audit error:', err);
    } finally {
      setIsAuditing(false);
    }
  };

  // Apply AI Suggestions to fill missing fields
  const handleApplyAuditSuggestions = () => {
    if (!readinessAudit?.suggestions) return;
    const sugg = readinessAudit.suggestions;
    setScriptForm(prev => ({
      ...prev,
      name: prev.name || (typeof sugg.name === 'string' ? sugg.name : prev.name),
      category: prev.category || (typeof sugg.category === 'string' ? sugg.category : prev.category),
      price_offer: prev.price_offer || (typeof sugg.price_offer === 'string' ? sugg.price_offer : prev.price_offer),
      core_problem: prev.core_problem || (typeof sugg.core_problem === 'string' ? sugg.core_problem : prev.core_problem),
      key_features: prev.key_features || (Array.isArray(sugg.key_features) ? sugg.key_features.join('، ') : (typeof sugg.key_features === 'string' ? sugg.key_features : prev.key_features)),
      contact_cta: prev.contact_cta || (typeof sugg.contact_cta === 'string' ? sugg.contact_cta : prev.contact_cta),
      story_hero: prev.story_hero || (typeof sugg.story_hero === 'string' ? sugg.story_hero : prev.story_hero)
    }));

    setReadinessAudit(prev => prev ? ({ ...prev, score: 100, isReady: true, missingItems: [] }) : null);
    setToastMessage(language === 'ar' ? '✓ تم ملء الحقول الناقصة باقتراحات الذكاء الاصطناعي بنجاح' : '✓ Filled missing fields with AI suggestions');
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Generate Video Script (Direct Fast, Comparison, Before/After, Direct Sales, Indirect, Storytelling)
  const handleGenerateScript = async () => {
    if (!scriptForm.name.trim()) {
      alert(language === 'ar' ? 'يرجى إدخال اسم المنتج أو الخدمة أولاً' : 'Please enter product/service name');
      return;
    }
    setIsGeneratingScript(true);
    try {
      const currentProduct = savedStrategy?.cod_products?.find(p => p.id === selectedProductId || p.name === scriptForm.name) || savedStrategy?.cod_products?.[0];
      const currentPersona = savedStrategy?.buyer_personas?.find(b => b.persona_type === selectedPersonaId || (scriptForm.target_audience && scriptForm.target_audience.includes(b.persona_type))) || savedStrategy?.buyer_personas?.[0];

      const res = await fetch('/api/strategy/script-studio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'generate_video_script',
          scriptType: selectedScriptType,
          dialect: selectedDialect,
          productData: scriptForm,
          angles: currentProduct?.angles || null,
          persona: currentPersona || null,
          vSearchData: savedStrategy || null,
          brandDNA: getBrandDNASystemPrompt(),
          vSearchContext: savedStrategy ? JSON.stringify(savedStrategy) : ''
        })
      });
      if (res.ok) {
        const data = await res.json();
        setGeneratedScript(data.script);
        setEditableVoiceover(data.script.clean_voiceover || '');
        setToastMessage(language === 'ar' ? '✓ تم توليد السكريبت والستوري بورد بنجاح' : '✓ Script generated');
        setTimeout(() => setToastMessage(null), 3000);
      } else {
        alert(language === 'ar' ? 'حدث خطأ أثناء توليد السكريبت' : 'Error generating script');
      }
    } catch (err) {
      console.error('Generate script error:', err);
    } finally {
      setIsGeneratingScript(false);
    }
  };

  // Save Manual Voiceover Edit
  const handleSaveVoiceoverEdit = () => {
    if (!editableVoiceover.trim()) return;
    setGeneratedScript((prev: any) => ({
      ...prev,
      clean_voiceover: editableVoiceover
    }));
    setToastMessage(language === 'ar' ? '✓ تم حفظ تعديلات الفويس أوفر بنجاح' : '✓ Voiceover saved');
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Sync Storyboard Scenes from Edited Voiceover
  const handleSyncStoryboardFromVoiceover = async () => {
    const textToSync = editableVoiceover.trim() || generatedScript?.clean_voiceover;
    if (!textToSync) {
      alert(language === 'ar' ? 'يرجى كتابة أو تعديل نص الفويس أوفر أولاً' : 'Please enter voiceover text first');
      return;
    }
    setIsSyncingStoryboard(true);
    try {
      const res = await fetch('/api/strategy/script-studio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'sync_storyboard_from_voiceover',
          clean_voiceover: textToSync,
          name: scriptForm.name || generatedScript?.title || 'المنتج',
          duration: generatedScript?.duration || '30 إلى 60 ثانية',
          dialect: selectedDialect,
          category: scriptForm.category || 'عام'
        })
      });
      if (res.ok) {
        const data = await res.json();
        setGeneratedScript((prev: any) => ({
          ...prev,
          clean_voiceover: textToSync,
          hook: data.hook || prev?.hook,
          storyboard: data.storyboard || prev?.storyboard
        }));
        setToastMessage(language === 'ar' ? '✓ تم تحديث مشاهد الستوري بورد بنجاح بناءً على النص المعدل' : '✓ Storyboard synced from voiceover');
        setTimeout(() => setToastMessage(null), 3500);
      } else {
        alert(language === 'ar' ? 'فشل تحديث مشاهد الستوري بورد' : 'Failed to sync storyboard');
      }
    } catch (err) {
      console.error('Error syncing storyboard:', err);
    } finally {
      setIsSyncingStoryboard(false);
    }
  };

  // Generate 5 Social Media Posts
  const handleGenerateSocialPosts = async () => {
    if (!scriptForm.name.trim()) {
      alert(language === 'ar' ? 'يرجى إدخال اسم المشروع أو المنتج' : 'Please enter product/business name');
      return;
    }
    setIsGeneratingSocialPosts(true);
    try {
      const currentProduct = savedStrategy?.cod_products?.find(p => p.id === selectedProductId || p.name === scriptForm.name) || savedStrategy?.cod_products?.[0];
      const currentPersona = savedStrategy?.buyer_personas?.find(b => b.persona_type === selectedPersonaId || (scriptForm.target_audience && scriptForm.target_audience.includes(b.persona_type))) || savedStrategy?.buyer_personas?.[0];

      const res = await fetch('/api/strategy/script-studio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'generate_social_posts',
          dialect: selectedDialect,
          productData: scriptForm,
          angles: currentProduct?.angles || null,
          persona: currentPersona || null,
          vSearchData: savedStrategy || null,
          brandDNA: getBrandDNASystemPrompt()
        })
      });
      if (res.ok) {
        const data = await res.json();
        setGeneratedSocialPosts(data.posts || []);
        setToastMessage(language === 'ar' ? '✓ تم توليد منشورات السوشيال ميديا الخمسة بنجاح' : '✓ Social posts generated');
        setTimeout(() => setToastMessage(null), 3000);
      } else {
        alert(language === 'ar' ? 'حدث خطأ أثناء توليد المنشورات' : 'Error generating posts');
      }
    } catch (err) {
      console.error('Social posts error:', err);
    } finally {
      setIsGeneratingSocialPosts(false);
    }
  };

  // Generate Custom GPT Customer Service Instructions
  const handleGenerateCustomGpt = async () => {
    setIsGeneratingCustomGpt(true);
    try {
      const res = await fetch('/api/strategy/script-studio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'generate_custom_gpt_instructions',
          dialect: selectedDialect,
          customGptData: {
            brand_name: customGptForm.brand_name || activeClient?.name || 'مشروعنا',
            industry: activeClient?.industry || '',
            specialty: customGptForm.specialty || scriptForm.category || 'التسويق والتجارة الإلكترونية',
            sales_channel: customGptForm.sales_channel || scriptForm.contact_cta || 'رابط الواتساب للمبيعات',
            support_hours: customGptForm.support_hours,
            educational_content_note: customGptForm.educational_content_note
          }
        })
      });
      if (res.ok) {
        const data = await res.json();
        setGeneratedCustomGpt(data.customGpt);
        setToastMessage(language === 'ar' ? '✓ تم توليد تعليمات الموظف الافتراضي بنجاح' : '✓ Custom GPT ready');
        setTimeout(() => setToastMessage(null), 3000);
      }
    } catch (err) {
      console.error('Custom GPT error:', err);
    } finally {
      setIsGeneratingCustomGpt(false);
    }
  };

  // Export strategy as Microsoft Word (.doc) document
  const handleExportWord = () => {
    if (!savedStrategy || !activeClient) return;

    const brandName = activeClient.name || 'البراند';
    const dateStr = new Date().toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' });

    let html = `
      <html xmlns:o='urn:schemas-microsoft-com:office:office' 
            xmlns:w='urn:schemas-microsoft-com:office:word' 
            xmlns='http://www.w3.org/TR/REC-html40'>
      <head>
        <meta charset='utf-8'>
        <title>خطة استراتيجية V-Search - ${brandName}</title>
        <style>
          body { font-family: 'Arial', 'Segoe UI', Tahoma, sans-serif; direction: rtl; text-align: right; margin: 30px; color: #0f172a; line-height: 1.6; }
          .header { text-align: center; border-bottom: 2px solid #7c3aed; padding-bottom: 15px; margin-bottom: 25px; }
          .header h1 { color: #581c87; font-size: 22pt; margin: 0 0 10px 0; }
          .header p { color: #475569; font-size: 11pt; margin: 5px 0; }
          .badge { display: inline-block; background-color: #f3e8ff; color: #6b21a8; padding: 4px 12px; border-radius: 20px; font-weight: bold; font-size: 10pt; }
          h2 { color: #6b21a8; font-size: 15pt; border-bottom: 1px solid #cbd5e1; padding-bottom: 6px; margin-top: 30px; margin-bottom: 12px; }
          table { width: 100%; border-collapse: collapse; margin-top: 10px; margin-bottom: 25px; }
          th { background-color: #f1f5f9; color: #0f172a; font-weight: bold; border: 1px solid #94a3b8; padding: 10px; font-size: 10.5pt; text-align: right; }
          td { border: 1px solid #cbd5e1; padding: 10px; font-size: 10pt; text-align: right; vertical-align: top; }
          .persona-card { border: 1px solid #cbd5e1; border-radius: 8px; padding: 15px; margin-bottom: 20px; background-color: #faf5ff; }
          .persona-title { font-size: 13pt; font-weight: bold; color: #581c87; margin-bottom: 8px; }
          .field-label { font-weight: bold; color: #334155; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>${savedStrategy.title || `وثيقة V-Search المعتمدة لـ [${brandName}]`}</h1>
          <div class="badge">V-Search Strategic Marketing OS</div>
          <p>تاريخ الاعتماد: ${dateStr} | مساحة العمل: ${brandName}</p>
        </div>
    `;

    if (savedStrategy.vision_mission) {
      html += `
        <h2>الرؤية والرسالة (Vision & Mission)</h2>
        <table>
          <tr><th style="width: 20%;">المحور</th><th>البيان الاستراتيجي</th></tr>
          <tr><td><strong>الرؤية (Vision)</strong></td><td>${savedStrategy.vision_mission.vision || ''}</td></tr>
          <tr><td><strong>الرسالة (Mission)</strong></td><td>${savedStrategy.vision_mission.mission || ''}</td></tr>
        </table>
      `;
    }

    if (savedStrategy.step1_product_definition) {
      const s1 = savedStrategy.step1_product_definition;
      html += `
        <h2>الخطوة 1: تعريف المنتج والقيمة المضافة (Product Definition)</h2>
        <table>
          <tr><th style="width: 25%;">العنصر</th><th style="width: 35%;">السؤال الأساسي</th><th>الإجابة والتحليل</th></tr>
          <tr><td><strong>Title .1</strong></td><td>ما هو منتجك بالتحديد؟</td><td>${s1.title || ''}</td></tr>
          <tr><td><strong>Core Purpose .2</strong></td><td>ما المشكلة التي يحلها المنتج؟</td><td>${s1.core_purpose || ''}</td></tr>
          <tr><td><strong>Key Features .3</strong></td><td>ما هي الميزات الأساسية؟</td><td>${s1.key_features || ''}</td></tr>
          <tr><td><strong>Target User .4</strong></td><td>لمن هذا المنتج؟</td><td>${s1.target_user || ''}</td></tr>
          <tr><td><strong>Unique Value .5</strong></td><td>لماذا يختار العميل متجرك بدلاً من البدائل؟</td><td>${s1.unique_value || ''}</td></tr>
          <tr><td><strong>Use Scenario .6</strong></td><td>متى وكيف يتم استخدام المنتج؟</td><td>${s1.use_scenario || ''}</td></tr>
        </table>
      `;
    }

    if (savedStrategy.step2_market_segmentation) {
      const s2 = savedStrategy.step2_market_segmentation;
      html += `
        <h2>الخطوة 2: تجزئة واستهداف السوق (Market Segmentation)</h2>
        <table>
          <tr><th style="width: 25%;">المحور</th><th style="width: 35%;">السؤال التحليلي</th><th>الإجابة والتطبيق</th></tr>
          <tr><td><strong>Demographic .1</strong></td><td>الخصائص الديموغرافية؟</td><td>${s2.demographic || ''}</td></tr>
          <tr><td><strong>Psychographic .2</strong></td><td>السمات النفسية ونمط الحياة؟</td><td>${s2.psychographic || ''}</td></tr>
          <tr><td><strong>Behavioral .3</strong></td><td>السلوكيات وعادات الشراء؟</td><td>${s2.behavioral || ''}</td></tr>
          <tr><td><strong>Geographic .4</strong></td><td>التوزيع الجغرافي والانتشار؟</td><td>${s2.geographic || ''}</td></tr>
          <tr><td><strong>Online Presence .5</strong></td><td>التواجد الرقمي والمنصات المفضلة؟</td><td>${s2.online_presence || ''}</td></tr>
          <tr><td><strong>Info Sources .6</strong></td><td>مصادر المعلومات وبناء الثقة؟</td><td>${s2.information_sources || ''}</td></tr>
          <tr><td><strong>Priority Segments .7</strong></td><td>الشرائح ذات الأولوية القصوى؟</td><td>${s2.priority_segments || ''}</td></tr>
        </table>
      `;
    }

    if (savedStrategy.step3_competitor_analysis) {
      const s3 = savedStrategy.step3_competitor_analysis;
      html += `
        <h2>الخطوة 3: تحليل المنافسين وموقعك بالسوق (Competitor Intelligence)</h2>
        <table>
          <tr><th style="width: 25%;">المحور</th><th style="width: 35%;">السؤال التنافسي</th><th>الإجابة والتحليل</th></tr>
          <tr><td><strong>Top Competitors .1</strong></td><td>أبرز المنافسين المباشرين؟</td><td>${s3.top_competitors || ''}</td></tr>
          <tr><td><strong>Strategies .2</strong></td><td>استراتيجياتهم التسويقية والبيعية؟</td><td>${s3.competitors_strategies || ''}</td></tr>
          <tr><td><strong>Weak Competitors .3</strong></td><td>المنافسون الضعفاء وسبب ضعفهم؟</td><td>${s3.weak_competitors || ''}</td></tr>
          <tr><td><strong>Mistakes .4</strong></td><td>أخطاء المنافسين الشائعة؟</td><td>${s3.competitors_mistakes || ''}</td></tr>
          <tr><td><strong>Market Gaps .5</strong></td><td>الفجوات غير المستغلة في السوق؟</td><td>${s3.market_gaps || ''}</td></tr>
          <tr><td><strong>Emerging .6</strong></td><td>المنافسون الجدد المحتملون؟</td><td>${s3.emerging_competitors || ''}</td></tr>
        </table>
      `;
    }

    if (savedStrategy.step4_market_validation) {
      const s4 = savedStrategy.step4_market_validation;
      html += `
        <h2>الخطوة 4: التحقق الميداني والتقييم (Market Validation)</h2>
        <table>
          <tr><th style="width: 30%;">المحور</th><th>التطبيق والمخرجات</th></tr>
          <tr><td><strong>Survey Questions</strong></td><td>${Array.isArray(s4.survey_questions) ? s4.survey_questions.join('<br>') : s4.survey_questions || ''}</td></tr>
          <tr><td><strong>Distribution Strategy</strong></td><td>${s4.survey_distribution || ''}</td></tr>
          <tr><td><strong>Informal Testing</strong></td><td>${s4.informal_testing || ''}</td></tr>
        </table>
      `;
    }

    if (savedStrategy.buyer_personas && savedStrategy.buyer_personas.length > 0) {
      html += `<h2>شخصيات المشترين المستهدفة (Buyer Personas)</h2>`;
      savedStrategy.buyer_personas.forEach((p, idx) => {
        html += `
          <div class="persona-card">
            <div class="persona-title">البروفايل #${idx + 1}: ${p.persona_type} (${p.name_age})</div>
            <p><span class="field-label">المهنة ومستوى الدخل:</span> ${p.occupation_income}</p>
            <p><span class="field-label">الاهتمامات:</span> ${p.interests}</p>
            <p><span class="field-label">الأهداف والرغبات:</span> ${p.goals}</p>
            <p><span class="field-label">نقاط الألم والمعاناة:</span> ${p.pain_points}</p>
            <p><span class="field-label">القنوات المفضلة:</span> ${p.preferred_channels}</p>
            <p><span class="field-label">محفزات اتخاذ القرار:</span> ${p.decision_factors}</p>
          </div>
        `;
      });
    }

    html += `</body></html>`;

    const blob = new Blob(['\ufeff', html], { type: 'application/msword;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `خطة_استراتيجية_V-Search_${activeClient.name.replace(/\s+/g, '_')}.doc`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Bulletproof COD Products Updater (Zero Race Conditions, Zero Disappearing State)
  const updateProductsInStrategy = async (updater: (prevProducts: CODProduct[]) => CODProduct[]) => {
    const currentStrategy = savedStrategyRef.current || savedStrategy || {
      client_id: activeClient?.id,
      title: activeClient ? `خطة وتحليل سوق ${activeClient.name} (V-Search Strategy)` : 'V-Search Strategy',
      cod_products: []
    };
    const prevList = currentStrategy.cod_products || [];
    const nextList = updater(prevList);
    const nextStrategy: VSearchStrategy = {
      ...currentStrategy,
      cod_products: nextList
    };
    savedStrategyRef.current = nextStrategy;
    setSavedStrategy(nextStrategy);

    if (activeClient) {
      try {
        const res = await fetch('/api/strategy', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            client_id: activeClient.id,
            ...nextStrategy,
            title: nextStrategy.title || 'V-Search Marketing Strategy'
          })
        });
        if (res.ok) {
          const data = await res.json();
          savedStrategyRef.current = data;
          setSavedStrategy(data);
          return data;
        }
      } catch (err) {
        console.error('Error persisting COD products:', err);
      }
    }
    return nextStrategy;
  };

  const handleCreateProduct = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!newProductForm.name.trim() || !activeClient) return;

    const newProd: CODProduct = {
      id: 'prod_' + Date.now(),
      name: newProductForm.name.trim(),
      category: newProductForm.category.trim() || undefined,
      price_offer: newProductForm.price_offer.trim() || undefined,
      core_problem: newProductForm.core_problem.trim() || undefined,
      key_features: newProductForm.key_features.trim() || undefined,
      created_at: new Date().toISOString(),
      angles: {
        benefits: '',
        features: newProductForm.key_features.trim() || '',
        pain_points: newProductForm.core_problem.trim() || '',
        goals: '',
        objections: '',
        emotions: '',
        faqs: [],
        unconventional_angle: ''
      },
      persona_scripts: []
    };

    await updateProductsInStrategy(prev => [...prev, newProd]);
    setExpandedProductId(newProd.id);
    setIsNewProductModalOpen(false);
    setNewProductForm({ name: '', category: '', price_offer: '', core_problem: '', key_features: '' });
    setToastMessage(language === 'ar' ? '✓ تم حفظ وإضافة المنتج بنجاح في قاعدة البيانات' : '✓ Product saved to database');
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleDeleteProduct = async (prodId: string) => {
    if (!confirm(language === 'ar' ? 'هل أنت متأكد من حذف هذا المنتج نهائياً من قاعدة البيانات؟' : 'Delete this product permanently?')) return;
    await updateProductsInStrategy(prev => prev.filter(p => p.id !== prodId));
    if (expandedProductId === prodId) {
      setExpandedProductId(null);
    }
    setToastMessage(language === 'ar' ? '✓ تم حذف المنتج من قاعدة البيانات' : '✓ Product deleted');
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleGenerateAngles = async (prodId: string) => {
    const currentList = savedStrategyRef.current?.cod_products || [];
    const prod = currentList.find(p => p.id === prodId);
    if (!prod || !activeClient) return;

    setGeneratingAnglesProductId(prodId);
    try {
      const res = await fetch('/api/strategy/cod-studio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'generate_product_angles',
          productData: {
            name: prod.name,
            category: prod.category,
            price_offer: prod.price_offer,
            core_problem: prod.core_problem,
            key_features: prod.key_features
          },
          brandDNA: getBrandDNASystemPrompt(),
          vSearchContext: JSON.stringify({
            step1: savedStrategyRef.current?.step1_product_definition,
            personas: savedStrategyRef.current?.buyer_personas
          })
        })
      });

      if (res.ok) {
        const data = await res.json();
        await updateProductsInStrategy(prev =>
          prev.map(p => (p.id === prodId ? { ...p, angles: data.angles } : p))
        );
        setToastMessage(language === 'ar' ? '✓ تم استخراج وتحديث زوايا وسيكولوجية المنتج بنجاح' : '✓ Product angles generated');
        setTimeout(() => setToastMessage(null), 3500);
      } else {
        alert(language === 'ar' ? 'فشل توليد زوايا المنتج' : 'Failed to generate angles');
      }
    } catch (err) {
      console.error('Error generating product angles:', err);
    } finally {
      setGeneratingAnglesProductId(null);
    }
  };

  // Generate 3 Clean Video Ad Scripts for the Product (15s, 30s, or 60s)
  const handleGenerate3ProductScripts = async (prodId: string) => {
    const currentList = savedStrategyRef.current?.cod_products || [];
    const prod = currentList.find(p => p.id === prodId);
    if (!prod || !activeClient) return;

    setGenerating3ScriptsProductId(prodId);
    const chosenDuration = selectedProductDuration[prodId] || '30s';
    const targetPersonaType = selectedProductPersona[prodId] || '';
    const personas = savedStrategyRef.current?.buyer_personas || [];
    const matchedPersona = personas.find(p => p.persona_type === targetPersonaType);

    try {
      const res = await fetch('/api/strategy/cod-studio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'generate_3_product_scripts',
          productData: {
            name: prod.name,
            category: prod.category,
            price_offer: prod.price_offer,
            core_problem: prod.core_problem,
            key_features: prod.key_features,
            duration: chosenDuration
          },
          angles: prod.angles,
          persona: matchedPersona,
          brandDNA: getBrandDNASystemPrompt(),
          vSearchContext: savedStrategyRef.current?.step1_product_definition?.unique_value || ''
        })
      });

      if (res.ok) {
        const data = await res.json();
        const newScripts: CODProductAdScript[] = data.scripts || [];
        await updateProductsInStrategy(prev =>
          prev.map(p => {
            if (p.id === prodId) {
              return {
                ...p,
                scripts: newScripts
              };
            }
            return p;
          })
        );
        setToastMessage(language === 'ar' ? '✓ تم توليد 3 سكريبتات فيديو للمنتج بنجاح' : '✓ 3 video scripts generated');
        setTimeout(() => setToastMessage(null), 3500);
      } else {
        alert(language === 'ar' ? 'فشل توليد سكريبتات المنتج' : 'Failed to generate scripts');
      }
    } catch (err) {
      console.error('Error generating 3 product scripts:', err);
    } finally {
      setGenerating3ScriptsProductId(null);
    }
  };

  // Update a single script's text
  const handleUpdateScriptContent = async (prodId: string, scriptId: string, updatedText: string) => {
    await updateProductsInStrategy(prev =>
      prev.map(p => {
        if (p.id === prodId) {
          const currentScripts = p.scripts || [];
          const updated = currentScripts.map(sc => sc.id === scriptId ? { ...sc, full_script: updatedText, body: updatedText } : sc);
          return { ...p, scripts: updated };
        }
        return p;
      })
    );
    setEditingScriptKey(null);
    setToastMessage(language === 'ar' ? '✓ تم حفظ تعديل السكريبت بنجاح' : '✓ Script updated');
    setTimeout(() => setToastMessage(null), 3000);
  };
  const handleSeedFromVsearch = () => {
    if (!savedStrategy?.step1_product_definition || !activeClient) return;
    const s1 = savedStrategy.step1_product_definition;
    setNewProductForm({
      name: s1.title || activeClient.name,
      category: 'عام / تجارة إلكترونية',
      price_offer: 'عرض حصري + توصيل سريع ومعاينة قبل الدفع',
      core_problem: s1.core_purpose || '',
      key_features: s1.key_features || ''
    });
    setIsNewProductModalOpen(true);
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
      <div className="p-6 rounded-3xl glass-panel relative overflow-hidden no-print print:hidden">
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

      {/* 3 Main Tabs Switcher */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 p-1.5 rounded-2xl bg-slate-200 dark:bg-[#121524] border border-slate-300 dark:border-white/10 no-print print:hidden">
        <button
          onClick={() => setActiveTab('strategy')}
          className={`py-3 px-3 rounded-xl text-xs font-black flex items-center justify-center gap-2 transition-all ${
            activeTab === 'strategy'
              ? 'bg-gradient-to-r from-purple-600 via-indigo-600 to-cyan-500 text-white shadow-glow-primary'
              : 'text-slate-800 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
          }`}
        >
          <FileText className="w-4 h-4 text-pink-600 dark:text-pink-300" />
          <span className="truncate">{language === 'ar' ? '📊 وثيقة V-Search المعتمدة' : '📊 V-Search Strategy'}</span>
        </button>

        <button
          onClick={() => setActiveTab('cod_studio')}
          className={`py-3 px-3 rounded-xl text-xs font-black flex items-center justify-center gap-2 transition-all ${
            activeTab === 'cod_studio'
              ? 'bg-gradient-to-r from-purple-600 via-indigo-600 to-cyan-500 text-white shadow-glow-primary'
              : 'text-slate-800 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
          }`}
        >
          <ShoppingCart className="w-4 h-4 text-amber-500 dark:text-amber-300" />
          <span className="truncate">{language === 'ar' ? '🛒 منتجات COD وسكريبتات الفيديو' : '🛒 COD Products & Video Scripts'}</span>
        </button>

        <button
          onClick={() => setActiveTab('research')}
          className={`py-3 px-3 rounded-xl text-xs font-black flex items-center justify-center gap-2 transition-all ${
            activeTab === 'research'
              ? 'bg-gradient-to-r from-purple-600 via-indigo-600 to-cyan-500 text-white shadow-glow-primary'
              : 'text-slate-800 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
          }`}
        >
          <Bot className="w-4 h-4 text-cyan-700 dark:text-cyan-300" />
          <span className="truncate">{language === 'ar' ? '🤖 أبحاث السوق والشات' : '🤖 Market Co-Pilot'}</span>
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
              <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-white dark:bg-[#121628] border border-slate-300 dark:border-white/10 shadow-sm no-print print:hidden">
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
                    onClick={handleExportWord}
                    className="px-3.5 py-1.5 rounded-xl bg-blue-100 hover:bg-blue-200 dark:bg-blue-600/20 dark:hover:bg-blue-600/30 text-blue-950 dark:text-blue-200 text-xs font-black flex items-center gap-1.5 transition-colors border border-blue-300 dark:border-blue-500/40"
                    title={language === 'ar' ? 'تصدير الخطة كملف وورد قابل للتحرير والمشاركة' : 'Export as Word document'}
                  >
                    <FileDown className="w-3.5 h-3.5" />
                    <span>{language === 'ar' ? 'تصدير Word (.doc)' : 'Export Word'}</span>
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
                id="printable-vsearch-doc"
                className="space-y-8 bg-white dark:bg-[#080b16] text-slate-950 dark:text-white p-6 sm:p-10 rounded-3xl border border-slate-300 dark:border-white/20 shadow-2xl printable-document"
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
                    <div className="space-y-3 text-xs text-slate-900 dark:text-slate-100 leading-relaxed font-bold">
                      <div>
                        <strong className="text-purple-950 dark:text-purple-300 block mb-1">• الرؤية (Vision):</strong>
                        {renderEditableField(
                          'vision_mission.vision',
                          'vision',
                          'الرؤية (Vision)',
                          'الرؤية والرسالة',
                          savedStrategy.vision_mission.vision
                        )}
                      </div>
                      <div>
                        <strong className="text-purple-950 dark:text-purple-300 block mb-1">• الرسالة (Mission):</strong>
                        {renderEditableField(
                          'vision_mission.mission',
                          'mission',
                          'الرسالة (Mission)',
                          'الرؤية والرسالة',
                          savedStrategy.vision_mission.mission
                        )}
                      </div>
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
                            <td className="p-3.5">
                              {renderEditableField(
                                'step1_product_definition.title',
                                'title',
                                'ما هو منتجك بالتحديد؟',
                                'Step 1: Product Definition',
                                savedStrategy.step1_product_definition.title,
                                'font-black text-slate-950 dark:text-white'
                              )}
                            </td>
                          </tr>
                          <tr className="bg-slate-50 dark:bg-[#0a0d1a]">
                            <td className="p-3.5 font-black border-e border-slate-300 dark:border-white/20 text-purple-950 dark:text-purple-300">2. Core Purpose</td>
                            <td className="p-3.5 border-e border-slate-300 dark:border-white/20 font-bold text-slate-800 dark:text-slate-300">ما المشكلة التي يحلها المنتج؟</td>
                            <td className="p-3.5">
                              {renderEditableField(
                                'step1_product_definition.core_purpose',
                                'core_purpose',
                                'ما المشكلة التي يحلها المنتج؟',
                                'Step 1: Product Definition',
                                savedStrategy.step1_product_definition.core_purpose
                              )}
                            </td>
                          </tr>
                          <tr className="bg-white dark:bg-[#0f1324]">
                            <td className="p-3.5 font-black border-e border-slate-300 dark:border-white/20 text-purple-950 dark:text-purple-300">3. Key Features</td>
                            <td className="p-3.5 border-e border-slate-300 dark:border-white/20 font-bold text-slate-800 dark:text-slate-300">ما هي الميزات الأساسية؟</td>
                            <td className="p-3.5">
                              {renderEditableField(
                                'step1_product_definition.key_features',
                                'key_features',
                                'ما هي الميزات الأساسية؟',
                                'Step 1: Product Definition',
                                savedStrategy.step1_product_definition.key_features
                              )}
                            </td>
                          </tr>
                          <tr className="bg-slate-50 dark:bg-[#0a0d1a]">
                            <td className="p-3.5 font-black border-e border-slate-300 dark:border-white/20 text-purple-950 dark:text-purple-300">4. Target User</td>
                            <td className="p-3.5 border-e border-slate-300 dark:border-white/20 font-bold text-slate-800 dark:text-slate-300">لمن هذا المنتج؟</td>
                            <td className="p-3.5">
                              {renderEditableField(
                                'step1_product_definition.target_user',
                                'target_user',
                                'لمن هذا المنتج؟',
                                'Step 1: Product Definition',
                                savedStrategy.step1_product_definition.target_user
                              )}
                            </td>
                          </tr>
                          <tr className="bg-purple-100 dark:bg-purple-950/80">
                            <td className="p-3.5 font-black border-e border-slate-300 dark:border-white/20 text-purple-950 dark:text-pink-300">5. Unique Value</td>
                            <td className="p-3.5 border-e border-slate-300 dark:border-white/20 text-purple-950 dark:text-white font-black">لماذا يختار العميل متجرك بدلاً من البدائل؟</td>
                            <td className="p-3.5">
                              {renderEditableField(
                                'step1_product_definition.unique_value',
                                'unique_value',
                                'لماذا يختار العميل متجرك بدلاً من البدائل؟',
                                'Step 1: Product Definition',
                                savedStrategy.step1_product_definition.unique_value,
                                'font-black text-purple-950 dark:text-white leading-relaxed'
                              )}
                            </td>
                          </tr>
                          <tr className="bg-slate-50 dark:bg-[#0a0d1a]">
                            <td className="p-3.5 font-black border-e border-slate-300 dark:border-white/20 text-purple-950 dark:text-purple-300">6. Use Scenario</td>
                            <td className="p-3.5 border-e border-slate-300 dark:border-white/20 font-bold text-slate-800 dark:text-slate-300">متى وكيف يتم استخدام المنتج؟</td>
                            <td className="p-3.5">
                              {renderEditableField(
                                'step1_product_definition.use_scenario',
                                'use_scenario',
                                'متى وكيف يتم استخدام المنتج؟',
                                'Step 1: Product Definition',
                                savedStrategy.step1_product_definition.use_scenario
                              )}
                            </td>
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
                            <td className="p-3.5">
                              {renderEditableField(
                                'step2_market_segmentation.demographic',
                                'demographic',
                                'التركيبة الديموغرافية (العمر، الجنس، الدخل، الوظيفة)',
                                'Step 2: Market Segmentation',
                                savedStrategy.step2_market_segmentation.demographic
                              )}
                            </td>
                          </tr>
                          <tr className="bg-slate-50 dark:bg-[#0a0d1a]">
                            <td className="p-3.5 font-black border-e border-slate-300 dark:border-white/20 text-emerald-900 dark:text-emerald-300">2. Psychographic</td>
                            <td className="p-3.5 border-e border-slate-300 dark:border-white/20 font-bold text-slate-800 dark:text-slate-300">نمط الحياة، الاهتمامات، والقيم الشخصية</td>
                            <td className="p-3.5">
                              {renderEditableField(
                                'step2_market_segmentation.psychographic',
                                'psychographic',
                                'نمط الحياة، الاهتمامات، والقيم الشخصية',
                                'Step 2: Market Segmentation',
                                savedStrategy.step2_market_segmentation.psychographic
                              )}
                            </td>
                          </tr>
                          <tr className="bg-white dark:bg-[#0f1324]">
                            <td className="p-3.5 font-black border-e border-slate-300 dark:border-white/20 text-emerald-900 dark:text-emerald-300">3. Behavioral</td>
                            <td className="p-3.5 border-e border-slate-300 dark:border-white/20 font-bold text-slate-800 dark:text-slate-300">سلوك الشراء والولاء للعالمة التجارية</td>
                            <td className="p-3.5">
                              {renderEditableField(
                                'step2_market_segmentation.behavioral',
                                'behavioral',
                                'سلوك الشراء والولاء للعالمة التجارية',
                                'Step 2: Market Segmentation',
                                savedStrategy.step2_market_segmentation.behavioral
                              )}
                            </td>
                          </tr>
                          <tr className="bg-slate-50 dark:bg-[#0a0d1a]">
                            <td className="p-3.5 font-black border-e border-slate-300 dark:border-white/20 text-emerald-900 dark:text-emerald-300">4. Geographic</td>
                            <td className="p-3.5 border-e border-slate-300 dark:border-white/20 font-bold text-slate-800 dark:text-slate-300">التوزيع الجغرافي والدفع عند الاستلام</td>
                            <td className="p-3.5">
                              {renderEditableField(
                                'step2_market_segmentation.geographic',
                                'geographic',
                                'التوزيع الجغرافي والدفع عند الاستلام',
                                'Step 2: Market Segmentation',
                                savedStrategy.step2_market_segmentation.geographic
                              )}
                            </td>
                          </tr>
                          <tr className="bg-white dark:bg-[#0f1324]">
                            <td className="p-3.5 font-black border-e border-slate-300 dark:border-white/20 text-cyan-900 dark:text-cyan-300">5. Online Presence</td>
                            <td className="p-3.5 border-e border-slate-300 dark:border-white/20 font-bold text-slate-800 dark:text-slate-300">المنصات الرقمية المفضلة</td>
                            <td className="p-3.5">
                              {renderEditableField(
                                'step2_market_segmentation.online_presence',
                                'online_presence',
                                'المنصات الرقمية المفضلة',
                                'Step 2: Market Segmentation',
                                savedStrategy.step2_market_segmentation.online_presence,
                                'font-black text-cyan-950 dark:text-cyan-200 leading-relaxed'
                              )}
                            </td>
                          </tr>
                          <tr className="bg-slate-50 dark:bg-[#0a0d1a]">
                            <td className="p-3.5 font-black border-e border-slate-300 dark:border-white/20 text-emerald-900 dark:text-emerald-300">6. Information Sources</td>
                            <td className="p-3.5 border-e border-slate-300 dark:border-white/20 font-bold text-slate-800 dark:text-slate-300">مصادر الاستلهام والبحث</td>
                            <td className="p-3.5">
                              {renderEditableField(
                                'step2_market_segmentation.information_sources',
                                'information_sources',
                                'مصادر الاستلهام والبحث',
                                'Step 2: Market Segmentation',
                                savedStrategy.step2_market_segmentation.information_sources
                              )}
                            </td>
                          </tr>
                          <tr className="bg-emerald-100 dark:bg-emerald-950/60">
                            <td className="p-3.5 font-black border-e border-slate-300 dark:border-white/20 text-emerald-950 dark:text-emerald-300">7. Priority Segments</td>
                            <td className="p-3.5 border-e border-slate-300 dark:border-white/20 text-emerald-950 dark:text-white font-black">الشرائح ذات القيمة الأعلى</td>
                            <td className="p-3.5">
                              {renderEditableField(
                                'step2_market_segmentation.priority_segments',
                                'priority_segments',
                                'الشرائح ذات القيمة الأعلى',
                                'Step 2: Market Segmentation',
                                savedStrategy.step2_market_segmentation.priority_segments,
                                'font-black text-emerald-950 dark:text-white leading-relaxed'
                              )}
                            </td>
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
                            <td className="p-3.5">
                              {renderEditableField(
                                'step3_competitor_analysis.top_competitors',
                                'top_competitors',
                                'من هم كبار المنافسين؟',
                                'Step 3: Competitor Analysis',
                                savedStrategy.step3_competitor_analysis.top_competitors
                              )}
                            </td>
                          </tr>
                          <tr className="bg-slate-50 dark:bg-[#0a0d1a]">
                            <td className="p-3.5 font-black border-e border-slate-300 dark:border-white/20 text-amber-950 dark:text-amber-300">2. Competitors' Strategies</td>
                            <td className="p-3.5 border-e border-slate-300 dark:border-white/20 font-bold text-slate-800 dark:text-slate-300">نقاط قوة المنافسين الكبار؟</td>
                            <td className="p-3.5">
                              {renderEditableField(
                                'step3_competitor_analysis.competitors_strategies',
                                'competitors_strategies',
                                'نقاط قوة المنافسين الكبار؟',
                                'Step 3: Competitor Analysis',
                                savedStrategy.step3_competitor_analysis.competitors_strategies
                              )}
                            </td>
                          </tr>
                          <tr className="bg-white dark:bg-[#0f1324]">
                            <td className="p-3.5 font-black border-e border-slate-300 dark:border-white/20 text-amber-950 dark:text-amber-300">3. Weak Competitors</td>
                            <td className="p-3.5 border-e border-slate-300 dark:border-white/20 font-bold text-slate-800 dark:text-slate-300">من هم المنافسون الضعفاء؟</td>
                            <td className="p-3.5">
                              {renderEditableField(
                                'step3_competitor_analysis.weak_competitors',
                                'weak_competitors',
                                'من هم المنافسون الضعفاء؟',
                                'Step 3: Competitor Analysis',
                                savedStrategy.step3_competitor_analysis.weak_competitors
                              )}
                            </td>
                          </tr>
                          <tr className="bg-slate-50 dark:bg-[#0a0d1a]">
                            <td className="p-3.5 font-black border-e border-slate-300 dark:border-white/20 text-rose-950 dark:text-rose-300">4. Competitors' Mistakes</td>
                            <td className="p-3.5 border-e border-slate-300 dark:border-white/20 font-bold text-slate-800 dark:text-slate-300">ما هي نقاط ضعفهم وأخطاؤهم؟</td>
                            <td className="p-3.5">
                              {renderEditableField(
                                'step3_competitor_analysis.competitors_mistakes',
                                'competitors_mistakes',
                                'ما هي نقاط ضعفهم وأخطاؤهم؟',
                                'Step 3: Competitor Analysis',
                                savedStrategy.step3_competitor_analysis.competitors_mistakes,
                                'text-rose-950 dark:text-rose-200 leading-relaxed font-black'
                              )}
                            </td>
                          </tr>
                          <tr className="bg-purple-200/90 dark:bg-purple-950/90">
                            <td className="p-3.5 font-black border-e border-slate-300 dark:border-white/20 text-purple-950 dark:text-purple-200">5. Market Gaps</td>
                            <td className="p-3.5 border-e border-slate-300 dark:border-white/20 font-black text-purple-950 dark:text-white">ما الفجوة السوقية التي يمكننا السيطرة عليها؟</td>
                            <td className="p-3.5">
                              {renderEditableField(
                                'step3_competitor_analysis.market_gaps',
                                'market_gaps',
                                'ما الفجوة السوقية التي يمكننا السيطرة عليها؟',
                                'Step 3: Competitor Analysis',
                                savedStrategy.step3_competitor_analysis.market_gaps,
                                'font-black text-purple-950 dark:text-white leading-relaxed'
                              )}
                            </td>
                          </tr>
                          <tr className="bg-slate-50 dark:bg-[#0a0d1a]">
                            <td className="p-3.5 font-black border-e border-slate-300 dark:border-white/20 text-amber-950 dark:text-amber-300">6. Emerging Competitors</td>
                            <td className="p-3.5 border-e border-slate-300 dark:border-white/20 font-bold text-slate-800 dark:text-slate-300">المنافسون الجدد في السوق؟</td>
                            <td className="p-3.5">
                              {renderEditableField(
                                'step3_competitor_analysis.emerging_competitors',
                                'emerging_competitors',
                                'المنافسون الجدد في السوق؟',
                                'Step 3: Competitor Analysis',
                                savedStrategy.step3_competitor_analysis.emerging_competitors
                              )}
                            </td>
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
                        <div className="space-y-2 text-xs">
                          {savedStrategy.step4_market_validation.survey_questions?.map((q, idx) => (
                            <div key={idx}>
                              {renderEditableField(
                                `step4_market_validation.survey_questions.${idx}`,
                                `survey_question_${idx}`,
                                `سؤال استبيان #${idx + 1}`,
                                'Step 4: Market Validation',
                                q
                              )}
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="p-5 rounded-2xl bg-slate-100 dark:bg-[#12162a] border-2 border-slate-300 dark:border-white/20 space-y-2.5 shadow-sm">
                        <span className="text-xs font-black text-cyan-950 dark:text-cyan-300 block">2. قنوات الوصول للجمهور (Survey Distribution)</span>
                        <div>
                          {renderEditableField(
                            'step4_market_validation.survey_distribution',
                            'survey_distribution',
                            'قنوات الوصول للجمهور (Survey Distribution)',
                            'Step 4: Market Validation',
                            savedStrategy.step4_market_validation.survey_distribution
                          )}
                        </div>
                      </div>

                      <div className="p-5 rounded-2xl bg-slate-100 dark:bg-[#12162a] border-2 border-slate-300 dark:border-white/20 space-y-2.5 shadow-sm">
                        <span className="text-xs font-black text-emerald-950 dark:text-emerald-300 block">3. الاختبار الميداني السريع (Informal Testing)</span>
                        <div>
                          {renderEditableField(
                            'step4_market_validation.informal_testing',
                            'informal_testing',
                            'الاختبار الميداني السريع (Informal Testing)',
                            'Step 4: Market Validation',
                            savedStrategy.step4_market_validation.informal_testing
                          )}
                        </div>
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

                          <div className="space-y-3 text-xs">
                            <div>
                              <span className="text-[11px] font-black text-slate-900 dark:text-slate-300 block mb-1">🎯 الأهداف (Goals):</span>
                              {renderEditableField(
                                `buyer_personas.${idx}.goals`,
                                'goals',
                                'الأهداف (Goals)',
                                `Persona ${idx + 1}: ${bp.name_age}`,
                                bp.goals
                              )}
                            </div>
                            <div>
                              <span className="text-[11px] font-black text-rose-950 dark:text-rose-400 block mb-1">⚠️ نقاط الألم (Pain Points):</span>
                              {renderEditableField(
                                `buyer_personas.${idx}.pain_points`,
                                'pain_points',
                                'نقاط الألم (Pain Points)',
                                `Persona ${idx + 1}: ${bp.name_age}`,
                                bp.pain_points
                              )}
                            </div>
                            <div>
                              <span className="text-[11px] font-black text-cyan-950 dark:text-cyan-300 block mb-1">📱 القنوات المفضلة:</span>
                              {renderEditableField(
                                `buyer_personas.${idx}.preferred_channels`,
                                'preferred_channels',
                                'القنوات المفضلة',
                                `Persona ${idx + 1}: ${bp.name_age}`,
                                bp.preferred_channels
                              )}
                            </div>
                            <div>
                              <span className="text-[11px] font-black text-emerald-950 dark:text-emerald-300 block mb-1">🏆 عوامل اتخاذ القرار:</span>
                              {renderEditableField(
                                `buyer_personas.${idx}.decision_factors`,
                                'decision_factors',
                                'عوامل اتخاذ القرار',
                                `Persona ${idx + 1}: ${bp.name_age}`,
                                bp.decision_factors,
                                'text-slate-950 dark:text-white font-black leading-relaxed'
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              </div>

              {/* Chat with Strategy to Modify */}
              <div className="p-6 rounded-3xl glass-panel space-y-4 border-purple-300 dark:border-purple-500/30 bg-purple-50/70 dark:bg-purple-950/20 no-print print:hidden">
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
      {/* TAB: COD PRODUCTS & AD COPY STUDIO (استوديو منتجات COD والنسخ الإعلانية)  */}
      {/* ========================================================================= */}
      {activeTab === 'cod_studio' && (
        <div className="space-y-6 animate-fade-in">
          {/* Studio Header & Product Controls */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-3xl glass-panel border border-amber-500/20 bg-amber-500/5 shadow-sm">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="p-2 rounded-xl bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-400">
                  <ShoppingCart className="w-5 h-5" />
                </span>
                <h2 className="text-base font-black text-slate-950 dark:text-white">
                  {language === 'ar' ? 'استوديو منتجات التجارة الإلكترونية (COD) وهندسة العروض' : 'COD Product Studio & Ad Copy Generator'}
                </h2>
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-300 max-w-2xl font-bold">
                {language === 'ar'
                  ? 'حلل سيكولوجية منتجاتك (المنافع، المزايا، المشاكل، الاعتراضات مع ضمان المعاينة، وزاوية الفضول)، وأنشئ 3 نسخ إعلانية وسكريبتات فيديو احترافية لكل باير بيرسونا بلهجتنا الفلسطينية التسويقية المقنعة.'
                  : 'Deep product psychology matrix and 3 high-converting ad scripts per buyer persona in Palestinian dialect.'}
              </p>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {(!savedStrategy?.cod_products || savedStrategy.cod_products.length === 0) && savedStrategy?.step1_product_definition?.title && (
                <button
                  onClick={handleSeedFromVsearch}
                  className="px-3.5 py-2 rounded-xl bg-purple-100 hover:bg-purple-200 dark:bg-purple-900/40 text-purple-950 dark:text-purple-300 text-xs font-black flex items-center gap-1.5 transition-all border border-purple-300 dark:border-purple-600/40"
                >
                  <Sparkles className="w-3.5 h-3.5 text-purple-600" />
                  <span>{language === 'ar' ? 'استيراد منتج من V-Search' : 'Import from V-Search'}</span>
                </button>
              )}
              <button
                onClick={() => setIsNewProductModalOpen(true)}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 via-orange-500 to-purple-600 text-white text-xs font-black flex items-center gap-1.5 shadow-md hover:opacity-95 transition-all"
              >
                <Plus className="w-4 h-4" />
                <span>{language === 'ar' ? 'إضافة منتج جديد +' : 'Add New Product +'}</span>
              </button>
            </div>
          </div>
          {savedStrategy?.cod_products && savedStrategy.cod_products.length > 0 ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between px-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-black text-slate-800 dark:text-slate-200">
                    {language === 'ar' ? 'خط المنتجات المسجلة:' : 'Registered Products Line:'}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 text-[11px] font-black border border-amber-300 dark:border-amber-600/40">
                    {savedStrategy.cod_products.length} {language === 'ar' ? 'منتج' : 'product(s)'}
                  </span>
                </div>
                <span className="text-[11px] text-slate-500 font-bold">
                  {language === 'ar' ? 'انقر على أي منتج لفتح / طيّ تفاصيله وزواياه وسكريبتاته' : 'Click product to expand / collapse'}
                </span>
              </div>

              <div className="space-y-4">
                {savedStrategy.cod_products.map((prod, pIdx) => {
                  const isExpanded = expandedProductId === prod.id;
                  const angles = prod.angles || {};
                  const hasAngles = Boolean(angles.benefits || angles.pain_points || angles.features);
                  const personaScriptsCount = (prod.persona_scripts || []).reduce((acc, g) => acc + (g.scripts?.length || 0), 0);
                  const isGeneratingAngles = generatingAnglesProductId === prod.id;

                  const personasList = (savedStrategy.buyer_personas && savedStrategy.buyer_personas.length > 0)
                    ? savedStrategy.buyer_personas
                    : [
                        {
                          persona_type: 'Practical Dominant (العملي والتحليلي)',
                          name_age: 'أبو أحمد (36 سنة)',
                          occupation_income: 'سائق مهني / صاحب عمل حر',
                          interests: 'الجودة، التحمل، الأمان، وتوفير المصاريف',
                          goals: 'راحة البال وحل المشكلة من أول مرة',
                          pain_points: 'الخوف من شراء قطع رديئة تخرب بسرعة',
                          preferred_channels: 'فيسبوك، تيك توك، واتساب',
                          decision_factors: 'المعاينة قبل الدفع والضمان الموثوق'
                        },
                        {
                          persona_type: 'Emotional Dominant (العاطفي والمكانة)',
                          name_age: 'طارق (42 سنة)',
                          occupation_income: 'إدارة أسطول ومركبات',
                          interests: 'الأسعار التنافسية، المتانة، وسرعة التوريد',
                          goals: 'تقليل أعطال العمل وضمان استمرارية التشغيل',
                          pain_points: 'تكاليف الصيانة المتكررة وتعطل الشاحنات',
                          preferred_channels: 'واتساب والاتصال الهاتفي',
                          decision_factors: 'التوصيل السريع والدفع عند الاستلام'
                        }
                      ];

                  return (
                    <div
                      key={prod.id}
                      className={`rounded-3xl border transition-all overflow-hidden ${
                        isExpanded
                          ? 'bg-white dark:bg-[#101426] border-amber-500/80 dark:border-amber-400 shadow-xl ring-2 ring-amber-500/20'
                          : 'bg-white/90 dark:bg-[#121628] border-slate-300 dark:border-white/10 hover:border-amber-400/60 shadow-sm'
                      }`}
                    >
                      {/* PRODUCT ROW - Collapsed Header (واقف) */}
                      <div
                        onClick={() => setExpandedProductId(prev => prev === prod.id ? null : prod.id)}
                        className="p-4 sm:p-5 flex items-center justify-between gap-4 cursor-pointer select-none transition-colors hover:bg-amber-500/5"
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <div className={`p-2.5 rounded-2xl flex-shrink-0 transition-colors ${
                            isExpanded
                              ? 'bg-gradient-to-tr from-amber-500 to-orange-500 text-white shadow-md'
                              : 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-300/60 dark:border-amber-600/40'
                          }`}>
                            <Package className="w-5 h-5" />
                          </div>

                          <div className="min-w-0 space-y-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-xs font-mono font-black text-amber-600 dark:text-amber-400">
                                #{pIdx + 1}
                              </span>
                              <h3 className="text-sm sm:text-base font-black text-slate-950 dark:text-white truncate">
                                {prod.name}
                              </h3>
                              {isExpanded && (
                                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                              )}
                            </div>

                            <div className="flex items-center gap-2 flex-wrap text-[11px] font-bold text-slate-600 dark:text-slate-400">
                              {prod.price_offer && (
                                <span className="px-2 py-0.5 rounded-md bg-purple-100 dark:bg-purple-950/60 text-purple-800 dark:text-purple-300 border border-purple-200 dark:border-purple-800">
                                  🏷️ {prod.price_offer}
                                </span>
                              )}
                              {prod.category && (
                                <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-white/10">
                                  📂 {prod.category}
                                </span>
                              )}
                              <span className={`px-2 py-0.5 rounded-md border text-[10px] font-black ${
                                hasAngles
                                  ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-600/40'
                                  : 'bg-slate-100 dark:bg-white/5 text-slate-500 border-slate-200 dark:border-white/10'
                              }`}>
                                {hasAngles ? '✓ 8 زوايا سيكولوجية' : '⏳ بانتظار استخراج الزوايا'}
                              </span>
                              {personaScriptsCount > 0 ? (
                                <span className="px-2 py-0.5 rounded-md bg-pink-50 dark:bg-pink-950/50 text-pink-700 dark:text-pink-300 border border-pink-300 dark:border-pink-600/40 text-[10px] font-black">
                                  🎬 {personaScriptsCount} سكريبتات إعلانية (فلسطيني)
                                </span>
                              ) : null}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 flex-shrink-0">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteProduct(prod.id);
                            }}
                            title={language === 'ar' ? 'حذف المنتج نهائياً من قاعدة البيانات' : 'Delete product'}
                            className="p-2 rounded-xl hover:bg-rose-100 dark:hover:bg-rose-950/50 text-slate-400 hover:text-rose-600 transition-all border border-transparent hover:border-rose-300 dark:hover:border-rose-800"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>

                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setExpandedProductId(prev => prev === prod.id ? null : prod.id);
                            }}
                            className={`px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all border ${
                              isExpanded
                                ? 'bg-amber-500 text-white border-amber-600 shadow-sm'
                                : 'bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-white/10 hover:bg-slate-200'
                            }`}
                          >
                            <span>{isExpanded ? (language === 'ar' ? 'إخفاء التفاصيل' : 'Collapse') : (language === 'ar' ? 'عرض وتعديل التفاصيل' : 'Expand')}</span>
                            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>

                      {/* EXPANDED SECTION (أكبس كبسة ينزل... يظهر) */}
                      {isExpanded && (
                        <div className="p-6 border-t-2 border-slate-200 dark:border-white/10 bg-slate-50/50 dark:bg-[#0c0f1e] space-y-8 animate-fade-in">
                          {/* Part 1: Product Overview & AI Trigger */}
                          <div className="p-5 rounded-2xl bg-white dark:bg-[#12162a] border border-slate-200 dark:border-white/10 space-y-4">
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-3 border-b border-slate-200 dark:border-white/10">
                              <div>
                                <h4 className="text-sm font-black text-slate-950 dark:text-white flex items-center gap-2">
                                  <span>🏷️</span>
                                  <span>{language === 'ar' ? 'البيانات الأساسية للمنتج (قابلة للتعديل)' : 'Basic Product Info'}</span>
                                </h4>
                                <p className="text-[11px] text-slate-500 font-bold mt-0.5">
                                  {language === 'ar' ? 'يمكنك تعديل أي تفصيل للمنتج وسينحفظ تلقائياً في قاعدة البيانات' : 'Editable directly and auto-saved to database'}
                                </p>
                              </div>

                              <button
                                onClick={() => handleGenerateAngles(prod.id)}
                                disabled={isGeneratingAngles}
                                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 via-indigo-600 to-cyan-500 text-white text-xs font-black flex items-center gap-2 shadow-glow-primary hover:opacity-95 transition-all flex-shrink-0"
                              >
                                {isGeneratingAngles ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4 text-amber-300" />}
                                <span>{isGeneratingAngles ? (language === 'ar' ? 'جاري التحليل بالذكاء الاصطناعي...' : 'Analyzing...') : (language === 'ar' ? '✨ استخراج وتحديث زوايا وسيكولوجية المنتج بالـ AI' : 'AI Generate Angles')}</span>
                              </button>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                              <div className="p-3 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/5 space-y-1">
                                <span className="text-[10.5px] font-black text-slate-500 dark:text-slate-400 block">اسم المنتج:</span>
                                {renderEditableField(
                                  `cod_products.${pIdx}.name`,
                                  'name',
                                  'اسم المنتج',
                                  prod.name,
                                  prod.name,
                                  'font-black text-xs text-slate-950 dark:text-white'
                                )}
                              </div>

                              <div className="p-3 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/5 space-y-1">
                                <span className="text-[10.5px] font-black text-slate-500 dark:text-slate-400 block">التصنيف / المجال:</span>
                                {renderEditableField(
                                  `cod_products.${pIdx}.category`,
                                  'category',
                                  'التصنيف',
                                  prod.name,
                                  prod.category || 'عام / تجارة إلكترونية',
                                  'font-bold text-xs text-slate-900 dark:text-slate-200'
                                )}
                              </div>

                              <div className="p-3 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/5 space-y-1">
                                <span className="text-[10.5px] font-black text-slate-500 dark:text-slate-400 block">السعر وعرض الـ COD:</span>
                                {renderEditableField(
                                  `cod_products.${pIdx}.price_offer`,
                                  'price_offer',
                                  'عرض وسعر COD',
                                  prod.name,
                                  prod.price_offer || 'عرض حصري + توصيل ومعاينة قبل الدفع',
                                  'font-bold text-xs text-purple-700 dark:text-purple-300'
                                )}
                              </div>

                              <div className="p-3 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/5 space-y-1 md:col-span-2 lg:col-span-1.5">
                                <span className="text-[10.5px] font-black text-slate-500 dark:text-slate-400 block">المشكلة الأساسية:</span>
                                {renderEditableField(
                                  `cod_products.${pIdx}.core_problem`,
                                  'core_problem',
                                  'المشكلة الأساسية',
                                  prod.name,
                                  prod.core_problem || '',
                                  'font-bold text-xs text-slate-800 dark:text-slate-200'
                                )}
                              </div>

                              <div className="p-3 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/5 space-y-1 md:col-span-2">
                                <span className="text-[10.5px] font-black text-slate-500 dark:text-slate-400 block">الميزات والمواصفات:</span>
                                {renderEditableField(
                                  `cod_products.${pIdx}.key_features`,
                                  'key_features',
                                  'الميزات والمواصفات',
                                  prod.name,
                                  prod.key_features || '',
                                  'font-bold text-xs text-slate-800 dark:text-slate-200'
                                )}
                              </div>
                            </div>
                          </div>

                          {/* Part 2: The 8 Psychology Cards (Notion Framework) */}
                          <div className="space-y-4">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <span className="p-1.5 rounded-lg bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300">
                                  <Target className="w-4 h-4" />
                                </span>
                                <h4 className="text-sm font-black text-slate-950 dark:text-white">
                                  {language === 'ar' ? '1. مصفوفة سيكولوجية وزوايا المنتج (Notion Framework - 8 بطاقات)' : '1. Product Psychology & Angles Matrix'}
                                </h4>
                              </div>
                              <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                                {language === 'ar' ? 'قابلة للتعديل اليدوي وإعادة التوليد بالـ AI وحفظها تلقائياً' : 'Fully editable & AI refinable'}
                              </span>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5">
                              {/* 1. المنافع */}
                              <div className="p-4 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/20 border border-emerald-300 dark:border-emerald-500/30 space-y-2 flex flex-col justify-between">
                                <div>
                                  <div className="flex items-center justify-between mb-1.5">
                                    <span className="text-xs font-black text-emerald-950 dark:text-emerald-300 flex items-center gap-1.5">
                                      <span>🎯</span>
                                      <span>{language === 'ar' ? 'منافع المنتج (Benefits)' : 'Benefits'}</span>
                                    </span>
                                    <button
                                      onClick={() => handleCopyText(angles.benefits || '', `benefits_${prod.id}`)}
                                      className="p-1 rounded hover:bg-emerald-200 dark:hover:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300 transition-colors"
                                      title="نسخ"
                                    >
                                      {copiedKey === `benefits_${prod.id}` ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                                    </button>
                                  </div>
                                  <p className="text-[10px] text-slate-500 dark:text-slate-400 font-bold mb-2">ماذا يكسب العميل فعلياً ويغير حياته؟</p>
                                  {renderEditableField(
                                    `cod_products.${pIdx}.angles.benefits`,
                                    'benefits',
                                    'منافع المنتج (Benefits)',
                                    prod.name,
                                    angles.benefits || '',
                                    'text-xs text-slate-950 dark:text-white font-bold leading-relaxed'
                                  )}
                                </div>
                              </div>

                              {/* 2. المزايا والمواصفات */}
                              <div className="p-4 rounded-2xl bg-blue-50/70 dark:bg-blue-950/20 border border-blue-300 dark:border-blue-500/30 space-y-2 flex flex-col justify-between">
                                <div>
                                  <div className="flex items-center justify-between mb-1.5">
                                    <span className="text-xs font-black text-blue-950 dark:text-blue-300 flex items-center gap-1.5">
                                      <span>⚙️</span>
                                      <span>{language === 'ar' ? 'مزايا ومواصفات المنتج' : 'Features'}</span>
                                    </span>
                                    <button
                                      onClick={() => handleCopyText(angles.features || '', `features_${prod.id}`)}
                                      className="p-1 rounded hover:bg-blue-200 dark:hover:bg-blue-900/50 text-blue-700 dark:text-blue-300 transition-colors"
                                      title="نسخ"
                                    >
                                      {copiedKey === `features_${prod.id}` ? <Check className="w-3.5 h-3.5 text-blue-600" /> : <Copy className="w-3.5 h-3.5" />}
                                    </button>
                                  </div>
                                  <p className="text-[10px] text-slate-500 dark:text-slate-400 font-bold mb-2">المواصفات الفنية والمادية للمنتج</p>
                                  {renderEditableField(
                                    `cod_products.${pIdx}.angles.features`,
                                    'features',
                                    'مزايا ومواصفات المنتج (Features)',
                                    prod.name,
                                    angles.features || '',
                                    'text-xs text-slate-950 dark:text-white font-bold leading-relaxed'
                                  )}
                                </div>
                              </div>

                              {/* 3. مشاكل العميل */}
                              <div className="p-4 rounded-2xl bg-rose-50/70 dark:bg-rose-950/20 border border-rose-300 dark:border-rose-500/30 space-y-2 flex flex-col justify-between">
                                <div>
                                  <div className="flex items-center justify-between mb-1.5">
                                    <span className="text-xs font-black text-rose-950 dark:text-rose-300 flex items-center gap-1.5">
                                      <span>⚡</span>
                                      <span>{language === 'ar' ? 'مشاكل العميل (Pain Points)' : 'Pain Points'}</span>
                                    </span>
                                    <button
                                      onClick={() => handleCopyText(angles.pain_points || '', `pain_${prod.id}`)}
                                      className="p-1 rounded hover:bg-rose-200 dark:hover:bg-rose-900/50 text-rose-700 dark:text-rose-300 transition-colors"
                                      title="نسخ"
                                    >
                                      {copiedKey === `pain_${prod.id}` ? <Check className="w-3.5 h-3.5 text-rose-600" /> : <Copy className="w-3.5 h-3.5" />}
                                    </button>
                                  </div>
                                  <p className="text-[10px] text-slate-500 dark:text-slate-400 font-bold mb-2">الألم اليومي والمعاناة من الحلول التقليدية</p>
                                  {renderEditableField(
                                    `cod_products.${pIdx}.angles.pain_points`,
                                    'pain_points',
                                    'مشاكل العميل التي يحلها (Pain Points)',
                                    prod.name,
                                    angles.pain_points || '',
                                    'text-xs text-slate-950 dark:text-white font-bold leading-relaxed'
                                  )}
                                </div>
                              </div>

                              {/* 4. أهداف ورغبات العميل */}
                              <div className="p-4 rounded-2xl bg-purple-50/70 dark:bg-purple-950/20 border border-purple-300 dark:border-purple-500/30 space-y-2 flex flex-col justify-between">
                                <div>
                                  <div className="flex items-center justify-between mb-1.5">
                                    <span className="text-xs font-black text-purple-950 dark:text-purple-300 flex items-center gap-1.5">
                                      <span>🏆</span>
                                      <span>{language === 'ar' ? 'أهداف العميل (Goals)' : 'Goals'}</span>
                                    </span>
                                    <button
                                      onClick={() => handleCopyText(angles.goals || '', `goals_${prod.id}`)}
                                      className="p-1 rounded hover:bg-purple-200 dark:hover:bg-purple-900/50 text-purple-700 dark:text-purple-300 transition-colors"
                                      title="نسخ"
                                    >
                                      {copiedKey === `goals_${prod.id}` ? <Check className="w-3.5 h-3.5 text-purple-600" /> : <Copy className="w-3.5 h-3.5" />}
                                    </button>
                                  </div>
                                  <p className="text-[10px] text-slate-500 dark:text-slate-400 font-bold mb-2">كيف يتمنى أن تصبح حياته وشعوره بالرضا</p>
                                  {renderEditableField(
                                    `cod_products.${pIdx}.angles.goals`,
                                    'goals',
                                    'أهداف ورغبات العميل (Goals)',
                                    prod.name,
                                    angles.goals || '',
                                    'text-xs text-slate-950 dark:text-white font-bold leading-relaxed'
                                  )}
                                </div>
                              </div>

                              {/* 5. الاعتراضات والردود مع ضمان المعاينة قبل الدفع */}
                              <div className="p-4 rounded-2xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-300 dark:border-amber-500/30 space-y-2 flex flex-col justify-between">
                                <div>
                                  <div className="flex items-center justify-between mb-1.5">
                                    <span className="text-xs font-black text-amber-950 dark:text-amber-300 flex items-center gap-1.5">
                                      <span>🛡️</span>
                                      <span>{language === 'ar' ? 'الاعتراضات والردود (COD)' : 'Objections'}</span>
                                    </span>
                                    <button
                                      onClick={() => handleCopyText(angles.objections || '', `objections_${prod.id}`)}
                                      className="p-1 rounded hover:bg-amber-200 dark:hover:bg-amber-900/50 text-amber-700 dark:text-amber-300 transition-colors"
                                      title="نسخ"
                                    >
                                      {copiedKey === `objections_${prod.id}` ? <Check className="w-3.5 h-3.5 text-amber-600" /> : <Copy className="w-3.5 h-3.5" />}
                                    </button>
                                  </div>
                                  <p className="text-[10px] text-slate-500 dark:text-slate-400 font-bold mb-2">الردود القاطعة مع ضمان المعاينة قبل الدفع</p>
                                  {renderEditableField(
                                    `cod_products.${pIdx}.angles.objections`,
                                    'objections',
                                    'اعتراضات العميل وحلولها بضمان المعاينة قبل الدفع',
                                    prod.name,
                                    angles.objections || '',
                                    'text-xs text-slate-950 dark:text-white font-bold leading-relaxed'
                                  )}
                                </div>
                              </div>

                              {/* 6. مشاعر وسيكولوجية الشراء */}
                              <div className="p-4 rounded-2xl bg-pink-50/70 dark:bg-pink-950/20 border border-pink-300 dark:border-pink-500/30 space-y-2 flex flex-col justify-between">
                                <div>
                                  <div className="flex items-center justify-between mb-1.5">
                                    <span className="text-xs font-black text-pink-950 dark:text-pink-300 flex items-center gap-1.5">
                                      <span>💖</span>
                                      <span>{language === 'ar' ? 'مشاعر المنتج وسيكولوجيته' : 'Emotions'}</span>
                                    </span>
                                    <button
                                      onClick={() => handleCopyText(angles.emotions || '', `emotions_${prod.id}`)}
                                      className="p-1 rounded hover:bg-pink-200 dark:hover:bg-pink-900/50 text-pink-700 dark:text-pink-300 transition-colors"
                                      title="نسخ"
                                    >
                                      {copiedKey === `emotions_${prod.id}` ? <Check className="w-3.5 h-3.5 text-pink-600" /> : <Copy className="w-3.5 h-3.5" />}
                                    </button>
                                  </div>
                                  <p className="text-[10px] text-slate-500 dark:text-slate-400 font-bold mb-2">الفخر، راحة البال، تجنب الإحراج والتميز</p>
                                  {renderEditableField(
                                    `cod_products.${pIdx}.angles.emotions`,
                                    'emotions',
                                    'مشاعر المنتج وسيكولوجية الشراء',
                                    prod.name,
                                    angles.emotions || '',
                                    'text-xs text-slate-950 dark:text-white font-bold leading-relaxed'
                                  )}
                                </div>
                              </div>

                              {/* 7. الأسئلة الشائعة والمتكررة */}
                              <div className="p-4 rounded-2xl bg-cyan-50/70 dark:bg-cyan-950/20 border border-cyan-300 dark:border-cyan-500/30 space-y-2 flex flex-col justify-between">
                                <div>
                                  <div className="flex items-center justify-between mb-1.5">
                                    <span className="text-xs font-black text-cyan-950 dark:text-cyan-300 flex items-center gap-1.5">
                                      <span>❓</span>
                                      <span>{language === 'ar' ? 'الأسئلة الشائعة (FAQ)' : 'FAQs'}</span>
                                    </span>
                                  </div>
                                  <p className="text-[10px] text-slate-500 dark:text-slate-400 font-bold mb-2">أهم الأسئلة التي تزيل التردد قبل الطلب</p>
                                  <div className="space-y-2 text-xs">
                                    {angles.faqs && angles.faqs.length > 0 ? (
                                      angles.faqs.map((faq, fIdx) => (
                                        <div key={fIdx} className="p-2 rounded-xl bg-white/70 dark:bg-black/30 border border-cyan-200 dark:border-cyan-500/20 space-y-1">
                                          <div className="font-black text-cyan-950 dark:text-cyan-200 text-[11px]">س: {faq.question}</div>
                                          <div className="text-slate-800 dark:text-slate-200 font-bold text-[10.5px]">ج: {faq.answer}</div>
                                        </div>
                                      ))
                                    ) : (
                                      <span className="text-slate-400 italic text-xs">اضغط توليد الزوايا بالـ AI لاستخراج الأسئلة الشائعة</span>
                                    )}
                                  </div>
                                </div>
                              </div>

                              {/* 8. زاوية الغرابة والفضول */}
                              <div className="p-4 rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/20 border border-indigo-300 dark:border-indigo-500/30 space-y-2 flex flex-col justify-between">
                                <div>
                                  <div className="flex items-center justify-between mb-1.5">
                                    <span className="text-xs font-black text-indigo-950 dark:text-indigo-300 flex items-center gap-1.5">
                                      <span>🔮</span>
                                      <span>{language === 'ar' ? 'زاوية الغرابة والفضول' : 'Pattern Interrupt'}</span>
                                    </span>
                                    <button
                                      onClick={() => handleCopyText(angles.unconventional_angle || '', `unconv_${prod.id}`)}
                                      className="p-1 rounded hover:bg-indigo-200 dark:hover:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 transition-colors"
                                      title="نسخ"
                                    >
                                      {copiedKey === `unconv_${prod.id}` ? <Check className="w-3.5 h-3.5 text-indigo-600" /> : <Copy className="w-3.5 h-3.5" />}
                                    </button>
                                  </div>
                                  <p className="text-[10px] text-slate-500 dark:text-slate-400 font-bold mb-2">كيف نجعل المنتج غريباً وغير تقليدي لكسر التمرير؟</p>
                                  {renderEditableField(
                                    `cod_products.${pIdx}.angles.unconventional_angle`,
                                    'unconventional_angle',
                                    'زاوية الغرابة والفضول (Pattern Interrupt)',
                                    prod.name,
                                    angles.unconventional_angle || '',
                                    'text-xs text-indigo-950 dark:text-indigo-200 font-bold leading-relaxed'
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Part 3: Clean 3-Video Ad Scripts for Product */}
                          <div className="space-y-5 pt-6 border-t border-slate-200 dark:border-white/10">
                            {/* Header & Generation Controls */}
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 p-4 rounded-2xl bg-gradient-to-r from-purple-50/70 via-indigo-50/40 to-cyan-50/40 dark:from-[#13172e] dark:to-[#0f1424] border border-purple-200/80 dark:border-purple-500/20">
                              <div className="space-y-0.5">
                                <div className="flex items-center gap-2">
                                  <span className="p-1.5 rounded-lg bg-purple-600 text-white shadow-xs">
                                    <Video className="w-4 h-4" />
                                  </span>
                                  <h4 className="text-sm font-black text-slate-950 dark:text-white">
                                    {language === 'ar' ? '2. سكريبتات الفيديو الإعلانية للمنتج (3 سكريبتات جاهزة)' : '2. Product Video Ad Scripts (3 Scripts)'}
                                  </h4>
                                </div>
                                <p className="text-[11px] text-slate-600 dark:text-slate-300 font-bold">
                                  {language === 'ar'
                                    ? '3 سكريبتات فيديو احترافية مركزة لبيع هذا المنتج بالدفع عند الاستلام (COD) مع هوك خاطف وضمان المعاينة قبل الدفع.'
                                    : '3 high-converting video ad scripts focused on COD direct-response.'}
                                </p>
                              </div>

                              {/* Duration & Target & Generate Controls */}
                              <div className="flex flex-wrap items-center gap-2">
                                {/* Duration Selector (15s, 30s, 60s) */}
                                <div className="flex items-center p-1 rounded-xl bg-slate-200/80 dark:bg-white/10 text-xs font-black">
                                  {(['15s', '30s', '60s'] as const).map((d) => (
                                    <button
                                      key={d}
                                      type="button"
                                      onClick={() => setSelectedProductDuration(prev => ({ ...prev, [prod.id]: d }))}
                                      className={`px-2.5 py-1 rounded-lg transition-all ${
                                        (selectedProductDuration[prod.id] || '30s') === d
                                          ? 'bg-purple-600 text-white shadow-sm'
                                          : 'text-slate-700 dark:text-slate-300 hover:text-purple-600'
                                      }`}
                                    >
                                      {d === '15s' ? '⚡ 15 ثانية' : d === '30s' ? '🎯 30 ثانية' : '⏳ 60 ثانية'}
                                    </button>
                                  ))}
                                </div>

                                {/* Optional Target Persona Selector */}
                                {personasList && personasList.length > 0 && (
                                  <select
                                    value={selectedProductPersona[prod.id] || ''}
                                    onChange={(e) => setSelectedProductPersona(prev => ({ ...prev, [prod.id]: e.target.value }))}
                                    className="px-2.5 py-1.5 rounded-xl bg-white dark:bg-[#15192c] border border-slate-300 dark:border-white/15 text-xs font-bold text-slate-800 dark:text-slate-200"
                                    title="اختيار الشخصية المستهدفة اختيارياً"
                                  >
                                    <option value="">{language === 'ar' ? '🎯 استهداف: عام (كل المشترين)' : 'Target: General'}</option>
                                    {personasList.map(p => (
                                      <option key={p.persona_type} value={p.persona_type}>
                                        {p.persona_type} {p.name_age ? `(${p.name_age})` : ''}
                                      </option>
                                    ))}
                                  </select>
                                )}

                                {/* Generate Button */}
                                <button
                                  type="button"
                                  onClick={() => handleGenerate3ProductScripts(prod.id)}
                                  disabled={generating3ScriptsProductId === prod.id}
                                  className="px-4 py-1.5 rounded-xl bg-gradient-to-r from-purple-600 via-indigo-600 to-cyan-500 text-white text-xs font-black flex items-center gap-1.5 shadow-sm hover:opacity-95 disabled:opacity-50 transition-all"
                                >
                                  {generating3ScriptsProductId === prod.id ? (
                                    <>
                                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                                      <span>{language === 'ar' ? 'جاري الصياغة...' : 'Generating...'}</span>
                                    </>
                                  ) : (
                                    <>
                                      <Wand2 className="w-3.5 h-3.5" />
                                      <span>{language === 'ar' ? (prod.scripts && prod.scripts.length > 0 ? 'إعادة توليد 3 سكريبتات' : 'توليد 3 سكريبتات') : 'Generate 3 Scripts'}</span>
                                    </>
                                  )}
                                </button>
                              </div>
                            </div>

                            {/* Display 3 Scripts Cards */}
                            {prod.scripts && prod.scripts.length > 0 ? (
                              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                {prod.scripts.map((script, sIdx) => {
                                  const scriptKey = `${prod.id}_${script.id || sIdx}`;
                                  const isEditingThis = editingScriptKey === scriptKey;

                                  return (
                                    <div
                                      key={script.id || sIdx}
                                      className="p-4 rounded-2xl bg-white dark:bg-[#0f1325] border-2 border-slate-200 dark:border-white/10 hover:border-purple-300 dark:hover:border-purple-500/40 shadow-sm flex flex-col justify-between space-y-3 transition-all"
                                    >
                                      {/* Card Header */}
                                      <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-white/10">
                                        <div className="flex items-center gap-1.5 min-w-0">
                                          <span className="w-5 h-5 rounded-lg bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300 font-mono text-[11px] font-black flex items-center justify-center flex-shrink-0">
                                            {sIdx + 1}
                                          </span>
                                          <span className="text-xs font-black text-slate-950 dark:text-white truncate">
                                            {script.title || `النسخة ${sIdx + 1}`}
                                          </span>
                                        </div>
                                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-300 font-black flex-shrink-0">
                                          ⏱️ {script.duration || '30 ثانية'}
                                        </span>
                                      </div>

                                      {/* Script Body or Edit View */}
                                      {isEditingThis ? (
                                        <div className="space-y-2">
                                          <textarea
                                            rows={8}
                                            value={editingScriptText}
                                            onChange={(e) => setEditingScriptText(e.target.value)}
                                            className="w-full p-3 rounded-xl bg-slate-50 dark:bg-[#0a0d1a] border border-purple-400 text-xs font-medium text-slate-900 dark:text-white focus:outline-none resize-none leading-relaxed"
                                          />
                                          <div className="flex items-center justify-end gap-1.5">
                                            <button
                                              type="button"
                                              onClick={() => setEditingScriptKey(null)}
                                              className="px-2.5 py-1 rounded-lg bg-slate-200 dark:bg-white/10 text-[11px] font-bold text-slate-700 dark:text-slate-300"
                                            >
                                              إلغاء
                                            </button>
                                            <button
                                              type="button"
                                              onClick={() => handleUpdateScriptContent(prod.id, script.id, editingScriptText)}
                                              className="px-3 py-1 rounded-lg bg-emerald-600 text-white text-[11px] font-black flex items-center gap-1 shadow-sm"
                                            >
                                              <Check className="w-3 h-3" />
                                              <span>حفظ</span>
                                            </button>
                                          </div>
                                        </div>
                                      ) : (
                                        <div className="space-y-2.5 flex-1 text-xs">
                                          {/* Hook Box */}
                                          <div className="p-2.5 rounded-xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/30 space-y-0.5">
                                            <span className="text-[10px] font-black text-amber-800 dark:text-amber-300 block">
                                              ⚡ الخطاف (الهوك):
                                            </span>
                                            <p className="text-slate-900 dark:text-slate-100 font-bold leading-relaxed">
                                              "{script.hook}"
                                            </p>
                                          </div>

                                          {/* Script Body */}
                                          <div className="space-y-1">
                                            <span className="text-[10px] font-black text-purple-700 dark:text-purple-300 block">
                                              🎙️ نص الإعلان (الفويس أوفر):
                                            </span>
                                            <p className="text-slate-800 dark:text-slate-200 leading-relaxed font-medium bg-slate-50 dark:bg-white/[0.02] p-2.5 rounded-xl border border-slate-100 dark:border-white/5 whitespace-pre-wrap">
                                              {script.body || script.full_script}
                                            </p>
                                          </div>

                                          {/* CTA & Guarantee */}
                                          {script.cta_and_guarantee && (
                                            <div className="p-2.5 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/30 space-y-0.5">
                                              <span className="text-[10px] font-black text-emerald-800 dark:text-emerald-300 block">
                                                🛡️ العرض وضمان الـ COD:
                                              </span>
                                              <p className="text-slate-900 dark:text-slate-100 font-bold leading-relaxed text-[11px]">
                                                {script.cta_and_guarantee}
                                              </p>
                                            </div>
                                          )}
                                        </div>
                                      )}

                                      {/* Card Action Buttons */}
                                      <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-white/10 text-xs">
                                        <button
                                          type="button"
                                          onClick={() => handleCopyText(script.full_script || `${script.hook}\n\n${script.body}\n\n${script.cta_and_guarantee}`, scriptKey)}
                                          className="px-2.5 py-1 rounded-lg bg-purple-50 hover:bg-purple-100 dark:bg-purple-950/40 dark:hover:bg-purple-900/60 text-purple-700 dark:text-purple-300 font-black flex items-center gap-1 transition-colors text-[11px]"
                                        >
                                          {copiedKey === scriptKey ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                                          <span>{copiedKey === scriptKey ? t('copied') : (language === 'ar' ? 'نسخ السكريبت' : 'Copy')}</span>
                                        </button>

                                        {!isEditingThis && (
                                          <button
                                            type="button"
                                            onClick={() => {
                                              setEditingScriptKey(scriptKey);
                                              setEditingScriptText(script.full_script || `${script.hook}\n\n${script.body}\n\n${script.cta_and_guarantee}`);
                                            }}
                                            className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-white/10 text-slate-700 dark:text-slate-300 font-bold text-[11px] flex items-center gap-1 transition-colors"
                                          >
                                            <Edit3 className="w-3 h-3" />
                                            <span>{language === 'ar' ? 'تعديل' : 'Edit'}</span>
                                          </button>
                                        )}
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            ) : (
                              /* Empty State for scripts */
                              <div className="p-6 text-center rounded-2xl bg-white/60 dark:bg-white/[0.02] border-2 border-dashed border-slate-200 dark:border-white/10 space-y-2.5">
                                <p className="text-xs text-slate-600 dark:text-slate-300 font-bold">
                                  {language === 'ar' ? 'لم يتم توليد سكريبتات الفيديو لهذا المنتج بعد.' : 'No video scripts generated for this product yet.'}
                                </p>
                                <button
                                  type="button"
                                  onClick={() => handleGenerate3ProductScripts(prod.id)}
                                  disabled={generating3ScriptsProductId === prod.id}
                                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-purple-600 via-indigo-600 to-cyan-500 text-white text-xs font-black inline-flex items-center gap-1.5 shadow-sm hover:opacity-95"
                                >
                                  {generating3ScriptsProductId === prod.id ? (
                                    <>
                                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                                      <span>{language === 'ar' ? 'جاري كتابة السكريبتات...' : 'Generating...'}</span>
                                    </>
                                  ) : (
                                    <>
                                      <Wand2 className="w-3.5 h-3.5" />
                                      <span>{language === 'ar' ? '🎬 إنشاء 3 سكريبتات فيديو للمنتج الآن' : 'Generate 3 Video Scripts'}</span>
                                    </>
                                  )}
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            /* Empty State: No Products */
            <div className="p-12 text-center rounded-3xl glass-panel space-y-5">
              <div className="w-16 h-16 rounded-3xl bg-amber-100 dark:bg-amber-600/20 text-amber-700 dark:text-amber-400 flex items-center justify-center mx-auto border border-amber-300 dark:border-amber-500/30">
                <ShoppingCart className="w-8 h-8" />
              </div>
              <div className="space-y-2">
                <h3 className="text-base font-black text-slate-950 dark:text-white">
                  {language === 'ar' ? `لا توجد منتجات مسجلة لـ [${activeClient.name}] في استوديو COD بعد` : `No products registered in COD Studio yet`}
                </h3>
                <p className="text-xs text-slate-700 dark:text-slate-200 max-w-md mx-auto leading-relaxed font-bold">
                  {language === 'ar'
                    ? 'أضف منتجك الأول لتحليله وفق مصفوفة السيكولوجيا الثمانية (المنافع، المزايا، المشاكل، الاعتراضات مع ضمان المعاينة، وزاوية الفضول)، وتوليد 3 نسخ إعلانية لكل باير بيرسونا بلهجتنا الفلسطينية التسويقية.'
                    : 'Add your first product to generate psychology angles and persona ad scripts in Palestinian dialect.'}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  onClick={() => setIsNewProductModalOpen(true)}
                  className="px-6 py-3 rounded-2xl bg-gradient-to-r from-amber-500 via-orange-500 to-purple-600 text-white font-black text-xs shadow-glow-primary hover:opacity-95 flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  <span>{language === 'ar' ? 'إضافة منتج جديد للتحليل +' : 'Add New Product'}</span>
                </button>

                {savedStrategy?.step1_product_definition?.title && (
                  <button
                    onClick={handleSeedFromVsearch}
                    className="px-6 py-3 rounded-2xl bg-purple-100 hover:bg-purple-200 dark:bg-purple-900/30 text-purple-950 dark:text-purple-300 font-black text-xs border border-purple-300 dark:border-purple-600/30 flex items-center gap-2"
                  >
                    <Sparkles className="w-4 h-4 text-purple-600" />
                    <span>{language === 'ar' ? `استيراد [${savedStrategy.step1_product_definition.title}] من V-Search` : 'Import from V-Search'}</span>
                  </button>
                )}
              </div>
            </div>
          )}

          {/* MODAL: ADD NEW PRODUCT */}
          {isNewProductModalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
              <div className="w-full max-w-lg rounded-3xl bg-white dark:bg-[#12162a] border border-slate-300 dark:border-white/20 p-6 space-y-4 shadow-2xl">
                <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-white/10">
                  <div className="flex items-center gap-2">
                    <span className="p-2 rounded-xl bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-300">
                      <ShoppingCart className="w-5 h-5" />
                    </span>
                    <h3 className="text-base font-black text-slate-950 dark:text-white">
                      {language === 'ar' ? 'إضافة منتج تجارة إلكترونية (COD) جديد' : 'Add New COD Product'}
                    </h3>
                  </div>
                  <button
                    onClick={() => setIsNewProductModalOpen(false)}
                    className="p-1.5 rounded-xl hover:bg-slate-200 dark:hover:bg-white/10 text-slate-500"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <form onSubmit={handleCreateProduct} className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-black text-slate-950 dark:text-white mb-1">
                      اسم المنتج بالكامل <span className="text-rose-500">*</span>:
                    </label>
                    <input
                      type="text"
                      required
                      value={newProductForm.name}
                      onChange={(e) => setNewProductForm(prev => ({ ...prev, name: e.target.value }))}
                      placeholder="مثال: حماية حديد للضواو للشحن"
                      className="w-full px-3.5 py-2.5 rounded-xl glass-input text-xs font-bold"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-black text-slate-950 dark:text-white mb-1">
                        التصنيف / المجال:
                      </label>
                      <input
                        type="text"
                        value={newProductForm.category}
                        onChange={(e) => setNewProductForm(prev => ({ ...prev, category: e.target.value }))}
                        placeholder="مثال: إكسسوارات وقطع شاحنات"
                        className="w-full px-3.5 py-2.5 rounded-xl glass-input text-xs font-bold"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-black text-slate-950 dark:text-white mb-1">
                        السعر وعرض الـ COD:
                      </label>
                      <input
                        type="text"
                        value={newProductForm.price_offer}
                        onChange={(e) => setNewProductForm(prev => ({ ...prev, price_offer: e.target.value }))}
                        placeholder="مثال: 150 شيكل شامل التوصيل والمعاينة"
                        className="w-full px-3.5 py-2.5 rounded-xl glass-input text-xs font-bold"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-black text-slate-950 dark:text-white mb-1">
                      المشكلة الأساسية التي يحلها:
                    </label>
                    <input
                      type="text"
                      value={newProductForm.core_problem}
                      onChange={(e) => setNewProductForm(prev => ({ ...prev, core_problem: e.target.value }))}
                      placeholder="مثال: ضعف الرؤية الليلية وتلف الكشافات العادية بسرعة مع المطبات"
                      className="w-full px-3.5 py-2.5 rounded-xl glass-input text-xs font-bold"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-black text-slate-950 dark:text-white mb-1">
                      الميزات الأساسية والمواصفات:
                    </label>
                    <textarea
                      rows={2}
                      value={newProductForm.key_features}
                      onChange={(e) => setNewProductForm(prev => ({ ...prev, key_features: e.target.value }))}
                      placeholder="مثال: مقاومة للماء والغبار IP68، مدى إضاءة 500 متر، استهلاك بطارية منخفض"
                      className="w-full px-3.5 py-2.5 rounded-xl glass-input text-xs font-bold resize-none"
                    />
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200 dark:border-white/10">
                    <button
                      type="button"
                      onClick={() => setIsNewProductModalOpen(false)}
                      className="px-4 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 dark:bg-white/10 text-slate-800 dark:text-slate-200 text-xs font-bold"
                    >
                      إلغاء
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 rounded-xl bg-gradient-to-r from-amber-500 via-orange-500 to-purple-600 text-white text-xs font-black flex items-center gap-1.5 shadow-md hover:opacity-95"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>حفظ وتوليد الزوايا بالـ AI</span>
                    </button>
                  </div>
                </form>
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
      {/* AI REWRITE & STRATEGY BOX ASSISTANT MODAL                                 */}
      {/* ========================================================================= */}
      {aiModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in" onClick={() => setAiModal(prev => ({ ...prev, isOpen: false }))}>
          <div className="bg-white dark:bg-[#111425] border-2 border-purple-500/50 rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden max-h-[90vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
            {/* Modal Header */}
            <div className="p-5 border-b border-slate-200 dark:border-white/10 flex items-center justify-between bg-gradient-to-r from-purple-900/20 via-indigo-900/10 to-transparent">
              <div className="flex items-center gap-2.5">
                <span className="p-2 rounded-xl bg-purple-100 dark:bg-purple-500/20 text-purple-700 dark:text-purple-400">
                  <Wand2 className="w-5 h-5" />
                </span>
                <div>
                  <h3 className="text-sm font-black text-slate-950 dark:text-white">
                    {language === 'ar' ? 'تطوير وإعادة صياغة المربع بالذكاء الاصطناعي' : 'AI Strategy Box Assistant'}
                  </h3>
                  <p className="text-[11px] text-purple-800 dark:text-purple-300 font-bold">
                    {aiModal.stepTitle} • {aiModal.fieldLabel}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setAiModal(prev => ({ ...prev, isOpen: false }))}
                className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-white/10 text-slate-500 dark:text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 space-y-4 overflow-y-auto flex-1 text-xs">
              {/* Current Text */}
              <div className="space-y-1.5">
                <span className="font-black text-slate-700 dark:text-slate-300 block">
                  {language === 'ar' ? 'النص الحالي المسجل في الخطة:' : 'Current Text in Plan:'}
                </span>
                <div className="p-3.5 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 font-bold text-slate-800 dark:text-slate-200 max-h-28 overflow-y-auto leading-relaxed">
                  {aiModal.currentValue || <span className="text-slate-400 italic">-- فارغ --</span>}
                </div>
              </div>

              {/* Quick Suggestion Chips */}
              <div className="space-y-1.5">
                <span className="font-black text-purple-950 dark:text-purple-300 block">
                  {language === 'ar' ? 'اختصارات وتوجيهات جاهزة:' : 'Quick Prompt Presets:'}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    '✨ صياغة احترافية مقنعة',
                    '⚡ اختصار وتكثيف النقاط',
                    '💼 توجيه لقطاع الشركات B2B',
                    '🛒 تركيز على التجارة والدفع عند الاستلام COD',
                    '📊 تدعيم بالأرقام ومؤشرات الأداء ROAS',
                    '🎯 حل المشكلة ونقاط الألم بعمق'
                  ].map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => setAiModal(prev => ({
                        ...prev,
                        instruction: prev.instruction ? `${prev.instruction}، و${chip}` : chip
                      }))}
                      className="px-2.5 py-1 rounded-lg text-[11px] font-black bg-purple-50 hover:bg-purple-100 dark:bg-purple-950/50 dark:hover:bg-purple-900/60 border border-purple-200 dark:border-purple-800 text-purple-900 dark:text-purple-300 transition-all"
                    >
                      {chip}
                    </button>
                  ))}
                </div>
              </div>

              {/* Custom Instructions Input */}
              <div className="space-y-1.5">
                <span className="font-black text-slate-700 dark:text-slate-300 block">
                  {language === 'ar' ? 'توجيهاتك المخصصة للـ AI (اختياري):' : 'Custom AI Instructions (Optional):'}
                </span>
                <textarea
                  value={aiModal.instruction}
                  onChange={(e) => setAiModal(prev => ({ ...prev, instruction: e.target.value }))}
                  placeholder={language === 'ar' ? 'مثلاً: ركز على تقليل تكلفة الإعلانات، اذكر الدفع عند الاستلام، اجعل النبرة واثقة وحاسمة...' : 'e.g. Focus on ROI, keep it punchy...'}
                  rows={2}
                  className="w-full p-3 rounded-xl glass-input text-xs font-bold resize-none"
                />
              </div>

              {/* Generate Button */}
              <button
                type="button"
                onClick={handleGenerateAiField}
                disabled={aiModal.isLoading}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-600 via-indigo-600 to-cyan-500 text-white font-black text-xs shadow-glow-primary hover:opacity-95 flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {aiModal.isLoading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>{language === 'ar' ? 'جاري التحليل والصياغة بالذكاء الاصطناعي...' : 'Generating refinement...'}</span>
                  </>
                ) : (
                  <>
                    <Wand2 className="w-4 h-4" />
                    <span>{language === 'ar' ? '🚀 توليد وإعادة صياغة بالـ AI' : 'Generate AI Refinement'}</span>
                  </>
                )}
              </button>

              {/* Generated Result Preview */}
              {aiModal.generatedValue && (
                <div className="space-y-3 pt-2 border-t border-purple-300 dark:border-purple-500/30 animate-fade-in">
                  <div className="flex items-center justify-between">
                    <span className="font-black text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>{language === 'ar' ? 'المقترح المولد (يمكنك مراجعته أو تعديله قبل الاعتماد):' : 'AI Generated Proposal:'}</span>
                    </span>
                  </div>
                  <textarea
                    value={aiModal.generatedValue}
                    onChange={(e) => setAiModal(prev => ({ ...prev, generatedValue: e.target.value }))}
                    rows={4}
                    className="w-full p-3 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/30 border-2 border-emerald-400 dark:border-emerald-500/60 text-slate-950 dark:text-white font-black text-xs leading-relaxed focus:outline-none shadow-inner"
                  />
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-slate-200 dark:border-white/10 flex items-center justify-between bg-slate-50 dark:bg-white/[0.02]">
              <button
                type="button"
                onClick={() => setAiModal(prev => ({ ...prev, isOpen: false }))}
                className="px-4 py-2 rounded-xl bg-slate-200 dark:bg-white/10 text-slate-800 dark:text-slate-300 font-bold text-xs"
              >
                {language === 'ar' ? 'إلغاء' : 'Cancel'}
              </button>

              {aiModal.generatedValue && (
                <button
                  type="button"
                  onClick={handleApplyAiField}
                  disabled={isSavingInline}
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs flex items-center gap-2 shadow-lg transition-all"
                >
                  <Check className="w-4 h-4" />
                  <span>{language === 'ar' ? 'اعتماد واستبدال في الخطة وحفظ' : 'Apply & Save to Strategy'}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Floating Save Toast */}
      {toastMessage && (
        <div className="fixed bottom-6 end-6 z-50 bg-emerald-600 text-white px-4 py-2.5 rounded-2xl shadow-2xl font-black text-xs flex items-center gap-2 animate-fade-in border border-emerald-400/40">
          <CheckCircle2 className="w-4 h-4" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
