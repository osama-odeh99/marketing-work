'use client';

import React, { useState, useEffect } from 'react';
import { 
  CalendarDays, 
  Sparkles, 
  RefreshCw,
  X
} from 'lucide-react';
import { useClient } from '@/context/ClientContext';
import { useLanguage } from '@/context/LanguageContext';

interface MarketingEvent {
  id: string;
  title_en: string;
  title_ar: string;
  date: string;
  formatted_date: string;
  advance_notice_days: number;
  days_remaining: number;
  is_urgent_notice: boolean;
  applicable_industries: string[];
  suggested_angles_en: string[];
  suggested_angles_ar: string[];
}

export function MarketingCalendar() {
  const { activeClient, getBrandDNASystemPrompt } = useClient();
  const { t, language } = useLanguage();
  const [events, setEvents] = useState<MarketingEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState<MarketingEvent | null>(null);
  const [campaignPlan, setCampaignPlan] = useState<string | null>(null);
  const [isGeneratingPlan, setIsGeneratingPlan] = useState(false);

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/calendar');
      if (res.ok) {
        const data = await res.json();
        setEvents(data);
      }
    } catch (e) {
      console.error('Failed to fetch events:', e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGeneratePlan = async (event: MarketingEvent) => {
    setSelectedEvent(event);
    setCampaignPlan(null);
    setIsGeneratingPlan(true);

    const title = language === 'ar' ? event.title_ar : event.title_en;

    try {
      const res = await fetch('/api/calendar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          eventTitle: title,
          eventDate: event.date,
          brandDNA: getBrandDNASystemPrompt(),
          language
        })
      });

      if (res.ok) {
        const data = await res.json();
        setCampaignPlan(data.campaign_plan);
      }
    } catch (err) {
      console.error('Failed to generate campaign roadmap:', err);
    } finally {
      setIsGeneratingPlan(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Top Banner */}
      <div className="p-6 rounded-3xl glass-panel relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-bl from-amber-600/20 via-purple-600/10 to-transparent rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5 mb-1.5">
              <span className="p-2 rounded-xl bg-amber-500/20 text-amber-400">
                <CalendarDays className="w-5 h-5" />
              </span>
              <h1 className="text-xl font-bold text-white tracking-tight">
                {t('calendar_title')}
              </h1>
            </div>
            <p className="text-xs text-slate-400 max-w-2xl leading-relaxed">
              {t('calendar_desc')}
            </p>
          </div>
        </div>
      </div>

      {/* Events Grid */}
      {isLoading ? (
        <div className="p-12 text-center text-xs text-slate-400">Loading seasonal events...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {events.map((ev) => {
            const eventTitle = language === 'ar' ? ev.title_ar : ev.title_en;
            const angles = language === 'ar' ? ev.suggested_angles_ar : ev.suggested_angles_en;

            return (
              <div
                key={ev.id}
                className={`p-5 rounded-3xl glass-panel flex flex-col justify-between space-y-4 transition-all relative overflow-hidden ${
                  ev.is_urgent_notice 
                    ? 'border-amber-500/40 bg-amber-950/10 shadow-lg' 
                    : 'border-white/5'
                }`}
              >
                {ev.is_urgent_notice && (
                  <div className="absolute top-0 end-0 bg-gradient-to-l from-amber-500 to-orange-500 text-black font-extrabold text-[9px] uppercase font-mono px-3 py-1 rounded-bl-xl tracking-wider">
                    {t('urgent_21_alert')}
                  </div>
                )}

                <div className="space-y-2.5 pt-1">
                  <div className="flex items-center gap-2">
                    <span className="p-1.5 rounded-lg bg-white/5 text-slate-300 text-[11px] font-mono font-semibold">
                      📅 {ev.formatted_date}
                    </span>
                    <span className={`text-[11px] font-mono font-bold ${
                      ev.days_remaining <= 30 ? 'text-amber-400' : 'text-slate-400'
                    }`}>
                      {ev.days_remaining > 0 ? t('in_days').replace('{days}', String(ev.days_remaining)) : t('happening_now')}
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-white leading-snug">
                    {eventTitle}
                  </h3>

                  {/* Applicable Industries */}
                  {ev.applicable_industries && ev.applicable_industries.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {ev.applicable_industries.map((ind, i) => (
                        <span key={i} className="text-[10px] bg-white/[0.04] text-slate-400 px-2 py-0.5 rounded-md">
                          {ind}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Suggested Angles */}
                  {angles && angles.length > 0 && (
                    <div className="p-3 rounded-2xl bg-black/30 border border-white/5 space-y-1.5">
                      <span className="text-[10px] font-mono text-purple-300 font-semibold uppercase tracking-wider block">
                        {t('recommended_angles')}
                      </span>
                      <ul className="text-[11px] text-slate-300 space-y-1 list-disc list-inside">
                        {angles.map((ang, i) => (
                          <li key={i} className="leading-snug">{ang}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                <button
                  onClick={() => handleGeneratePlan(ev)}
                  className="w-full py-2.5 rounded-xl bg-white/[0.05] hover:bg-purple-600/20 text-purple-300 hover:text-white border border-purple-500/20 font-semibold text-xs flex items-center justify-center gap-2 transition-all group"
                >
                  <Sparkles className="w-3.5 h-3.5 text-purple-400 group-hover:rotate-12 transition-transform" />
                  <span>{t('generate_campaign_plan')}</span>
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Campaign Plan Modal */}
      {selectedEvent && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="w-full max-w-3xl max-h-[85vh] rounded-3xl glass-panel p-6 border border-white/10 shadow-2xl flex flex-col relative overflow-hidden bg-[#0d0f17]">
            <div className="flex items-center justify-between pb-4 border-b border-white/5">
              <div>
                <span className="text-[10px] font-mono text-amber-400 font-bold uppercase tracking-wider">
                  {t('proactive_campaign_title')}
                </span>
                <h2 className="text-base font-bold text-white">
                  {language === 'ar' ? selectedEvent.title_ar : selectedEvent.title_en} • {activeClient?.name}
                </h2>
              </div>
              <button
                onClick={() => setSelectedEvent(null)}
                className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto py-4 text-xs text-slate-200 leading-relaxed space-y-4">
              {isGeneratingPlan ? (
                <div className="py-16 text-center space-y-3">
                  <RefreshCw className="w-6 h-6 animate-spin text-purple-400 mx-auto" />
                  <p className="text-slate-400">{t('generating_plan_loader')}</p>
                </div>
              ) : (
                <div className="whitespace-pre-wrap font-sans">
                  {campaignPlan}
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-white/5 flex justify-end gap-2">
              <button
                onClick={() => setSelectedEvent(null)}
                className="px-4 py-2 rounded-xl bg-white/5 text-slate-300 text-xs hover:bg-white/10"
              >
                {t('close')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
