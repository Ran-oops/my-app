import {
  Check as CheckIcon,
  Close as CloseIcon,
  RotateLeft as ResetIcon,
  PhotoSizeSelectLarge as ResizeIcon,
  ZoomIn as ScaleIcon,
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
  TextField,
  Typography,
} from "@mui/material";
import type React from "react";
import { useCallback, useState } from "react";

interface ResizePanelProps {
  filename: string;
  imageUrl: string;
  originalWidth: number;
  originalHeight: number;
  onApply: (resultFilename: string) => void;
  onCancel: () => void;
}

interface TabPanelProps {
  children?: React.ReactNode;
  dir?: string;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ pt: 2 }}>{children}</Box>}
    </div>
  );
}

function a11yProps(index: number) {
  return {
    id: `simple-tab-${index}`,
    "aria-controls": `simple-tabpanel-${index}`,
  };
}

const PRESET_SCALES = [
  { label: "25%", value: 0.25 },
  { label: "50%", value: 0.5 },
  { label: "75%", value: 0.75 },
  { label: "100%", value: 1.0 },
  { label: "150%", value: 1.5 },
  { label: "200%", value: 2.0 },
];

const COMMON_SIZES = [
  { label: "100x100", width: 100, height: 100 },
  { label: "320x320", width: 320, height: 320 },
  { label: "640x640", width: 640, height: 640 },
  { label: "800x600", width: 800, height: 600 },
  { label: "1024x768", width: 1024, height: 768 },
  { label: "1280x720", width: 1280, height: 720 },
  { label: "1920x1080", width: 1920, height: 1080 },
];

