import {
  Delete as DeleteIcon,
  Download as DownloadIcon,
  Error as ErrorIcon,
  ExpandMore as ExpandMoreIcon,
  Pending as PendingIcon,
  CheckCircle as SuccessIcon,
} from "@mui/icons-material";
import {
  Accordion,
  AccordionActions,
  AccordionDetails,
  AccordionSummary,
  Box,
  Button,
  Chip,
  CircularProgress,
  IconButton,
  List,
  ListItem,
  ListItemText,
  Paper,
  Typography,
} from "@mui/material";
import { motion } from "framer-motion";
import { useBatchOperations } from "../hooks/useBatchOperations";

type BatchOperationType = "upload" | "style_transfer" | "edit";

interface BatchOperation {
  id: string;
  type: BatchOperationType;
  timestamp: number;
  status: "pending" | "processing" | "completed" | "failed";
  total: number;
  count: number;
  results?: Array<{
    success: boolean;
    file: string;
    output?: string;
    error?: string;
    processing_time?: number;
  }>;
  error?: string;
  processing_time?: number;
  downloadable?: boolean;
}

interface BatchOperationResult {
  success: boolean;
  file: string;
  output?: string;
  error?: string;
  processing_time?: number;
}

type StatusColor = "default" | "info" | "success" | "error" | "warning" | "primary" | "secondary";

const operationLabels: Record<BatchOperation["type"], string> = {
  upload: "批量上传",
  style_transfer: "批量风格迁移",
  edit: "批量编辑",
};

const statusLabels: Record<BatchOperation["status"], string> = {
  pending: "等待中",
  processing: "处理中",
  completed: "已完成",
  failed: "失败",
};

const statusColors: Record<BatchOperation["status"], StatusColor> = {
  pending: "default",
  processing: "info",
  completed: "success",
  failed: "error",
};

const StatusIcon = ({ status }: { status: BatchOperation["status"] }) => {
  switch (status) {
    case "pending":
      return <PendingIcon color="action" />;
    case "processing":
      return <CircularProgress size={20} color="info" />;
    case "completed":
      return <SuccessIcon color="success" />;
    case "failed":
      return <ErrorIcon color="error" />;
  }
};

const OperationSummary = ({ operation }: { operation: BatchOperation }) => {
  const formatTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleTimeString("zh-CN", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const successCount =
    operation.results?.filter((r: BatchOperationResult) => r.success).length || 0;
  const failedCount =
    operation.results?.filter((r: BatchOperationResult) => !r.success).length || 0;

  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
      <StatusIcon status={operation.status} />
      <Typography variant="body2" component="span">
        {operationLabels[operation.type]}
      </Typography>
      <Chip
        label={statusLabels[operation.status]}
        size="small"
        color={statusColors[operation.status]}
      />
      {operation.status === "completed" && (
        <>
          <Chip
            label={`${successCount}/${operation.total} 成功`}
            size="small"
            color="success"
            variant="outlined"
          />
          {failedCount > 0 && (
            <Chip label={`${failedCount} 失败`} size="small" color="error" variant="outlined" />
          )}
        </>
      )}
      {operation.processing_time && (
        <Typography variant="caption" color="text.secondary">
          {operation.processing_time.toFixed(2)}s
        </Typography>
      )}
      <Typography variant="caption" color="text.secondary" sx={{ ml: "auto" }}>
        {formatTime(operation.timestamp)}
      </Typography>
    </Box>
  );
};

const ResultItem = ({ result }: { result: BatchOperationResult }) => (
  <ListItem disableGutters dense>
    <ListItemText
      primary={
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          {result.success ? (
            <SuccessIcon color="success" fontSize="small" />
          ) : (
            <ErrorIcon color="error" fontSize="small" />
          )}
          <Typography variant="body2">{result.file}</Typography>
        </Box>
      }
      secondary={
        result.success
          ? result.output && (
              <Typography variant="caption" color="success.main">
                结果: {result.output}
              </Typography>
            )
          : result.error && (
              <Typography variant="caption" color="error">
                {result.error}
              </Typography>
            )
      }
      primaryTypographyProps={{ variant: "body2" }}
      secondaryTypographyProps={{ variant: "caption" }}
    />
  </ListItem>
);

export const BatchOperationsPanel: React.FC = () => {
  const { operations, downloadBatch, removeOperation, clearOperations } = useBatchOperations();

  if (operations.length === 0) {
    return null;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Paper sx={{ p: 2 }}>
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            mb: 2,
          }}
        >
          <Typography variant="h6">批量操作历史</Typography>
          <Button size="small" onClick={clearOperations}>
            清除全部
          </Button>
        </Box>

        {operations.map((operation) => (
          <Accordion key={operation.id} defaultExpanded={operations.length < 3}>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <OperationSummary operation={operation} />
            </AccordionSummary>
            <AccordionDetails>
              {operation.status === "processing" ? (
                <Box sx={{ display: "flex", alignItems: "center", gap: 2, py: 2 }}>
                  <CircularProgress size={20} color="info" />
                  <Typography variant="body2">
                    处理中: {operation.count}/{operation.total}
                  </Typography>
                </Box>
              ) : operation.status === "failed" ? (
                <Box sx={{ p: 2, bgcolor: "error.light", borderRadius: 1 }}>
                  <Typography variant="body2" color="error.dark">
                    {operation.error || "操作失败"}
                  </Typography>
                </Box>
              ) : operation.results && operation.results.length > 0 ? (
                <List dense>
                  {operation.results.map((result: BatchOperationResult) => (
                    <ResultItem key={result.file} result={result} />
                  ))}
                </List>
              ) : null}
            </AccordionDetails>
            <AccordionActions>
              {operation.downloadable && operation.status === "completed" && (
                <Button
                  size="small"
                  onClick={() => downloadBatch(operation)}
                  startIcon={<DownloadIcon />}
                >
                  下载结果
                </Button>
              )}
              <IconButton size="small" onClick={() => removeOperation(operation.id)} color="error">
                <DeleteIcon fontSize="small" />
              </IconButton>
            </AccordionActions>
          </Accordion>
        ))}
      </Paper>
    </motion.div>
  );
};
