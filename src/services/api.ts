import { Word, Contribution, WallState } from '../types';

const API_BASE = '/api';

export class ApiService {
  static async getHealth(): Promise<{ status: string; offlineReady: boolean; uptimeSeconds: number }> {
    const res = await fetch(`${API_BASE}/health`);
    if (!res.ok) throw new Error(`Health check failed: ${res.statusText}`);
    return res.json();
  }

  static async getNetworkInfo(): Promise<{
    localIps: string[];
    primaryIp: string;
    port: string;
    kioskUrl: string;
    wallUrl: string;
  }> {
    try {
      const res = await fetch(`${API_BASE}/network-info`);
      if (res.ok) return await res.json();
    } catch (_) {}
    const hostname = window.location.hostname || 'localhost';
    const port = window.location.port || '5173';
    return {
      localIps: [hostname],
      primaryIp: hostname,
      port,
      kioskUrl: `${window.location.protocol}//${hostname}${port ? `:${port}` : ''}/`,
      wallUrl: `${window.location.protocol}//${hostname}${port ? `:${port}` : ''}/wall`,
    };
  }

  static async getConfig(): Promise<{ projectName: string; maxNameLength: number; minNameLength: number; wallState: WallState }> {
    const res = await fetch(`${API_BASE}/config`);
    if (!res.ok) throw new Error(`Failed to fetch config`);
    return res.json();
  }

  static async getWords(includeAll = false): Promise<Word[]> {
    const res = await fetch(`${API_BASE}/words${includeAll ? '?all=true' : ''}`);
    if (!res.ok) throw new Error(`Failed to load words: ${res.statusText}`);
    const data = await res.json();
    return data.words;
  }

  static async submitContribution(data: {
    visitor_name: string;
    word_id: number;
    idempotency_key: string;
  }): Promise<{ success: boolean; isDuplicate: boolean; contribution: Contribution }> {
    const res = await fetch(`${API_BASE}/contributions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    const json = await res.json();
    if (!res.ok) {
      throw new Error(json.error || 'Gagal mengirim kontribusi');
    }
    return json;
  }

  static async getContributions(params?: {
    limit?: number;
    since_id?: number;
    respect_watermark?: boolean;
    active_only?: boolean;
  }): Promise<{ count: number; wallState: WallState; contributions: Contribution[] }> {
    const query = new URLSearchParams();
    if (params?.limit) query.set('limit', String(params.limit));
    if (params?.since_id) query.set('since_id', String(params.since_id));
    if (params?.respect_watermark !== undefined) query.set('respect_watermark', String(params.respect_watermark));
    if (params?.active_only !== undefined) query.set('active_only', String(params.active_only));

    const res = await fetch(`${API_BASE}/contributions?${query.toString()}`);
    if (!res.ok) throw new Error(`Failed to load contributions`);
    return res.json();
  }

  // Operator Methods
  static async operatorLogin(pin: string): Promise<{ success: boolean }> {
    const res = await fetch(`${API_BASE}/operator/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pin }),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || 'PIN salah');
    return json;
  }

  static async operatorPause(pin: string): Promise<void> {
    const res = await fetch(`${API_BASE}/operator/pause`, {
      method: 'POST',
      headers: { 'x-operator-pin': pin },
    });
    if (!res.ok) throw new Error('Gagal menjeda dinding');
  }

  static async operatorResume(pin: string): Promise<void> {
    const res = await fetch(`${API_BASE}/operator/resume`, {
      method: 'POST',
      headers: { 'x-operator-pin': pin },
    });
    if (!res.ok) throw new Error('Gagal melanjutkan dinding');
  }

  static async operatorClearWall(pin: string): Promise<{ watermarkId: number }> {
    const res = await fetch(`${API_BASE}/operator/clear-wall`, {
      method: 'POST',
      headers: { 'x-operator-pin': pin },
    });
    const json = await res.json();
    if (!res.ok) throw new Error('Gagal membersihkan tampilan dinding');
    return json;
  }

  static async operatorModerate(pin: string, id: number, status: 'approved' | 'hidden'): Promise<Contribution> {
    const res = await fetch(`${API_BASE}/operator/moderate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-operator-pin': pin },
      body: JSON.stringify({ id, status }),
    });
    const json = await res.json();
    if (!res.ok) throw new Error('Gagal memoderasi kontribusi');
    return json.contribution;
  }

  static async operatorToggleWord(pin: string, id: number, enabled: number): Promise<Word> {
    const res = await fetch(`${API_BASE}/operator/words/${id}/toggle`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-operator-pin': pin },
      body: JSON.stringify({ enabled }),
    });
    const json = await res.json();
    if (!res.ok) throw new Error('Gagal mengubah status kata');
    return json.word;
  }

  static async operatorGetStats(pin: string): Promise<any> {
    const res = await fetch(`${API_BASE}/operator/stats`, {
      headers: { 'x-operator-pin': pin },
    });
    if (!res.ok) throw new Error('Gagal mengambil statistik');
    return res.json();
  }

  static async operatorGetLogs(pin: string): Promise<any[]> {
    const res = await fetch(`${API_BASE}/operator/logs`, {
      headers: { 'x-operator-pin': pin },
    });
    const json = await res.json();
    return json.logs || [];
  }

  static async operatorGetBackups(pin: string): Promise<any[]> {
    const res = await fetch(`${API_BASE}/operator/backups`, {
      headers: { 'x-operator-pin': pin },
    });
    const json = await res.json();
    return json.backups || [];
  }

  static async operatorCreateBackup(pin: string): Promise<any> {
    const res = await fetch(`${API_BASE}/operator/backups`, {
      method: 'POST',
      headers: { 'x-operator-pin': pin },
    });
    return res.json();
  }

  static async operatorRestoreBackup(pin: string, filename: string): Promise<any> {
    const res = await fetch(`${API_BASE}/operator/restore`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-operator-pin': pin },
      body: JSON.stringify({ filename }),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || 'Gagal memulihkan database');
    return json;
  }

  static getExportCsvUrl(pin: string): string {
    return `${API_BASE}/operator/export?pin=${encodeURIComponent(pin)}`;
  }
}
