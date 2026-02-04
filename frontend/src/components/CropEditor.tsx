import {
  Check as CheckIcon,
  Close as CloseIcon,
  Crop as CropIcon,
  GridOn as GridIcon,
  RotateLeft as RotateLeftIcon,
} from "@mui/icons-material";
import {
  Box,
  Button,
  FormControlLabel,
  IconButton,
  Paper,
  Switch,
  Typography,
} from "@mui/material";
import React, { type MouseEvent as ReactMouseEvent, useCallback, useRef, useState } from "react";

const ASPECT_RATIOS: Record<AspectRatio, { label: string; value: number }> = {
  free: { label: "自由", value: 0 },
  "1:1": { label: "1:1", value: 1 },
  "4:3": { label: "4:3", value: 4 / 3 },
  "16:9": { label: "16:9", value: 16 / 9 },
  "3:2": { label: "3:2", value: 3 / 2 },
  "9:16": { label: "9:16", value: 9 / 16 },
};

interface CropEditorProps {
  imageUrl: string;
  filename: string;
  onApply: (cropData: { x: number; y: number; width: number; height: number }) => void;
  onCancel: () => void;
  originalWidth?: number;
  originalHeight?: number;
}

type AspectRatio = "free" | "1:1" | "4:3" | "16:9" | "3:2" | "9:16";

type ResizeHandlePosition = "nw" | "ne" | "sw" | "se" | "n" | "s" | "e" | "w";

interface CropBox {
  x: number;
  y: number;
  width: number;
  height: number;
  angle?: number;
}

interface HandlePosition {
  left?: string | number;
  top?: string | number;
  right?: string | number;
  bottom?: string | number;
  transform?: string;
}

interface DragState {
  isDragging: boolean;
  isResizing: boolean;
  isRotating: boolean;
  startX: number;
  startY: number;
  startCrop: CropBox;
  resizeHandle?: ResizeHandlePosition;
}

