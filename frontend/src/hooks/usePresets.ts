import type { EditOperation } from "./useEditQueue";

export interface EditPreset {
  id: string;
  name: string;
  description?: string;
  createdAt: number;
  operations: EditOperation[];
}

const STORAGE_KEY = "image-editor-presets";
const MAX_PRESETS = 20;

function getPresetsFromStorage(): EditPreset[] {
  try {
    const serialized = localStorage.getItem(STORAGE_KEY);
    if (!serialized) return [];
    return JSON.parse(serialized, (_, value) => {
      if (typeof value === "string" && /^\d+$/.test(value)) {
        return Number.parseInt(value, 10);
      }
      return value;
    });
  } catch (error) {
    console.error("Failed to load presets from storage:", error);
    return [];
  }
}

function savePresetsToStorage(presets: EditPreset[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(presets));
  } catch (error) {
    console.error("Failed to save presets to storage:", error);
  }
}

export function createPreset(
  name: string,
  operations: EditOperation[],
  description?: string
): EditPreset {
  return {
    id: `preset-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    name,
    description,
    createdAt: Date.now(),
    operations: operations.map((op) => ({
      ...op,
      id: `${op.type}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    })),
  };
}

export function getPresets(): EditPreset[] {
  return getPresetsFromStorage();
}

export function savePreset(preset: EditPreset): boolean {
  const presets = getPresetsFromStorage();

  if (presets.length >= MAX_PRESETS) {
    const errorMessage = "Maximum presets limit reached";
    console.error(errorMessage);
    return false;
  }

  presets.push(preset);
  savePresetsToStorage(presets);
  return true;
}

export function updatePreset(id: string, updates: Partial<EditPreset>): boolean {
  const presets = getPresetsFromStorage();
  const index = presets.findIndex((p) => p.id === id);

  if (index === -1) {
    return false;
  }

  presets[index] = { ...presets[index], ...updates };
  savePresetsToStorage(presets);
  return true;
}

export function deletePreset(id: string): boolean {
  const presets = getPresetsFromStorage();
  const filtered = presets.filter((p) => p.id !== id);

  if (filtered.length === presets.length) {
    return false;
  }

  savePresetsToStorage(filtered);
  return true;
}

export function getPreset(id: string): EditPreset | null {
  const presets = getPresetsFromStorage();
  return presets.find((p) => p.id === id) || null;
}

export default { savePreset, updatePreset, deletePreset, getPresets, getPreset, createPreset };
