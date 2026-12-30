import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type { SpeechKey } from '../content/speech';
import {
  loadProgress,
  markLevelCompleted,
  resetProgress,
  saveProgress,
  unlockAllLevels,
  type GameId,
  type ProgressState,
} from '../lib/progress';
import {
  createSoundController,
  type SoundController,
  type SoundTone,
  type SpeakOutcome,
} from '../lib/sound';
import { AppContext, type AppContextValue } from './useApp';

export function AppProvider({ children }: { children: ReactNode }) {
  const soundRef = useRef<SoundController | null>(null);
  if (!soundRef.current) {
    soundRef.current = createSoundController();
  }

  const [progress, setProgress] = useState<ProgressState>(() => loadProgress());
  const [muted, setMuted] = useState<boolean>(() =>
    soundRef.current ? soundRef.current.isMuted() : false,
  );

  // Unlock sound after the child's very first tap or key press anywhere in the app.
  useEffect(() => {
    const unlockOnce = () => {
      soundRef.current?.unlock();
    };
    window.addEventListener('pointerdown', unlockOnce, { once: true });
    window.addEventListener('keydown', unlockOnce, { once: true });
    return () => {
      window.removeEventListener('pointerdown', unlockOnce);
      window.removeEventListener('keydown', unlockOnce);
    };
  }, []);

  const completeLevel = useCallback(
    (gameId: GameId, levelId: number, options?: { sparkle?: boolean }) => {
      setProgress((prev) => {
        const next = markLevelCompleted(prev, gameId, levelId, options);
        saveProgress(next);
        return next;
      });
    },
    [],
  );

  const unlockAll = useCallback(() => {
    setProgress((prev) => {
      const next = unlockAllLevels(prev);
      saveProgress(next);
      return next;
    });
  }, []);

  const resetAll = useCallback(() => {
    const next = resetProgress();
    saveProgress(next);
    setProgress(next);
  }, []);

  const toggleMute = useCallback(() => {
    if (!soundRef.current) return;
    soundRef.current.unlock();
    const nextMuted = soundRef.current.toggleMute();
    setMuted(nextMuted);
  }, []);

  const speak = useCallback(
    (key: SpeechKey, options?: { userInitiated?: boolean }) => {
      if (!soundRef.current) return Promise.resolve<SpeakOutcome>('silent');
      return soundRef.current.speak(key, options);
    },
    [],
  );

  const playTone = useCallback(
    (tone: SoundTone, options?: { userInitiated?: boolean }) => {
      soundRef.current?.playTone(tone, options);
    },
    [],
  );

  const stopSound = useCallback(() => {
    soundRef.current?.stop();
  }, []);

  const value = useMemo<AppContextValue>(
    () => ({
      progress,
      completeLevel,
      unlockAll,
      resetAll,
      muted,
      toggleMute,
      speak,
      playTone,
      stopSound,
    }),
    [
      progress,
      completeLevel,
      unlockAll,
      resetAll,
      muted,
      toggleMute,
      speak,
      playTone,
      stopSound,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
