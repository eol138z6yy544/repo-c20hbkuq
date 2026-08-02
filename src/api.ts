// ============================================================
// Backend API client for save/load worlds
// ============================================================

import type { Vec3, BlockType } from './types';

const API_BASE = '/api';

export interface WorldPayload {
  name: string;
  blocks: Record<string, BlockType>;
  player: Vec3;
  tasks: unknown[];
}

export interface WorldMeta {
  id: number;
  name: string;
  created_at: string;
  updated_at: string;
}

export async function listWorlds(): Promise<WorldMeta[]> {
  const res = await fetch(`${API_BASE}/worlds`);
  if (!res.ok) throw new Error('Failed to list worlds');
  return res.json();
}

export async function getWorld(id: number): Promise<WorldPayload & { id: number }> {
  const res = await fetch(`${API_BASE}/worlds/${id}`);
  if (!res.ok) throw new Error('Failed to load world');
  return res.json();
}

export async function createWorld(payload: WorldPayload): Promise<WorldMeta> {
  const res = await fetch(`${API_BASE}/worlds`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error('Failed to save world');
  return res.json();
}

export async function updateWorld(id: number, payload: WorldPayload): Promise<WorldMeta> {
  const res = await fetch(`${API_BASE}/worlds/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error('Failed to update world');
  return res.json();
}

export async function deleteWorld(id: number): Promise<void> {
  const res = await fetch(`${API_BASE}/worlds/${id}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('Failed to delete world');
}
