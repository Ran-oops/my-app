import {
  Check as CheckIcon,
  Edit as EditIcon,
  HourglassEmpty as PendingIcon,
  Visibility as ViewIcon,
} from "@mui/icons-material";
import {
  Box,
  CircularProgress,
  Divider,
  IconButton,
  List,
  ListItem,
  ListItemIcon,
  Paper,
  Typography,
} from "@mui/material";
import { AnimatePresence, motion } from "framer-motion";
import type React from "react";

interface EditChainPreviewProps {
  operations: Array<{
    type: string;
    operationName: string;
    params: Record<string, unknown>;
    outputFilename: string;
    timestamp: number;
  }>;
  currentIndex: number;
  onJumpToOperation?: (index: number) => void;
  onClear?: () => void;
}

const OPERATION_ICONS: Record<string, string> = {
  crop: "✂️",
  rotate: "🔄",
  flip: "🔀",
  adjust: "🎛️",
  resize: "📏",
  scale: "📐",
  sharpen: "🔍",
  blur: "💨",
  denoise: "🧹",
  "auto-enhance": "✨",
  filter: "🎨",
  custom: "🎯",
};

export const EditChainPreview: React.FC<EditChainPreviewProps> = ({
  operations,
  currentIndex,
  onJumpToOperation,
  onClear,
}) => {
  const formatParams = (params: Record<string, unknown>): string => {
    const entries = Object.entries(params).filter(([_, v]) => v !== undefined && v !== null);
    if (entries.length === 0) return "";

    return entries
      .map(([key, value]) => {
        if (typeof value === "boolean") {
          return `${key}: ${value ? "是" : "否"}`;
        }
        return `${key}: ${String(value).slice(0, 20)}`;
      })
      .join(", ");
  };

  const formatTime = (timestamp: number): string => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" });
  };

  const hasOperations = operations.length > 0;

  return (
    <Paper sx={{ p: 2, maxHeight: 400, overflow: "auto" }}>
      <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 2 }}>
        <Typography variant="h6">编辑链</Typography>
        <Typography variant="caption" color="text.secondary">
          {hasOperations ? `${currentIndex + 1} / ${operations.length}` : "未应用编辑"}
        </Typography>
        {onClear && hasOperations && (
          <IconButton onClick={onClear} size="small">
            <CircularProgress size={16} color="error" />
          </IconButton>
        )}
      </Box>

      <List>
        <AnimatePresence mode="popLayout">
          {operations.map((op, index) => {
            return (
              <motion.div
                key={op.timestamp}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
              >
                <ListItem
                  onClick={() => index <= currentIndex && onJumpToOperation?.(index)}
                  sx={{
                    pointerEvents: index > currentIndex ? "none" : "auto",
                    cursor: index <= currentIndex ? "pointer" : "default",
                    bgcolor: index === currentIndex ? "action.selected" : "transparent",
                    "&:hover": {
                      bgcolor: index <= currentIndex ? "action.hover" : "transparent",
                    },
                    borderLeft: index <= currentIndex ? "4px solid #667eea" : "1px solid divider",
                  }}
                >
                  <ListItemIcon>
                    {index < currentIndex ? (
                      <CheckIcon color="success" />
                    ) : index === currentIndex ? (
                      <PendingIcon color="info" />
                    ) : (
                      <ViewIcon color="disabled" />
                    )}
                  </ListItemIcon>
                  <Box sx={{ ml: 1 }}>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <Typography
                        variant="body2"
                        fontWeight={index === currentIndex ? "bold" : "regular"}
                      >
                        {OPERATION_ICONS[op.type] || "✏️"} {op.operationName}
                      </Typography>
                    </Box>
                    {formatParams(op.params) && (
                      <Typography variant="caption" color="text.secondary" display="block">
                        {formatParams(op.params)}
                      </Typography>
                    )}
                    <Typography variant="caption" color="text.secondary">
                      {formatTime(op.timestamp)}
                    </Typography>
                  </Box>
                </ListItem>
                {index < operations.length - 1 && <Divider />}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </List>

      {!hasOperations && (
        <Box sx={{ textAlign: "center", py: 4, color: "text.secondary" }}>
          <EditIcon sx={{ fontSize: 48, mb: 1, opacity: 0.5 }} />
          <Typography variant="body2">暂无编辑操作</Typography>
          <Typography variant="caption">开始编辑图像后将在此显示编辑历史</Typography>
        </Box>
      )}
    </Paper>
  );
};

export default EditChainPreview;
