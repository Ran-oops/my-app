import {
  PlayArrow as PlayIcon,
  Style as StyleIcon,
  AccessTime as TimeIcon,
  Tune as TuneIcon,
} from "@mui/icons-material";
import {
  Box,
  Button,
  CircularProgress,
  Divider,
  LinearProgress,
  Paper,
  Stack,
  Tab,
  Tabs,
  TextField,
  Typography,
} from "@mui/material";
import { motion } from "framer-motion";
import type React from "react";
import { useCallback, useState } from "react";
import { useBatchOperations } from "../hooks/useBatchOperations";
import type { Style } from "../types";
import { BatchImageUpload } from "./BatchImageUpload";
import { BatchOperationsPanel } from "./BatchOperationsPanel";
import { StyleSelector } from "./StyleSelector";

type BatchModeTab = "style" | "edit";

const TAB_LABELS = [
  { id: "style" as BatchModeTab, label: "风格迁移", icon: <StyleIcon /> },
  { id: "edit" as BatchModeTab, label: "批量编辑", icon: <TuneIcon /> },
];

interface TabPanelProps {
  children: React.ReactNode;
  value: number;
  index: number;
}

const TabPanel = ({ children, value, index }: TabPanelProps) => {
  return (
    <Box hidden={value !== index} sx={{ mt: 3 }}>
      {value === index && <Box>{children}</Box>}
    </Box>
  );
};

