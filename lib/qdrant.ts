import { generateGeminiEmbedding } from './gemini';

const QDRANT_URL = process.env.QDRANT_URL || 'http://qdrant-djkhca4iuunz8g27pjwi86p1.62.171.140.170.sslip.io';
const QDRANT_API_KEY = process.env.QDRANT_API_KEY || 'wSAxpCYCBh65Jevwx1nDnpD2EftMocy9';
const COLLECTION_NAME = process.env.QDRANT_COLLECTION_NAME || 'digital_marketing_knowledge';

export interface QdrantSearchResult {
  id: string;
  score: number;
  payload: {
    course_title: string;
    section: string;
    lecture: string;
    category: string;
    is_framework: boolean;
    content: string;
    word_count: number;
    token_count?: number;
    chunk_index?: number;
  };
}

export async function searchQdrantKnowledge(
  query: string,
  limit: number = 4,
  categoryFilter?: string
): Promise<QdrantSearchResult[]> {
  try {
    const vector = await generateGeminiEmbedding(query);
    if (!vector || vector.length === 0) {
      return [];
    }

    const headers: Record<string, string> = {
      'Content-Type': 'application/json'
    };
    if (QDRANT_API_KEY) {
      headers['api-key'] = QDRANT_API_KEY;
    }

    const searchPayload: Record<string, any> = {
      vector,
      limit,
      with_payload: true
    };

    if (categoryFilter && categoryFilter !== 'All') {
      searchPayload.filter = {
        must: [
          {
            key: 'category',
            match: { value: categoryFilter }
          }
        ]
      };
    }

    const response = await fetch(`${QDRANT_URL}/collections/${COLLECTION_NAME}/points/search`, {
      method: 'POST',
      headers,
      body: JSON.stringify(searchPayload)
    });

    if (!response.ok) {
      console.error(`Qdrant search error (${response.status}):`, await response.text());
      return [];
    }

    const data = await response.json();
    return data.result || [];
  } catch (err) {
    console.error('Failed to search Qdrant:', err);
    return [];
  }
}
