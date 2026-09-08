'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

export interface ClientRecord {
  id: string;
  name: string;
  industry: string;
  target_audience: string;
  brand_voice: string;
  usp: string;
  primary_color: string;
  secondary_color: string;
  website_url: string;
  custom_prompt_rules: string;
}

interface ClientContextType {
  clients: ClientRecord[];
  activeClient: ClientRecord | null;
  setActiveClient: (client: ClientRecord) => void;
  updateClient: (updated: Partial<ClientRecord>) => Promise<void>;
  createClient: (newClient: Omit<ClientRecord, 'id'>) => Promise<ClientRecord | null>;
  deleteClient: (clientId: string) => Promise<boolean>;
  refreshClients: () => Promise<void>;
  isLoading: boolean;
  getBrandDNASystemPrompt: () => string;
}

const DEFAULT_CLIENT: ClientRecord = {
  id: 'default-apex',
  name: 'Apex Marketing Lab',
  industry: 'E-commerce & SaaS Growth',
  target_audience: 'Founders, CMOs, & Digital Marketers scaling to 6 & 7 figures',
  brand_voice: 'Direct-Response, Data-Driven, Authoritative, High-Energy, Contrarian',
  usp: '3-Pillar Conversion Ecosystem combining AI Creatives, Hypnotic Copy, and Meta CBO Scaling',
  primary_color: '#a855f7',
  secondary_color: '#06b6d4',
  website_url: 'https://apexmarketing.io',
  custom_prompt_rules: 'Always emphasize ROAS, psychological friction removal, and actionable frameworks (AIDA/PAS/PASE). Never use generic corporate buzzwords.'
};

const ClientContext = createContext<ClientContextType | undefined>(undefined);

export function ClientProvider({ children }: { children: React.ReactNode }) {
  const [clients, setClients] = useState<ClientRecord[]>([DEFAULT_CLIENT]);
  const [activeClient, setActiveClientState] = useState<ClientRecord>(DEFAULT_CLIENT);
  const [isLoading, setIsLoading] = useState(true);

  // 1. Immediate offline hydration from localStorage on mount
  useEffect(() => {
    try {
      if (typeof window !== 'undefined') {
        const cachedClients = localStorage.getItem('cached_clients_list');
        const savedClientId = localStorage.getItem('active_client_id');
        if (cachedClients) {
          const parsed = JSON.parse(cachedClients);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setClients(parsed);
            const found = parsed.find((c: ClientRecord) => c.id === savedClientId);
            setActiveClientState(found || parsed[0]);
          }
        }
      }
    } catch (e) {
      console.warn('Failed to parse offline client cache:', e);
    }
  }, []);

  const refreshClients = async () => {
    try {
      const res = await fetch('/api/clients');
      if (res.ok) {
        const data = await res.json();
        if (data && data.length > 0) {
          setClients(data);
          const savedClientId = typeof window !== 'undefined' ? localStorage.getItem('active_client_id') : null;
          const found = data.find((c: ClientRecord) => c.id === savedClientId);
          setActiveClientState(found || data[0]);

          // Persist to offline cache
          try {
            if (typeof window !== 'undefined') {
              localStorage.setItem('cached_clients_list', JSON.stringify(data));
            }
          } catch {}
        }
      }
    } catch (err) {
      console.warn('Network offline, using cached clients list:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    refreshClients();
  }, []);

  const setActiveClient = (client: ClientRecord) => {
    setActiveClientState(client);
    if (typeof window !== 'undefined') {
      localStorage.setItem('active_client_id', client.id);
    }
  };

  const updateClient = async (updated: Partial<ClientRecord>) => {
    if (!activeClient) return;
    const merged = { ...activeClient, ...updated };
    setActiveClientState(merged);
    setClients(prev => prev.map(c => c.id === activeClient.id ? merged : c));

    try {
      await fetch('/api/clients', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(merged)
      });
    } catch (err) {
      console.error('Failed to update client in backend:', err);
    }
  };

  const createClient = async (newClientData: Omit<ClientRecord, 'id'>): Promise<ClientRecord | null> => {
    try {
      const res = await fetch('/api/clients', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newClientData)
      });
      if (res.ok) {
        const created = await res.json();
        setClients(prev => [...prev, created]);
        setActiveClient(created);
        return created;
      }
    } catch (err) {
      console.error('Failed to create client:', err);
    }
    return null;
  };

  const deleteClient = async (clientId: string): Promise<boolean> => {
    try {
      const res = await fetch(`/api/clients?id=${clientId}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        const remaining = clients.filter(c => c.id !== clientId);
        setClients(remaining);
        if (activeClient?.id === clientId) {
          if (remaining.length > 0) {
            setActiveClient(remaining[0]);
          }
        }
        return true;
      }
    } catch (err) {
      console.error('Failed to delete client:', err);
    }
    return false;
  };

  const getBrandDNASystemPrompt = (): string => {
    if (!activeClient) return '';
    return `
[ACTIVE CLIENT BRAND DNA]
- Client Name: ${activeClient.name}
- Industry: ${activeClient.industry}
- Target Audience Persona: ${activeClient.target_audience}
- Brand Voice & Tone: ${activeClient.brand_voice}
- Unique Selling Proposition (USP): ${activeClient.usp}
- Website: ${activeClient.website_url}
- Custom Instructions & Forbidden Rules: ${activeClient.custom_prompt_rules}
- Brand Colors: Primary (${activeClient.primary_color}), Secondary (${activeClient.secondary_color})

MANDATORY INSTRUCTION: Every recommendation, copy snippet, funnel architecture, and creative idea you produce MUST be tailored strictly to this Brand DNA.
`.trim();
  };

  return (
    <ClientContext.Provider
      value={{
        clients,
        activeClient,
        setActiveClient,
        updateClient,
        createClient,
        deleteClient,
        refreshClients,
        isLoading,
        getBrandDNASystemPrompt
      }}
    >
      {children}
    </ClientContext.Provider>
  );
}

export function useClient() {
  const context = useContext(ClientContext);
  if (!context) {
    throw new Error('useClient must be used within a ClientProvider');
  }
  return context;
}
