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
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || 'Failed to delete sandbox');
  }
}

export async function startSandbox(id: string): Promise<void> {
  const res = await fetch(`/api/sandboxes/${id}/start`, { method: 'POST' });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || 'Failed to start sandbox');
  }
}

export async function executeCode(id: string, code: string): Promise<{ output: string; exitCode: number }> {
  const res = await fetch(`/api/sandboxes/${id}/execute`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code }),
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || 'Failed to execute code');
  }
  return res.json();
}

// Agent API functions

export interface AgentSetupResponse {
  success: boolean;
  status: 'running' | 'starting';
  previewUrl: string;
  message: string;
}

export interface AgentStatusResponse {
  status: 'running' | 'not_installed' | 'sandbox_not_running';
  previewUrl: string | null;
  message: string;
}

export interface AgentMessageResponse {
  response: string;
  raw?: any;
}

export async function setupAgent(sandboxId: string): Promise<AgentSetupResponse> {
  const res = await fetch('/api/agent', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'setup', sandboxId }),
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || 'Failed to setup agent');
  }
  return res.json();
}

export async function getAgentStatus(sandboxId: string): Promise<AgentStatusResponse> {
  const res = await fetch('/api/agent', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'status', sandboxId }),
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || 'Failed to get agent status');
  }
  return res.json();
}

export async function sendAgentMessage(sandboxId: string, message: string): Promise<AgentMessageResponse> {
  const res = await fetch('/api/agent', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'message', sandboxId, message }),
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || 'Failed to send message to agent');
  }
  return res.json();
}
