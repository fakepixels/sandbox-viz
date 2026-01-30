// API client for sandbox operations

export interface Sandbox {
  id: string;
  name: string;
  status: 'running' | 'paused' | 'stopped' | 'starting' | 'error';
  createdAt?: string;
  cpu?: number;
  memory?: number;
}

export async function listSandboxes(): Promise<Sandbox[]> {
  const res = await fetch('/api/sandboxes');
  if (!res.ok) throw new Error('Failed to list sandboxes');
  const data = await res.json();
  return data.sandboxes;
}

export async function createSandbox(): Promise<Sandbox> {
  const res = await fetch('/api/sandboxes', { method: 'POST' });
  if (!res.ok) throw new Error('Failed to create sandbox');
  const data = await res.json();
  return data.sandbox;
}

export async function deleteSandbox(id: string): Promise<void> {
  const res = await fetch(`/api/sandboxes/${id}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('Failed to delete sandbox');
}

export async function executeCode(id: string, code: string): Promise<{ output: string; exitCode: number }> {
  const res = await fetch(`/api/sandboxes/${id}/execute`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code }),
  });
  if (!res.ok) throw new Error('Failed to execute code');
  return res.json();
}
