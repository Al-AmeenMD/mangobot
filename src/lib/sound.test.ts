import { describe, expect, it, vi } from 'vitest';
import { getAudioPath, SPEECH } from '../content/speech';
import {
  createSoundController,
  MUTE_STORAGE_KEY,
  type AudioElementLike,
  type SpeechSynthesisLike,
} from './sound';
import type { StorageLike } from './storage';

function createMemoryStorage(): StorageLike {
  const data = new Map<string, string>();
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      data.set(key, value);
    },
    removeItem: (key) => {
      data.delete(key);
    },
  };
}

function createBlockedStorage(): StorageLike {
  return {
    getItem: () => {
      throw new Error('Blocked');
    },
    setItem: () => {
      throw new Error('Blocked');
    },
    removeItem: () => {
      throw new Error('Blocked');
    },
  };
}

describe('sound controller', () => {
  it('does not play before first user interaction, then plays recorded mp3 first', async () => {
    const requestedSrcs: string[] = [];
    const playSpy = vi.fn().mockResolvedValue(undefined);
    const pauseSpy = vi.fn();

    const controller = createSoundController({
      storage: createMemoryStorage(),
      createAudio: (src): AudioElementLike => {
        requestedSrcs.push(src);
        return { play: playSpy, pause: pauseSpy, currentTime: 0 };
      },
      getSpeechSynthesis: () => null,
    });

    // Before first tap: locked
    expect(await controller.speak('home-welcome')).toBe('locked');
    expect(playSpy).not.toHaveBeenCalled();

    // User tap unlocks and plays recorded audio first
    const outcome = await controller.speak('home-welcome', {
      userInitiated: true,
    });
    expect(outcome).toBe('audio');
    expect(requestedSrcs).toEqual([getAudioPath('home-welcome')]);
    expect(playSpy).toHaveBeenCalledTimes(1);
  });

  it('falls back to speechSynthesis when the recorded mp3 is missing or fails', async () => {
    const spokenTexts: string[] = [];
    const synth: SpeechSynthesisLike = {
      cancel: vi.fn(),
      speak: vi.fn((utterance) => {
        spokenTexts.push(utterance.text);
      }),
    };

    const controller = createSoundController({
      storage: createMemoryStorage(),
      createAudio: () => ({
        play: () => Promise.reject(new Error('404 Not Found')),
        pause: vi.fn(),
        currentTime: 0,
      }),
      getSpeechSynthesis: () => synth,
      createUtterance: (text) => ({ text }) as SpeechSynthesisUtterance,
    });

    controller.unlock();
    const outcome = await controller.speak('robot-path-intro');

    expect(outcome).toBe('speech');
    expect(spokenTexts).toEqual([SPEECH['robot-path-intro']]);
  });

  it('continues silently without error when audio, speechSynthesis, and storage are all unavailable', async () => {
    const controller = createSoundController({
      storage: createBlockedStorage(),
      createAudio: () => {
        throw new Error('Audio unavailable');
      },
      getSpeechSynthesis: () => null,
      createUtterance: () => null,
      playToneImpl: () => {
        throw new Error('AudioContext unavailable');
      },
    });

    controller.unlock();
    await expect(controller.speak('home-welcome')).resolves.toBe('silent');
    expect(() => controller.playTone('red')).not.toThrow();

    // Toggling mute still works in memory when storage throws
    expect(controller.isMuted()).toBe(false);
    expect(controller.toggleMute()).toBe(true);
    expect(controller.isMuted()).toBe(true);
    await expect(controller.speak('home-welcome')).resolves.toBe('muted');
  });

  it('remembers mute state across sessions when storage is available', async () => {
    const storage = createMemoryStorage();
    const first = createSoundController({ storage });
    first.toggleMute();
    expect(storage.getItem(MUTE_STORAGE_KEY)).toBe('true');

    const second = createSoundController({ storage });
    expect(second.isMuted()).toBe(true);

    second.unlock();
    expect(await second.speak('home-welcome')).toBe('muted');
  });

  it('continues silently if speechSynthesis.speak throws', async () => {
    const brokenSynth: SpeechSynthesisLike = {
      cancel: () => {
        throw new Error('cancel failed');
      },
      speak: () => {
        throw new Error('speak failed');
      },
    };

    const controller = createSoundController({
      storage: null,
      createAudio: () => null,
      getSpeechSynthesis: () => brokenSynth,
      createUtterance: (text) => ({ text }) as SpeechSynthesisUtterance,
    });

    controller.unlock();
    await expect(controller.speak('pattern-party-next')).resolves.toBe(
      'silent',
    );
  });
});
