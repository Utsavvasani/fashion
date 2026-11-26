"use client";

import { useSyncExternalStore, useCallback } from "react";

const memoryCache = new Map<string, { raw: string | null; value: unknown }>();
const STORAGE_EVENT = "aza-storage-update";

export function useLocalStorage<T>(
  key: string,
  defaultValue: T
): [T, (next: T | ((prev: T) => T)) => void] {
  const subscribe = useCallback(
    (onStoreChange: () => void) => {
      const handler = (e: Event) => {
        if (e instanceof CustomEvent && e.detail?.key && e.detail.key !== key) {
          return;
        }
        onStoreChange();
      };
      window.addEventListener("storage", handler);
      window.addEventListener(STORAGE_EVENT, handler);
      return () => {
        window.removeEventListener("storage", handler);
        window.removeEventListener(STORAGE_EVENT, handler);
      };
    },
    [key]
  );

  const getSnapshot = useCallback((): T => {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw === null) return defaultValue;

      const cached = memoryCache.get(key);
      if (cached && cached.raw === raw) {
        return cached.value as T;
      }

      const parsed = JSON.parse(raw) as T;
      memoryCache.set(key, { raw, value: parsed });
      return parsed;
    } catch {
      return defaultValue;
    }
  }, [key, defaultValue]);

  const getServerSnapshot = useCallback((): T => defaultValue, [defaultValue]);

  const value = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const setValue = useCallback(
    (next: T | ((prev: T) => T)) => {
      try {
        const current = getSnapshot();
        const resolved =
          typeof next === "function" ? (next as (prev: T) => T)(current) : next;
        const raw = JSON.stringify(resolved);
        window.localStorage.setItem(key, raw);
        memoryCache.set(key, { raw, value: resolved });
        window.dispatchEvent(
          new CustomEvent(STORAGE_EVENT, { detail: { key } })
        );
      } catch {
        // Ignore storage errors
      }
    },
    [key, getSnapshot]
  );

  return [value, setValue];
}
