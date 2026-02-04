import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useCallback, useState } from "react";
import {
  batchDownload,
  batchEditImages,
  batchStyleTransfer,
  batchUploadImages,
} from "../api/client";

type BatchOperationType = "upload" | "style_transfer" | "edit";

interface BatchOperation {
  id: string;
  type: BatchOperationType;
  timestamp: number;
  status: "pending" | "processing" | "completed" | "failed";
  total: number;
  count: number;
  results?: Array<{
    success: boolean;
    file: string;
    output?: string;
    error?: string;
    processing_time?: number;
  }>;
  error?: string;
  processing_time?: number;
  downloadable?: boolean;
}

interface BatchTransferRequest {
  image_ids: string[];
  style_id: string;
  strength?: number;
  guidance_scale?: number;
  steps?: number;
}

interface BatchEditRequest {
  image_ids: string[];
  operation: string;
  params: Record<string, unknown>;
}

const generateId = () => Math.random().toString(36).substring(2, 9);

export const useBatchOperations = () => {
  const queryClient = useQueryClient();
  const [operations, setOperations] = useState<BatchOperation[]>([]);

  const addOperation = (operation: Omit<BatchOperation, "id">): BatchOperation => {
    const newOperation = { ...operation, id: generateId() };
    setOperations((prev) => [newOperation, ...prev]);
    return newOperation;
  };

  const updateOperation = (id: string, updates: Partial<BatchOperation>) => {
    setOperations((prev) => prev.map((op) => (op.id === id ? { ...op, ...updates } : op)));
  };

  const uploadMutation = useMutation({
    mutationFn: batchUploadImages,
    onMutate: () => {
      const operation = addOperation({
        type: "upload",
        timestamp: Date.now(),
        status: "processing",
        total: 0,
        count: 0,
        downloadable: false,
      });
      return { operationId: operation.id };
    },
    onSuccess: (data, _variables, context) => {
      const { operationId } = context || { operationId: "" };
      updateOperation(operationId, {
        status: "completed",
        total: data.total_count,
        count: data.total_count,
        results: data.uploaded_files.map((file) => ({
          success: true,
          file,
          output: file,
        })),
      });
    },
    onError: (error, _variables, context) => {
      const { operationId } = context || { operationId: "" };
      updateOperation(operationId, {
        status: "failed",
        error: error.message,
      });
    },
  });

  const styleTransferMutation = useMutation({
    mutationFn: batchStyleTransfer,
    onMutate: (variables) => {
      const operation = addOperation({
        type: "style_transfer",
        timestamp: Date.now(),
        status: "processing",
        total: variables.image_ids.length,
        count: 0,
        downloadable: true,
      });
      return { operationId: operation.id };
    },
    onSuccess: (data, _variables, context) => {
      const { operationId } = context || { operationId: "" };
      updateOperation(operationId, {
        status: data.success ? "completed" : "failed",
        count: data.count,
        results: data.results,
        processing_time: data.processing_time,
      });
    },
    onError: (error, _variables, context) => {
      const { operationId } = context || { operationId: "" };
      updateOperation(operationId, {
        status: "failed",
        error: error.message,
      });
    },
  });

  const editMutation = useMutation({
    mutationFn: batchEditImages,
    onMutate: (variables) => {
      const operation = addOperation({
        type: "edit",
        timestamp: Date.now(),
        status: "processing",
        total: variables.image_ids.length,
        count: 0,
        downloadable: true,
      });
      return { operationId: operation.id };
    },
    onSuccess: (data, _variables, context) => {
      const { operationId } = context || { operationId: "" };
      updateOperation(operationId, {
        status: data.success ? "completed" : "failed",
        count: data.count,
        results: data.results,
        processing_time: data.processing_time,
      });
    },
    onError: (error, _variables, context) => {
      const { operationId } = context || { operationId: "" };
      updateOperation(operationId, {
        status: "failed",
        error: error.message,
      });
    },
  });

  const uploadFiles = useCallback(
    (files: File[]) => {
      uploadMutation.mutate(files);
    },
    [uploadMutation]
  );

  const applyStyleTransfer = useCallback(
    (payload: BatchTransferRequest) => {
      styleTransferMutation.mutate(payload, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ["images"] });
        },
      });
    },
    [styleTransferMutation, queryClient]
  );

  const applyBatchEdit = useCallback(
    (payload: BatchEditRequest) => {
      editMutation.mutate(payload, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ["images"] });
        },
      });
    },
    [editMutation, queryClient]
  );

  const downloadBatch = useCallback(async (operation: BatchOperation) => {
    if (!operation.results) return;

    const file_paths = operation.results
      .filter((r: { success: boolean; file: string; output?: string }) => r.success && r.output)
      .map((r) => r.output) as string[];

    if (file_paths.length === 0) return;

    try {
      const blob = await batchDownload({ file_paths });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `batch_results_${Date.now()}.zip`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error("Download failed:", error);
    }
  }, []);

  const clearOperations = useCallback(() => {
    setOperations([]);
  }, []);

  const removeOperation = useCallback((id: string) => {
    setOperations((prev) => prev.filter((op) => op.id !== id));
  }, []);

  return {
    operations,
    uploadFiles,
    applyStyleTransfer,
    applyBatchEdit,
    downloadBatch,
    clearOperations,
    removeOperation,
    isUploading: uploadMutation.isPending,
    isStyleTransferring: styleTransferMutation.isPending,
    isEditing: editMutation.isPending,
  };
};
