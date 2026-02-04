import { Box, CircularProgress, Container, Fade, Tab, Tabs, Typography } from "@mui/material";
import { motion } from "framer-motion";
import { lazy, Suspense, useState } from "react";
import { useInView } from "react-intersection-observer";

const ImageStyleTransfer = lazy(() => import("./components/ImageStyleTransfer"));
const BatchProcessor = lazy(() => import("./components/BatchProcessor"));

type TabValue = "single" | "batch";

const headerVariants = {
  hidden: { opacity: 0, y: -30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6 },
  },
};

const subtitleVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { delay: 0.3, duration: 0.6 },
  },
};

function App() {
  const [headerRef, headerInView] = useInView({ triggerOnce: true });
  const [activeTab, setActiveTab] = useState<TabValue>("single");

  return (
    <Fade in timeout={800}>
      <Container
        maxWidth={false}
        disableGutters
        sx={{
          minHeight: "100vh",
          py: 4,
          background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
        }}
      >
        <Container maxWidth="xl">
          {/* Header */}
          <Box
            ref={headerRef}
            sx={{
              textAlign: "center",
              mb: 6,
              py: { xs: 6, md: 8 },
            }}
          >
            <motion.div
              initial="hidden"
              animate={headerInView ? "visible" : "hidden"}
              variants={headerVariants}
            >
              <Typography
                variant="h1"
                component="h1"
                gutterBottom
                fontWeight={800}
                sx={{
                  fontSize: { xs: "2.5rem", md: "3.5rem", lg: "4rem" },
                  background: "linear-gradient(45deg, #fff 30%, #e0e7ff 90%)",
                  backgroundClip: "text",
                  WebkitBackgroundClip: "text",
                  color: "transparent",
                  letterSpacing: "-0.02em",
                }}
              >
                Visual Storyboard
              </Typography>
            </motion.div>

            <motion.div
              initial="hidden"
              animate={headerInView ? "visible" : "hidden"}
              variants={subtitleVariants}
            >
              <Typography
                variant="h4"
                color="rgba(255,255,255,0.9)"
                sx={{
                  fontSize: { xs: "1.2rem", md: "1.5rem" },
                  fontWeight: 400,
                  maxWidth: 600,
                  mx: "auto",
                }}
              >
                Transform your images with artistic AI-powered style transfer
              </Typography>
            </motion.div>

            {/* Feature badges */}
            <Box display="flex" justifyContent="center" gap={2} mt={4} flexWrap="wrap">
              {[
                "8 Artistic Styles",
                "Batch Processing",
                "Powered by NVIDIA NIM",
                "Instant Results",
                "Free to Use",
              ].map((badge, index) => (
                <motion.div
                  key={badge}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.5 + index * 0.1 }}
                >
                  <Typography
                    variant="caption"
                    sx={{
                      bgcolor: "rgba(255,255,255,0.15)",
                      backdropFilter: "blur(10px)",
                      color: "white",
                      px: 2,
                      py: 1,
                      borderRadius: 20,
                      fontWeight: 600,
                      border: "1px solid rgba(255,255,255,0.2)",
                    }}
                  >
                    {badge}
                  </Typography>
                </motion.div>
              ))}
            </Box>
          </Box>

          <Box sx={{ display: "flex", justifyContent: "center", mb: 4 }}>
            <Tabs
              value={activeTab}
              onChange={(_: React.SyntheticEvent, newValue: TabValue) => setActiveTab(newValue)}
              sx={{
                bgcolor: "rgba(255,255,255,0.1)",
                backdropFilter: "blur(10px)",
                borderRadius: 2,
                "& .MuiTabs-indicator": { bottom: 0 },
              }}
            >
              <Tab
                label="单图处理"
                value="single"
                sx={{ color: "rgba(255,255,255,0.8)", "&.Mui-selected": { color: "white" } }}
              />
              <Tab
                label="批量处理"
                value="batch"
                sx={{ color: "rgba(255,255,255,0.8)", "&.Mui-selected": { color: "white" } }}
              />
            </Tabs>
          </Box>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.6 }}
            key={activeTab}
          >
            <Suspense
              fallback={
                <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
                  <CircularProgress size={60} sx={{ color: "white" }} />
                </Box>
              }
            >
              {activeTab === "single" ? <ImageStyleTransfer /> : <BatchProcessor />}
            </Suspense>
          </motion.div>
        </Container>
      </Container>
    </Fade>
  );
}

export default App;
