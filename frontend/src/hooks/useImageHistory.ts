import { useCallback, useRef, useState } from "react";

export interface ImageEditHistory {
  filename: string;
  operation: string;
  timestamp: number;
  originalFilename?: string;
}

interface ImageHistoryOptions {
  maxHistorySize?: number;
}

export function useImageHistory(options: ImageHistoryOptions = {}) {
  const { maxHistorySize = 50 } = options;
  const [history, setHistory] = useState<ImageEditHistory[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const currentFilenameRef = useRef<string | null>(null);

  const canUndo = historyIndex > 0;
  const canRedo = historyIndex < history.length - 1;

  const addEdit = useCallback(
    (edit: Omit<ImageEditHistory, "timestamp">) => {
      const newEdit: ImageEditHistory = {
        ...edit,
        timestamp: Date.now(),
      };

      setHistory((prev) => {
        const newHistory = prev.slice(0, historyIndex + 1);
        newHistory.push(newEdit);

        if (newHistory.length > maxHistorySize) {
          newHistory.shift();
        }

        return newHistory;
      });

      setHistoryIndex((prev) => Math.min(prev + 1, maxHistorySize - 1));
      currentFilenameRef.current = edit.filename;
    },
    [historyIndex, maxHistorySize]
  );

  const undo = useCallback((): ImageEditHistory | null => {
    if (!canUndo) {
      return null;
    }

    const newIndex = historyIndex - 1;
    setHistoryIndex(newIndex);

    const targetState = history[newIndex];
    currentFilenameRef.current = targetState.filename;

    return targetState;
  }, [canUndo, historyIndex, history]);

  const redo = useCallback((): ImageEditHistory | null => {
    if (!canRedo) {
      return null;
    }

    const newIndex = historyIndex + 1;
    setHistoryIndex(newIndex);

    const targetState = history[newIndex];
    currentFilenameRef.current = targetState.filename;

    return targetState;
  }, [canRedo, historyIndex, history]);

  const getCurrentFilename = useCallback((): string | null => {
    if (historyIndex >= 0 && historyIndex < history.length) {
      return history[historyIndex].filename;
    }
    return currentFilenameRef.current;
  }, [history, historyIndex]);

  const setCurrentFilename = useCallback((filename: string) => {
    currentFilenameRef.current = filename;
  }, []);

  const reset = useCallback(() => {
    setHistory([]);
    setHistoryIndex(-1);
    currentFilenameRef.current = null;
  }, []);

  const getHistory = useCallback(() => {
    return history.slice(0, historyIndex + 1);
  }, [history, historyIndex]);

  const getCurrentState = useCallback((): ImageEditHistory | null => {
    if (historyIndex >= 0 && historyIndex < history.length) {
      return history[historyIndex];
    }
    return null;
  }, [history, historyIndex]);

  return {
    history: getHistory(),
    historyIndex,
    addEdit,
    undo,
    redo,
    canUndo,
    canRedo,
    getCurrentFilename,
    setCurrentFilename,
    getCurrentState,
    reset,
  };
}

export default useImageHistory;
