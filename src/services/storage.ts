import type { StateStorage } from 'zustand/middleware';

// Safe localStorage wrapper. Falls back to in-memory if localStorage is unavailable.
const memory = new Map<string, string>();

function getLocalStorage(): Storage | null {
  try {
    if (typeof window === 'undefined') return null;
    const k = '__ff_test__';
    window.localStorage.setItem(k, '1');
    window.localStorage.removeItem(k);
    return window.localStorage;
  } catch {
    return null;
  }
}

const ls = getLocalStorage();

export const safeStorage: StateStorage = {
  getItem: (name) => {
    try {
      if (ls) return ls.getItem(name);
      return memory.get(name) ?? null;
    } catch {
      return memory.get(name) ?? null;
    }
  },
  setItem: (name, value) => {
    try {
      if (ls) {
        ls.setItem(name, value);
        return;
      }
      memory.set(name, value);
    } catch {
      // quota or access error - fall back to memory so the app keeps working
      memory.set(name, value);
    }
  },
  removeItem: (name) => {
    try {
      if (ls) ls.removeItem(name);
      memory.delete(name);
    } catch {
      memory.delete(name);
    }
  },
};

export function storageGet<T>(key: string, fallback: T): T {
  try {
    const raw = ls ? ls.getItem(key) : (memory.get(key) ?? null);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}