const BatchProcessor: React.FC = () => {
  const [activeTab, setActiveTab] = useState<BatchModeTab>("style");
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [uploadedImageIds, _setUploadedImageIds] = useState<string[]>([]);
  const [selectedStyle, setSelectedStyle] = useState<string>("");
  const [strength, setStrength] = useState(0.75);
  const [guidanceScale, setGuidanceScale] = useState(7.5);
  const [steps, setSteps] = useState(50);
  const [editOperation, setEditOperation] = useState<string>("adjust");
  const [editParams, setEditParams] = useState<Record<string, unknown>>({
    brightness: 0,
    contrast: 0,
    saturation: 0,
  });

  const {
    operations,
    uploadFiles,
    applyStyleTransfer,
    applyBatchEdit,
    isUploading,
    isStyleTransferring,
    isEditing,
  } = useBatchOperations();

  const handleTabChange = useCallback((_: React.SyntheticEvent, newValue: number) => {
    setActiveTab(TAB_LABELS[newValue].id);
  }, []);

  const handleFilesSelect = useCallback((files: File[]) => {
    setUploadedFiles(files);
  }, []);

  const handleUpload = useCallback(() => {
    if (uploadedFiles.length > 0) {
      uploadFiles(uploadedFiles);
    }
  }, [uploadedFiles.length, uploadFiles, uploadedFiles]);

  const handleStyleSelect = useCallback((style: Style) => {
    setSelectedStyle(style.id);
  }, []);

  const handleApplyStyleTransfer = useCallback(() => {
    if (uploadedImageIds.length > 0 && selectedStyle) {
      applyStyleTransfer({
        image_ids: uploadedImageIds,
        style_id: selectedStyle,
        strength,
        guidance_scale: guidanceScale,
        steps,
      });
    }
  }, [uploadedImageIds, selectedStyle, strength, guidanceScale, steps, applyStyleTransfer]);

  const handleApplyBatchEdit = useCallback(() => {
    if (uploadedImageIds.length > 0) {
      applyBatchEdit({
        image_ids: uploadedImageIds,
        operation: editOperation,
        params: editParams,
      });
    }
  }, [uploadedImageIds, editOperation, editParams, applyBatchEdit]);

  const getProcessingProgress = useCallback(() => {
    const latestOperation = operations[0];
    if (!latestOperation || latestOperation.status !== "processing") return 0;
    return (latestOperation.count / latestOperation.total) * 100;
  }, [operations]);

  const batchUploadContent = (
    <Stack spacing={3}>
      <BatchImageUpload
        onFilesSelect={handleFilesSelect}
        maxFiles={10}
        uploading={isUploading}
        progress={getProcessingProgress()}
        uploadedCount={operations[0]?.count || 0}
        totalFiles={operations[0]?.total || 0}
      />
      {uploadedFiles.length > 0 && (
        <Button
          variant="contained"
          size="large"
          onClick={handleUpload}
          disabled={isUploading || uploadedFiles.length === 0}
          startIcon={isUploading ? <CircularProgress size={20} /> : <PlayIcon />}
          fullWidth
        >
          {isUploading ? "上传中..." : "上传文件"}
        </Button>
      )}
    </Stack>
  );

  const styleTransferContent = (
    <Stack spacing={3}>
      <Box>
        <Typography variant="h6" gutterBottom>
          选择风格
        </Typography>
        <StyleSelector onSelectStyle={handleStyleSelect} selectedStyle={selectedStyle} />
      </Box>
      <Divider />
      <Typography variant="h6" gutterBottom>
        参数设置
      </Typography>
      <Stack spacing={2}>
        <Box>
          <Typography gutterBottom>风格强度: {strength}</Typography>
          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <Typography variant="body2">0</Typography>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={strength}
              onChange={(e) => setStrength(Number(e.target.value))}
              style={{ flex: 1 }}
            />
            <Typography variant="body2">1</Typography>
          </Box>
        </Box>
        <Box>
          <Typography gutterBottom>引导缩放: {guidanceScale}</Typography>
          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <Typography variant="body2">1</Typography>
            <input
              type="range"
              min="1"
              max="20"
              step="0.5"
              value={guidanceScale}
              onChange={(e) => setGuidanceScale(Number(e.target.value))}
              style={{ flex: 1 }}
            />
            <Typography variant="body2">20</Typography>
          </Box>
        </Box>
        <Box>
          <Typography gutterBottom>采样步数: {steps}</Typography>
          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <Typography variant="body2">10</Typography>
            <input
              type="range"
              min="10"
              max="100"
              step="5"
              value={steps}
              onChange={(e) => setSteps(Number(e.target.value))}
              style={{ flex: 1 }}
            />
            <Typography variant="body2">100</Typography>
          </Box>
        </Box>
      </Stack>
      <Button
        variant="contained"
        size="large"
        onClick={handleApplyStyleTransfer}
        disabled={uploadedImageIds.length === 0 || !selectedStyle || isStyleTransferring}
        startIcon={isStyleTransferring ? <CircularProgress size={20} /> : <PlayIcon />}
        fullWidth
        sx={{ mt: 2 }}
      >
        {isStyleTransferring ? "处理中..." : "应用风格迁移"}
      </Button>
    </Stack>
  );

  const batchEditContent = (
    <Stack spacing={3}>
      <Box>
        <Typography variant="h6" gutterBottom>
          编辑操作
        </Typography>
        <TextField
          select
          fullWidth
          label="选择编辑操作"
          value={editOperation}
          onChange={(e) => setEditOperation(e.target.value)}
          SelectProps={{
            native: true,
          }}
        >
          <option value="adjust">调整 (亮度/对比度/饱和度)</option>
          <option value="crop">裁剪</option>
          <option value="rotate">旋转</option>
          <option value="flip">翻转</option>
          <option value="resize">调整尺寸</option>
          <option value="scale">缩放</option>
          <option value="sharpen">锐化</option>
          <option value="blur">模糊</option>
          <option value="denoise">降噪</option>
          <option value="filter">滤镜</option>
        </TextField>
      </Box>

      {editOperation === "adjust" && (
        <Stack spacing={2}>
          <Box>
            <Typography gutterBottom>亮度: {(editParams.brightness as number) || 0}</Typography>
            <input
              type="range"
              min="-100"
              max="100"
              step="5"
              value={(editParams.brightness as number) || 0}
              onChange={(e) => setEditParams({ ...editParams, brightness: Number(e.target.value) })}
              style={{ width: "100%" }}
            />
          </Box>
          <Box>
            <Typography gutterBottom>对比度: {(editParams.contrast as number) || 0}</Typography>
            <input
              type="range"
              min="-100"
              max="100"
              step="5"
              value={(editParams.contrast as number) || 0}
              onChange={(e) => setEditParams({ ...editParams, contrast: Number(e.target.value) })}
              style={{ width: "100%" }}
            />
          </Box>
          <Box>
            <Typography gutterBottom>饱和度: {(editParams.saturation as number) || 0}</Typography>
            <input
              type="range"
              min="-100"
              max="100"
              step="5"
              value={(editParams.saturation as number) || 0}
              onChange={(e) => setEditParams({ ...editParams, saturation: Number(e.target.value) })}
              style={{ width: "100%" }}
            />
          </Box>
        </Stack>
      )}

      {editOperation === "sharpen" && (
        <Box>
          <Typography gutterBottom>锐化强度: {(editParams.sharpness as number) || 1}</Typography>
          <input
            type="range"
            min="0"
            max="3"
            step="0.1"
            value={(editParams.sharpness as number) || 1}
            onChange={(e) => setEditParams({ ...editParams, sharpness: Number(e.target.value) })}
            style={{ width: "100%" }}
          />
        </Box>
      )}

      {editOperation === "blur" && (
        <Box>
          <Typography gutterBottom>模糊程度: {(editParams.blur_amount as number) || 2}</Typography>
          <input
            type="range"
            min="1"
            max="10"
            step="0.5"
            value={(editParams.blur_amount as number) || 2}
            onChange={(e) => setEditParams({ ...editParams, blur_amount: Number(e.target.value) })}
            style={{ width: "100%" }}
          />
        </Box>
      )}

      {editOperation === "scale" && (
        <Box>
          <Typography gutterBottom>缩放比例: {(editParams.scale as number) || 1}</Typography>
          <input
            type="range"
            min="0.1"
            max="3"
            step="0.1"
            value={(editParams.scale as number) || 1}
            onChange={(e) => setEditParams({ ...editParams, scale: Number(e.target.value) })}
            style={{ width: "100%" }}
          />
        </Box>
      )}

      {editOperation === "filter" && (
        <TextField
          select
          fullWidth
          label="滤镜类型"
          value={(editParams.filter_type as string) || "grayscale"}
          onChange={(e) => setEditParams({ ...editParams, filter_type: e.target.value })}
          SelectProps={{
            native: true,
          }}
        >
          <option value="grayscale">灰度</option>
          <option value="sepia">复古</option>
          <option value="vintage">怀旧</option>
          <option value="warm">暖色调</option>
          <option value="cool">冷色调</option>
          <option value="dramatic">戏剧性</option>
          <option value="bw_film">黑白胶片</option>
          <option value="kodachrome">柯达</option>
        </TextField>
      )}

      <Button
        variant="contained"
        size="large"
        onClick={handleApplyBatchEdit}
        disabled={uploadedImageIds.length === 0 || isEditing}
        startIcon={isEditing ? <CircularProgress size={20} /> : <PlayIcon />}
        fullWidth
        sx={{ mt: 2 }}
      >
        {isEditing ? "处理中..." : "应用批量编辑"}
      </Button>
    </Stack>
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Paper sx={{ p: 4, maxWidth: 1200, mx: "auto", my: 4 }}>
        <Typography variant="h4" gutterBottom>
          批量处理
        </Typography>
        <Typography variant="body1" color="text.secondary" gutterBottom>
          上传多张图片，应用风格迁移或批量编辑操作
        </Typography>

        <Tabs
          value={TAB_LABELS.findIndex((tab) => tab.id === activeTab)}
          onChange={handleTabChange}
          sx={{ mt: 3 }}
        >
          {TAB_LABELS.map((tab) => (
            <Tab key={tab.id} label={tab.label} icon={tab.icon} />
          ))}
        </Tabs>

        <TabPanel value={TAB_LABELS.findIndex((tab) => tab.id === activeTab)} index={0}>
          {activeTab === "style" ? styleTransferContent : batchEditContent}
        </TabPanel>

        {operations.some((op) => op.status === "processing") && (
          <Box sx={{ mt: 3 }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
              <TimeIcon fontSize="small" />
              <Typography variant="body2">批量处理进度</Typography>
            </Box>
            <LinearProgress
              variant="determinate"
              value={getProcessingProgress()}
              sx={{ height: 8, borderRadius: 1 }}
            />
            <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5 }}>
              {operations[0]?.count || 0} / {operations[0]?.total || 0} 张图片已处理
            </Typography>
          </Box>
        )}

        <Box sx={{ mt: 4 }}>
          <Typography variant="h6" gutterBottom>
            第 1 步: 上传图片
          </Typography>
          {batchUploadContent}
        </Box>

        <BatchOperationsPanel />
      </Paper>
    </motion.div>
  );
};

export default BatchProcessor;
