import { CheckCircle, Image as ImageIcon, CloudUpload as UploadIcon } from "@mui/icons-material";
import { alpha, IconButton, Paper, Typography } from "@mui/material";
import { motion } from "framer-motion";
import type React from "react";
import { useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { useInView } from "react-intersection-observer";

interface ImageUploadProps {
  onFileSelect: (file: File) => void;
  file?: File | null;
  uploading?: boolean;
}

const uploadVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
  hover: { scale: 1.02 },
};

export const ImageUpload: React.FC<ImageUploadProps> = ({ onFileSelect, file, uploading }) => {
  const { getRootProps, getInputProps, isDragActive, isDragReject } = useDropzone({
    onDrop: useCallback(
      (acceptedFiles: File[]) => {
        if (acceptedFiles && acceptedFiles.length > 0) {
          onFileSelect(acceptedFiles[0]);
        }
      },
      [onFileSelect]
    ),
    accept: {
      "image/*": [".jpeg", ".jpg", ".png", ".webp", ".avif"],
    },
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024,
    disabled: uploading || !!file,
  });

  const [ref, inView] = useInView({ triggerOnce: true, threshold: 0.1 });

  const getBorderColor = () => {
    if (isDragReject) return "error.main";
    if (isDragActive) return "primary.main";
    if (file) return "success.main";
    return "divider";
  };

  const getBackgroundColor = () => {
    if (isDragReject) return "error.50";
    if (isDragActive) return "primary.50";
    if (file) return "success.50";
    return "grey.50";
  };

  return (
    <motion.div
      ref={ref}
      initial="hidden"
      animate={inView ? "visible" : "hidden"}
      variants={uploadVariants}
      transition={{ duration: 0.5 }}
    >
      <motion.div
        whileHover={uploading || file ? {} : { scale: 1.02 }}
        whileTap={uploading || file ? {} : { scale: 0.98 }}
      >
        <Paper
          {...getRootProps()}
          sx={{
            border: "2px dashed",
            borderColor: getBorderColor(),
            bgcolor: getBackgroundColor(),
            borderRadius: 3,
            p: 6,
            textAlign: "center",
            cursor: uploading || file ? "default" : "pointer",
            transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
            position: "relative",
            overflow: "hidden",
            "&:hover": {
              borderColor: uploading || file ? getBorderColor() : "primary.main",
              bgcolor: uploading || file ? getBackgroundColor() : alpha("#6366f1", 0.05),
              boxShadow: uploading || file ? undefined : "0 4px 20px rgba(99, 102, 241, 0.15)",
            },
          }}
        >
          <input {...getInputProps()} />

          {file ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3 }}
            >
              <IconButton color="success" size="large" sx={{ mb: 2 }}>
                <CheckCircle fontSize="large" />
              </IconButton>
              <Typography variant="h6" gutterBottom color="success.main" fontWeight={600}>
                Image Ready
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {file.name}
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 1 }}>
                {(file.size / 1024 / 1024).toFixed(2)} MB
              </Typography>
            </motion.div>
          ) : (
            <>
              <motion.div
                animate={
                  isDragActive
                    ? {
                        scale: [1, 1.1, 1],
                        rotate: [0, 5, -5, 0],
                      }
                    : {}
                }
                transition={{ duration: 0.5 }}
              >
                <IconButton
                  color={isDragActive ? "primary" : isDragReject ? "error" : "default"}
                  size="large"
                  sx={{ mb: 2 }}
                >
                  {isDragActive ? <UploadIcon fontSize="large" /> : <ImageIcon fontSize="large" />}
                </IconButton>
              </motion.div>
              <Typography variant="h6" gutterBottom fontWeight={600}>
                {isDragActive ? "Drop your image here" : "Drag & drop image"}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                or click to browse files
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 2 }}>
                Supported formats: JPG, PNG, WEBP, AVIF • Max 10MB
              </Typography>
            </>
          )}
        </Paper>
      </motion.div>
    </motion.div>
  );
};
