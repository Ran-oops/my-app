import {
  Close as CloseIcon,
  Download as DownloadIcon,
  History as HistoryIcon,
  LibraryBooks as PresetsIcon,
} from "@mui/icons-material";
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  Button,
  IconButton,
  Paper,
  Stack,
  Tab,
  Tabs,
  Typography,
} from "@mui/material";
import { motion } from "framer-motion";
import type React from "react";
import { lazy, type ReactNode, Suspense, useCallback, useEffect, useState } from "react";
import { type EditOperation, type EditOperationType, useEditQueue } from "../hooks/useEditQueue";
import {
  createPreset,
  deletePreset,
  type EditPreset,
  getPresets,
  savePreset,
} from "../hooks/usePresets";

const CropEditor = lazy(() => import("./CropEditor"));
const RotateFlipPanel = lazy(() => import("./RotateFlipPanel"));
const AdjustmentsPanel = lazy(() => import("./AdjustmentsPanel"));
const ResizePanel = lazy(() => import("./ResizePanel"));
const SharpBlurPanel = lazy(() => import("./SharpBlurPanel"));
const EnhancePanel = lazy(() => import("./EnhancePanel"));
const FilterPanel = lazy(() => import("./FilterPanel"));
const PresetManager = lazy(() => import("./PresetManager"));

interface ImageEditorProps {
  imageUrl: string;
  filename: string;
  originalWidth?: number;
  originalHeight?: number;
  onClose?: () => void;
  onDownload?: () => void;
}

type EditorTab = "crop" | "rotate" | "adjust" | "resize" | "sharpblur" | "enhance" | "filter";

const TABS: Array<{ id: EditorTab; label: string; icon: string }> = [
  { id: "crop", label: "裁剪", icon: "✂️" },
  { id: "rotate", label: "旋转/翻转", icon: "🔄" },
  { id: "adjust", label: "调整", icon: "🎛️" },
  { id: "resize", label: "尺寸", icon: "📏" },
  { id: "sharpblur", label: "锐化/模糊", icon: "🔍" },
  { id: "enhance", label: "增强", icon: "✨" },
  { id: "filter", label: "滤镜", icon: "🎨" },
];

function TabPanel({
  children,
  value,
  index,
}: {
  children: ReactNode;
  value: number;
  index: number;
}) {
  return (
    <div role="tabpanel" hidden={value !== index}>
      {value === index && <Box sx={{ mt: 2 }}>{children}</Box>}
    </div>
  );
}

