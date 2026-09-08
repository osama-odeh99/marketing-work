'use client';

import React, { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Radio, Building2 } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { useClient, ClientRecord } from '@/context/ClientContext';
import { SocialRadarHub } from '@/components/SocialRadarHub';

const FALLBACK_CLIENT: ClientRecord = {
  id: 'default-client',
  name: 'Osama Odeh',
  industry: 'تسويق رقمي وإعلانات ممولة',
  target_audience: 'أصحاب المتاجر والشركات في فلسطين والوطن العربي',
  brand_voice: 'استراتيجي مباشر، قوي، مدعوم بأرقام حقيقية',
  usp: 'هندسة تسويقية متكاملة ترفع الـ ROAS وتخفض تكلفة الاستحواذ',
  primary_color: '#a855f7',
  secondary_color: '#06b6d4',
  website_url: '',
  custom_prompt_rules: ''
};

function SocialRadarContent() {
  const { language } = useLanguage();
  const { clients, activeClient, setActiveClient } = useClient();
  const searchParams = useSearchParams();

  const currentCompany: ClientRecord = activeClient || (clients && clients.length > 0 ? clients[0] : FALLBACK_CLIENT);
  const qUsername = searchParams?.get('username') || undefined;
  const qPlatform = (searchParams?.get('platform') === 'facebook' ? 'facebook' : 'instagram') as any;

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in pb-16">
      {/* Top Banner with Client Selector */}
      <div className="p-6 sm:p-8 rounded-3xl glass-panel relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-purple-600/20 via-pink-600/10 to-transparent rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="p-2.5 rounded-2xl bg-purple-100 dark:bg-purple-600/20 text-purple-700 dark:text-purple-400 border border-purple-300 dark:border-purple-500/30 shadow-sm">
              <Radio className="w-6 h-6" />
            </span>
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-950 dark:text-white tracking-tight">
                {language === 'ar' ? 'رادار تشريح حسابات السوشيال ميديا وريلزاتها (Social Media Dissection)' : 'Social Media & Reels Dissection'}
              </h1>
              <p className="text-xs text-slate-700 dark:text-slate-300 font-bold mt-0.5">
                {language === 'ar'
                  ? 'سحب حي مباشر: ادخل يوزرنيم أي حساب (شخصي، منافس، أو صانع محتوى) لسحب المتابعين الفعليين وآخر 10-15 ريلز وتشريح الخطافات والهندسة العكسية.'
                  : 'Live scraping: enter any handle to fetch real followers, posts, and last 10-15 reels with hook reverse-engineering.'}
              </p>
            </div>
          </div>

          {/* Active Company Selector */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-500">الشركة المحددة:</span>
            <div className="relative">
              <select
                value={currentCompany.id}
                onChange={(e) => {
                  const found = clients.find(c => c.id === e.target.value);
                  if (found) setActiveClient(found);
                }}
                className="px-3.5 py-2 rounded-xl bg-white dark:bg-[#101426] border-2 border-purple-300 dark:border-purple-500/30 text-xs font-black text-purple-950 dark:text-purple-200 cursor-pointer shadow-sm"
              >
                {clients && clients.length > 0 ? (
                  clients.map((c) => (
                    <option key={c.id} value={c.id}>🏢 {c.name} ({c.industry || 'عام'})</option>
                  ))
                ) : (
                  <option value={currentCompany.id}>🏢 {currentCompany.name}</option>
                )}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Unified Social Radar Hub with Palestine Discovery, Verified Links & Reels Engine */}
      <SocialRadarHub
        company={currentCompany}
        initialUsername={qUsername}
        initialPlatform={qPlatform}
      />
    </div>
  );
}

export default function SocialRadarPage() {
  return (
    <Suspense fallback={
      <div className="max-w-6xl mx-auto p-12 text-center space-y-4 animate-fade-in">
        <div className="w-10 h-10 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-sm font-black text-slate-700 dark:text-slate-300">جاري تحميل رادار السوشيال وتشريح المنافسين...</p>
      </div>
    }>
      <SocialRadarContent />
    </Suspense>
  );
}
