// src/app/api/organizations/[orgId]/personal-tasks/[taskId]/route.ts
import { NextResponse } from 'next/server';
import { getNestApiUrl, getBffAuthHeader, getBffOrgHeaders } from '@/lib/api/serverUtils';

export async function PATCH(
  request: Request,
  context: { params: Promise<{ orgId: string; taskId: string }> },
) {
  const NEST_API_URL = getNestApiUrl();
  const { orgId, taskId } = await context.params;
  const authorization = await getBffAuthHeader(request);
  const { orgId: orgIdHeader, orgRole } = getBffOrgHeaders(request);

  try {
    const body = await request.json();

    const nestResponse = await fetch(
      `${NEST_API_URL}/organizations/${orgId}/personal-tasks/${taskId}`,
      {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...(authorization && { Authorization: authorization }),
          'x-org-id': orgIdHeader || orgId,
          ...(orgRole && { 'x-org-role': orgRole }),
        },
        body: JSON.stringify(body),
      },
    );

    const data = await nestResponse.json().catch(() => ({}));

    if (!nestResponse.ok) {
      return NextResponse.json(
        { error: data.message || data.error || 'Falha ao atualizar tarefa' },
        { status: nestResponse.status },
      );
    }

    return NextResponse.json(data, { status: nestResponse.status });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Payload inválido' },
      { status: 400 },
    );
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ orgId: string; taskId: string }> },
) {
  const NEST_API_URL = getNestApiUrl();
  const { orgId, taskId } = await context.params;
  const authorization = await getBffAuthHeader(request);
  const { orgId: orgIdHeader, orgRole } = getBffOrgHeaders(request);

  try {
    const nestResponse = await fetch(
      `${NEST_API_URL}/organizations/${orgId}/personal-tasks/${taskId}`,
      {
        method: 'DELETE',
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
        { error: data.message || data.error || 'Falha ao excluir tarefa' },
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
