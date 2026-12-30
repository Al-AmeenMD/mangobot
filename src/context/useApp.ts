import { createContext, useContext } from 'react';
import type { SpeechKey } from '../content/speech';
import type { GameId, ProgressState } from '../lib/progress';
import type { SoundTone, SpeakOutcome } from '../lib/sound';

export interface AppContextValue {
  progress: ProgressState;
  completeLevel: (
    gameId: GameId,
    levelId: number,
    options?: { sparkle?: boolean },
  ) => void;
  unlockAll: () => void;
  resetAll: () => void;
  muted: boolean;
  toggleMute: () => void;
  speak: (
    key: SpeechKey,
    options?: { userInitiated?: boolean },
  ) => Promise<SpeakOutcome>;
  playTone: (tone: SoundTone, options?: { userInitiated?: boolean }) => void;
  stopSound: () => void;
}

export const AppContext = createContext<AppContextValue | null>(null);

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
