// src/app/api/organizations/[orgId]/personal-tasks/[taskId]/restore/route.ts
import { NextResponse } from 'next/server';
import { getNestApiUrl, getBffAuthHeader, getBffOrgHeaders } from '@/lib/api/serverUtils';

export async function POST(
  request: Request,
  context: { params: Promise<{ orgId: string; taskId: string }> },
) {
  const NEST_API_URL = getNestApiUrl();
  const { orgId, taskId } = await context.params;
  const authorization = await getBffAuthHeader(request);
  const { orgId: orgIdHeader, orgRole } = getBffOrgHeaders(request);

  try {
    const nestResponse = await fetch(
      `${NEST_API_URL}/organizations/${orgId}/personal-tasks/${taskId}/restore`,
      {
        method: 'POST',
        headers: {
          ...(authorization && { Authorization: authorization }),
          'x-org-id': orgIdHeader || orgId,
          ...(orgRole && { 'x-org-role': orgRole }),
        },
      },
    );

    const data = await nestResponse.json().catch(() => ({}));

    if (!nestResponse.ok) {
      return NextResponse.json(
        { error: data.message || data.error || 'Falha ao restaurar tarefa' },
        { status: nestResponse.status },
      );
    }

    return NextResponse.json(data, { status: nestResponse.status });
  } catch {
    return NextResponse.json(
      { error: 'Erro de comunicação com o back-end' },
      { status: 500 },
    );
  }
}
