import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback } from "react";
import {
  createPreset,
  deletePreset,
  getPreset,
  getPresetStats,
  getPresets,
  updatePreset,
} from "../api/client";

type PresetCreateRequest = {
  name: string;
  description?: string;
  style_id: string;
  style_name: string;
  parameters?: Record<string, unknown>;
  is_public?: boolean;
};

type PresetUpdateRequest = {
  name?: string;
  description?: string;
  parameters?: Record<string, unknown>;
  is_public?: boolean;
};

export const usePresets = (params?: {
  is_public?: boolean;
  style_id?: string;
  search?: string;
  page?: number;
  page_size?: number;
}) => {
  return useQuery({
    queryKey: ["presets", params],
    queryFn: () => getPresets(params),
  });
};

export const usePreset = (id: string) => {
  return useQuery({
    queryKey: ["preset", id],
    queryFn: () => getPreset(id),
    enabled: !!id,
  });
};

export const usePresetStats = () => {
  return useQuery({
    queryKey: ["preset-stats"],
    queryFn: getPresetStats,
  });
};

export const useCreatePreset = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: PresetCreateRequest) => createPreset(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["presets"] });
      queryClient.invalidateQueries({ queryKey: ["preset-stats"] });
    },
  });
};

export const useUpdatePreset = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: PresetUpdateRequest }) =>
      updatePreset(id, payload),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ["presets"] });
      queryClient.invalidateQueries({ queryKey: ["preset", id] });
      queryClient.invalidateQueries({ queryKey: ["preset-stats"] });
    },
  });
};

export const useDeletePreset = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deletePreset(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["presets"] });
      queryClient.invalidateQueries({ queryKey: ["preset-stats"] });
    },
  });
};

export const usePresetsManager = () => {
  const createMutation = useCreatePreset();
  const updateMutation = useUpdatePreset();
  const deleteMutation = useDeletePreset();

  const createPresetFromSelection = useCallback(
    async (
      styleId: string,
      styleName: string,
      parameters: { strength: number; guidance_scale: number; steps: number },
      name: string,
      description?: string,
      isPublic?: boolean
    ) => {
      await createMutation.mutateAsync({
        name,
        description,
        style_id: styleId,
        style_name: styleName,
        parameters,
        is_public: isPublic,
      });
    },
    [createMutation]
  );

  const updatePresetDetails = useCallback(
    async (id: string, payload: PresetUpdateRequest) => {
      await updateMutation.mutateAsync({ id, payload });
    },
    [updateMutation]
  );

  const removePreset = useCallback(
    async (id: string) => {
      await deleteMutation.mutateAsync(id);
    },
    [deleteMutation]
  );

  return {
    createPresetFromSelection,
    updatePresetDetails,
    removePreset,
    isLoading: createMutation.isPending || updateMutation.isPending || deleteMutation.isPending,
  };
};
