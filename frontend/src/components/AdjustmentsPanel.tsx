import {
  Check as CheckIcon,
  Close as CloseIcon,
  RotateLeft as ResetIcon,
  Tune as TuneIcon,
} from "@mui/icons-material";
import {
  Box,
  Button,
  CircularProgress,
  IconButton,
  Paper,
  Slider,
  Stack,
  Typography,
} from "@mui/material";
import type React from "react";
import { useCallback, useState } from "react";

interface AdjustmentsPanelProps {
  filename: string;
  imageUrl: string;
  onApply: (resultFilename: string) => void;
  onCancel: () => void;
}

interface AdjustmentValues {
  brightness: number;
  contrast: number;
  saturation: number;
}

const DEFAULT_VALUES: AdjustmentValues = {
  brightness: 1.0,
  contrast: 1.0,
  saturation: 1.0,
};

const BRIGHTNESS_LABELS = {
  0: "暗",
  0.5: "较暗",
  1.0: "原始",
  1.5: "较亮",
  2: "最亮",
};

const CONTRAST_LABELS = {
  0: "无",
  0.5: "低",
  1.0: "原始",
  1.5: "高",
  2: "最高",
};

const SATURATION_LABELS = {
  0: "黑白",
  0.5: "低",
  1.0: "原始",
  1.5: "高",
  2: "最高",
};

export const AdjustmentsPanel: React.FC<AdjustmentsPanelProps> = ({
  filename,
  imageUrl,
  onApply,
  onCancel,
}) => {
  const [values, setValues] = useState<AdjustmentValues>(DEFAULT_VALUES);
  const [isApplying, setIsApplying] = useState(false);

  const handleSliderChange = useCallback(
    (field: keyof AdjustmentValues, newValue: number | number[]) => {
      setValues((prev) => ({
        ...prev,
        [field]: newValue as number,
      }));
    },
    []
  );

  const handleReset = useCallback(() => {
    setValues(DEFAULT_VALUES);
  }, []);

  const handleApply = useCallback(async () => {
    setIsApplying(true);
    try {
      const { adjustImage } = await import("../api/client");
      const response = await adjustImage({
        filename,
        brightness: values.brightness,
        contrast: values.contrast,
        saturation: values.saturation,
      });
      onApply(response.result_filename);
    } catch (error) {
      console.error("Failed to adjust image:", error);
    } finally {
      setIsApplying(false);
    }
  }, [filename, values, onApply]);

  const hasChanges = useCallback(() => {
    return (
      values.brightness !== DEFAULT_VALUES.brightness ||
      values.contrast !== DEFAULT_VALUES.contrast ||
      values.saturation !== DEFAULT_VALUES.saturation
    );
  }, [values]);

  const getFilterStyle = useCallback((): React.CSSProperties => {
    return {
      filter: `brightness(${values.brightness}) contrast(${values.contrast}) saturate(${values.saturation})`,
      transition: "filter 0.1s ease-out",
    };
  }, [values]);

  return (
    <Box sx={{ position: "relative", display: "flex", flexDirection: "column", gap: 2 }}>
      <Paper sx={{ p: 2, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <Stack direction="row" alignItems="center" spacing={2}>
          <TuneIcon color="primary" />
          <Typography variant="h6">图像调整</Typography>
        </Stack>
        <Box sx={{ display: "flex", gap: 1 }}>
          <IconButton onClick={onCancel} color="error">
            <CloseIcon />
          </IconButton>
          <IconButton onClick={handleApply} color="success" disabled={!hasChanges() || isApplying}>
            {isApplying ? <CircularProgress size={20} /> : <CheckIcon />}
          </IconButton>
        </Box>
      </Paper>

      <Paper sx={{ p: 2 }}>
        <Box
          component="img"
          src={imageUrl}
          alt="Adjustment preview"
          sx={{
            width: "100%",
            maxWidth: 600,
            maxHeight: 400,
            objectFit: "contain",
            display: "block",
            margin: "0 auto",
            borderRadius: 1,
            ...getFilterStyle(),
          }}
        />

        <Box sx={{ mt: 3 }}>
          <Stack spacing={3}>
            <Box>
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  mb: 1,
                }}
              >
                <Typography variant="body2" fontWeight="medium">
                  亮度
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {values.brightness.toFixed(2)}
                </Typography>
              </Box>
              <Slider
                value={values.brightness}
                onChange={(_, newValue) => handleSliderChange("brightness", newValue as number)}
                step={0.1}
                min={0}
                max={2}
                marks={Object.entries(BRIGHTNESS_LABELS).map(([value, label]) => ({
                  value: parseFloat(value),
                  label,
                }))}
                valueLabelDisplay="off"
              />
            </Box>

            <Box>
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  mb: 1,
                }}
              >
                <Typography variant="body2" fontWeight="medium">
                  对比度
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {values.contrast.toFixed(2)}
                </Typography>
              </Box>
              <Slider
                value={values.contrast}
                onChange={(_, newValue) => handleSliderChange("contrast", newValue as number)}
                step={0.1}
                min={0}
                max={2}
                marks={Object.entries(CONTRAST_LABELS).map(([value, label]) => ({
                  value: parseFloat(value),
                  label,
                }))}
                valueLabelDisplay="off"
              />
            </Box>

            <Box>
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  mb: 1,
                }}
              >
                <Typography variant="body2" fontWeight="medium">
                  饱和度
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {values.saturation.toFixed(2)}
                </Typography>
              </Box>
              <Slider
                value={values.saturation}
                onChange={(_, newValue) => handleSliderChange("saturation", newValue as number)}
                step={0.1}
                min={0}
                max={2}
                marks={Object.entries(SATURATION_LABELS).map(([value, label]) => ({
                  value: parseFloat(value),
                  label,
                }))}
                valueLabelDisplay="off"
              />
            </Box>
          </Stack>
        </Box>

        <Box sx={{ mt: 3, display: "flex", justifyContent: "center", gap: 2 }}>
          <Button
            variant="outlined"
            startIcon={<ResetIcon />}
            onClick={handleReset}
            disabled={!hasChanges()}
          >
            重置
          </Button>
          <Button
            variant="contained"
            startIcon={isApplying ? <CircularProgress size={16} /> : <CheckIcon />}
            onClick={handleApply}
            disabled={!hasChanges() || isApplying}
          >
            应用调整
          </Button>
        </Box>
      </Paper>
    </Box>
  );
};

export default AdjustmentsPanel;
