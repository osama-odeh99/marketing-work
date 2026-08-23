'use client';

import React, { useState, useRef } from 'react';
import { 
  Layers, 
  Sparkles, 
  Download, 
  Image as ImageIcon, 
  Copy, 
  Check, 
  ChevronLeft, 
  ChevronRight, 
  RefreshCw, 
  FileText,
  Sliders
} from 'lucide-react';
import { useClient } from '@/context/ClientContext';
import { useLanguage } from '@/context/LanguageContext';

interface Slide {
  slide_number: number;
  type: string;
  tag: string;
  headline: string;
  subheadline: string;
  body_points: string[];
  visual_prompt: string;
  bg_type: string;
}

interface CarouselData {
  carousel_title: string;
  theme_tag: string;
  total_slides: number;
  slides: Slide[];
}

export function CarouselStudio() {
  const { activeClient, getBrandDNASystemPrompt } = useClient();
  const { t, language, dir } = useLanguage();
  const [topic, setTopic] = useState('');
  const [slideCount, setSlideCount] = useState(5);
  const [platform, setPlatform] = useState('Instagram');
  const [isLoading, setIsLoading] = useState(false);
  const [carousel, setCarousel] = useState<CarouselData | null>(null);
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const canvasRef = useRef<HTMLDivElement>(null);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim() || isLoading) return;

    setIsLoading(true);
    try {
      const res = await fetch('/api/carousel/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic,
          slideCount,
          platform,
          brandDNA: getBrandDNASystemPrompt(),
          language
        })
      });

      if (res.ok) {
        const data = await res.json();
        setCarousel(data);
        setCurrentSlideIndex(0);
      }
    } catch (err) {
      console.error('Error generating carousel:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopyPrompt = (promptText: string) => {
    navigator.clipboard.writeText(promptText);
    setCopiedPrompt(true);
    setTimeout(() => setCopiedPrompt(false), 2000);
  };

  // Export current slide as high-res PNG (1080x1350)
  const exportCurrentSlidePNG = async () => {
    if (!canvasRef.current || typeof window === 'undefined') return;
    setIsExporting(true);
    try {
      const html2canvas = (await import('html2canvas')).default;
      const canvas = await html2canvas(canvasRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#0c0e15'
      });
      const link = document.createElement('a');
      link.download = `${carousel?.carousel_title || 'slide'}-slide-${currentSlideIndex + 1}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (e) {
      console.error('Failed to export PNG:', e);
    } finally {
      setIsExporting(false);
    }
  };

  // Export all slides to multi-page PDF
  const exportCarouselPDF = async () => {
    if (!carousel || !canvasRef.current || typeof window === 'undefined') return;
    setIsExporting(true);
    try {
      const html2canvas = (await import('html2canvas')).default;
      const { default: jsPDF } = await import('jspdf');

      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'px',
        format: [1080, 1350]
      });

      for (let i = 0; i < carousel.slides.length; i++) {
        setCurrentSlideIndex(i);
        // Wait for state render
        await new Promise(r => setTimeout(r, 200));

        if (canvasRef.current) {
          const canvas = await html2canvas(canvasRef.current, {
            scale: 1.5,
            useCORS: true,
            backgroundColor: '#0c0e15'
          });
          const imgData = canvas.toDataURL('image/jpeg', 0.95);
          if (i > 0) pdf.addPage([1080, 1350], 'portrait');
          pdf.addImage(imgData, 'JPEG', 0, 0, 1080, 1350);
        }
      }

      pdf.save(`${carousel.carousel_title || 'marketing-carousel'}.pdf`);
    } catch (e) {
      console.error('Failed to export PDF:', e);
    } finally {
      setIsExporting(false);
    }
  };

  const currentSlide = carousel?.slides[currentSlideIndex];

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Top Banner */}
      <div className="p-6 rounded-3xl glass-panel relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-bl from-pink-600/20 via-purple-600/10 to-transparent rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5 mb-1.5">
              <span className="p-2 rounded-xl bg-pink-500/20 text-pink-400">
                <Layers className="w-5 h-5" />
              </span>
              <h1 className="text-xl font-bold text-white tracking-tight">
                {t('carousel_title')}
              </h1>
            </div>
            <p className="text-xs text-slate-400 max-w-2xl leading-relaxed">
              {t('carousel_desc')}
            </p>
          </div>
        </div>
      </div>

      {/* Generation Form */}
      <form onSubmit={handleGenerate} className="p-5 rounded-3xl glass-panel space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-slate-300 mb-1">{t('carousel_topic_label')}</label>
            <input
              type="text"
              required
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder={t('carousel_topic_placeholder')}
              className="w-full px-4 py-2.5 rounded-xl glass-input text-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">{t('platform')}</label>
            <select
              value={platform}
              onChange={(e) => setPlatform(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl glass-input text-xs"
            >
              <option value="Instagram">Instagram (4:5 / 1080x1350)</option>
              <option value="LinkedIn">LinkedIn Document</option>
              <option value="Meta Ads">Meta Ad Carousel</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">{t('slide_count')}</label>
            <select
              value={slideCount}
              onChange={(e) => setSlideCount(Number(e.target.value))}
              className="w-full px-3 py-2.5 rounded-xl glass-input text-xs"
            >
              <option value={4}>{t('slides_4')}</option>
              <option value={5}>{t('slides_5')}</option>
              <option value={6}>{t('slides_6')}</option>
              <option value={7}>{t('slides_7')}</option>
            </select>
          </div>
        </div>

        <div className="flex justify-end pt-1">
          <button
            type="submit"
            disabled={isLoading || !topic.trim()}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-pink-600 via-purple-600 to-indigo-600 text-white font-bold text-xs flex items-center gap-2 shadow-glow-primary hover:opacity-95 disabled:opacity-40 transition-all"
          >
            {isLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            <span>{isLoading ? t('generating_carousel_loader') : t('generate_carousel_btn')}</span>
          </button>
        </div>
      </form>

      {/* Main Studio View (Editor + Live 1080x1350 Preview) */}
      {carousel && currentSlide && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left 7 Columns: WYSIWYG 1080x1350 Canvas Preview */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono text-slate-400">
                {t('slide_of').replace('{current}', String(currentSlideIndex + 1)).replace('{total}', String(carousel.slides.length))} • {currentSlide.type}
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={exportCurrentSlidePNG}
                  disabled={isExporting}
                  className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 text-xs flex items-center gap-1.5 transition-colors border border-white/5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{t('download_png')}</span>
                </button>
                <button
                  onClick={exportCarouselPDF}
                  disabled={isExporting}
                  className="px-3 py-1.5 rounded-xl bg-purple-600/20 hover:bg-purple-600/30 text-purple-300 text-xs flex items-center gap-1.5 transition-colors border border-purple-500/30 font-semibold"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>{t('export_pdf')}</span>
                </button>
              </div>
            </div>

            {/* The 1080x1350 Canvas Container (Aspect Ratio 4:5) */}
            <div className="flex justify-center bg-black/40 p-4 rounded-3xl border border-white/5">
              <div
                ref={canvasRef}
                dir={language === 'ar' ? 'rtl' : 'ltr'}
                className="w-full max-w-[420px] aspect-[4/5] rounded-3xl p-8 flex flex-col justify-between relative overflow-hidden shadow-2xl transition-all select-none text-start"
                style={{
                  background: currentSlide.bg_type === 'gradient'
                    ? `linear-gradient(145deg, #131522 0%, #0d0e17 60%, ${activeClient?.primary_color || '#a855f7'}33 100%)`
                    : currentSlide.bg_type === 'accent'
                    ? `linear-gradient(145deg, #181a29 0%, ${activeClient?.primary_color || '#a855f7'}40 100%)`
                    : '#0e1019',
                  border: `1px solid rgba(255,255,255,0.08)`
                }}
              >
                {/* Background Ambient Glow */}
                <div 
                  className="absolute -top-20 -right-20 w-48 h-48 rounded-full blur-3xl opacity-30 pointer-events-none"
                  style={{ backgroundColor: activeClient?.primary_color || '#a855f7' }}
                />

                {/* Slide Top Header */}
                <div className="flex items-center justify-between relative z-10">
                  <span 
                    className="text-[10px] font-mono font-extrabold uppercase tracking-widest px-2.5 py-1 rounded-full text-white shadow-sm"
                    style={{ backgroundColor: activeClient?.primary_color || '#a855f7' }}
                  >
                    {currentSlide.tag || 'GROWTH'}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold text-slate-400 font-mono tracking-wider">
                      {activeClient?.name}
                    </span>
                    <span 
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: activeClient?.secondary_color || '#06b6d4' }}
                    />
                  </div>
                </div>

                {/* Slide Middle Content */}
                <div className="space-y-4 my-auto relative z-10">
                  <h2 className="text-xl sm:text-2xl font-extrabold text-white leading-tight tracking-tight">
                    {currentSlide.headline}
                  </h2>
                  {currentSlide.subheadline && (
                    <p className="text-xs text-slate-300 leading-relaxed font-medium">
                      {currentSlide.subheadline}
                    </p>
                  )}

                  {/* Bullet Points */}
                  {currentSlide.body_points && currentSlide.body_points.length > 0 && (
                    <div className="space-y-2 pt-2">
                      {currentSlide.body_points.map((pt, i) => (
                        <div key={i} className="flex items-start gap-2.5 text-xs text-slate-200">
                          <span 
                            className="w-4 h-4 rounded-full flex-shrink-0 flex items-center justify-center text-[10px] font-bold text-white mt-0.5"
                            style={{ backgroundColor: activeClient?.secondary_color || '#06b6d4' }}
                          >
                            {i + 1}
                          </span>
                          <span className="leading-snug">{pt}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Slide Bottom Footer */}
                <div className="flex items-center justify-between pt-4 border-t border-white/10 relative z-10 text-[10px] text-slate-400 font-mono">
                  <span>{t('swipe')}</span>
                  <div className="flex gap-1">
                    {carousel.slides.map((_, idx) => (
                      <span
                        key={idx}
                        className={`w-1.5 h-1.5 rounded-full transition-all ${
                          idx === currentSlideIndex 
                            ? 'w-4 bg-purple-400' 
                            : 'bg-white/20'
                        }`}
                      />
                    ))}
                  </div>
                  <span>{currentSlideIndex + 1}/{carousel.slides.length}</span>
                </div>
              </div>
            </div>

            {/* Slide Navigation Buttons */}
            <div className="flex items-center justify-between px-2">
              <button
                onClick={() => setCurrentSlideIndex(Math.max(0, currentSlideIndex - 1))}
                disabled={currentSlideIndex === 0}
                className="px-4 py-2 rounded-xl glass-panel text-xs text-slate-300 hover:text-white disabled:opacity-30 flex items-center gap-1.5"
              >
                <ChevronLeft className={`w-4 h-4 ${dir === 'rtl' ? 'rotate-180' : ''}`} />
                <span>{t('previous_slide')}</span>
              </button>
              <span className="text-xs font-mono text-slate-400">
                {currentSlideIndex + 1} of {carousel.slides.length}
              </span>
              <button
                onClick={() => setCurrentSlideIndex(Math.min(carousel.slides.length - 1, currentSlideIndex + 1))}
                disabled={currentSlideIndex === carousel.slides.length - 1}
                className="px-4 py-2 rounded-xl glass-panel text-xs text-slate-300 hover:text-white disabled:opacity-30 flex items-center gap-1.5"
              >
                <span>{t('next_slide')}</span>
                <ChevronRight className={`w-4 h-4 ${dir === 'rtl' ? 'rotate-180' : ''}`} />
              </button>
            </div>
          </div>

          {/* Right 5 Columns: Visual Prompt Card & Slide Editor */}
          <div className="lg:col-span-5 space-y-5">
            {/* Midjourney Ad Visual Prompt Card */}
            <div className="p-5 rounded-3xl glass-panel space-y-3 bg-[#11131c]">
              <div className="flex items-center justify-between border-b border-white/5 pb-2.5">
                <div className="flex items-center gap-2 text-xs font-bold text-pink-400">
                  <ImageIcon className="w-4 h-4" />
                  <span>{t('midjourney_prompt_title')}</span>
                </div>
                <button
                  onClick={() => handleCopyPrompt(currentSlide.visual_prompt)}
                  className="px-2.5 py-1 rounded-lg bg-pink-500/20 text-pink-300 hover:bg-pink-500/30 text-[11px] font-semibold flex items-center gap-1 transition-colors"
                >
                  {copiedPrompt ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedPrompt ? t('copied') : t('copy_prompt')}</span>
                </button>
              </div>

              <p className="text-xs text-slate-300 font-mono bg-black/40 p-3 rounded-xl border border-white/5 leading-relaxed">
                {currentSlide.visual_prompt}
              </p>
              <p className="text-[10px] text-slate-500">
                {t('midjourney_note')}
              </p>
            </div>

            {/* Live Slide Editor */}
            <div className="p-5 rounded-3xl glass-panel space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-purple-300 border-b border-white/5 pb-2.5">
                <Sliders className="w-4 h-4" />
                <span>{t('live_editor_title')}</span>
              </div>

              <div>
                <label className="block text-[11px] text-slate-400 mb-1">{t('tag_badge')}</label>
                <input
                  type="text"
                  value={currentSlide.tag}
                  onChange={(e) => {
                    const updated = [...carousel.slides];
                    updated[currentSlideIndex].tag = e.target.value;
                    setCarousel({ ...carousel, slides: updated });
                  }}
                  className="w-full px-3 py-1.5 rounded-xl glass-input text-xs"
                />
              </div>

              <div>
                <label className="block text-[11px] text-slate-400 mb-1">{t('headline')}</label>
                <input
                  type="text"
                  value={currentSlide.headline}
                  onChange={(e) => {
                    const updated = [...carousel.slides];
                    updated[currentSlideIndex].headline = e.target.value;
                    setCarousel({ ...carousel, slides: updated });
                  }}
                  className="w-full px-3 py-1.5 rounded-xl glass-input text-xs"
                />
              </div>

              <div>
                <label className="block text-[11px] text-slate-400 mb-1">{t('subheadline')}</label>
                <textarea
                  rows={2}
                  value={currentSlide.subheadline}
                  onChange={(e) => {
                    const updated = [...carousel.slides];
                    updated[currentSlideIndex].subheadline = e.target.value;
                    setCarousel({ ...carousel, slides: updated });
                  }}
                  className="w-full px-3 py-1.5 rounded-xl glass-input text-xs resize-none"
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
