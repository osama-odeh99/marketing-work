import React from 'react';
import { KnowledgeExplorer } from '@/components/KnowledgeExplorer';

export const metadata = {
  title: 'Course Knowledge Base | AI Marketing OS',
  description: 'Semantic vector explorer searching 1,796 course lectures indexed in Qdrant Vector DB with Gemini 3072-dim embeddings.',
};

export default function KnowledgePage() {
  return <KnowledgeExplorer />;
}
