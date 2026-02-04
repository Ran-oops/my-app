import {
  Check as CheckIcon,
  Close as CloseIcon,
  Flip as FlipHorizontalIcon,
  Flip as FlipVerticalIcon,
  RotateLeft as RotateLeftIcon,
  RotateRight as RotateRightIcon,
} from "@mui/icons-material";
import {
  Box,
  Button,
  CircularProgress,
  IconButton,
  Paper,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";
import type React from "react";
import { useState } from "react";

interface RotateFlipPanelProps {
  filename: string;
  imageUrl: string;
  onApply: (resultFilename: string) => void;
  onCancel: () => void;
}

type RotationAngle = 0 | 90 | 180 | 270;

export const RotateFlipPanel: React.FC<RotateFlipPanelProps> = ({
  filename,
  imageUrl,
  onApply,
  onCancel,
}) => {
  const [rotation, setRotation] = useState<RotationAngle>(0);
  const [flip, setFlip] = useState<"none" | "horizontal" | "vertical">("none");
  const [isApplying, setIsApplying] = useState(false);

  const hasChanges = rotation !== 0 || flip !== "none";

  const handleRotationChange = (
    _event: React.MouseEvent<HTMLElement>,
    newRotation: RotationAngle | null
  ) => {
    if (newRotation !== null) {
      setRotation(newRotation);
    }
  };

  const toggleHorizontalFlip = () => {
    setFlip((prev) => (prev === "horizontal" ? "none" : "horizontal"));
  };

  const toggleVerticalFlip = () => {
    setFlip((prev) => (prev === "vertical" ? "none" : "vertical"));
  };

  const handleReset = () => {
    setRotation(0);
    setFlip("none");
  };

  const handleApply = async () => {
    if (!hasChanges) return;

    setIsApplying(true);
    try {
      const { rotateImage, flipImage } = await import("../api/client");

      let resultFilename = filename;

      if (rotation !== 0) {
        const response = await rotateImage({
          filename: resultFilename,
          angle: rotation,
          direction: "clockwise",
        });
        resultFilename = response.result_filename;
      }

      if (flip !== "none") {
        const response = await flipImage({
          filename: resultFilename,
          axis: flip,
        });
        resultFilename = response.result_filename;
      }

      onApply(resultFilename);
    } catch (error) {
      console.error("Failed to apply rotation/flip:", error);
    } finally {
      setIsApplying(false);
    }
  };

  const getTransformStyle = (): React.CSSProperties => {
    let transform = "";
    if (rotation) {
      transform += `rotate(${rotation}deg) `;
    }
    if (flip === "horizontal") {
      transform += "scaleX(-1) ";
    }
    if (flip === "vertical") {
      transform += "scaleY(-1) ";
    }
    return {
      transform: transform.trim() || "none",
      transition: "transform 0.3s ease-in-out",
    };
  };

  return (
    <Box sx={{ position: "relative", display: "flex", flexDirection: "column", gap: 2 }}>
      <Paper sx={{ p: 2, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <Stack direction="row" alignItems="center" spacing={2}>
          <RotateRightIcon color="primary" />
          <Typography variant="h6">旋转和翻转</Typography>
        </Stack>
        <Box sx={{ display: "flex", gap: 1 }}>
          <IconButton onClick={onCancel} color="error">
            <CloseIcon />
          </IconButton>
          <IconButton onClick={handleApply} color="success" disabled={!hasChanges || isApplying}>
            {isApplying ? <CircularProgress size={20} /> : <CheckIcon />}
          </IconButton>
        </Box>
      </Paper>

      <Paper sx={{ p: 2 }}>
        <Box
          component="img"
          src={imageUrl}
          alt="Rotate/Flip preview"
          sx={{
            width: "100%",
            maxWidth: 600,
            maxHeight: 400,
            objectFit: "contain",
            display: "block",
            margin: "0 auto",
            borderRadius: 1,
            ...getTransformStyle(),
          }}
        />

        <Box sx={{ mt: 3 }}>
          <Typography variant="body2" gutterBottom sx={{ mb: 2 }}>
            旋转角度
          </Typography>
          <ToggleButtonGroup
            value={rotation}
            exclusive
            onChange={handleRotationChange}
            aria-label="rotation angle"
            sx={{ display: "flex", gap: 1, justifyContent: "center" }}
          >
            <ToggleButton value={0} aria-label="0度">
              0°
            </ToggleButton>
            <ToggleButton value={90} aria-label="90度">
              90°
            </ToggleButton>
            <ToggleButton value={180} aria-label="180度">
              180°
            </ToggleButton>
            <ToggleButton value={270} aria-label="270度">
              270°
            </ToggleButton>
          </ToggleButtonGroup>
        </Box>

        <Box sx={{ mt: 4 }}>
          <Typography variant="body2" gutterBottom sx={{ mb: 2 }}>
            翻转
          </Typography>
          <Stack direction="row" spacing={2} justifyContent="center">
            <Button
              variant={flip === "horizontal" ? "contained" : "outlined"}
              startIcon={<FlipHorizontalIcon />}
              onClick={toggleHorizontalFlip}
              sx={{ px: 3 }}
            >
              水平翻转
            </Button>
            <Button
              variant={flip === "vertical" ? "contained" : "outlined"}
              startIcon={<FlipVerticalIcon />}
              onClick={toggleVerticalFlip}
              sx={{ px: 3 }}
            >
              垂直翻转
            </Button>
          </Stack>
        </Box>

        <Box sx={{ mt: 4, display: "flex", justifyContent: "center", gap: 2 }}>
          <Button
            variant="outlined"
            startIcon={<RotateLeftIcon />}
            onClick={handleReset}
            disabled={!hasChanges}
          >
            重置
          </Button>
          <Button
            variant="contained"
            startIcon={isApplying ? <CircularProgress size={16} /> : <CheckIcon />}
            onClick={handleApply}
            disabled={!hasChanges || isApplying}
          >
            应用
          </Button>
        </Box>

        {hasChanges && (
          <Box sx={{ mt: 2, textAlign: "center" }}>
            <Typography variant="caption" color="text.secondary">
              预览: {rotation}°{" "}
              {flip !== "none" && (flip === "horizontal" ? "+ 水平翻转" : "+ 垂直翻转")}
            </Typography>
          </Box>
        )}
      </Paper>
    </Box>
  );
};

export default RotateFlipPanel;
