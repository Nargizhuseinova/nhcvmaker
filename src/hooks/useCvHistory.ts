import { useCallback, useState } from 'react';
import type { CvData } from '@/types/cv';

const MAX_HISTORY = 50;

interface HistoryState {
  past: CvData[];
  present: CvData;
  future: CvData[];
}

export function useCvHistory(initial: CvData) {
  const [history, setHistory] = useState<HistoryState>({
    past: [],
    present: initial,
    future: [],
  });

  const setData = useCallback((updater: CvData | ((prev: CvData) => CvData)) => {
    setHistory(prev => {
      const next = typeof updater === 'function' ? updater(prev.present) : updater;
      if (next === prev.present) return prev;
      return {
        past: [...prev.past.slice(-(MAX_HISTORY - 1)), prev.present],
        present: next,
        future: [],
      };
    });
  }, []);

  const undo = useCallback(() => {
    setHistory(prev => {
      if (prev.past.length === 0) return prev;
      const previous = prev.past[prev.past.length - 1];
      const newPast = prev.past.slice(0, -1);
      return {
        past: newPast,
        present: previous,
        future: [prev.present, ...prev.future],
      };
    });
  }, []);

  const redo = useCallback(() => {
    setHistory(prev => {
      if (prev.future.length === 0) return prev;
      const next = prev.future[0];
      const newFuture = prev.future.slice(1);
      return {
        past: [...prev.past, prev.present],
        present: next,
        future: newFuture,
      };
    });
  }, []);

  const reset = useCallback((next: CvData) => {
    setHistory({ past: [], present: next, future: [] });
  }, []);

  const canUndo = history.past.length > 0;
  const canRedo = history.future.length > 0;

  return { data: history.present, setData, reset, undo, redo, canUndo, canRedo };
}
