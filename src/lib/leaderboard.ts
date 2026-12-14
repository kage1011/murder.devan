import { getRankForReputation } from '../data/ranks';
import type { PlayerProfile } from '../types/case';

export interface LeaderboardEntry {
  id: string;
  name: string;
  reputation: number;
  solvedCount: number;
  achievements: number;
  rankTitle: string;
  isCurrentUser?: boolean;
}

const FEEDBACK_KEY = 'ho_so_dem_feedback_v1';

export interface FeedbackItem {
  id: string;
  rating: number;
  comment: string;
  author: string;
  createdAt: string;
}

const SAMPLE_ENTRIES: Omit<LeaderboardEntry, 'rankTitle'>[] = [
  { id: 'npc-1', name: 'Minh Quân', reputation: 160, solvedCount: 1, achievements: 1 },
  { id: 'npc-2', name: 'Lan Anh', reputation: 145, solvedCount: 1, achievements: 1 },
  { id: 'npc-3', name: 'Hoàng Nam', reputation: 130, solvedCount: 1, achievements: 1 },
  { id: 'npc-4', name: 'Thảo Vy', reputation: 115, solvedCount: 1, achievements: 1 },
  { id: 'npc-5', name: 'Gia Huy', reputation: 95, solvedCount: 1, achievements: 1 },
];

export function buildLeaderboard(profile: PlayerProfile): LeaderboardEntry[] {
  const entries: LeaderboardEntry[] = SAMPLE_ENTRIES.map((e) => ({
    ...e,
    rankTitle: getRankForReputation(e.reputation).name,
  }));

  const currentName = profile.name.trim() || 'Bạn (Ẩn danh)';
  entries.push({
    id: 'current-user',
    name: currentName,
    reputation: profile.reputation,
    solvedCount: profile.solvedCaseIds.length,
    achievements: profile.achievements,
    rankTitle: getRankForReputation(profile.reputation).name,
    isCurrentUser: true,
  });

  return entries.sort((a, b) => {
    if (b.reputation !== a.reputation) return b.reputation - a.reputation;
    return b.solvedCount - a.solvedCount;
  });
}

export function loadFeedback(): FeedbackItem[] {
  try {
    const raw = localStorage.getItem(FEEDBACK_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as FeedbackItem[]) : [];
  } catch {
    return [];
  }
}

export function saveFeedback(item: Omit<FeedbackItem, 'id' | 'createdAt'>): FeedbackItem[] {
  const next: FeedbackItem[] = [
    {
      ...item,
      id: `fb-${Date.now()}`,
      createdAt: new Date().toISOString(),
    },
    ...loadFeedback(),
  ];
  try {
    localStorage.setItem(FEEDBACK_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage errors
  }
  return next;
}
