import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { searchQdrantKnowledge } from '@/lib/qdrant';
import { generateGeminiEmbedding } from '@/lib/gemini';

const CATEGORY_MAP: Record<string, string> = {
  'All': 'الكل',
  'Social & Reels': 'إنستغرام والريلز (Instagram & Reels)',
  'Meta Ads': 'إعلانات ميتا وفيسبوك (Meta & Facebook Ads)',
  'Cognitive Biases': 'الـ 23 تحيز معرفي وعلم النفس البيعي',
  '3 Brains & Strategy': 'الأجزاء الـ 3 للدماغ واستراتيجية V-Search',
  'Copywriting': 'كتابة النصوص الإعلانية (Copywriting)',
  'Email Marketing': 'التسويق بالبريد والأتمتة (Email Marketing)',
  'Conversion & Funnels': 'مسارات التحويل والفانلز (Clickfunnels)',
  'SEO & Google': 'محركات البحث وإعلانات جوجل (SEO & Google Ads)',
  'Analytics': 'التحليلات وقياس الأداء (Analytics & Tracking)'
};

// Common Arabic marketing queries expansion mapping
const QUERY_EXPANSION: Record<string, string> = {
  'انستغرام': 'Instagram reels growth creating a reel content rules',
  'انستقرام': 'Instagram reels growth creating a reel content rules',
  'ريلز': 'creating a reel video hook transitional hooks content quality',
  'فيسبوك': 'Meta ads Facebook campaign architecture ROAS targeting',
  'فيسبوك ادز': 'Meta ads Facebook campaign architecture ROAS targeting',
  'اعلانات': 'Meta ads Facebook Google ads campaign hooks copy',
  'إعلانات': 'Meta ads Facebook Google ads campaign hooks copy',
  'ميتا': 'Meta ads Facebook Instagram campaign ROAS',
  'تحيزات': 'cognitive biases contrast authority curiosity scarcity doubt avoidance',
  'تحيزات معرفية': 'cognitive biases contrast authority curiosity scarcity doubt avoidance',
  'الدماغ': '3 brains mid brain reptilian memory neocortex business energy',
  'اجزاء الدماغ': '3 brains mid brain reptilian memory neocortex business energy',
  'ايميل': 'email marketing automation campaigns sequence leads',
  'ايميل ماركتنج': 'email marketing automation campaigns sequence leads',
  'بريد': 'email marketing automation campaigns sequence leads',
  'كوبي رايتنج': 'copywriting AIDA PAS formula headlines avatar research',
  'عروض': 'irresistible high ticket offer funnels pricing value',
  'سيو': 'SEO search console indexing headings google ranking',
  'فانل': 'conversion funnels landing page clickfunnels high converting',
  'فانلز': 'conversion funnels landing page clickfunnels high converting',
  'منافسين': 'competitor analysis market research weak competitors market gaps',
  'جمهور': 'buyer persona target audience market segmentation',
  'استبيان': 'market validation survey informal testing pre orders'
};

