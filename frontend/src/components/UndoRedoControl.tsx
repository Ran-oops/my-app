import {
  DeleteSweep as ClearHistoryIcon,
  History as HistoryIcon,
  Redo as RedoIcon,
  Undo as UndoIcon,
} from "@mui/icons-material";
import { Box, Chip, IconButton, Menu, MenuItem, Tooltip, Typography } from "@mui/material";
import React from "react";
import type { ImageEditHistory } from "../hooks/useImageHistory";

interface UndoRedoControlProps {
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  history: ImageEditHistory[];
  historyIndex: number;
  onClearHistory?: () => void;
  onJumpToHistory?: (index: number) => void;
}

export const UndoRedoControl: React.FC<UndoRedoControlProps> = ({
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  history,
  historyIndex,
  onClearHistory,
  onJumpToHistory,
}) => {
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
  const menuOpen = Boolean(anchorEl);

  const handleMenuClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleClearHistory = () => {
    handleMenuClose();
    onClearHistory?.();
  };

  const handleJumpToHistory = (index: number) => {
    handleMenuClose();
    onJumpToHistory?.(index);
  };

  const formatOperationName = (operation: string) => {
    const operationNames: Record<string, string> = {
      uploaded: "上传",
      cropped: "裁剪",
      rotated: "旋转",
      flipped: "翻转",
      adjusted: "调整",
    };

    if (operation.startsWith("rotated")) {
      const match = operation.match(/rotated_.*?_(-?\d+)deg/);
      if (match) {
        return `旋转 ${match[1]}°`;
      }
    }

    if (operation.startsWith("adjusted")) {
      return "调整";
    }

    if (operation.startsWith("resized")) {
      const match = operation.match(/resized_.*?_(\d+)x(\d+)/);
      if (match) {
        return `调整尺寸 ${match[1]}x${match[2]}`;
      }
    }

    if (operation.startsWith("scaled")) {
      const match = operation.match(/scaled_.*?_(\d+)perc/);
      if (match) {
        return `缩放 ${match[1]}%`;
      }
    }

    if (operation.startsWith("flipped")) {
      const match = operation.match(/flipped_(horizontal|vertical)/);
      if (match) {
        return match[1] === "horizontal" ? "水平翻转" : "垂直翻转";
      }
    }

    return operationNames[operation] || operation;
  };

  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);

    if (diffMins < 1) return "刚刚";
    if (diffMins < 60) return `${diffMins}分钟前`;

    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}小时前`;

    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays}天前`;
  };

  const visibleHistory = history.slice(0, historyIndex + 1);

  return (
    <>
      <Box sx={{ display: "flex", gap: 0.5 }}>
        <Tooltip title="撤销 (Ctrl+Z)">
          <span>
            <IconButton onClick={onUndo} disabled={!canUndo} color="primary">
              <UndoIcon />
            </IconButton>
          </span>
        </Tooltip>

        <Tooltip title="重做 (Ctrl+Y)">
          <span>
            <IconButton onClick={onRedo} disabled={!canRedo} color="primary">
              <RedoIcon />
            </IconButton>
          </span>
        </Tooltip>

        <Tooltip title={`历史记录 (${visibleHistory.length}项)`}>
          <span>
            <IconButton
              onClick={handleMenuClick}
              color={history.length > 0 ? "primary" : "default"}
            >
              <HistoryIcon />
            </IconButton>
          </span>
        </Tooltip>
      </Box>

      <Menu
        anchorEl={anchorEl}
        open={menuOpen}
        onClose={handleMenuClose}
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "right",
        }}
        transformOrigin={{
          vertical: "top",
          horizontal: "right",
        }}
        PaperProps={{
          sx: {
            width: 320,
            maxHeight: 400,
          },
        }}
      >
        {visibleHistory.length === 0 ? (
          <MenuItem disabled>
            <Typography variant="body2" color="text.secondary">
              暂无历史记录
            </Typography>
          </MenuItem>
        ) : (
          <>
            {visibleHistory.map((item, index) => (
              <MenuItem
                key={`${item.operation}-${item.timestamp}`}
                onClick={() => handleJumpToHistory(index)}
                selected={index === historyIndex}
                sx={{ display: "flex", justifyContent: "space-between" }}
              >
                <Box sx={{ display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
                  <Typography variant="body2">{formatOperationName(item.operation)}</Typography>
                  <Typography variant="caption" color="text.secondary">
                    {formatTime(item.timestamp)}
                  </Typography>
                </Box>
                {index === historyIndex && (
                  <Chip
                    label="当前"
                    size="small"
                    color="primary"
                    variant="outlined"
                    sx={{ ml: 1, height: 20, fontSize: 10 }}
                  />
                )}
              </MenuItem>
            ))}
            <MenuItem
              onClick={handleClearHistory}
              sx={{ mt: 1, borderTop: 1, borderColor: "divider" }}
            >
              <Box sx={{ display: "flex", alignItems: "center", gap: 1, width: "100%" }}>
                <ClearHistoryIcon fontSize="small" color="error" />
                <Typography variant="body2" color="error">
                  清除历史
                </Typography>
              </Box>
            </MenuItem>
          </>
        )}
      </Menu>
    </>
  );
};

export default UndoRedoControl;
