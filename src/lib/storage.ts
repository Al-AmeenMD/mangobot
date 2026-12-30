export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

function getDefaultStorage(): StorageLike | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

export function safeGetItem(
  key: string,
  storage?: StorageLike | null,
): string | null {
  try {
    const target = storage === undefined ? getDefaultStorage() : storage;
    if (!target) return null;
    return target.getItem(key);
  } catch {
    return null;
  }
}

export function safeSetItem(
  key: string,
  value: string,
  storage?: StorageLike | null,
): boolean {
  try {
    const target = storage === undefined ? getDefaultStorage() : storage;
    if (!target) return false;
    target.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

export function safeRemoveItem(
  key: string,
  storage?: StorageLike | null,
): boolean {
  try {
    const target = storage === undefined ? getDefaultStorage() : storage;
    if (!target) return false;
    target.removeItem(key);
    return true;
  } catch {
    return false;
  }
}
