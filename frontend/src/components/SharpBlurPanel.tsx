import {
  BlurOn as BlurIcon,
  Check as CheckIcon,
  Close as CloseIcon,
  RotateLeft as ResetIcon,
  AutoFixHigh as SharpenIcon,
} from "@mui/icons-material";
import {
  Box,
  Button,
  CircularProgress,
  IconButton,
  Paper,
  Slider,
  Stack,
  Tab,
  Tabs,
  Typography,
} from "@mui/material";
import type React from "react";
import { useCallback, useState } from "react";

interface SharpBlurPanelProps {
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

const SHARPNESS_LABELS = {
  0: "无",
  0.5: "轻微",
  1.0: "原始",
  1.5: "中等",
  2.0: "较强",
  3.0: "最强",
};

const BLUR_LABELS = {
  0: "无",
  0.5: "轻微",
  1.0: "轻微",
  2.0: "中等",
  4.0: "较强",
  6.0: "强",
  10: "最强",
};

export const SharpBlurPanel: React.FC<SharpBlurPanelProps> = ({
  filename,
  imageUrl,
  onApply,
  onCancel,
}) => {
  const [tabValue, setTabValue] = useState(0);
  const [sharpness, setSharpness] = useState(1.0);
  const [blurAmount, setBlurAmount] = useState(0.0);
  const [isApplying, setIsApplying] = useState(false);

  const hasSharpenChanges = sharpness !== 1.0;
  const hasBlurChanges = blurAmount !== 0.0;

  const handleApplySharpen = useCallback(async () => {
    if (!hasSharpenChanges) return;

    setIsApplying(true);
    try {
      const { sharpenImage } = await import("../api/client");
      const response = await sharpenImage({
        filename,
        sharpness,
      });
      onApply(response.result_filename);
    } catch (error) {
      console.error("Failed to sharpen image:", error);
    } finally {
      setIsApplying(false);
    }
  }, [filename, sharpness, hasSharpenChanges, onApply]);

  const handleApplyBlur = useCallback(async () => {
    if (!hasBlurChanges) return;

    setIsApplying(true);
    try {
      const { blurImage } = await import("../api/client");
      const response = await blurImage({
        filename,
        blur_amount: blurAmount,
      });
      onApply(response.result_filename);
    } catch (error) {
      console.error("Failed to blur image:", error);
    } finally {
      setIsApplying(false);
    }
  }, [filename, blurAmount, hasBlurChanges, onApply]);

  const handleResetSharpen = useCallback(() => {
    setSharpness(1.0);
  }, []);

  const handleResetBlur = useCallback(() => {
    setBlurAmount(0.0);
  }, []);

  const getPreviewStyle = useCallback((): React.CSSProperties => {
    if (tabValue === 1) {
      return {
        filter: `blur(${blurAmount}px)`,
        transition: "filter 0.1s ease-out",
      };
    }

    const sharpenFactor = Math.max(0, sharpness - 1);
    const contrast = 1 + sharpenFactor * 0.3;
    const brightness = 1 + sharpenFactor * 0.1;
    const saturation = 1 + sharpenFactor * 0.1;

    return {
      filter: `contrast(${contrast}) brightness(${brightness}) saturate(${saturation})`,
      transition: "filter 0.1s ease-out",
    };
  }, [tabValue, blurAmount, sharpness]);

  return (
    <Box sx={{ position: "relative", display: "flex", flexDirection: "column", gap: 2 }}>
      <Paper sx={{ p: 2, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <Stack direction="row" alignItems="center" spacing={2}>
          <SharpenIcon color="primary" />
          <Typography variant="h6">锐化和模糊</Typography>
        </Stack>
        <Box sx={{ display: "flex", gap: 1 }}>
          <IconButton onClick={onCancel} color="error">
            <CloseIcon />
          </IconButton>
          <IconButton
            onClick={tabValue === 0 ? handleApplySharpen : handleApplyBlur}
            color="success"
            disabled={
              isApplying ||
              (tabValue === 0 && !hasSharpenChanges) ||
              (tabValue === 1 && !hasBlurChanges)
            }
          >
            {isApplying ? <CircularProgress size={20} /> : <CheckIcon />}
          </IconButton>
        </Box>
      </Paper>

      <Paper sx={{ p: 2 }}>
        <Box
          component="img"
          src={imageUrl}
          alt="Sharpen/Blur preview"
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
          <Tab label="锐化" {...{ icon: <SharpenIcon />, iconPosition: "start" }} />
          <Tab label="模糊" {...{ icon: <BlurIcon />, iconPosition: "start" }} />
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
                  锐化强度
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {sharpness.toFixed(2)}
                </Typography>
              </Box>
              <Slider
                value={sharpness}
                onChange={(_, newValue) => setSharpness(newValue as number)}
                step={0.1}
                min={0}
                max={3}
                marks={Object.entries(SHARPNESS_LABELS).map(([value, label]) => ({
                  value: parseFloat(value),
                  label,
                }))}
                valueLabelDisplay="off"
              />
            </Box>

            <Box sx={{ display: "flex", justifyContent: "center", gap: 2 }}>
              <Button
                variant="outlined"
                startIcon={<ResetIcon />}
                onClick={handleResetSharpen}
                disabled={!hasSharpenChanges}
              >
                重置
              </Button>
              <Button
                variant="contained"
                startIcon={isApplying ? <CircularProgress size={16} /> : <CheckIcon />}
                onClick={handleApplySharpen}
                disabled={!hasSharpenChanges || isApplying}
              >
                应用锐化
              </Button>
            </Box>
          </Stack>
        </TabPanel>

        <TabPanel value={tabValue} index={1}>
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
                  模糊强度
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {blurAmount.toFixed(2)}px
                </Typography>
              </Box>
              <Slider
                value={blurAmount}
                onChange={(_, newValue) => setBlurAmount(newValue as number)}
                step={0.5}
                min={0}
                max={10}
                marks={Object.entries(BLUR_LABELS).map(([value, label]) => ({
                  value: parseFloat(value),
                  label,
                }))}
                valueLabelDisplay="off"
              />
            </Box>

            <Box sx={{ display: "flex", justifyContent: "center", gap: 2 }}>
              <Button
                variant="outlined"
                startIcon={<ResetIcon />}
                onClick={handleResetBlur}
                disabled={!hasBlurChanges}
              >
                重置
              </Button>
              <Button
                variant="contained"
                startIcon={isApplying ? <CircularProgress size={16} /> : <CheckIcon />}
                onClick={handleApplyBlur}
                disabled={!hasBlurChanges || isApplying}
              >
                应用模糊
              </Button>
            </Box>
          </Stack>
        </TabPanel>
      </Paper>
    </Box>
  );
};

export default SharpBlurPanel;
