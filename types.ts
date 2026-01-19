
export enum UserRole {
  ADMIN = 'ADMIN',
  PLAYER = 'PLAYER',
  GUEST = 'GUEST'
}

export enum SubmissionStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED'
}

export interface Clue {
  id: string;
  text: string;
  locationHint: string;
  order: number;
  isActive: boolean;
}

export interface Submission {
  id: string;
  teamId: string;
  clueId: string;
  imageUrl: string;
  timestamp: number;
  status: SubmissionStatus;
  adminComment?: string;
}

export interface Team {
  id: string;
  name: string;
  members: string[];
  currentClueIndex: number; // Index in the global clues array
  startTime: number;
  finishTime?: number;
}

export interface AppState {
  clues: Clue[];
  teams: Team[];
  submissions: Submission[];
}
