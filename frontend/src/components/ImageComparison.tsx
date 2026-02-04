import { CompareArrows, Download, ZoomIn, ZoomOut } from "@mui/icons-material";
import { Box, IconButton, Paper, Tooltip, Typography } from "@mui/material";
import { motion } from "framer-motion";
import type React from "react";
import { useState } from "react";
import { useInView } from "react-intersection-observer";

interface ImageComparisonProps {
  originalImage: string;
  styledImage: string;
  processingTime?: number;
}

const comparisonVariants = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: { opacity: 1, scale: 1 },
};

export const ImageComparison: React.FC<ImageComparisonProps> = ({
  originalImage,
  styledImage,
  processingTime,
}) => {
  const [ref, inView] = useInView({ triggerOnce: true, threshold: 0.2 });
  const [zoom, setZoom] = useState(1);
  const [sliderPosition, setSliderPosition] = useState(50);

  const handleSliderMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const percentage = (x / rect.width) * 100;
    setSliderPosition(Math.max(0, Math.min(100, percentage)));
  };

  const handleMouseDown = () => {
    document.body.style.userSelect = "none";
  };

  const handleMouseUp = () => {
    document.body.style.userSelect = "";
  };

  const handleDownload = () => {
    const link = document.createElement("a");
    link.href = styledImage;
    link.download = "styled-image.png";
    link.click();
  };

  return (
    <motion.div
      ref={ref}
      initial="hidden"
      animate={inView ? "visible" : "hidden"}
      variants={comparisonVariants}
      transition={{ duration: 0.5 }}
    >
      <Paper
        elevation={3}
        sx={{
          p: 3,
          borderRadius: 3,
          overflow: "hidden",
        }}
      >
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
          <Typography variant="h6" fontWeight={600}>
            Image Comparison
          </Typography>
          <Box display="flex" gap={1}>
            <Tooltip title="Zoom In">
              <IconButton
                size="small"
                onClick={() => setZoom(Math.min(zoom + 0.25, 3))}
                disabled={zoom >= 3}
              >
                <ZoomIn fontSize="small" />
              </IconButton>
            </Tooltip>
            <Tooltip title="Zoom Out">
              <IconButton
                size="small"
                onClick={() => setZoom(Math.max(zoom - 0.25, 0.5))}
                disabled={zoom <= 0.5}
              >
                <ZoomOut fontSize="small" />
              </IconButton>
            </Tooltip>
            <Tooltip title="Download Result">
              <IconButton size="small" color="primary" onClick={handleDownload}>
                <Download fontSize="small" />
              </IconButton>
            </Tooltip>
          </Box>
        </Box>

        {processingTime && (
          <Typography
            variant="caption"
            color="primary.main"
            mb={2}
            display="block"
            fontWeight={600}
          >
            Processing time: {processingTime.toFixed(2)}s
          </Typography>
        )}

        <Box
          sx={{
            position: "relative",
            width: "100%",
            height: 400,
            borderRadius: 2,
            overflow: "hidden",
            border: "1px solid",
            borderColor: "divider",
            cursor: "col-resize",
          }}
          onMouseMove={handleSliderMove}
          onMouseDown={handleMouseDown}
          onMouseUp={handleMouseUp}
        >
          {/* Original Image */}
          <Box
            component="img"
            src={originalImage}
            alt="Original"
            sx={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "contain",
            }}
          />

          {/* Styled Image (clipped) */}
          <Box
            sx={{
              position: "absolute",
              top: 0,
              left: 0,
              width: `${sliderPosition}%`,
              height: "100%",
              overflow: "hidden",
              borderRight: "3px solid white",
              boxShadow: "2px 0 10px rgba(0,0,0,0.3)",
            }}
          >
            <Box
              component="img"
              src={styledImage}
              alt="Styled"
              sx={{
                width: "100%",
                height: "100%",
                objectFit: "contain",
              }}
            />
          </Box>

          {/* Slider Handle */}
          <Box
            sx={{
              position: "absolute",
              top: "50%",
              left: `${sliderPosition}%`,
              transform: "translate(-50%, -50%)",
              width: 40,
              height: 40,
              borderRadius: "50%",
              bgcolor: "primary.main",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 2px 10px rgba(0,0,0,0.3)",
              cursor: "col-resize",
              zIndex: 10,
            }}
          >
            <CompareArrows
              sx={{
                color: "white",
                transform: "rotate(90deg)",
              }}
            />
          </Box>

          {/* Labels */}
          <Box
            position="absolute"
            top={8}
            left={8}
            bgcolor="rgba(0,0,0,0.7)"
            color="white"
            px={1.5}
            py={0.5}
            borderRadius={1}
            fontSize="0.75rem"
            fontWeight={600}
          >
            Original
          </Box>
          <Box
            position="absolute"
            top={8}
            right={8}
            bgcolor="rgba(99, 102, 241, 0.9)"
            color="white"
            px={1.5}
            py={0.5}
            borderRadius={1}
            fontSize="0.75rem"
            fontWeight={600}
          >
            Styled
          </Box>
        </Box>

        {/* Instructions */}
        <Typography
          variant="caption"
          color="text.secondary"
          display="block"
          mt={2}
          textAlign="center"
        >
          Drag slider to compare images
        </Typography>
      </Paper>
    </motion.div>
  );
};