export const ImageEditor: React.FC<ImageEditorProps> = ({
  imageUrl,
  filename,
  originalWidth = 800,
  originalHeight = 600,
  onClose,
  onDownload,
}) => {
  const [activeTab, setActiveTab] = useState<EditorTab>("crop");
  const [currentImage, setCurrentImage] = useState(imageUrl);
  const [currentFilename, setCurrentFilename] = useState(filename);

  const editQueue = useEditQueue({ maxOperations: 20 });
  const [presets, setPresets] = useState<EditPreset[]>([]);

  const refreshPresets = useCallback(() => {
    setPresets(getPresets());
  }, []);

  useEffect(() => {
    refreshPresets();
  }, [refreshPresets]);

  const handleTabChange = useCallback((_: React.SyntheticEvent, newValue: number) => {
    setActiveTab(TABS[newValue].id);
  }, []);

  const handleEditApply = async (
    resultOrData: string | { x: number; y: number; width: number; height: number }
  ) => {
    if (typeof resultOrData === "string") {
      const operationType: Record<EditorTab, EditOperationType> = {
        crop: "crop",
        rotate: "rotate",
        adjust: "adjust",
        resize: "resize",
        sharpblur: "sharpen",
        enhance: "denoise",
        filter: "filter",
      };

      const operationNames: Record<EditorTab, string> = {
        crop: "裁剪",
        rotate: "旋转/翻转",
        adjust: "调整",
        resize: "调整尺寸",
        sharpblur: "锐化/模糊",
        enhance: "增强",
        filter: "滤镜",
      };

      const type = operationType[activeTab];
      const name = operationNames[activeTab];

      editQueue.addOperation({
        type,
        operationId: `${type}-${Date.now()}`,
        operationName: name,
        inputFilename: currentFilename,
        params: {},
      });
      setCurrentFilename(resultOrData);
      setCurrentImage(`/api/edit/${resultOrData}`);
    } else {
      try {
        const { cropImage } = await import("../api/client");
        const response = await cropImage({
          filename: currentFilename,
          ...resultOrData,
        });
        editQueue.addOperation({
          type: "crop",
          operationId: `crop-${Date.now()}`,
          operationName: "裁剪",
          inputFilename: currentFilename,
          params: resultOrData,
        });
        setCurrentFilename(response.result_filename);
        setCurrentImage(`/api/edit/${response.result_filename}`);
      } catch (error) {
        console.error("Failed to apply crop:", error);
      }
    }
  };

  const handleResetImage = useCallback(() => {
    setCurrentImage(imageUrl);
    setCurrentFilename(filename);
    editQueue.clearQueue();
  }, [imageUrl, filename, editQueue]);

  const handleSavePreset = useCallback(
    (name: string, description?: string) => {
      const newPreset = createPreset(name, editQueue.getAppliedOperations(), description);
      if (savePreset(newPreset)) {
        refreshPresets();
      }
    },
    [editQueue, refreshPresets]
  );

  const handleLoadPreset = useCallback(
    (presetId: string) => {
      const preset = getPresets().find((p) => p.id === presetId);
      if (preset) {
        editQueue.clearQueue();
        preset.operations.forEach((op: EditOperation) => {
          editQueue.addOperation({
            type: op.type,
            operationId: op.operationId,
            operationName: op.operationName,
            params: op.params,
            inputFilename: op.inputFilename,
          });
        });
      }
    },
    [editQueue]
  );

  const handleDeletePreset = useCallback(
    (presetId: string) => {
      deletePreset(presetId);
      refreshPresets();
    },
    [refreshPresets]
  );

  const activeTabIndex = TABS.findIndex((tab) => tab.id === activeTab);
  const animationKey = activeTab;
  const [presetsExpanded, setPresetsExpanded] = useState(false);

  return (
    <Box sx={{ position: "relative", display: "flex", flexDirection: "column", gap: 2 }}>
      <Paper sx={{ p: 2, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <Stack direction="row" alignItems="center" spacing={2}>
          <HistoryIcon color="primary" />
          <Typography variant="h6">图像编辑器</Typography>
        </Stack>
        <Box sx={{ display: "flex", gap: 1 }}>
          <Button
            variant="outlined"
            size="small"
            startIcon={<HistoryIcon />}
            onClick={handleResetImage}
            disabled={currentFilename === filename}
          >
            重置原图
          </Button>
          {onDownload && (
            <Button
              variant="contained"
              size="small"
              startIcon={<DownloadIcon />}
              onClick={onDownload}
            >
              下载
            </Button>
          )}
          {onClose && (
            <IconButton onClick={onClose} color="default">
              <CloseIcon />
            </IconButton>
          )}
        </Box>
      </Paper>

      <Paper sx={{ p: 2 }}>
        <Tabs
          value={activeTabIndex}
          onChange={handleTabChange}
          variant="scrollable"
          scrollButtons="auto"
          sx={{ borderBottom: 1, borderColor: "divider" }}
        >
          {TABS.map((tab) => (
            <Tab
              key={tab.id}
              label={`${tab.icon} ${tab.label}`}
              sx={{ fontSize: { xs: "0.75rem", sm: "0.875rem" } }}
            />
          ))}
        </Tabs>

        <Suspense
          fallback={
            <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
              <Typography variant="body2" color="text.secondary">
                加载编辑器...
              </Typography>
            </Box>
          }
        >
          <motion.div
            key={animationKey}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3 }}
          >
            <TabPanel value={activeTabIndex} index={0}>
              <CropEditor
                imageUrl={currentImage}
                filename={currentFilename}
                originalWidth={originalWidth}
                originalHeight={originalHeight}
                onApply={handleEditApply}
                onCancel={onClose || (() => {})}
              />
            </TabPanel>

            <TabPanel value={activeTabIndex} index={1}>
              <RotateFlipPanel
                imageUrl={currentImage}
                filename={currentFilename}
                onApply={handleEditApply}
                onCancel={onClose || (() => {})}
              />
            </TabPanel>

            <TabPanel value={activeTabIndex} index={2}>
              <AdjustmentsPanel
                imageUrl={currentImage}
                filename={currentFilename}
                onApply={handleEditApply}
                onCancel={onClose || (() => {})}
              />
            </TabPanel>

            <TabPanel value={activeTabIndex} index={3}>
              <ResizePanel
                imageUrl={currentImage}
                filename={currentFilename}
                originalWidth={originalWidth}
                originalHeight={originalHeight}
                onApply={handleEditApply}
                onCancel={onClose || (() => {})}
              />
            </TabPanel>

            <TabPanel value={activeTabIndex} index={4}>
              <SharpBlurPanel
                imageUrl={currentImage}
                filename={currentFilename}
                onApply={handleEditApply}
                onCancel={onClose || (() => {})}
              />
            </TabPanel>

            <TabPanel value={activeTabIndex} index={5}>
              <EnhancePanel
                imageUrl={currentImage}
                filename={currentFilename}
                onApply={handleEditApply}
                onCancel={onClose || (() => {})}
              />
            </TabPanel>

            <TabPanel value={activeTabIndex} index={6}>
              <FilterPanel
                imageUrl={currentImage}
                filename={currentFilename}
                onApply={handleEditApply}
                onCancel={onClose || (() => {})}
              />
            </TabPanel>
          </motion.div>
        </Suspense>
      </Paper>

      <Accordion
        expanded={presetsExpanded}
        onChange={(_, expanded) => setPresetsExpanded(expanded)}
        sx={{ mt: 2 }}
      >
        <AccordionSummary expandIcon={<PresetsIcon />} sx={{ cursor: "pointer" }}>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            <PresetsIcon sx={{ verticalAlign: "middle", mr: 1 }} />
            编辑预设
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {editQueue.operations.length} 个操作
          </Typography>
        </AccordionSummary>
        <AccordionDetails>
          <Suspense
            fallback={
              <Box sx={{ textAlign: "center", py: 4 }}>
                <Typography variant="body2" color="text.secondary">
                  加载预设管理器...
                </Typography>
              </Box>
            }
          >
            <PresetManager
              currentOperationCount={editQueue.operations.length}
              onSavePreset={handleSavePreset}
              onLoadPreset={handleLoadPreset}
              onDeletePreset={handleDeletePreset}
              presets={presets}
            />
          </Suspense>
        </AccordionDetails>
      </Accordion>
    </Box>
  );
};

export default ImageEditor;
