import { useCallback, useState } from "react";

export type EditOperationType =
  | "crop"
  | "rotate"
  | "flip"
  | "adjust"
  | "resize"
  | "scale"
  | "sharpen"
  | "blur"
  | "denoise"
  | "auto-enhance"
  | "filter"
  | "custom";

export interface EditOperation {
  id: string;
  type: EditOperationType;
  operationId: string;
  operationName: string;
  params: Record<string, unknown>;
  inputFilename: string;
  outputFilename: string;
  timestamp: number;
  processingTime?: number;
}

interface EditQueueOptions {
  maxOperations?: number;
}

export function useEditQueue(options: EditQueueOptions = {}) {
  const { maxOperations = 20 } = options;
  const [operations, setOperations] = useState<EditOperation[]>([]);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [currentFilename, setCurrentFilename] = useState<string | null>(null);

  const hasOperations = operations.length > 0;
  const hasRedo = currentIndex < operations.length - 1;
  const hasUndo = currentIndex > 0;

  const addOperation = useCallback(
    (operation: Omit<EditOperation, "id" | "timestamp" | "outputFilename">) => {
      const newOperation: EditOperation = {
        ...operation,
        inputFilename: currentFilename || "",
        id: `${operation.type}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        outputFilename: "",
        timestamp: Date.now(),
      };

      setOperations((prev) => {
        const newQueue = prev.slice(0, currentIndex + 1).concat([newOperation]);

        if (newQueue.length > maxOperations) {
          newQueue.shift();
        }

        setCurrentIndex(newQueue.length - 1);
        return newQueue;
      });

      return newOperation.id;
    },
    [currentFilename, currentIndex, maxOperations]
  );

  const addOperationAsync = useCallback(
    async (
      operation: Omit<EditOperation, "id" | "timestamp" | "outputFilename">
    ): Promise<EditOperation> => {
      const tempId = `temp-${Date.now()}`;

      const pendingOp: EditOperation = {
        ...operation,
        id: tempId,
        timestamp: Date.now(),
        outputFilename: "",
        inputFilename: "",
        operationId: "",
        operationName: "",
        params: {},
      };

      const newOperation: EditOperation = {
        ...pendingOp,
        id: `${operation.type}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        timestamp: Date.now(),
      };

      setOperations((prev) => {
        const newQueue = prev.slice(0, currentIndex + 1).concat([newOperation]);

        if (newQueue.length > maxOperations) {
          newQueue.shift();
        }

        return newQueue;
      });

      return newOperation;
    },
    [currentIndex, maxOperations]
  );

  const updateOperationResult = useCallback(
    (id: string, outputFilename: string, processingTime?: number) => {
      setOperations((prev) =>
        prev.map((op) => (op.id === id ? { ...op, outputFilename, processingTime } : op))
      );
    },
    []
  );

  const canUndo = hasUndo;
  const canRedo = hasRedo;

  const undo = useCallback(() => {
    if (!canUndo) return null;

    const newIndex = currentIndex - 1;
    setCurrentIndex(newIndex);

    if (newIndex < 0) {
      setCurrentFilename(null);
    } else if (newIndex >= 0 && newIndex < operations.length) {
      setCurrentFilename(operations[newIndex].outputFilename);
    }

    return operations[newIndex] ?? null;
  }, [operations, currentIndex, canUndo]);

  const redo = useCallback(() => {
    if (!canRedo) return null;

    const newIndex = currentIndex + 1;
    setCurrentIndex(newIndex);

    if (newIndex >= 0 && newIndex < operations.length) {
      setCurrentFilename(operations[newIndex].outputFilename);
    }

    return operations[newIndex] ?? null;
  }, [operations, currentIndex, canRedo]);

  const clearQueue = useCallback(() => {
    setOperations([]);
    setCurrentIndex(-1);
    setCurrentFilename(null);
  }, []);

  const getAppliedOperations = useCallback(() => {
    return operations.slice(0, currentIndex + 1);
  }, [operations, currentIndex]);

  const getCurrentOperation = useCallback((): EditOperation | null => {
    if (currentIndex >= 0 && currentIndex < operations.length) {
      return operations[currentIndex];
    }
    return null;
  }, [operations, currentIndex]);

  const getPendingOperations = useCallback(() => {
    return operations.slice(currentIndex + 1);
  }, [operations, currentIndex]);

  const jumpToOperation = useCallback(
    (index: number) => {
      if (index >= 0 && index < operations.length) {
        setCurrentIndex(index);
        setCurrentFilename(operations[index].outputFilename);
      }
    },
    [operations]
  );

  return {
    operations,
    currentIndex,
    currentFilename,
    addOperation,
    addOperationAsync,
    updateOperationResult,
    undo,
    redo,
    canUndo,
    canRedo,
    clearQueue,
    getAppliedOperations,
    getCurrentOperation,
    getPendingOperations,
    jumpToOperation,
    hasOperations,
  };
}

export default useEditQueue;