export const ResizePanel: React.FC<ResizePanelProps> = ({
  filename,
  imageUrl,
  originalWidth,
  originalHeight,
  onApply,
  onCancel,
}) => {
  const [tabValue, setTabValue] = useState(0);
  const [width, setWidth] = useState<number>(originalWidth);
  const [height, setHeight] = useState<number>(originalHeight);
  const [maintainAspectRatio, setMaintainAspectRatio] = useState(true);
  const [scale, setScale] = useState<number>(1.0);
  const [isApplying, setIsApplying] = useState(false);

  const aspectRatio = originalWidth / originalHeight;

  const handleWidthChange = useCallback(
    (newWidth: string) => {
      const w = parseInt(newWidth, 10);
      if (!Number.isNaN(w) && w > 0) {
        setWidth(w);
        if (maintainAspectRatio) {
          setHeight(Math.round(w / aspectRatio));
        }
      }
    },
    [maintainAspectRatio, aspectRatio]
  );

  const handleHeightChange = useCallback(
    (newHeight: string) => {
      const h = parseInt(newHeight, 10);
      if (!Number.isNaN(h) && h > 0) {
        setHeight(h);
        if (maintainAspectRatio) {
          setWidth(Math.round(h * aspectRatio));
        }
      }
    },
    [maintainAspectRatio, aspectRatio]
  );

  const handleAspectRatioToggle = useCallback(() => {
    setMaintainAspectRatio((prev) => {
      const newValue = !prev;
      if (newValue) {
        setHeight(Math.round(width / aspectRatio));
      }
      return newValue;
    });
  }, [width, aspectRatio]);

  const handleApplyResize = useCallback(async () => {
    setIsApplying(true);
    try {
      const { resizeImage } = await import("../api/client");
      const response = await resizeImage({
        filename,
        width,
        height,
        maintain_aspect_ratio: maintainAspectRatio,
      });
      onApply(response.result_filename);
    } catch (error) {
      console.error("Failed to resize image:", error);
    } finally {
      setIsApplying(false);
    }
  }, [filename, width, height, maintainAspectRatio, onApply]);

  const handleScaleChange = useCallback((_: Event, newValue: number | number[]) => {
    const s = newValue as number;
    setScale(s);
  }, []);

  const handleApplyScale = useCallback(async () => {
    setIsApplying(true);
    try {
      const { scaleImage } = await import("../api/client");
      const response = await scaleImage({
        filename,
        scale,
      });
      onApply(response.result_filename);
    } catch (error) {
      console.error("Failed to scale image:", error);
    } finally {
      setIsApplying(false);
    }
  }, [filename, scale, onApply]);

  const handleResetResize = useCallback(() => {
    setWidth(originalWidth);
    setHeight(originalHeight);
  }, [originalWidth, originalHeight]);

  const handleResetScale = useCallback(() => {
    setScale(1.0);
  }, []);

  const hasResizeChanges = width !== originalWidth || height !== originalHeight;
  const hasScaleChanges = scale !== 1.0;

  const getPreviewWidth = useCallback(() => {
    if (tabValue === 0) {
      return width;
    }
    return Math.round(originalWidth * scale);
  }, [tabValue, width, originalWidth, scale]);

  const getPreviewHeight = useCallback(() => {
    if (tabValue === 0) {
      return height;
    }
    return Math.round(originalHeight * scale);
  }, [tabValue, height, originalHeight, scale]);

  const newWidth = getPreviewWidth();
  const newHeight = getPreviewHeight();

  return (
    <Box sx={{ position: "relative", display: "flex", flexDirection: "column", gap: 2 }}>
      <Paper sx={{ p: 2, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <Stack direction="row" alignItems="center" spacing={2}>
          <ResizeIcon color="primary" />
          <Typography variant="h6">尺寸调整</Typography>
        </Stack>
        <Box sx={{ display: "flex", gap: 1 }}>
          <IconButton onClick={onCancel} color="error">
            <CloseIcon />
          </IconButton>
          <IconButton
            onClick={tabValue === 0 ? handleApplyResize : handleApplyScale}
            color="success"
            disabled={
              isApplying ||
              (tabValue === 0 && !hasResizeChanges) ||
              (tabValue === 1 && !hasScaleChanges)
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
          alt="Resize preview"
          sx={{
            width: "100%",
            maxWidth: 600,
            maxHeight: 400,
            objectFit: "contain",
            display: "block",
            margin: "0 auto",
            borderRadius: 1,
          }}
        />

        <Box sx={{ mt: 2, textAlign: "center" }}>
          <Typography variant="caption" color="text.secondary">
            原始尺寸: {originalWidth} × {originalHeight} px
          </Typography>
          <Typography variant="body2" fontWeight="medium" sx={{ mt: 0.5 }}>
            新尺寸: {newWidth} × {newHeight} px
          </Typography>
          {tabValue === 1 && (
            <Typography variant="caption" color="text.secondary" sx={{ ml: 1 }}>
              ({(scale * 100).toFixed(0)}%)
            </Typography>
          )}
        </Box>

        <Tabs
          value={tabValue}
          onChange={(_, v) => setTabValue(v)}
          sx={{ mt: 3, borderBottom: 1, borderColor: "divider" }}
        >
          <Tab label="调整尺寸" {...a11yProps(0)} icon={<ResizeIcon />} iconPosition="start" />
          <Tab label="缩放比例" {...a11yProps(1)} icon={<ScaleIcon />} iconPosition="start" />
        </Tabs>

        <TabPanel value={tabValue} index={0}>
          <Stack spacing={3}>
            <FormControlLabel
              control={<Switch checked={maintainAspectRatio} onChange={handleAspectRatioToggle} />}
              label="保持宽高比"
            />

            <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
              <TextField
                label="宽度 (px)"
                type="number"
                value={width}
                onChange={(e) => handleWidthChange(e.target.value)}
                inputProps={{ min: 1, max: 10000 }}
                fullWidth
                helperText={`原始值: ${originalWidth}`}
              />
              <TextField
                label="高度 (px)"
                type="number"
                value={height}
                onChange={(e) => handleHeightChange(e.target.value)}
                inputProps={{ min: 1, max: 10000 }}
                fullWidth
                helperText={`原始值: ${originalHeight}`}
                disabled={maintainAspectRatio}
              />
            </Stack>

            <Box>
              <Typography variant="body2" gutterBottom sx={{ mb: 1 }}>
                常用尺寸
              </Typography>
              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                {COMMON_SIZES.map((size) => (
                  <Button
                    key={size.label}
                    variant="outlined"
                    size="small"
                    onClick={() => {
                      setWidth(size.width);
                      setHeight(
                        maintainAspectRatio ? Math.round(size.width / aspectRatio) : size.height
                      );
                    }}
                    sx={{ minWidth: 80 }}
                  >
                    {size.label}
                  </Button>
                ))}
              </Stack>
            </Box>

            <Box sx={{ display: "flex", justifyContent: "center", gap: 2 }}>
              <Button
                variant="outlined"
                startIcon={<ResetIcon />}
                onClick={handleResetResize}
                disabled={!hasResizeChanges}
              >
                重置
              </Button>
              <Button
                variant="contained"
                startIcon={isApplying ? <CircularProgress size={16} /> : <CheckIcon />}
                onClick={handleApplyResize}
                disabled={!hasResizeChanges || isApplying}
              >
                应用调整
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
                  缩放比例
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {(scale * 100).toFixed(0)}%
                </Typography>
              </Box>
              <Slider
                value={scale}
                onChange={handleScaleChange}
                step={0.05}
                min={0.1}
                max={4}
                marks={PRESET_SCALES.map((s) => ({ value: s.value, label: s.label }))}
                valueLabelDisplay="auto"
              />
            </Box>

            <Box>
              <Typography variant="body2" gutterBottom sx={{ mb: 1 }}>
                预设比例
              </Typography>
              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                {PRESET_SCALES.map((preset) => (
                  <Button
                    key={preset.value}
                    variant={scale === preset.value ? "contained" : "outlined"}
                    size="small"
                    onClick={() => setScale(preset.value)}
                    sx={{ minWidth: 60 }}
                  >
                    {preset.label}
                  </Button>
                ))}
              </Stack>
            </Box>

            <Box sx={{ display: "flex", justifyContent: "center", gap: 2 }}>
              <Button
                variant="outlined"
                startIcon={<ResetIcon />}
                onClick={handleResetScale}
                disabled={!hasScaleChanges}
              >
                重置
              </Button>
              <Button
                variant="contained"
                startIcon={isApplying ? <CircularProgress size={16} /> : <CheckIcon />}
                onClick={handleApplyScale}
                disabled={!hasScaleChanges || isApplying}
              >
                应用缩放
              </Button>
            </Box>
          </Stack>
        </TabPanel>
      </Paper>
    </Box>
  );
};

export default ResizePanel;
