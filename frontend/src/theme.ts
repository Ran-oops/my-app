import { createTheme, responsiveFontSizes } from "@mui/material/styles";

const theme = createTheme({
  palette: {
    mode: "light",
    primary: {
      main: "#6366f1",
      light: "#818cf8",
      dark: "#4f46e5",
      contrastText: "#ffffff",
    },
    secondary: {
      main: "#8b5cf6",
      light: "#a78bfa",
      dark: "#7c3aed",
      contrastText: "#ffffff",
    },
    success: {
      main: "#10b981",
      light: "#34d399",
      dark: "#059669",
    },
    error: {
      main: "#ef4444",
      light: "#f87171",
      dark: "#dc2626",
    },
    warning: {
      main: "#f59e0b",
    },
    info: {
      main: "#3b82f6",
    },
    background: {
      default: "#f8fafc",
      paper: "#ffffff",
    },
    text: {
      primary: "#1e293b",
      secondary: "#64748b",
      disabled: "#94a3b8",
    },
  },
  typography: {
    fontFamily:
      '"Inter", "Inter Tight", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
    h1: {
      fontWeight: 700,
      letterSpacing: "-0.02em",
    },
    h2: {
      fontWeight: 700,
      letterSpacing: "-0.01em",
    },
    h3: {
      fontWeight: 600,
      letterSpacing: "-0.01em",
    },
    h4: {
      fontWeight: 600,
    },
    h5: {
      fontWeight: 600,
    },
    h6: {
      fontWeight: 600,
    },
    button: {
      textTransform: "none",
      fontWeight: 600,
    },
  },
  shape: {
    borderRadius: 12,
  },
  components: {
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: "none",
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          backgroundImage: "none",
          boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
          transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          padding: "8px 24px",
          fontWeight: 600,
          textTransform: "none",
          transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
          "&:hover": {
            transform: "translateY(-2px)",
            boxShadow: "0 4px 12px rgba(99, 102, 241, 0.3)",
          },
          "&:active": {
            transform: "translateY(0)",
          },
        },
      },
    },
    MuiSlider: {
      styleOverrides: {
        root: {
          height: 6,
        },
        thumb: {
          height: 20,
          width: 20,
        },
        rail: {
          height: 6,
        },
        track: {
          height: 6,
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          fontWeight: 600,
          borderRadius: 20,
        },
      },
    },
    MuiAlert: {
      styleOverrides: {
        root: {
          borderRadius: 12,
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          "& .MuiOutlinedInput-root": {
            borderRadius: 12,
          },
        },
      },
    },
  },
  shadows: [
    "none",
    "0 1px 2px 0 rgba(0, 0, 0, 0.05)",
    "0 1px 3px 0 rgba(0, 0, 0, 0.1)",
    "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
    "0 10px 15px -3px rgba(0, 0, 0, 0.1)",
    "0 20px 25px -5px rgba(0, 0, 0, 0.1)",
    "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
    "0 0 2px 0 rgba(0,0,0,0.05)",
    "0 1px 2px -1px rgba(0,0,0,0.1)",
    "0 2px 4px -1px rgba(0,0,0,0.1)",
    "0 4px 8px -1px rgba(0,0,0,0.1)",
    "0 8px 16px -1px rgba(0,0,0,0.1)",
    "0 12px 24px -1px rgba(0,0,0,0.1)",
    "0 16px 32px -1px rgba(0,0,0,0.1)",
    "0 24px 48px -1px rgba(0,0,0,0.1)",
    "0 1px 5px 0 rgba(0,0,0,0.1)",
    "0 2px 10px 0 rgba(0,0,0,0.1)",
    "0 3px 15px 0 rgba(0,0,0,0.1)",
    "0 4px 20px 0 rgba(0,0,0,0.1)",
    "0 5px 30px 0 rgba(0,0,0,0.1)",
    "0 6px 40px 0 rgba(0,0,0,0.1)",
    "0 8px 50px 0 rgba(0,0,0,0.1)",
    "0 10px 60px 0 rgba(0,0,0,0.1)",
    "0 12px 80px 0 rgba(0,0,0,0.1)",
    "0 15px 100px 0 rgba(0,0,0,0.1)",
  ],
});

export default responsiveFontSizes(theme);
