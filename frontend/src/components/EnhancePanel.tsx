import {
  AutoFixHigh as AutoEnhanceIcon,
  Check as CheckIcon,
  Close as CloseIcon,
  CleanHands as DenoiseIcon,
  RotateLeft as ResetIcon,
} from "@mui/icons-material";
import {
  Box,
  Button,
  CircularProgress,
  FormControlLabel,
  IconButton,
  Paper,
  Slider,
  Stack,
  Switch,
  Tab,
  Tabs,
  Typography,
} from "@mui/material";
import type React from "react";
import { useCallback, useState } from "react";

interface EnhancePanelProps {
  filename: string;
  imageUrl: string;
  onApply: (resultFilename: string) => void;
  onCancel: () => void;
}

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div role="tabpanel" hidden={value !== index} {...other}>
      {value === index && <Box sx={{ pt: 2 }}>{children}</Box>}
    </div>
  );
}

const DENOISE_LABELS: Record<number, string> = {
  1: "轻微",
  2: "较轻",
  3: "中等",
  4: "较强",
  5: "最强",
};

export const EnhancePanel: React.FC<EnhancePanelProps> = ({
  filename,
  imageUrl,
  onApply,
  onCancel,
}) => {
  const [tabValue, setTabValue] = useState(0);
  const [denoiseIntensity, setDenoiseIntensity] = useState(3);
  const [contrastBoost, setContrastBoost] = useState(true);
  const [colorEnhance, setColorEnhance] = useState(true);
  const [sharpnessEnhance, setSharpnessEnhance] = useState(true);
  const [isApplying, setIsApplying] = useState(false);

  const hasAutoEnhanceOptions = contrastBoost || colorEnhance || sharpnessEnhance;

  const handleApplyDenoise = useCallback(async () => {
    setIsApplying(true);
    try {
      const { denoiseImage } = await import("../api/client");
      const response = await denoiseImage({
        filename,
        intensity: denoiseIntensity,
      });
      onApply(response.result_filename);
    } catch (error) {
      console.error("Failed to denoise image:", error);
    } finally {
      setIsApplying(false);
    }
  }, [filename, denoiseIntensity, onApply]);

  const handleApplyAutoEnhance = useCallback(async () => {
    if (!hasAutoEnhanceOptions) return;

    setIsApplying(true);
    try {
      const { autoEnhanceImage } = await import("../api/client");
      const response = await autoEnhanceImage({
        filename,
        contrast_boost: contrastBoost,
        color_enhance: colorEnhance,
        sharpness_enhance: sharpnessEnhance,
      });
      onApply(response.result_filename);
    } catch (error) {
      console.error("Failed to auto-enhance image:", error);
    } finally {
      setIsApplying(false);
    }
  }, [filename, contrastBoost, colorEnhance, sharpnessEnhance, hasAutoEnhanceOptions, onApply]);

  const handleResetDenoise = useCallback(() => {
    setDenoiseIntensity(3);
  }, []);

  const handleResetAutoEnhance = useCallback(() => {
    setContrastBoost(true);
    setColorEnhance(true);
    setSharpnessEnhance(true);
  }, []);

  const getPreviewStyle = useCallback((): React.CSSProperties => {
    if (tabValue !== 1) {
      return {};
    }

    const contrast = contrastBoost ? 1.2 : 1.0;
    const saturation = colorEnhance ? 1.2 : 1.0;
    const brightness = sharpnessEnhance ? 1.1 : 1.0;
    const sharpenContrast = sharpnessEnhance ? 1.1 : 1.0;

    return {
      filter: `contrast(${contrast * sharpenContrast}) saturate(${saturation}) brightness(${brightness})`,
      transition: "filter 0.2s ease-out",
    };
  }, [tabValue, contrastBoost, colorEnhance, sharpnessEnhance]);

  return (
    <Box sx={{ position: "relative", display: "flex", flexDirection: "column", gap: 2 }}>
      <Paper sx={{ p: 2, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <Stack direction="row" alignItems="center" spacing={2}>
          <AutoEnhanceIcon color="primary" />
          <Typography variant="h6">图像增强</Typography>
        </Stack>
        <Box sx={{ display: "flex", gap: 1 }}>
          <IconButton onClick={onCancel} color="error">
            <CloseIcon />
          </IconButton>
          <IconButton
            onClick={tabValue === 0 ? handleApplyDenoise : handleApplyAutoEnhance}
            color="success"
            disabled={isApplying || (tabValue === 1 && !hasAutoEnhanceOptions)}
          >
            {isApplying ? <CircularProgress size={20} /> : <CheckIcon />}
          </IconButton>
        </Box>
      </Paper>

      <Paper sx={{ p: 2 }}>
        <Box
          component="img"
          src={imageUrl}
          alt="Enhance preview"
          sx={{
            width: "100%",
            maxWidth: 600,
            maxHeight: 400,
            objectFit: "contain",
            display: "block",
            margin: "0 auto",
            borderRadius: 1,
            ...getPreviewStyle(),
          }}
        />

        <Tabs
          value={tabValue}
          onChange={(_, v) => setTabValue(v)}
          sx={{ mt: 3, borderBottom: 1, borderColor: "divider" }}
        >
          <Tab label="降噪" {...{ icon: <DenoiseIcon />, iconPosition: "start" }} />
          <Tab label="自动增强" {...{ icon: <AutoEnhanceIcon />, iconPosition: "start" }} />
        </Tabs>

        <TabPanel value={tabValue} index={0}>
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
                  降噪强度
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {denoiseIntensity}
                </Typography>
              </Box>
              <Slider
                value={denoiseIntensity}
                onChange={(_, newValue) => setDenoiseIntensity(newValue as number)}
                step={1}
                min={1}
                max={5}
                marks={Object.entries(DENOISE_LABELS).map(([value, label]) => ({
                  value: parseInt(value, 10),
                  label,
                }))}
                valueLabelDisplay="off"
              />
            </Box>

            <Box sx={{ display: "flex", justifyContent: "center", gap: 2 }}>
              <Button
                variant="outlined"
                startIcon={<ResetIcon />}
                onClick={handleResetDenoise}
                disabled={denoiseIntensity === 3}
              >
                重置
              </Button>
              <Button
                variant="contained"
                startIcon={isApplying ? <CircularProgress size={16} /> : <CheckIcon />}
                onClick={handleApplyDenoise}
                disabled={isApplying}
              >
                应用降噪
              </Button>
            </Box>
          </Stack>
        </TabPanel>

        <TabPanel value={tabValue} index={1}>
          <Stack spacing={3}>
            <Typography variant="body2" gutterBottom>
              启用的增强选项
            </Typography>

            {[
              {
                key: "contrast",
                label: "对比度增强",
                checked: contrastBoost,
                onChange: setContrastBoost,
              },
              { key: "color", label: "色彩增强", checked: colorEnhance, onChange: setColorEnhance },
              {
                key: "sharpness",
                label: "锐度增强",
                checked: sharpnessEnhance,
                onChange: setSharpnessEnhance,
              },
            ].map((option) => (
              <FormControlLabel
                key={option.key}
                control={
                  <Switch
                    checked={option.checked}
                    onChange={(e) => option.onChange(e.target.checked)}
                    color="primary"
                  />
                }
                label={option.label}
              />
            ))}

            {!hasAutoEnhanceOptions && (
              <Typography variant="caption" color="text.secondary" sx={{ mt: 1 }}>
                请至少选择一个增强选项
              </Typography>
            )}

            <Box sx={{ display: "flex", justifyContent: "center", gap: 2, mt: 2 }}>
              <Button variant="outlined" startIcon={<ResetIcon />} onClick={handleResetAutoEnhance}>
                重置
              </Button>
              <Button
                variant="contained"
                startIcon={isApplying ? <CircularProgress size={16} /> : <CheckIcon />}
                onClick={handleApplyAutoEnhance}
                disabled={!hasAutoEnhanceOptions || isApplying}
              >
                应用增强
              </Button>
            </Box>
          </Stack>
        </TabPanel>
      </Paper>
    </Box>
  );
};

export default EnhancePanel;
