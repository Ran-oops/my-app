import {
  Check as CheckIcon,
  Close as CloseIcon,
  RotateLeft as ResetIcon,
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

interface FilterPanelProps {
  filename: string;
  imageUrl: string;
  onApply: (resultFilename: string) => void;
  onCancel: () => void;
}

const FILTERS = [
  { id: "grayscale", name: "黑白", icon: "⬛" },
  { id: "sepia", name: "怀旧", icon: "🟤" },
  { id: "vintage", name: "复古", icon: "📜" },
  { id: "polaroid", name: "宝丽来", icon: "📷" },
  { id: "warm", name: "暖色", icon: "☀️" },
  { id: "cool", name: "冷色", icon: "❄️" },
  { id: "dramatic", name: "戏剧", icon: "🎭" },
  { id: "bw_film", name: "黑白胶片", icon: "🎬" },
  { id: "kodachrome", name: "柯达", icon: "🌈" },
];

export const FilterPanel: React.FC<FilterPanelProps> = ({
  filename,
  imageUrl,
  onApply,
  onCancel,
}) => {
  const [selectedFilter, setSelectedFilter] = useState<string>("");
  const [intensity, setIntensity] = useState(1.0);
  const [isApplying, setIsApplying] = useState(false);

  const hasFilter = selectedFilter !== "";

  const handleApply = useCallback(async () => {
    if (!hasFilter) return;

    setIsApplying(true);
    try {
      const { applyFilter } = await import("../api/client");
      const response = await applyFilter({
        filename,
        filter_type: selectedFilter,
        intensity,
      });
      onApply(response.result_filename);
    } catch (error) {
      console.error("Failed to apply filter:", error);
    } finally {
      setIsApplying(false);
    }
  }, [filename, selectedFilter, intensity, hasFilter, onApply]);

  const handleReset = useCallback(() => {
    setSelectedFilter("");
    setIntensity(1.0);
  }, []);

  const getFilterStyle = useCallback((): React.CSSProperties => {
    const filterStyles: Record<string, string> = {
      grayscale: "grayscale(100%)",
      sepia: "sepia(100%)",
      vintage: "sepia(80%) contrast(1.1) brightness(1.05)",
      polaroid: "contrast(1.1) brightness(1.05) saturate(0.9)",
      warm: "saturate(1.1) brightness(1.05) sepia(0.2)",
      cool: "saturate(0.9) brightness(1.05) hue-rotate(180deg)",
      dramatic: "contrast(1.3) saturate(1.1) brightness(1.1)",
      bw_film: "grayscale(100%) contrast(1.2) brightness(1.1)",
      kodachrome: "saturate(1.2) contrast(1.15) brightness(1.05)",
    };

    return {
      filter: selectedFilter ? filterStyles[selectedFilter] || "none" : "none",
      transition: "filter 0.3s ease-out",
    };
  }, [selectedFilter]);

  const getIntensityLabel = () => {
    if (intensity <= 0.25) return "轻微";
    if (intensity <= 0.5) return "较轻";
    if (intensity <= 0.75) return "中等";
    if (intensity <= 1.0) return "标准";
    if (intensity <= 1.5) return "较强";
    return "最强";
  };

  return (
    <Box sx={{ position: "relative", display: "flex", flexDirection: "column", gap: 2 }}>
      <Paper sx={{ p: 2, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <Stack direction="row" alignItems="center" spacing={2}>
          <Typography variant="h6">滤镜效果</Typography>
        </Stack>
        <Box sx={{ display: "flex", gap: 1 }}>
          <IconButton onClick={onCancel} color="error">
            <CloseIcon />
          </IconButton>
          <IconButton onClick={handleApply} color="success" disabled={!hasFilter || isApplying}>
            {isApplying ? <CircularProgress size={20} /> : <CheckIcon />}
          </IconButton>
        </Box>
      </Paper>

      <Paper sx={{ p: 2 }}>
        <Box
          component="img"
          src={imageUrl}
          alt="Filter preview"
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
          <Typography variant="body2" gutterBottom sx={{ mb: 2 }}>
            选择滤镜
          </Typography>
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            {FILTERS.map((filter) => (
              <Button
                key={filter.id}
                variant={selectedFilter === filter.id ? "contained" : "outlined"}
                onClick={() => setSelectedFilter(filter.id)}
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 0.5,
                  py: 1.5,
                  px: 2,
                  minWidth: 100,
                  flex: "0 0 auto",
                  textTransform: "none",
                }}
              >
                <Box sx={{ fontSize: "1.5rem" }}>{filter.icon}</Box>
                <Typography variant="caption">{filter.name}</Typography>
              </Button>
            ))}
          </Stack>
        </Box>

        {selectedFilter && (
          <Box sx={{ mt: 3 }}>
            <Box
              sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 1 }}
            >
              <Typography variant="body2" fontWeight="medium">
                滤镜强度
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {intensity.toFixed(2)} ({getIntensityLabel()})
              </Typography>
            </Box>
            <Slider
              value={intensity}
              onChange={(_, newValue) => setIntensity(newValue as number)}
              step={0.05}
              min={0.1}
              max={2.0}
              marks={[
                { value: 0.1, label: "10%" },
                { value: 1.0, label: "100%" },
                { value: 2.0, label: "200%" },
              ]}
              valueLabelDisplay="auto"
            />
          </Box>
        )}

        {selectedFilter && (
          <Box sx={{ mt: 3, display: "flex", justifyContent: "center", gap: 2 }}>
            <Button variant="outlined" startIcon={<ResetIcon />} onClick={handleReset}>
              重置
            </Button>
            <Button
              variant="contained"
              startIcon={isApplying ? <CircularProgress size={16} /> : <CheckIcon />}
              onClick={handleApply}
              disabled={isApplying}
            >
              应用滤镜
            </Button>
          </Box>
        )}
      </Paper>
    </Box>
  );
};

export default FilterPanel;
