import type { CaseProgress, PlayerProfile } from '../types/case';

const PROFILE_KEY = 'ho_so_dem_profile_v1';
const PROGRESS_PREFIX = 'ho_so_dem_progress_v1_';

const DEFAULT_PROFILE: PlayerProfile = {
  name: '',
  voice: 'male',
  reputation: 0,
  solvedCaseIds: [],
  achievements: 0,
};

export function createEmptyProgress(): CaseProgress {
  return {
    readDocIds: [],
    pinnedDocIds: [],
    collectedClues: [],
    links: [],
    discoveredContradictionIds: [],
    cardPositions: {},
    answers: {},
    hintsRevealed: {},
    submitted: false,
    lastScore: null,
  };
}

export function loadProfile(): PlayerProfile {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (!raw) return DEFAULT_PROFILE;
    const parsed = JSON.parse(raw) as Partial<PlayerProfile>;
    return {
      name: typeof parsed.name === 'string' ? parsed.name : '',
      voice:
        parsed.voice === 'male' || parsed.voice === 'female' || parsed.voice === 'off'
          ? parsed.voice
          : 'male',
      reputation: typeof parsed.reputation === 'number' ? parsed.reputation : 0,
      solvedCaseIds: Array.isArray(parsed.solvedCaseIds) ? parsed.solvedCaseIds : [],
      achievements: typeof parsed.achievements === 'number' ? parsed.achievements : 0,
    };
  } catch {
    return DEFAULT_PROFILE;
  }
}

export function saveProfile(profile: PlayerProfile): void {
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore storage quota errors in private mode
  }
}

export function loadCaseProgress(caseId: string): CaseProgress {
  try {
    const raw = localStorage.getItem(`${PROGRESS_PREFIX}${caseId}`);
    if (!raw) return createEmptyProgress();
    const parsed = JSON.parse(raw) as Partial<CaseProgress>;
    return {
      ...createEmptyProgress(),
      ...parsed,
    };
  } catch {
    return createEmptyProgress();
  }
}

export function saveCaseProgress(caseId: string, progress: CaseProgress): void {
  try {
    localStorage.setItem(`${PROGRESS_PREFIX}${caseId}`, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors in private mode
  }
}
