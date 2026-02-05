import {
  AutoFixHigh,
  CheckCircle,
  Download,
  ExpandMore as ExpandMoreIcon,
  Speed,
  Tune,
} from "@mui/icons-material";
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Divider,
  Fade,
  Slider,
  Snackbar,
  Typography,
} from "@mui/material";
import { AnimatePresence, motion } from "framer-motion";
import type React from "react";
import { useState } from "react";
import { PREDEFINED_STYLES } from "../data/styles";
import { useStyleTransfer } from "../hooks/useStyleTransfer";
import type { Style } from "../types";
import { ImageComparison } from "./ImageComparison";
import { ImageUpload } from "./ImageUpload";
import { StylePresetManager } from "./StylePresetManager";
import { StyleSelector } from "./StyleSelector";

export const ImageStyleTransfer: React.FC = () => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedStyle, setSelectedStyle] = useState<Style | null>(null);
  const [strength, setStrength] = useState<number>(0.75);
  const [guidanceScale, setGuidanceScale] = useState<number>(7.5);
  const [steps, setSteps] = useState<number>(50);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarSeverity, setSnackbarSeverity] = useState<"success" | "error">("success");

  const { mutate: transferStyle, data: result, isPending, isError, error } = useStyleTransfer();

  const handleFileSelect = (file: File) => {
    setSelectedFile(file);
  };

  const handleStyleSelect = (style: Style) => {
    setSelectedStyle(style);
  };

  const handleProcess = () => {
    if (!selectedFile || !selectedStyle) {
      setSnackbarMessage("Please select both an image and a style");
      setSnackbarSeverity("error");
      setSnackbarOpen(true);
      return;
    }

    transferStyle({
      image: selectedFile,
      style: selectedStyle.id,
      strength,
      guidance_scale: guidanceScale,
      steps,
    });
  };

  const handleDownload = () => {
    if (result?.output) {
      const link = document.createElement("a");
      link.href = `http://localhost:8000/outputs/${result.output}`;
      link.download = `styled-${result.output}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const handleCloseSnackbar = () => {
    setSnackbarOpen(false);
  };

  const handleApplyPreset = (preset: { style_id: string; parameters: Record<string, unknown> }) => {
    const style = PREDEFINED_STYLES.find((s) => s.id === preset.style_id);
    if (style) {
      setSelectedStyle(style);
      const params = preset.parameters as {
        strength: number;
        guidance_scale: number;
        steps: number;
      };
      setStrength(params.strength);
      setGuidanceScale(params.guidance_scale);
      setSteps(params.steps);
      setSnackbarMessage(`已应用预设: ${style.name}`);
      setSnackbarSeverity("success");
      setSnackbarOpen(true);
    }
  };

  return (
    <Card
      elevation={0}
      sx={{
        maxWidth: 1200,
        mx: "auto",
        bgcolor: "rgba(255,255,255,0.8)",
        backdropFilter: "blur(20px)",
        borderRadius: 4,
      }}
    >
      <CardContent sx={{ p: { xs: 3, md: 5 } }}>
        <Box display="flex" alignItems="center" gap={2} mb={4}>
          <Box
            sx={{
              width: 48,
              height: 48,
              borderRadius: 2,
              background: "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <AutoFixHigh sx={{ color: "white", fontSize: 28 }} />
          </Box>
          <Box>
            <Typography variant="h5" fontWeight={700} color="text.primary">
              Style Transfer Studio
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Upload, transform, and download styled images
            </Typography>
          </Box>
        </Box>

        {/* Upload Section */}
        <Box mb={4} display="flex" alignItems="center" gap={1}>
          <Typography variant="h6" fontWeight={600}>
            1. Upload Image
          </Typography>
          <Chip
            label={selectedFile ? "✓ Ready" : "Required"}
            color={selectedFile ? "success" : "default"}
            size="small"
          />
        </Box>
        <ImageUpload onFileSelect={handleFileSelect} file={selectedFile} />

        {/* Style Selection */}
        <Box mb={3} mt={4} display="flex" alignItems="center" gap={1}>
          <Typography variant="h6" fontWeight={600}>
            2. Select Style
          </Typography>
          <Chip
            label={selectedStyle ? "✓ Ready" : "Required"}
            color={selectedStyle ? "success" : "default"}
            size="small"
          />
        </Box>
        <StyleSelector onSelectStyle={handleStyleSelect} selectedStyle={selectedStyle?.id || ""} />

        {/* Parameters */}
        <Divider sx={{ my: 3 }} />
        <Box mb={2} display="flex" alignItems="center" gap={1}>
          <Tune fontSize="small" />
          <Typography variant="h6" fontWeight={600}>
            3. Tune Parameters
          </Typography>
          <Chip label="Optional" size="small" variant="outlined" />
        </Box>
        <Box sx={{ bgcolor: "grey.50", borderRadius: 3, p: 3 }}>
          <Box
            component={motion.div}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Typography
              variant="subtitle2"
              fontWeight={600}
              gutterBottom
              display="flex"
              alignItems="center"
              justifyContent="space-between"
            >
              <Box display="flex" alignItems="center" gap={1}>
                <Speed fontSize="small" />
                Strength: {strength.toFixed(2)}
              </Box>
              <Typography variant="caption" color="text.secondary">
                How strongly to apply the style
              </Typography>
            </Typography>
            <Slider
              value={strength}
              onChange={(_, value) => setStrength(value as number)}
              min={0.1}
              max={1.0}
              step={0.05}
              valueLabelDisplay="auto"
              sx={{ mb: 3 }}
            />
          </Box>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Typography
              variant="subtitle2"
              fontWeight={600}
              gutterBottom
              display="flex"
              alignItems="center"
              justifyContent="space-between"
            >
              <Box display="flex" alignItems="center" gap={1}>
                <Tune fontSize="small" />
                Guidance Scale: {guidanceScale.toFixed(1)}
              </Box>
              <Typography variant="caption" color="text.secondary">
                How closely to follow the style prompt
              </Typography>
            </Typography>
            <Slider
              value={guidanceScale}
              onChange={(_, value) => setGuidanceScale(value as number)}
              min={1}
              max={20}
              step={0.5}
              valueLabelDisplay="auto"
              sx={{ mb: 3 }}
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Typography
              variant="subtitle2"
              fontWeight={600}
              gutterBottom
              display="flex"
              alignItems="center"
              justifyContent="space-between"
            >
              <Box display="flex" alignItems="center" gap={1}>
                <Tune fontSize="small" />
                Steps: {steps}
              </Box>
              <Typography variant="caption" color="text.secondary">
                Number of denoising steps
              </Typography>
            </Typography>
            <Slider
              value={steps}
              onChange={(_, value) => setSteps(value as number)}
              min={10}
              max={100}
              step={5}
              valueLabelDisplay="auto"
            />
          </motion.div>
        </Box>

        {/* Action Buttons */}
        <Divider sx={{ my: 3 }} />
        <Box display="flex" justifyContent="center" gap={2} flexWrap="wrap">
          <Button
            variant="contained"
            size="large"
            onClick={handleProcess}
            disabled={isPending || !selectedFile || !selectedStyle}
            startIcon={isPending ? <CircularProgress size={20} /> : <AutoFixHigh />}
            sx={{ px: 4, py: 1.5, fontSize: "1.1rem", minWidth: 200 }}
          >
            {isPending ? "Processing..." : "Apply Style"}
          </Button>

          <AnimatePresence>
            {result && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
              >
                <Button
                  variant="outlined"
                  size="large"
                  onClick={handleDownload}
                  startIcon={<Download />}
                  sx={{
                    px: 4,
                    py: 1.5,
                    fontSize: "1.1rem",
                    minWidth: 200,
                    borderColor: "success.main",
                    color: "success.main",
                  }}
                >
                  Download Result
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </Box>

        {/* Preset Manager */}
        <Accordion sx={{ mt: 3 }}>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Typography variant="h6" fontWeight={600}>
              <Tune sx={{ mr: 1, verticalAlign: "middle" }} />
              风格预设管理器
            </Typography>
          </AccordionSummary>
          <AccordionDetails>
            <StylePresetManager
              onApplyPreset={handleApplyPreset}
              currentStyle={selectedStyle || undefined}
              currentParameters={{ strength, guidance_scale: guidanceScale, steps }}
            />
          </AccordionDetails>
        </Accordion>

        {/* Error Display */}
        <AnimatePresence>
          {isError && (
            <Fade in timeout={500}>
              <Alert severity="error" sx={{ borderRadius: 2, mt: 3 }}>
                {error instanceof Error ? error.message : "An error occurred during processing"}
              </Alert>
            </Fade>
          )}
        </AnimatePresence>

        {/* Results */}
        <AnimatePresence>
          {result && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <Divider sx={{ my: 3 }} />
              <Box mb={2} display="flex" alignItems="center" gap={1}>
                <CheckCircle color="success" />
                <Typography variant="h6" fontWeight={600}>
                  4. Result
                </Typography>
                <Chip label="Completed" color="success" size="small" />
              </Box>
              <ImageComparison
                originalImage={selectedFile ? URL.createObjectURL(selectedFile) : ""}
                styledImage={`http://localhost:8000/outputs/${result.output}`}
                processingTime={result.processing_time}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </CardContent>

      <Snackbar
        open={snackbarOpen}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity={snackbarSeverity}
          sx={{ width: "100%", borderRadius: 2 }}
        >
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </Card>
  );
};

export default ImageStyleTransfer;
