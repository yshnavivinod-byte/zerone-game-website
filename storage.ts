
import { AppState, Clue, Team, Submission, SubmissionStatus } from '../types';

const STORAGE_KEY = 'zerone_scavenger_hunt_data';

const DEFAULT_STATE: AppState = {
  clues: [
    {
      id: '1',
      text: 'Where electrical currents meet historical records. Find the circuit diagram hidden near the library entrance.',
      locationHint: 'Main Library - Electrical Section',
      order: 1,
      isActive: true
    },
    {
      id: '2',
      text: 'The echo of innovation resonates here. Look for the ZERONE poster in the Seminar Hall.',
      locationHint: 'Block A - Seminar Hall',
      order: 2,
      isActive: false
    }
  ],
  teams: [],
  submissions: []
};

export const loadState = (): AppState => {
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : DEFAULT_STATE;
};

export const saveState = (state: AppState) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
};

export const getLeaderboardData = (state: AppState) => {
  return [...state.teams].sort((a, b) => {
    // Primary sort: Completed clues (descending)
    if (b.currentClueIndex !== a.currentClueIndex) {
      return b.currentClueIndex - a.currentClueIndex;
    }
    // Tie breaker: Earliest start time or finish time (ascending)
    return (a.finishTime || a.startTime) - (b.finishTime || b.startTime);
  });
};