export const CropEditor: React.FC<CropEditorProps> = ({
  imageUrl,
  onApply,
  onCancel,
  originalWidth = 800,
  originalHeight = 600,
}) => {
  const [imageSize, setImageSize] = useState({ width: 0, height: 0 });
  const [crop, setCrop] = useState<CropBox>({
    x: 50,
    y: 50,
    width: originalWidth * 0.6,
    height: originalHeight * 0.6,
    angle: 0,
  });
  const [showGrid, setShowGrid] = useState(false);
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>("free");
  const [dragState, setDragState] = useState<DragState>({
    isDragging: false,
    isResizing: false,
    isRotating: false,
    startX: 0,
    startY: 0,
    startCrop: crop,
  });

  const containerRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);

  const handleImageLoad = useCallback(() => {
    if (imageRef.current) {
      const { width, height } = imageRef.current;
      setImageSize({ width, height });
      setCrop({
        x: width * 0.1,
        y: height * 0.1,
        width: width * 0.8,
        height: height * 0.8,
        angle: 0,
      });
    }
  }, []);

  const getCropPercentage = useCallback((): CropBox => {
    const scaleX = originalWidth / imageSize.width;
    const scaleY = originalHeight / imageSize.height;

    return {
      x: Math.round(crop.x * scaleX),
      y: Math.round(crop.y * scaleY),
      width: Math.round(crop.width * scaleX),
      height: Math.round(crop.height * scaleY),
    };
  }, [crop, imageSize, originalWidth, originalHeight]);

  const handleMouseDown = useCallback(
    (e: ReactMouseEvent, resizeHandle?: DragState["resizeHandle"], isRotation?: boolean) => {
      e.stopPropagation();
      setDragState({
        isDragging: !resizeHandle && !isRotation,
        isResizing: !!resizeHandle,
        isRotating: !!isRotation,
        startX: e.clientX,
        startY: e.clientY,
        startCrop: crop,
        resizeHandle,
      });
    },
    [crop]
  );

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (
        !containerRef.current ||
        (!dragState.isDragging && !dragState.isResizing && !dragState.isRotating)
      )
        return;

      const deltaX = e.clientX - dragState.startX;
      const deltaY = e.clientY - dragState.startY;

      setCrop((prevCrop) => {
        const newCrop = { ...prevCrop };

        if (dragState.isRotating) {
          const centerX = prevCrop.x + prevCrop.width / 2;
          const centerY = prevCrop.y + prevCrop.height / 2;
          const angleRad = Math.atan2(e.clientY - centerY, e.clientX - centerX);
          const startAngle = Math.atan2(dragState.startY - centerY, dragState.startX - centerX);
          const angleChange = (angleRad - startAngle) * (180 / Math.PI);

          newCrop.angle = Math.max(-45, Math.min(45, angleChange));
        } else if (dragState.isDragging) {
          newCrop.x = Math.max(
            0,
            Math.min(imageSize.width - prevCrop.width, dragState.startCrop.x + deltaX)
          );
          newCrop.y = Math.max(
            0,
            Math.min(imageSize.height - prevCrop.height, dragState.startCrop.y + deltaY)
          );
        } else if (dragState.isResizing && dragState.resizeHandle) {
          const handle = dragState.resizeHandle;
          const minX = 50;
          const minY = 50;

          if (handle.includes("n")) {
            const newHeight = dragState.startCrop.height - deltaY;
            if (newHeight >= minY) {
              newCrop.y = Math.max(0, dragState.startCrop.y + deltaY);
              newCrop.height = Math.min(imageSize.height - newCrop.y, newHeight);
            }
          }
          if (handle.includes("s")) {
            newCrop.height = Math.min(minY, Math.max(minY, dragState.startCrop.height + deltaY));
            newCrop.height = Math.min(imageSize.height - newCrop.y, newCrop.height);
          }
          if (handle.includes("w")) {
            const newWidth = dragState.startCrop.width - deltaX;
            if (newWidth >= minX) {
              newCrop.x = Math.max(0, dragState.startCrop.x + deltaX);
              newCrop.width = Math.min(imageSize.width - newCrop.x, newWidth);
            }
          }
          if (handle.includes("e")) {
            newCrop.width = Math.min(minX, Math.max(minX, dragState.startCrop.width + deltaX));
            newCrop.width = Math.min(imageSize.width - newCrop.x, newCrop.width);
          }
        }

        return newCrop;
      });
    },
    [dragState, imageSize]
  );

  const handleMouseUp = useCallback(() => {
    setDragState({
      isDragging: false,
      isResizing: false,
      isRotating: false,
      startX: 0,
      startY: 0,
      startCrop: crop,
    });
  }, [crop]);

  React.useEffect(() => {
    if (dragState.isDragging || dragState.isResizing) {
      window.addEventListener("mousemove", handleMouseMove);
      window.addEventListener("mouseup", handleMouseUp);
      return () => {
        window.removeEventListener("mousemove", handleMouseMove);
        window.removeEventListener("mouseup", handleMouseUp);
      };
    }
  }, [dragState, handleMouseMove, handleMouseUp]);

  const applyAspectRatio = useCallback(
    (ratio: AspectRatio) => {
      if (!imageSize.width) return;

      const ratioValue = ASPECT_RATIOS[ratio].value;
      if (ratioValue === 0) {
        setAspectRatio("free");
        return;
      }

      setCrop(() => {
        let width = Math.min(600, imageSize.width * 0.8);
        let height = width / ratioValue;

        if (height > imageSize.height * 0.8) {
          height = imageSize.height * 0.8;
          width = height * ratioValue;
        }

        const x = (imageSize.width - width) / 2;
        const y = (imageSize.height - height) / 2;

        return { x, y, width, height, angle: 0 };
      });

      setAspectRatio(ratio);
    },
    [imageSize.width, imageSize.height]
  );

  const renderResizeHandle = (position: ResizeHandlePosition) => {
    const positions: Record<ResizeHandlePosition, HandlePosition> = {
      nw: { left: -6, top: -6 },
      ne: { right: -6, top: -6 },
      sw: { left: -6, bottom: -6 },
      se: { right: -6, bottom: -6 },
      n: { left: "50%", top: -6, transform: "translateX(-50%)" },
      s: { left: "50%", bottom: -6, transform: "translateX(-50%)" },
      e: { right: -6, top: "50%", transform: "translateY(-50%)" },
      w: { left: -6, top: "50%", transform: "translateY(-50%)" },
    };

    if (!position) return null;

    const pos = positions[position];
    const cursor =
      position === "nw" || position === "se"
        ? "nwse-resize"
        : position === "ne" || position === "sw"
          ? "nesw-resize"
          : position === "n" || position === "s"
            ? "ns-resize"
            : "ew-resize";

    return (
      <Box
        onMouseDown={(e) => handleMouseDown(e as ReactMouseEvent, position)}
        sx={{
          position: "absolute",
          ...pos,
          width: 12,
          height: 12,
          backgroundColor: "#fff",
          border: "2px solid #667eea",
          borderRadius: "50%",
          cursor,
          zIndex: 10,
        }}
      />
    );
  };

  const renderGrid = () => {
    if (!showGrid) return null;

    const gridSize = 50;
    const lines = [];

    for (let i = 1; i < crop.width / gridSize; i++) {
      const x = ((i * gridSize) / crop.width) * 100;
      lines.push(
        <line
          key={`v-${i}`}
          x1={`${x}%`}
          y1="0"
          x2={`${x}%`}
          y2="100%"
          stroke="rgba(255,255,255,0.3)"
          strokeWidth="1"
          vectorEffect="non-scaling-stroke"
        />
      );
    }

    for (let i = 1; i < crop.height / gridSize; i++) {
      const y = ((i * gridSize) / crop.height) * 100;
      lines.push(
        <line
          key={`h-${i}`}
          x1="0"
          y1={`${y}%`}
          x2="100%"
          y2={`${y}%`}
          stroke="rgba(255,255,255,0.3)"
          strokeWidth="1"
          vectorEffect="non-scaling-stroke"
        />
      );
    }

    return (
      <svg
        width="100%"
        height="100%"
        style={{ position: "absolute", top: 0, left: 0, pointerEvents: "none" }}
      >
        <title>Crop grid overlay</title>
        {lines}
      </svg>
    );
  };

  const renderRotationHandle = () => {
    if (!crop.angle || crop.angle === 0) return null;

    return (
      <Box
        onMouseDown={(e) => handleMouseDown(e as ReactMouseEvent, undefined, true)}
        sx={{
          position: "absolute",
          top: -20,
          left: "50%",
          transform: "translateX(-50%)",
          width: 20,
          height: 20,
          borderRadius: "50%",
          backgroundColor: "rgba(102, 126, 234, 0.9)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          cursor: "grab",
          zIndex: 10,
          "&:active": {
            cursor: "grabbing",
            backgroundColor: "#667eea",
          },
        }}
      >
        <RotateLeftIcon sx={{ color: "#fff", fontSize: 14 }} />
      </Box>
    );
  };

  const handleApply = () => {
    onApply(getCropPercentage());
  };

  return (
    <Box sx={{ position: "relative", display: "flex", flexDirection: "column", gap: 2 }}>
      <Paper sx={{ p: 2, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
          <CropIcon color="primary" />
          <Typography variant="h6">裁剪图像</Typography>
        </Box>
        <Box sx={{ display: "flex", gap: 1 }}>
          <IconButton onClick={onCancel} color="error">
            <CloseIcon />
          </IconButton>
          <IconButton onClick={handleApply} color="success">
            <CheckIcon />
          </IconButton>
        </Box>
      </Paper>

      <Box
        ref={containerRef}
        sx={{
          position: "relative",
          width: "fit-content",
          margin: "0 auto",
          userSelect: "none",
        }}
      >
        <img
          ref={imageRef}
          src={imageUrl}
          alt="Crop target"
          onLoad={handleImageLoad}
          style={{
            maxWidth: "100%",
            display: "block",
            pointerEvents: "none",
          }}
        />

        {imageSize.width > 0 && (
          <Box
            onMouseDown={(e) => handleMouseDown(e as ReactMouseEvent)}
            sx={{
              position: "absolute",
              left: crop.x,
              top: crop.y,
              width: crop.width,
              height: crop.height,
              border: "2px dashed #667eea",
              backgroundColor: "rgba(102, 126, 234, 0.1)",
              cursor: "move",
              transform: crop.angle ? `rotate(${crop.angle}deg)` : undefined,
              transformOrigin: "center center",
              transition: crop.angle ? "transform 0.1s ease-out" : "none",
            }}
          >
            {renderGrid()}
            {renderResizeHandle("nw")}
            {renderResizeHandle("n")}
            {renderResizeHandle("ne")}
            {renderResizeHandle("e")}
            {renderResizeHandle("se")}
            {renderResizeHandle("s")}
            {renderResizeHandle("sw")}
            {renderResizeHandle("w")}
            {renderRotationHandle()}

            <Box
              sx={{
                position: "absolute",
                top: "50%",
                left: "50%",
                transform: "translate(-50%, -50%)",
                backgroundColor: "rgba(102, 126, 234, 0.3)",
                color: "#fff",
                padding: "4px 12px",
                borderRadius: 4,
                fontSize: 12,
                pointerEvents: "none",
                zIndex: 5,
              }}
            >
              {Math.round(crop.width)} × {Math.round(crop.height)}
              {crop.angle && crop.angle !== 0 && (
                <Box component="span" sx={{ ml: 1, color: "#ffe082" }}>
                  {Math.round(crop.angle)}°
                </Box>
              )}
            </Box>
          </Box>
        )}
      </Box>

      <Paper sx={{ p: 2 }}>
        <Box sx={{ mb: 2 }}>
          <Box
            sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 1 }}
          >
            <Typography variant="body2">
              裁剪区域尺寸: {Math.round(crop.width)} × {Math.round(crop.height)}px
            </Typography>
            <FormControlLabel
              control={
                <Switch
                  checked={showGrid}
                  onChange={(e) => setShowGrid(e.target.checked)}
                  icon={<GridIcon />}
                  checkedIcon={<GridIcon />}
                  size="small"
                />
              }
              label="网格"
              componentsProps={{
                typography: {
                  variant: "caption",
                  sx: { display: "flex", alignItems: "center", gap: 0.5 },
                },
              }}
            />
          </Box>
          <Typography variant="body2">
            图像尺寸: {imageSize.width} × {imageSize.height}px
          </Typography>
          {crop.angle && crop.angle !== 0 && (
            <Typography variant="body2" sx={{ color: "warning.main", mt: 0.5 }}>
              旋转角度: {Math.round(crop.angle)}°
            </Typography>
          )}
        </Box>
        <Box sx={{ display: "flex", justifyContent: "center", gap: 1, mb: 2 }}>
          <Button
            variant="outlined"
            size="small"
            startIcon={<RotateLeftIcon />}
            onClick={() => setCrop((prev) => ({ ...prev, angle: (prev.angle || 0) - 15 }))}
            disabled={(crop.angle || 0) <= -45}
          >
            -15°
          </Button>
          <Button
            variant="outlined"
            size="small"
            onClick={() => setCrop((prev) => ({ ...prev, angle: (prev.angle || 0) + 15 }))}
            disabled={(crop.angle || 0) >= 45}
          >
            +15°
          </Button>
        </Box>
        <Box sx={{ mb: 2 }}>
          <Typography variant="body2" gutterBottom sx={{ mb: 1 }}>
            预设比例
          </Typography>
          <Box sx={{ display: "flex", gap: 0.5, flexWrap: "wrap", justifyContent: "center" }}>
            {(Object.keys(ASPECT_RATIOS) as AspectRatio[]).map((ratio) => (
              <Button
                key={ratio}
                variant={aspectRatio === ratio ? "contained" : "outlined"}
                size="small"
                onClick={() => applyAspectRatio(ratio)}
                sx={{
                  minWidth: 60,
                  fontSize: 12,
                }}
              >
                {ASPECT_RATIOS[ratio].label}
              </Button>
            ))}
          </Box>
        </Box>
        <Box sx={{ display: "flex", justifyContent: "center" }}>
          <Button variant="contained" startIcon={<CheckIcon />} onClick={handleApply} fullWidth>
            应用裁剪
          </Button>
        </Box>
      </Paper>
    </Box>
  );
};

export default CropEditor;
