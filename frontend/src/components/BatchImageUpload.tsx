import { Delete as ClearIcon, CloudUpload as UploadIcon } from "@mui/icons-material";
import {
  Box,
  Button,
  IconButton,
  LinearProgress,
  List,
  ListItem,
  ListItemText,
  Paper,
  Typography,
} from "@mui/material";
import { motion } from "framer-motion";
import { Fragment, useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";

interface BatchImageUploadProps {
  onFilesSelect: (files: File[]) => void;
  onFilesRemove?: () => void;
  maxFiles?: number;
  uploading?: boolean;
  progress?: number;
  uploadedCount?: number;
  totalFiles?: number;
}

const uploadVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
  hover: { scale: 1.02 },
};

export const BatchImageUpload: React.FC<BatchImageUploadProps> = ({
  onFilesSelect,
  onFilesRemove,
  maxFiles = 10,
  uploading = false,
  progress = 0,
  uploadedCount = 0,
  totalFiles = 0,
}) => {
  const [files, setFiles] = useState<File[]>([]);

  const { getRootProps, getInputProps, isDragActive, isDragReject } = useDropzone({
    onDrop: useCallback(
      (acceptedFiles: File[]) => {
        if (uploading) return;
        const newFiles = [...files, ...acceptedFiles].slice(0, maxFiles);
        setFiles(newFiles);
        onFilesSelect(newFiles);
      },
      [files, maxFiles, uploading, onFilesSelect]
    ),
    accept: {
      "image/*": [".jpeg", ".jpg", ".png", ".webp", ".avif"],
    },
    maxFiles,
    maxSize: 10 * 1024 * 1024,
    disabled: uploading,
    multiple: true,
  });

  const handleRemove = useCallback(() => {
    setFiles([]);
    onFilesRemove?.();
  }, [onFilesRemove]);

  const getBorderColor = () => {
    if (isDragReject) return "error.main";
    if (isDragActive) return "primary.main";
    if (uploading) return "success.main";
    return "divider";
  };

  return (
    <Box>
      <motion.div
        initial="hidden"
        animate="visible"
        variants={uploadVariants}
        transition={{ duration: 0.5 }}
      >
        <motion.div
          whileHover={uploading ? {} : "hover"}
          whileTap={uploading ? {} : { scale: 0.98 }}
        >
          <Paper
            {...getRootProps()}
            sx={{
              border: "2px dashed",
              borderColor: getBorderColor(),
              borderRadius: 2,
              p: 4,
              textAlign: "center",
              cursor: uploading ? "default" : "pointer",
              transition: "all 0.3s ease",
            }}
          >
            <input {...getInputProps()} />

            <IconButton color="primary" size="large" sx={{ mb: 2 }} disabled={uploading}>
              <UploadIcon fontSize="large" />
            </IconButton>
            <Typography variant="h6">
              {isDragActive ? "Drop images here" : "Drag & drop multiple images"}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              or click to browse files
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 1 }}>
              Supported: JPG, PNG, WEBP, AVIF • Max {maxFiles} files • 10MB each
            </Typography>
          </Paper>
        </motion.div>
      </motion.div>

      {files.length > 0 && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          transition={{ duration: 0.3 }}
        >
          <Paper sx={{ mt: 2, p: 2 }}>
            <Box
              sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 1 }}
            >
              <Typography variant="body2" fontWeight="medium">
                {files.length} file{files.length !== 1 ? "s" : ""} selected
              </Typography>
              {!uploading && (
                <Button size="small" color="error" onClick={handleRemove} startIcon={<ClearIcon />}>
                  Clear All
                </Button>
              )}
            </Box>

            <List dense>
              {files.map((file, index) => (
                <Fragment key={file.name}>
                  <ListItem disableGutters>
                    <ListItemText
                      primary={file.name}
                      secondary={`${(file.size / 1024 / 1024).toFixed(2)} MB`}
                      primaryTypographyProps={{ variant: "body2" }}
                      secondaryTypographyProps={{ variant: "caption" }}
                    />
                  </ListItem>
                  {index < files.length - 1 && <li style={{ height: 1 }} />}
                </Fragment>
              ))}
            </List>
          </Paper>
        </motion.div>
      )}

      {uploading && (
        <Paper sx={{ mt: 2, p: 2 }}>
          <Typography variant="body2" gutterBottom>
            Processing: {uploadedCount} / {totalFiles} files
          </Typography>
          <LinearProgress variant="determinate" value={progress} color="success" />
        </Paper>
      )}
    </Box>
  );
};

export default BatchImageUpload;
