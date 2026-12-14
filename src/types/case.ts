export type DocumentKind = 'report' | 'testimony' | 'receipt' | 'chat' | 'note' | 'photo';

export interface Suspect {
  id: string;
  name: string;
  role: string;
  age: number;
  relation: string;
  alibiSummary: string;
  trait: string;
  avatarInitials: string;
  accentColor: string;
}

export interface ChatMessage {
  sender: string;
  time: string;
  text: string;
  isSelf?: boolean;
}

export interface DocumentItem {
  id: string;
  code: string;
  title: string;
  kind: DocumentKind;
  timestamp: string;
  source: string;
  summary: string;
  body: string[];
  clues: string[];
  messages?: ChatMessage[];
  audioUrl?: string;
  suspectIds: string[];
}

export interface EvidenceLinkRule {
  id: string;
  fromDocId: string;
  toDocId: string;
  explanation: string;
}

export interface VerdictQuestion {
  id: string;
  prompt: string;
  options: { id: string; label: string }[];
  correctOptionId: string;
  explanation: string;
  hints: string[];
}

export interface CaseFile {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  location: string;
  dateLabel: string;
  difficulty: 1 | 2 | 3 | 4 | 5;
  estimatedMinutes: number;
  status: 'open' | 'locked';
  sceneImage?: string;
  hook: string;
  victimSummary: string;
  suspects: Suspect[];
  documents: DocumentItem[];
  contradictions: EvidenceLinkRule[];
  questions: VerdictQuestion[];
}

export type VoicePreference = 'male' | 'female' | 'off';

export interface BoardLink {
  id: string;
  fromDocId: string;
  toDocId: string;
  contradictionId?: string;
}

export interface CardPosition {
  x: number;
  y: number;
}

export interface CaseProgress {
  readDocIds: string[];
  pinnedDocIds: string[];
  collectedClues: string[];
  links: BoardLink[];
  discoveredContradictionIds: string[];
  cardPositions: Record<string, CardPosition>;
  answers: Record<string, string>;
  hintsRevealed: Record<string, number>;
  submitted: boolean;
  lastScore: number | null;
}

export interface PlayerProfile {
  name: string;
  voice: VoicePreference;
  reputation: number;
  solvedCaseIds: string[];
  achievements: number;
}
