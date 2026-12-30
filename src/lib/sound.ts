import { getAudioPath, SPEECH, type SpeechKey } from '../content/speech';
import { safeGetItem, safeSetItem, type StorageLike } from './storage';

export const MUTE_STORAGE_KEY = 'mangobot:muted:v1';

export type SoundTone = 'red' | 'blue' | 'star' | 'green' | 'bump' | 'win';

export type SpeakOutcome = 'audio' | 'speech' | 'silent' | 'muted' | 'locked';

export interface AudioElementLike {
  play(): Promise<void> | void;
  pause(): void;
  currentTime: number;
}

export interface SpeechSynthesisLike {
  speak(utterance: SpeechSynthesisUtterance): void;
  cancel(): void;
}

export interface SoundDependencies {
  storage?: StorageLike | null;
  createAudio?: (src: string) => AudioElementLike | null;
  getSpeechSynthesis?: () => SpeechSynthesisLike | null;
  createUtterance?: (text: string) => SpeechSynthesisUtterance | null;
  playToneImpl?: (tone: SoundTone) => void;
}

export interface SoundController {
  isMuted(): boolean;
  setMuted(muted: boolean): void;
  toggleMute(): boolean;
  isUnlocked(): boolean;
  unlock(): void;
  stop(): void;
  speak(key: SpeechKey, options?: { userInitiated?: boolean }): Promise<SpeakOutcome>;
  playTone(tone: SoundTone, options?: { userInitiated?: boolean }): void;
}

const TONE_FREQUENCIES: Record<SoundTone, number[]> = {
  red: [261.63], // C4
  blue: [329.63], // E4
  star: [392.0], // G4
  green: [523.25], // C5
  bump: [196.0, 164.81], // gentle low two-note boop
  win: [392.0, 523.25, 659.25], // cheerful triad
};

function defaultCreateAudio(src: string): AudioElementLike | null {
  try {
    if (typeof Audio === 'undefined') return null;
    const audio = new Audio(src);
    audio.preload = 'none';
    return audio;
  } catch {
    return null;
  }
}

function defaultGetSpeechSynthesis(): SpeechSynthesisLike | null {
  try {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window && window.speechSynthesis) {
      return window.speechSynthesis;
    }
  } catch {
    return null;
  }
  return null;
}

function defaultCreateUtterance(text: string): SpeechSynthesisUtterance | null {
  try {
    if (typeof SpeechSynthesisUtterance === 'undefined') return null;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-GB';
    utterance.rate = 0.92;
    utterance.pitch = 1.05;
    return utterance;
  } catch {
    return null;
  }
}

let sharedAudioContext: AudioContext | null = null;

function defaultPlayTone(tone: SoundTone): void {
  try {
    if (typeof window === 'undefined') return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    if (!sharedAudioContext) {
      sharedAudioContext = new AudioCtx();
    }
    if (sharedAudioContext.state === 'suspended') {
      void sharedAudioContext.resume().catch(() => undefined);
    }

    const notes = TONE_FREQUENCIES[tone];
    const now = sharedAudioContext.currentTime;
    const noteLength = tone === 'win' ? 0.14 : 0.16;

    notes.forEach((freq, index) => {
      if (!sharedAudioContext) return;
      const osc = sharedAudioContext.createOscillator();
      const gain = sharedAudioContext.createGain();
      const start = now + index * (noteLength * 0.85);
      const end = start + noteLength;

      osc.type = tone === 'bump' ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(0.18, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, end);

      osc.connect(gain);
      gain.connect(sharedAudioContext.destination);

      osc.start(start);
      osc.stop(end + 0.02);
    });
  } catch {
    // Continue silently if Web Audio is unavailable or blocked.
  }
}

export function createSoundController(
  deps: SoundDependencies = {},
): SoundController {
  const storage = deps.storage;
  const createAudio = deps.createAudio ?? defaultCreateAudio;
  const getSpeechSynthesis =
    deps.getSpeechSynthesis ?? defaultGetSpeechSynthesis;
  const createUtterance = deps.createUtterance ?? defaultCreateUtterance;
  const playToneImpl = deps.playToneImpl ?? defaultPlayTone;

  let muted = safeGetItem(MUTE_STORAGE_KEY, storage) === 'true';
  let unlocked = false;
  let activeAudio: AudioElementLike | null = null;
  const missingAudioKeys = new Set<SpeechKey>();

  function stop(): void {
    try {
      if (activeAudio) {
        activeAudio.pause();
        activeAudio.currentTime = 0;
        activeAudio = null;
      }
    } catch {
      activeAudio = null;
    }

    try {
      const synth = getSpeechSynthesis();
      synth?.cancel();
    } catch {
      // Ignore speech cancellation failures.
    }
  }

  function setMuted(nextMuted: boolean): void {
    muted = nextMuted;
    safeSetItem(MUTE_STORAGE_KEY, String(nextMuted), storage);
    if (nextMuted) {
      stop();
    }
  }

  function toggleMute(): boolean {
    setMuted(!muted);
    return muted;
  }

  function unlock(): void {
    unlocked = true;
  }

  async function tryRecordedAudio(key: SpeechKey): Promise<boolean> {
    if (missingAudioKeys.has(key)) return false;

    try {
      const audio = createAudio(getAudioPath(key));
      if (!audio) {
        missingAudioKeys.add(key);
        return false;
      }
      activeAudio = audio;
      await Promise.resolve(audio.play());
      return true;
    } catch {
      activeAudio = null;
      missingAudioKeys.add(key);
      return false;
    }
  }

  function trySpeechSynthesis(text: string): boolean {
    try {
      const synth = getSpeechSynthesis();
      if (!synth) return false;
      const utterance = createUtterance(text);
      if (!utterance) return false;
      synth.cancel();
      synth.speak(utterance);
      return true;
    } catch {
      return false;
    }
  }

  async function speak(
    key: SpeechKey,
    options?: { userInitiated?: boolean },
  ): Promise<SpeakOutcome> {
    if (options?.userInitiated) {
      unlocked = true;
    }
    if (!unlocked) {
      return 'locked';
    }
    if (muted) {
      return 'muted';
    }

    stop();

    const playedRecording = await tryRecordedAudio(key);
    if (playedRecording) {
      return 'audio';
    }

    const spokeText = trySpeechSynthesis(SPEECH[key]);
    if (spokeText) {
      return 'speech';
    }

    return 'silent';
  }

  function playTone(
    tone: SoundTone,
    options?: { userInitiated?: boolean },
  ): void {
    if (options?.userInitiated) {
      unlocked = true;
    }
    if (!unlocked || muted) return;
    try {
      playToneImpl(tone);
    } catch {
      // Continue silently.
    }
  }

  return {
    isMuted: () => muted,
    setMuted,
    toggleMute,
    isUnlocked: () => unlocked,
    unlock,
    stop,
    speak,
    playTone,
  };
}
