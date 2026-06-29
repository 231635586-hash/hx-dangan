/**
 * useFormState Hook（M2 引擎层 · 草稿持久化）
 *
 * 自动写入 localStorage，恢复时回填
 * v1.0.8 支持 key 前缀（如 'onboarding_draft_<token>' 或 'profile_edit_<personId>'）
 */

import { useEffect, useState } from 'react';

const STORAGE_PREFIX = 'hx_form_state_';

export interface FormStateHookResult<T> {
  values: T;
  setValues: (values: T) => void;
  reset: () => void;
  isDirty: boolean;
  lastSavedAt: string | null;
}

export function useFormState<T extends Record<string, unknown>>(
  storageKey: string,
  initialValues: T
): FormStateHookResult<T> {
  const fullKey = `${STORAGE_PREFIX}${storageKey}`;
  const [values, setValuesState] = useState<T>(initialValues);
  const [isDirty, setIsDirty] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);

  // 读取本地草稿
  useEffect(() => {
    try {
      const raw = localStorage.getItem(fullKey);
      if (raw) {
        const parsed = JSON.parse(raw) as { values: T; savedAt: string };
        setValuesState(parsed.values);
        setLastSavedAt(parsed.savedAt);
      }
    } catch {
      // ignore parse error
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fullKey]);

  // 自动保存（30 秒间隔，仅当 isDirty）
  useEffect(() => {
    if (!isDirty) return;
    const timer = setTimeout(() => {
      try {
        const savedAt = new Date().toISOString();
        localStorage.setItem(fullKey, JSON.stringify({ values, savedAt }));
        setLastSavedAt(savedAt);
        setIsDirty(false);
      } catch {
        // ignore storage error (e.g. quota)
      }
    }, 30 * 1000);

    return () => clearTimeout(timer);
  }, [values, isDirty, fullKey]);

  const setValues = (next: T) => {
    setValuesState(next);
    setIsDirty(true);
  };

  const reset = () => {
    setValuesState(initialValues);
    setIsDirty(false);
    try {
      localStorage.removeItem(fullKey);
    } catch {
      // ignore
    }
  };

  return { values, setValues, reset, isDirty, lastSavedAt };
}

/**
 * 清除某 key 的草稿（用于提交成功后清理）
 */
export function clearFormDraft(storageKey: string): void {
  try {
    localStorage.removeItem(`${STORAGE_PREFIX}${storageKey}`);
  } catch {
    // ignore
  }
}