const QDRANT_URL = process.env.QDRANT_URL || 'http://qdrant-djkhca4iuunz8g27pjwi86p1.62.171.140.170.sslip.io';
const QDRANT_API_KEY = process.env.QDRANT_API_KEY || 'wSAxpCYCBh65Jevwx1nDnpD2EftMocy9';
const COLLECTION_NAME = process.env.QDRANT_COLLECTION_NAME || 'digital_marketing_knowledge';

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const { query = '', limit = 18, category = 'All', section = '' } = body;

    let expandedQuery = query.trim();
    const lowerQ = expandedQuery.toLowerCase();

    // Check if Arabic query needs expansion
    for (const [arKey, enTerms] of Object.entries(QUERY_EXPANSION)) {
      if (lowerQ.includes(arKey)) {
        expandedQuery = `${expandedQuery} ${enTerms}`;
      }
    }

    let hits: any[] = [];

    // 1. If query is provided, perform Qdrant Vector Search
    if (expandedQuery) {
      try {
        const vector = await generateGeminiEmbedding(expandedQuery);
        if (vector && vector.length > 0) {
          const searchPayload: Record<string, any> = {
            vector,
            limit: limit * 2,
            with_payload: true
          };

          const qRes = await fetch(`${QDRANT_URL}/collections/${COLLECTION_NAME}/points/search`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'api-key': QDRANT_API_KEY
            },
            body: JSON.stringify(searchPayload)
          });

          if (qRes.ok) {
            const data = await qRes.json();
            hits = data.result || [];
          }
        }
      } catch (err) {
        console.warn('Qdrant vector search failed, falling back to scroll:', err);
      }
    }

    // 2. If no query or vector search had low hits, scroll points from Qdrant
    if (hits.length === 0) {
      try {
        const scrollPayload: Record<string, any> = {
          limit: limit * 2,
          with_payload: true
        };

        const scrollRes = await fetch(`${QDRANT_URL}/collections/${COLLECTION_NAME}/points/scroll`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'api-key': QDRANT_API_KEY
          },
          body: JSON.stringify(scrollPayload)
        });

        if (scrollRes.ok) {
          const sData = await scrollRes.json();
          hits = (sData.result?.points || []).map((p: any) => ({
            id: p.id,
            score: 0.95,
            payload: p.payload
          }));
        }
      } catch (err) {
        console.error('Qdrant scroll error:', err);
      }
    }

    // 3. Category / Section filtering
    let formattedResults = hits.map((h: any) => {
      const p = h.payload || {};
      return {
        id: h.id,
        score: h.score || 0.9,
        payload: {
          ...p,
          course_title: p.course_title || 'Digital Marketing Strategy Masterclass',
          section: p.section || 'General',
          lecture: p.lecture || 'Strategic Lecture',
          category: p.category || 'Strategy',
          content: p.content || '',
          word_count: p.word_count || (p.content ? p.content.split(/\s+/).length : 0),
          is_framework: p.is_framework || false
        }
      };
    });

    if (category && category !== 'All') {
      const catLower = category.toLowerCase();
      formattedResults = formattedResults.filter(r => {
        const pl = r.payload;
        const combined = `${pl.category} ${pl.lecture} ${pl.section} ${pl.content}`.toLowerCase();
        if (catLower.includes('social') || catLower.includes('reels') || catLower.includes('انستغرام')) {
          return combined.includes('reel') || combined.includes('instagram') || combined.includes('content') || pl.section.includes('23') || pl.section.includes('24') || pl.section.includes('25') || pl.section.includes('26');
        }
        if (catLower.includes('meta') || catLower.includes('facebook') || catLower.includes('فيسبوك')) {
          return combined.includes('meta') || combined.includes('facebook') || combined.includes('ads') || pl.section.includes('05');
        }
        if (catLower.includes('biases') || catLower.includes('تحيزات')) {
          return combined.includes('bias') || combined.includes('tendency') || pl.section.includes('10') || pl.section.includes('11') || pl.section.includes('12');
        }
        if (catLower.includes('brain') || catLower.includes('دماغ')) {
          return combined.includes('brain') || combined.includes('energy') || pl.section.includes('13') || pl.section.includes('14');
        }
        if (catLower.includes('email') || catLower.includes('بريد')) {
          return combined.includes('email') || pl.section.includes('15') || pl.section.includes('16');
        }
        if (catLower.includes('copywriting') || catLower.includes('كتابة')) {
          return combined.includes('copy') || combined.includes('avatar') || pl.section.includes('04') || pl.section.includes('17');
        }
        if (catLower.includes('funnel') || catLower.includes('فانل')) {
          return combined.includes('funnel') || combined.includes('clickfunnels') || pl.section.includes('03') || pl.section.includes('07');
        }
        if (catLower.includes('seo') || catLower.includes('google')) {
          return combined.includes('seo') || combined.includes('google') || pl.section.includes('06') || pl.section.includes('18') || pl.section.includes('19');
        }
        return true;
      });
    }

    const finalResults = formattedResults.slice(0, limit);

    return NextResponse.json({
      results: finalResults,
      total_found: finalResults.length,
      categories: CATEGORY_MAP
    });
  } catch (err: any) {
    console.error('RAG Search API error:', err);
    return NextResponse.json({ error: err.message, results: [] }, { status: 500 });
  }
}
