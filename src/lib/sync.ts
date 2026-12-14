import { ALL_CASES } from '../data/case01';
import {
  loadCaseProgress,
  loadProfile,
  saveCaseProgress,
  saveProfile,
} from './storage';
import type { CaseProgress, PlayerProfile } from '../types/case';

const SYNC_PREFIX = 'HSD1.';

export interface SyncPayload {
  version: 1;
  exportedAt: string;
  profile: PlayerProfile;
  progressByCase: Record<string, CaseProgress>;
}

export function buildSyncPayload(): SyncPayload {
  const progressByCase: Record<string, CaseProgress> = {};
  for (const c of ALL_CASES) {
    progressByCase[c.id] = loadCaseProgress(c.id);
  }
  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    profile: loadProfile(),
    progressByCase,
  };
}

function toBase64Utf8(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function fromBase64Utf8(base64: string): string {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

export function exportSyncCode(): string {
  const json = JSON.stringify(buildSyncPayload());
  return `${SYNC_PREFIX}${toBase64Utf8(json)}`;
}

export function parseAndApplySyncCode(raw: string): {
  ok: boolean;
  error?: string;
  profile?: PlayerProfile;
} {
  try {
    const trimmed = raw.trim();
    const json = trimmed.startsWith(SYNC_PREFIX)
      ? fromBase64Utf8(trimmed.slice(SYNC_PREFIX.length))
      : trimmed;

    const parsed = JSON.parse(json) as Partial<SyncPayload>;
    if (!parsed || typeof parsed !== 'object' || !parsed.profile) {
      return { ok: false, error: 'Mã không hợp lệ hoặc thiếu dữ liệu hồ sơ.' };
    }

    const p = parsed.profile;
    const restoredProfile: PlayerProfile = {
      name: typeof p.name === 'string' ? p.name.slice(0, 22) : '',
      voice:
        p.voice === 'male' || p.voice === 'female' || p.voice === 'off'
          ? p.voice
          : 'male',
      reputation: typeof p.reputation === 'number' ? p.reputation : 0,
      solvedCaseIds: Array.isArray(p.solvedCaseIds) ? p.solvedCaseIds : [],
      achievements: typeof p.achievements === 'number' ? p.achievements : 0,
    };

    saveProfile(restoredProfile);

    if (parsed.progressByCase && typeof parsed.progressByCase === 'object') {
      for (const [caseId, progress] of Object.entries(parsed.progressByCase)) {
        if (progress && typeof progress === 'object') {
          saveCaseProgress(caseId, progress);
        }
      }
    }

    return { ok: true, profile: restoredProfile };
  } catch {
    return { ok: false, error: 'Không thể giải mã. Hãy kiểm tra lại mã chuyển máy hoặc file JSON.' };
  }
}

export function downloadSyncBackup(): void {
  const payload = JSON.stringify(buildSyncPayload(), null, 2);
  const blob = new Blob([payload], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `ho-so-dem-backup-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
