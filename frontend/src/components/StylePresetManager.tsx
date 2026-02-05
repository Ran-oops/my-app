import { Delete as DeleteIcon, Public as PublicIcon, Save as SaveIcon } from "@mui/icons-material";
import {
  Box,
  Button,
  Card,
  CardActions,
  CardContent,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  IconButton,
  LinearProgress,
  Paper,
  Tab,
  Tabs,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
} from "@mui/material";
import { motion } from "framer-motion";
import type React from "react";
import { useCallback, useState } from "react";
import { usePresets, usePresetsManager } from "../hooks/useStylePresets";
import type { Style } from "../types";

interface StylePresetManagerProps {
  onApplyPreset?: (preset: { style_id: string; parameters: Record<string, unknown> }) => void;
  currentStyle?: Style;
  currentParameters?: {
    strength: number;
    guidance_scale: number;
    steps: number;
  };
}

export const StylePresetManager: React.FC<StylePresetManagerProps> = ({
  onApplyPreset,
  currentStyle,
  currentParameters,
}) => {
  const [tabValue, setTabValue] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [newPresetName, setNewPresetName] = useState("");
  const [newPresetDescription, setNewPresetDescription] = useState("");
  const [isPublic, setIsPublic] = useState(false);

  const { data: presetsData, isLoading } = usePresets({
    search: searchQuery || undefined,
  });
  const {
    createPresetFromSelection,
    removePreset,
    isLoading: isManagerLoading,
  } = usePresetsManager();

  const handleSaveAsPreset = useCallback(() => {
    if (currentStyle && currentParameters) {
      createPresetFromSelection(
        currentStyle.id,
        currentStyle.name,
        currentParameters,
        newPresetName,
        newPresetDescription,
        isPublic
      );
      setCreateDialogOpen(false);
      setNewPresetName("");
      setNewPresetDescription("");
      setIsPublic(false);
    }
  }, [
    currentStyle,
    currentParameters,
    newPresetName,
    newPresetDescription,
    isPublic,
    createPresetFromSelection,
  ]);

  const handleDelete = useCallback(
    (presetId: string) => {
      removePreset(presetId);
    },
    [removePreset]
  );

  const handleApply = useCallback(
    (preset: { style_id: string; parameters: Record<string, unknown> }) => {
      onApplyPreset?.(preset);
    },
    [onApplyPreset]
  );

  const presets = presetsData?.presets || [];
  const filteredPresets = searchQuery
    ? presets.filter(
        (p) =>
          p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (p.description || "").toLowerCase().includes(searchQuery.toLowerCase())
      )
    : presets;

  return (
    <Paper sx={{ p: 2 }}>
      <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 2 }}>
        <Typography variant="h6">风格预设管理</Typography>
        <Button
          variant="contained"
          startIcon={<SaveIcon />}
          onClick={() => setCreateDialogOpen(true)}
          disabled={!currentStyle || !currentParameters}
        >
          保存当前配置为预设
        </Button>
      </Box>

      <TextField
        fullWidth
        placeholder="搜索预设..."
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        size="small"
        sx={{ mb: 2 }}
      />

      <Tabs value={tabValue} onChange={(_, newValue) => setTabValue(newValue)} sx={{ mb: 2 }}>
        <Tab label="我的预设" />
        <Tab label="公共预设" />
      </Tabs>

      {isLoading || isManagerLoading ? (
        <Box sx={{ py: 4 }}>
          <LinearProgress />
        </Box>
      ) : filteredPresets.length === 0 ? (
        <Box sx={{ py: 8, textAlign: "center" }}>
          <Typography variant="body2" color="text.secondary">
            {searchQuery ? "未找到匹配的预设" : "暂无预设，点击上方按钮创建"}
          </Typography>
        </Box>
      ) : (
        <Grid container spacing={2}>
          {filteredPresets
            .filter((p) => (tabValue === 0 ? !p.is_public : p.is_public))
            .map((preset) => (
              <Grid size={{ xs: 12, sm: 6, md: 4 }} key={preset.id}>
                <motion.div layout initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                  <Card
                    sx={{
                      height: "100%",
                      display: "flex",
                      flexDirection: "column",
                    }}
                  >
                    <CardContent sx={{ flexGrow: 1 }}>
                      <Box sx={{ display: "flex", alignItems: "center", mb: 1 }}>
                        <Typography variant="subtitle1" fontWeight={600}>
                          {preset.name}
                        </Typography>
                        {preset.is_public && (
                          <Tooltip title="公共预设">
                            <PublicIcon fontSize="small" color="action" sx={{ ml: 1 }} />
                          </Tooltip>
                        )}
                      </Box>
                      {preset.description && (
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                          {preset.description}
                        </Typography>
                      )}
                      <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", mb: 1 }}>
                        <Chip
                          size="small"
                          label={`强度: ${preset.parameters.strength}`}
                          variant="outlined"
                        />
                        <Chip
                          size="small"
                          label={`引导: ${preset.parameters.guidance_scale}`}
                          variant="outlined"
                        />
                        <Chip
                          size="small"
                          label={`步数: ${preset.parameters.steps}`}
                          variant="outlined"
                        />
                      </Box>
                      <Typography variant="caption" color="text.secondary">
                        风格: {preset.style_name}
                      </Typography>
                    </CardContent>
                    <CardActions>
                      <Button
                        size="small"
                        onClick={() =>
                          handleApply({
                            style_id: preset.style_id,
                            parameters: preset.parameters,
                          })
                        }
                      >
                        应用预设
                      </Button>
                      {!preset.is_public && (
                        <IconButton size="small" onClick={() => handleDelete(preset.id)}>
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      )}
                    </CardActions>
                  </Card>
                </motion.div>
              </Grid>
            ))}
        </Grid>
      )}

      <Dialog
        open={createDialogOpen}
        onClose={() => setCreateDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>保存为新预设</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="预设名称"
            fullWidth
            variant="outlined"
            value={newPresetName}
            onChange={(e) => setNewPresetName(e.target.value)}
            sx={{ mt: 2 }}
          />
          <TextField
            margin="dense"
            label="描述（可选）"
            fullWidth
            multiline
            rows={2}
            variant="outlined"
            value={newPresetDescription}
            onChange={(e) => setNewPresetDescription(e.target.value)}
          />
          <Box sx={{ mt: 2 }}>
            <Typography variant="body2" gutterBottom>
              公开预设
            </Typography>
            <ToggleButtonGroup
              value={isPublic ? "public" : "private"}
              exclusive
              onChange={() => setIsPublic(!isPublic)}
              size="small"
            >
              <ToggleButton value="private" size="small">
                私有
              </ToggleButton>
              <ToggleButton value="public" size="small">
                公开
              </ToggleButton>
            </ToggleButtonGroup>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCreateDialogOpen(false)}>取消</Button>
          <Button
            onClick={handleSaveAsPreset}
            disabled={!newPresetName || !currentStyle}
            variant="contained"
          >
            保存
          </Button>
        </DialogActions>
      </Dialog>
    </Paper>
  );
};

export default StylePresetManager;
