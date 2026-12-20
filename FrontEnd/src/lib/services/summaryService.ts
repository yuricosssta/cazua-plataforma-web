//src/lib/services/summaryService.ts
import { getAuthHeaders } from '@/lib/api/fetchBff';

// Helper to get org headers from Redux store (async import to avoid circular deps)
async function getOrgHeaders(): Promise<Record<string, string>> {
  if (typeof window === 'undefined') return {};
  try {
    const { store } = await import('@/lib/redux/store');
    const state = store.getState();
    const currentOrg = state.organizations?.currentOrganization;
    if (currentOrg && currentOrg.organizationId) {
      const orgId = typeof currentOrg.organizationId === 'string'
        ? currentOrg.organizationId
        : currentOrg.organizationId._id || currentOrg.organizationId.id;
      if (!orgId) return {};
      return {
        'x-org-id': orgId,
        'x-org-role': currentOrg.role,
      };
    }
  } catch {}
  return {};
}

export const summaryService = {
  async summarizeText(text: string): Promise<string> {
    try {
      const orgHeaders = await getOrgHeaders();
      const response = await fetch('/api/summary/text', {
        method: 'POST',
        headers: { ...getAuthHeaders(), ...orgHeaders, 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.message || 'Não foi possível organizar o texto.');
      }

      return response.text();
    } catch (error: any) {
      throw new Error(error.message || 'Não foi possível organizar o texto. Entre em contato com o suporte se persistir.');
    }
  },
};
