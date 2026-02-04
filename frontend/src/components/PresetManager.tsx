import {
  Delete as DeleteIcon,
  FolderOpen as LoadIcon,
  History as PresetsIcon,
  BookmarkAdd as SaveIcon,
} from "@mui/icons-material";
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  ListItem,
  ListItemSecondaryAction,
  ListItemText,
  Paper,
  TextField,
  Typography,
} from "@mui/material";
import type React from "react";
import { useCallback, useState } from "react";
import type { EditPreset } from "../hooks/usePresets";

interface PresetManagerProps {
  currentOperationCount: number;
  onSavePreset: (name: string, description?: string) => void;
  onLoadPreset: (presetId: string) => void;
  onDeletePreset: (presetId: string) => void;
  presets: EditPreset[];
}

export const PresetManager: React.FC<PresetManagerProps> = ({
  currentOperationCount,
  onSavePreset,
  onLoadPreset,
  onDeletePreset,
  presets,
}) => {
  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  const [presetName, setPresetName] = useState("");
  const [presetDescription, setPresetDescription] = useState("");

  const handleSavePreset = useCallback(() => {
    if (currentOperationCount === 0) {
      return;
    }

    setSaveDialogOpen(true);
    setPresetName("");
    setPresetDescription("");
  }, [currentOperationCount]);

  const handleConfirmSave = useCallback(() => {
    if (!presetName.trim()) {
      return;
    }

    onSavePreset(presetName.trim(), presetDescription.trim() || undefined);
    setSaveDialogOpen(false);
  }, [presetName, presetDescription, onSavePreset]);

  const formatDate = (timestamp: number): string => {
    const date = new Date(timestamp);
    return date.toLocaleDateString("zh-CN", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <Box>
      <Paper sx={{ p: 2 }}>
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            mb: 2,
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <PresetsIcon color="primary" />
            <Typography variant="h6">编辑预设</Typography>
          </Box>
          <Button
            variant="contained"
            size="small"
            startIcon={<SaveIcon />}
            onClick={handleSavePreset}
            disabled={currentOperationCount === 0}
          >
            保存预设
          </Button>
        </Box>

        {presets.length === 0 ? (
          <Box
            sx={{
              py: 4,
              textAlign: "center",
              color: "text.secondary",
            }}
          >
            <PresetsIcon sx={{ fontSize: 48, mb: 1, opacity: 0.3 }} />
            <Typography variant="body2">暂无预设</Typography>
            <Typography variant="caption">应用编辑后点击"保存预设"创建新预设</Typography>
          </Box>
        ) : (
          <Box>
            {presets.map((preset) => (
              <ListItem
                key={preset.id}
                sx={{
                  borderRadius: 1,
                  mb: 1,
                  bgcolor: "background.paper",
                  border: 1,
                  borderColor: "divider",
                }}
              >
                <ListItemText
                  primary={preset.name}
                  secondary={
                    <Box sx={{ mt: 0.5 }}>
                      {preset.description && (
                        <Typography variant="caption" display="block">
                          {preset.description}
                        </Typography>
                      )}
                      <Typography variant="body2" color="text.secondary">
                        {preset.operations.length} 个操作 · {formatDate(preset.createdAt)}
                      </Typography>
                    </Box>
                  }
                />
                <ListItemSecondaryAction>
                  <IconButton
                    edge="end"
                    size="small"
                    onClick={() => onLoadPreset(preset.id)}
                    color="primary"
                    title="加载预设"
                  >
                    <LoadIcon />
                  </IconButton>
                  <IconButton
                    edge="end"
                    size="small"
                    onClick={() => onDeletePreset(preset.id)}
                    color="error"
                    title="删除预设"
                  >
                    <DeleteIcon />
                  </IconButton>
                </ListItemSecondaryAction>
              </ListItem>
            ))}
          </Box>
        )}
      </Paper>

      <Dialog
        open={saveDialogOpen}
        onClose={() => setSaveDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>保存编辑预设</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            fullWidth
            label="预设名称"
            value={presetName}
            onChange={(e) => setPresetName(e.target.value)}
            sx={{ mt: 2 }}
          />
          <TextField
            fullWidth
            label="描述（可选）"
            value={presetDescription}
            onChange={(e) => setPresetDescription(e.target.value)}
            sx={{ mt: 2 }}
            multiline
            rows={3}
            placeholder="描述这个预设的效果..."
          />
          <Typography variant="caption" color="text.secondary" sx={{ mt: 2, display: "block" }}>
            将保存当前应用的 {currentOperationCount} 个编辑操作
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSaveDialogOpen(false)}>取消</Button>
          <Button onClick={handleConfirmSave} variant="contained" disabled={!presetName.trim()}>
            保存
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default PresetManager;
