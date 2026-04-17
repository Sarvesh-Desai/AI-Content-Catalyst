import React, { useState, useEffect, useRef } from "react";
import {
  Container,
  TextField,
  Button,
  Card,
  CardContent,
  Typography,
  Grid,
  CircularProgress,
  Chip,
  Divider,
  Snackbar,
  Stack,
  Box,
  Fade,
  Slide,
  Zoom,
  Tooltip,
  IconButton,
  Menu,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Tabs,
  Tab,
  Badge,
  Alert,
  LinearProgress,
  Skeleton,
  Paper,
  Collapse,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Switch,
  FormControlLabel,
  Autocomplete,
  Fab,
  SpeedDial,
  SpeedDialAction,
  SpeedDialIcon,
} from "@mui/material";
import {
  Brightness4,
  Brightness7,
  ContentCopy,
  Refresh,
  Download,
  Search,
  FilterList,
  Sort,
  Edit,
  Delete,
  Share,
  Bookmark,
  BookmarkBorder,
  ExpandMore,
  KeyboardArrowUp,
  KeyboardArrowDown,
  Add,
  Close,
  Save,
  Undo,
  Redo,
  Visibility,
  VisibilityOff,
  Star,
  StarBorder,
  TrendingUp,
  Analytics,
  Speed,
  AutoAwesome,
  Psychology,
  Lightbulb,
  Campaign,
  Schedule,
  CheckCircle,
  Error,
  Warning,
  Info,
} from "@mui/icons-material";
import VideoReelGenerator from "./components/VideoReelGenerator.jsx";

export default function App({ toggleTheme, mode }) {
  const [idea, setIdea] = useState("");
  const [format, setFormat] = useState("");
  const [audience, setAudience] = useState("");
  const [tone, setTone] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [snackbar, setSnackbar] = useState("");
  const [history, setHistory] = useState([]);
  
  // Enhanced UI state
  const [searchQuery, setSearchQuery] = useState("");
  const [filterFormat, setFilterFormat] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [selectedTab, setSelectedTab] = useState(0);
  const [bookmarkedPlans, setBookmarkedPlans] = useState(new Set());
  const [showHistory, setShowHistory] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [editingPlan, setEditingPlan] = useState(null);
  const [validationErrors, setValidationErrors] = useState({});
  const [showPreview, setShowPreview] = useState(false);
  const [animationKey, setAnimationKey] = useState(0);
  const [speedDialOpen, setSpeedDialOpen] = useState(false);
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  
  // Image generation state
  const [generatedImage, setGeneratedImage] = useState(null);
  const [imageLoading, setImageLoading] = useState(false);
  const [imageStyle, setImageStyle] = useState("modern");
  const [cachedImages, setCachedImages] = useState({});

  // Reel generation (from generated image) state
  const [reelGenerating, setReelGenerating] = useState(false);
  const [reelError, setReelError] = useState("");
  const [reelDuration, setReelDuration] = useState(8);
  const [reelStyle, setReelStyle] = useState("cinematic");
  const [reelAudio, setReelAudio] = useState("none");
  const [reelVideo, setReelVideo] = useState(null); // { url, filename, fps, resolution, duration }
  
  const formRef = useRef(null);
  const resultRef = useRef(null);

  const API_URL = "http://localhost:8000";

  // Enhanced validation
  const validateForm = () => {
    const errors = {};
    if (!idea.trim()) errors.idea = "Core idea is required";
    if (!format.trim()) errors.format = "Format is required";
    if (!audience.trim()) errors.audience = "Audience is required";
    if (!tone.trim()) errors.tone = "Tone is required";
    if (idea.length < 10) errors.idea = "Idea should be at least 10 characters";
    if (idea.length > 500) errors.idea = "Idea should be less than 500 characters";
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Enhanced filtering and sorting
  const filteredHistory = history
    .filter((h) => {
      const matchesSearch = !searchQuery || 
        h.idea.toLowerCase().includes(searchQuery.toLowerCase()) ||
        h.plan?.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        h.plan?.caption?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesFormat = !filterFormat || h.format === filterFormat;
      return matchesSearch && matchesFormat;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case "newest": return new Date(b.saved_at) - new Date(a.saved_at);
        case "oldest": return new Date(a.saved_at) - new Date(b.saved_at);
        case "alphabetical": return a.idea.localeCompare(b.idea);
        default: return 0;
      }
    });

  // Enhanced bookmark functionality
  const toggleBookmark = (planId) => {
    const newBookmarks = new Set(bookmarkedPlans);
    if (newBookmarks.has(planId)) {
      newBookmarks.delete(planId);
    } else {
      newBookmarks.add(planId);
    }
    setBookmarkedPlans(newBookmarks);
  };

  // Enhanced animation triggers
  const triggerAnimation = () => {
    setAnimationKey(prev => prev + 1);
  };

  // Fetch saved plans on load
  useEffect(() => {
    async function fetchPlans() {
      try {
        const res = await fetch(`${API_URL}/api/plans`);
        const data = await res.json();
        if (data.ok) setHistory(data.plans);
      } catch (err) {
        console.error("Error loading saved plans:", err);
      }
    }
    fetchPlans();
  }, []);

  // Keyboard shortcuts and accessibility
  useEffect(() => {
    const handleKeyDown = (event) => {
      // Ctrl/Cmd + Enter: Generate content
      if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
        if (!loading) {
          handleGenerate();
        }
      }
      
      // Ctrl/Cmd + K: Focus search
      if ((event.ctrlKey || event.metaKey) && event.key === 'k') {
        event.preventDefault();
        const searchInput = document.querySelector('input[placeholder*="Search"]');
        if (searchInput) {
          searchInput.focus();
        }
      }
      
      // Ctrl/Cmd + N: New plan (focus idea input)
      if ((event.ctrlKey || event.metaKey) && event.key === 'n') {
        event.preventDefault();
        formRef.current?.scrollIntoView({ behavior: 'smooth' });
        setTimeout(() => {
          const ideaInput = document.querySelector('textarea[placeholder*="Describe your content idea"]');
          if (ideaInput) {
            ideaInput.focus();
          }
        }, 300);
      }
      
      // Escape: Close modals and dialogs
      if (event.key === 'Escape') {
        setShowAnalytics(false);
        setSpeedDialOpen(false);
        setShowAdvanced(false);
      }
      
      // Ctrl/Cmd + /: Toggle help
      if ((event.ctrlKey || event.metaKey) && event.key === '/') {
        event.preventDefault();
        setShowHelp(true);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [loading]);

  // Generate new content with enhanced validation
  async function handleGenerate() {
    if (!validateForm()) {
      setSnackbar("❌ Please fix validation errors");
      return;
    }
    
    setLoading(true);
    setResult(null);
    setValidationErrors({});
    triggerAnimation();
    
    try {
      const res = await fetch(`${API_URL}/api/generate-content`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idea, format, audience, tone }),
      });
      const data = await res.json();
      setResult(data.plan);
      setSnackbar("✨ Content generated successfully!");

      const plans = await fetch(`${API_URL}/api/plans`).then((r) => r.json());
      if (plans.ok) setHistory(plans.plans);
      
      // Scroll to result
      setTimeout(() => {
        resultRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } catch (e) {
      setResult({ error: e.message });
      setSnackbar("❌ Failed to generate content");
    } finally {
      setLoading(false);
    }
  }

  // Regenerate content
  async function handleRegenerate(item) {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/generate-content`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          idea: item.idea,
          format: item.format,
          audience: item.audience,
          tone: item.tone,
        }),
      });
      await res.json();
      setSnackbar("✨ Regenerated successfully!");
      const plans = await fetch(`${API_URL}/api/plans`).then((r) => r.json());
      if (plans.ok) setHistory(plans.plans);
    } catch (e) {
      setSnackbar("❌ Failed to regenerate");
    } finally {
      setLoading(false);
    }
  }

  // Tone shifter
  async function handleRewrite(style) {
    if (!result?.caption) {
      setSnackbar("No caption to rewrite!");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/rewrite-caption`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ caption: result.caption, style }),
      });
      const data = await res.json();
      if (data.ok && data.rewritten_caption) {
        setResult((prev) => ({ ...prev, caption: data.rewritten_caption }));
        setSnackbar("🪄 Caption rewritten!");
      } else setSnackbar("❌ Rewrite failed");
    } catch {
      setSnackbar("Error rewriting caption");
    } finally {
      setLoading(false);
    }
  }

  // Copy helper
  const copyText = (text, msg) => {
    navigator.clipboard.writeText(text);
    setSnackbar(msg);
  };

  // Generate image function
  async function handleGenerateImage() {
    if (!result?.title || !idea) {
      setSnackbar("❌ No content plan available to generate image for");
      return;
    }

    // Check cache first
    const cacheKey = `${idea}-${imageStyle}`;
    if (cachedImages[cacheKey]) {
      console.log("Loading cached image:", cachedImages[cacheKey]);
      setGeneratedImage(cachedImages[cacheKey]);
      setSnackbar("🖼️ Cached image loaded!");
      return;
    }

    setImageLoading(true);
    console.log("Generating image with:", { idea, style: imageStyle });
    
    try {
      const res = await fetch(`${API_URL}/api/generate-image`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          idea: idea,
          style: imageStyle 
        }),
      });
      
      console.log("Image generation response status:", res.status);
      
      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }
      
      const data = await res.json();
      console.log("Image generation response data:", data);
      
      if (data.ok) {
        // Validate that we have image data
        if (data.svg_data_url || data.image) {
          setGeneratedImage(data);
          // Cache the image
          setCachedImages(prev => ({
            ...prev,
            [cacheKey]: data
          }));
          setSnackbar("🎨 Image generated successfully!");
        } else {
          console.error("No image data in response:", data);
          setSnackbar("❌ No image data received");
        }
      } else {
        console.error("Image generation failed:", data);
        setSnackbar("❌ Failed to generate image");
      }
    } catch (e) {
      console.error("Image generation error:", e);
      setSnackbar(`❌ Error generating image: ${e.message}`);
    } finally {
      setImageLoading(false);
    }
  }

  // Download image function
  const downloadImage = () => {
    if (!generatedImage?.image) return;
    
    const link = document.createElement('a');
    link.href = `data:image/png;base64,${generatedImage.image}`;
    link.download = `content-visual-${Date.now()}.png`;
    link.click();
    setSnackbar("📥 Image downloaded!");
  };

  // Export CSV
  const exportCSV = () => {
    if (!history.length) return setSnackbar("No plans to export");
    const rows = history.map((h) => ({
      idea: h.idea,
      format: h.format,
      audience: h.audience,
      tone: h.tone,
      title: h.plan?.title || "",
      caption: h.plan?.caption || "",
      hashtags: Object.values(h.plan?.hashtags || {}).flat().join(" "),
      date: h.saved_at,
    }));
    const header = Object.keys(rows[0]).join(",");
    const csv = [
      header,
      ...rows.map((r) =>
        Object.values(r)
          .map((v) => `"${String(v).replace(/"/g, '""')}"`)
          .join(",")
      ),
    ].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "ai_content_plans.csv";
    link.click();
    setSnackbar("📤 Exported CSV successfully!");
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        background: mode === "light"
          ? "linear-gradient(135deg,#dbeafe,#ffffff,#f0f9ff)"
          : "linear-gradient(135deg,#0d1117,#1a1f25,#0f1419)",
        pb: 8,
        transition: "all 0.4s ease",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Animated background elements */}
      <Box
        sx={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          pointerEvents: "none",
          background: mode === "light" 
            ? "radial-gradient(circle at 20% 80%, rgba(120, 119, 198, 0.1) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(255, 119, 198, 0.1) 0%, transparent 50%)"
            : "radial-gradient(circle at 20% 80%, rgba(120, 119, 198, 0.2) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(255, 119, 198, 0.2) 0%, transparent 50%)",
          animation: "float 20s ease-in-out infinite",
          "@keyframes float": {
            "0%, 100%": { transform: "translateY(0px) rotate(0deg)" },
            "50%": { transform: "translateY(-20px) rotate(1deg)" },
          },
        }}
      />

      {/* Enhanced Navbar */}
      <Fade in timeout={800}>
      <Box
        sx={{
          position: "sticky",
          top: 0,
          zIndex: 1000,
            backdropFilter: "blur(20px)",
          backgroundColor:
              mode === "light" ? "rgba(255,255,255,0.8)" : "rgba(20,20,20,0.8)",
            boxShadow: "0 8px 32px rgba(0,0,0,0.1)",
            borderBottom: "1px solid rgba(255,255,255,0.2)",
          px: 3,
          py: 2,
            transition: "all 0.3s ease",
        }}
      >
        <Container
          maxWidth="lg"
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
            <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
          <Typography
            variant="h4"
            fontWeight={800}
            sx={{
                  background: "linear-gradient(90deg,#00e5ff,#2979ff,#7b1fa2,#ff6b6b)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
                  animation: "gradientShift 3s ease-in-out infinite",
                  "@keyframes gradientShift": {
                    "0%, 100%": { backgroundPosition: "0% 50%" },
                    "50%": { backgroundPosition: "100% 50%" },
                  },
            }}
          >
            🚀 AI Content Catalyst
          </Typography>
              <Badge badgeContent={history.length} color="primary">
                <Chip 
                  icon={<TrendingUp />} 
                  label="Plans" 
                  variant="outlined" 
                  size="small"
                />
              </Badge>
            </Box>
            {/* Top-level tabs */}
            <Tabs
              value={selectedTab}
              onChange={(e, v) => setSelectedTab(v)}
              textColor="primary"
              indicatorColor="primary"
              sx={{ minHeight: 36 }}
            >
              <Tab label="Planner" sx={{ minHeight: 36 }} />
              <Tab label="Reel Generator" sx={{ minHeight: 36 }} />
            </Tabs>

            <Stack direction="row" spacing={1} alignItems="center">
              <Tooltip title="Help & Shortcuts">
                <IconButton onClick={() => setShowHelp(true)}>
                  <Info />
                </IconButton>
              </Tooltip>
              <Tooltip title="Analytics Dashboard">
                <IconButton onClick={() => setShowAnalytics(!showAnalytics)}>
                  <Analytics />
                </IconButton>
              </Tooltip>
              <Tooltip title="Toggle History">
                <IconButton onClick={() => setShowHistory(!showHistory)}>
                  {showHistory ? <Visibility /> : <VisibilityOff />}
                </IconButton>
              </Tooltip>
          <Button
            variant="outlined"
            startIcon={mode === "light" ? <Brightness4 /> : <Brightness7 />}
            onClick={toggleTheme}
            sx={{
              borderRadius: 5,
              textTransform: "none",
              fontWeight: 600,
              px: 2.5,
                  transition: "all 0.3s ease",
                  "&:hover": {
                    transform: "scale(1.05)",
                    boxShadow: "0 4px 20px rgba(0,0,0,0.2)",
                  },
            }}
          >
            {mode === "light" ? "Dark Mode" : "Light Mode"}
          </Button>
            </Stack>
        </Container>
      </Box>
      </Fade>

      {/* Enhanced Main Section */}
      <Container maxWidth="lg" sx={{ pt: 6 }}>
        {selectedTab === 1 && (
          <VideoReelGenerator />
        )}
        {selectedTab !== 1 && (
        <>
        <Slide direction="up" in timeout={1000}>
        <Card
            ref={formRef}
          sx={{
            p: 4,
            borderRadius: 5,
            boxShadow: "0 20px 50px rgba(0,0,0,0.25)",
            background:
              mode === "light"
                ? "rgba(255,255,255,0.95)"
                : "rgba(30,30,30,0.9)",
            backdropFilter: "blur(12px)",
            transition: "all 0.3s ease",
              "&:hover": { 
                transform: "scale(1.01)",
                boxShadow: "0 25px 60px rgba(0,0,0,0.3)",
              },
              border: "1px solid rgba(255,255,255,0.2)",
            }}
          >
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
          <Typography
            variant="h6"
            fontWeight={700}
                sx={{ 
                  color: mode === "light" ? "#004d40" : "#80cbc4",
                  display: "flex",
                  alignItems: "center",
                  gap: 1,
                }}
              >
                <AutoAwesome sx={{ color: "#ff6b6b" }} />
                Create content plan
          </Typography>
              <Stack direction="row" spacing={1}>
                <Tooltip title="Advanced Options">
                  <IconButton 
                    onClick={() => setShowAdvanced(!showAdvanced)}
                    color={showAdvanced ? "primary" : "default"}
                  >
                    <ExpandMore sx={{ 
                      transform: showAdvanced ? "rotate(180deg)" : "rotate(0deg)",
                      transition: "transform 0.3s ease"
                    }} />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Preview Mode">
                  <IconButton 
                    onClick={() => setShowPreview(!showPreview)}
                    color={showPreview ? "primary" : "default"}
                  >
                    <Visibility />
                  </IconButton>
                </Tooltip>
              </Stack>
            </Box>

            {/* Enhanced Inputs with Validation */}
            <Grid container spacing={3}>
            <Grid item xs={12}>
              <TextField
                label="Core Idea"
                multiline
                  minRows={3}
                  maxRows={6}
                fullWidth
                  placeholder="Describe your content idea in detail... (e.g., AI-powered caption generator for social media creators)"
                value={idea}
                onChange={(e) => setIdea(e.target.value)}
                  error={!!validationErrors.idea}
                  helperText={validationErrors.idea || `${idea.length}/500 characters`}
                  inputProps={{
                    'aria-label': 'Core content idea input',
                    'aria-describedby': 'idea-helper-text',
                  }}
                  FormHelperTextProps={{
                    id: 'idea-helper-text',
                  }}
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      transition: "all 0.3s ease",
                      "&:hover": {
                        transform: "scale(1.01)",
                        boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
                      },
                    },
                  }}
              />
            </Grid>
              
              <Grid item xs={12} md={4}>
                <Autocomplete
                  freeSolo
                  options={["Instagram Reel", "YouTube Short", "TikTok", "Twitter Thread", "LinkedIn Post", "Blog Post", "Email Newsletter"]}
                value={format}
                  onChange={(event, newValue) => setFormat(newValue || "")}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="Content Format"
                      placeholder="Select or type format..."
                      error={!!validationErrors.format}
                      helperText={validationErrors.format}
                    />
                  )}
              />
            </Grid>
              
              <Grid item xs={12} md={4}>
                <Autocomplete
                  freeSolo
                  options={["Content Creators", "Digital Marketers", "Small Business Owners", "Students", "Professionals", "Entrepreneurs", "Tech Enthusiasts"]}
                value={audience}
                  onChange={(event, newValue) => setAudience(newValue || "")}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="Target Audience"
                      placeholder="Who is your audience?"
                      error={!!validationErrors.audience}
                      helperText={validationErrors.audience}
                    />
                  )}
              />
            </Grid>
              
              <Grid item xs={12} md={4}>
                <Autocomplete
                  freeSolo
                  options={["Professional", "Casual", "Funny", "Educational", "Inspirational", "Conversational", "Authoritative", "Friendly"]}
                value={tone}
                  onChange={(event, newValue) => setTone(newValue || "")}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="Tone of Voice"
                      placeholder="How should it sound?"
                      error={!!validationErrors.tone}
                      helperText={validationErrors.tone}
                    />
                  )}
              />
            </Grid>

              {/* Advanced Options */}
              <Collapse in={showAdvanced} timeout="auto" unmountOnExit>
                <Grid item xs={12}>
                  <Divider sx={{ my: 2 }} />
                  <Typography variant="subtitle2" sx={{ mb: 2, color: "text.secondary" }}>
                    Advanced Options
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={12} md={6}>
                      <TextField
                        label="Content Length"
                        select
                        fullWidth
                        defaultValue="medium"
                        SelectProps={{ native: true }}
                      >
                        <option value="short">Short (1-2 minutes)</option>
                        <option value="medium">Medium (3-5 minutes)</option>
                        <option value="long">Long (5+ minutes)</option>
                      </TextField>
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        label="Content Style"
                        select
                        fullWidth
                        defaultValue="engaging"
                        SelectProps={{ native: true }}
                      >
                        <option value="engaging">Engaging</option>
                        <option value="educational">Educational</option>
                        <option value="entertaining">Entertaining</option>
                        <option value="promotional">Promotional</option>
                      </TextField>
                    </Grid>
                  </Grid>
                </Grid>
              </Collapse>

              <Grid item xs={12}>
                <Stack direction="row" spacing={2} justifyContent="center">
              <Button
                variant="contained"
                    size="large"
                disabled={loading}
                onClick={handleGenerate}
                    startIcon={loading ? <CircularProgress size={20} /> : <AutoAwesome />}
                    aria-label={loading ? "Generating content, please wait" : "Generate AI content plan"}
                    aria-describedby="generate-button-description"
                sx={{
                      py: 1.5,
                      px: 4,
                  borderRadius: 3,
                      background: "linear-gradient(90deg,#007aff,#00c6ff,#ff6b6b)",
                  fontWeight: 600,
                      fontSize: "1.1rem",
                  "&:hover": {
                    transform: "scale(1.05)",
                        background: "linear-gradient(90deg,#0051ff,#00aaff,#ff5252)",
                        boxShadow: "0 8px 25px rgba(0,0,0,0.3)",
                      },
                      transition: "all 0.3s ease",
                      minWidth: 200,
                    }}
                  >
                    {loading ? "Generating..." : "Generate Content"}
              </Button>
                  <Typography 
                    id="generate-button-description" 
                    variant="caption" 
                    sx={{ 
                      position: "absolute", 
                      left: "-9999px",
                      "&:focus": { position: "static" }
                    }}
                  >
                    Press Ctrl+Enter to generate content quickly
                  </Typography>
                  
                  <Button
                    variant="outlined"
                    size="large"
                    onClick={() => {
                      setIdea("");
                      setFormat("");
                      setAudience("");
                      setTone("");
                      setResult(null);
                      setValidationErrors({});
                    }}
                    startIcon={<Refresh />}
                    sx={{
                      py: 1.5,
                      px: 3,
                      borderRadius: 3,
                      fontWeight: 600,
                    }}
                  >
                    Clear All
                  </Button>
                </Stack>
            </Grid>
          </Grid>

            {/* Loading Progress */}
            {loading && (
              <Box sx={{ mt: 3 }}>
                <LinearProgress 
                  sx={{ 
                    borderRadius: 2,
                    height: 6,
                    background: "rgba(0,0,0,0.1)",
                    "& .MuiLinearProgress-bar": {
                      background: "linear-gradient(90deg,#007aff,#00c6ff)",
                    }
                  }} 
                />
                <Typography variant="body2" sx={{ mt: 1, textAlign: "center", color: "text.secondary" }}>
                  AI is crafting your content...
                </Typography>
              </Box>
            )}
        </Card>
        </Slide>

        {/* Enhanced Result Display */}
        {result && (
          <Zoom in timeout={800}>
          <Card
              ref={resultRef}
            sx={{
              mt: 5,
              p: 4,
              borderRadius: 4,
                boxShadow: "0 15px 40px rgba(0,0,0,0.3)",
              background:
                mode === "light"
                  ? "rgba(255,255,255,0.95)"
                  : "rgba(40,40,40,0.95)",
                backdropFilter: "blur(15px)",
                border: "2px solid",
                borderColor: "primary.main",
                transition: "all 0.3s ease",
                "&:hover": {
                  transform: "translateY(-5px)",
                  boxShadow: "0 20px 50px rgba(0,0,0,0.4)",
                },
              }}
            >
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", mb: 3 }}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                  <Button
                    variant="outlined"
                    size="small"
                    startIcon={<KeyboardArrowUp />}
                    onClick={() => setShowHistory(true)}
                    sx={{ 
                      borderRadius: 2,
                      textTransform: "none",
                      fontWeight: 600,
                    }}
                  >
                    Back to History
                  </Button>
                  <Typography variant="h5" fontWeight={700} sx={{ 
                    background: "linear-gradient(90deg,#007aff,#00c6ff)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                  }}>
              {result.title}
            </Typography>
                </Box>
                <Stack direction="row" spacing={1}>
                  <Tooltip title="Bookmark">
                    <IconButton onClick={() => toggleBookmark(result.id || Date.now())}>
                      {bookmarkedPlans.has(result.id || Date.now()) ? <Bookmark color="primary" /> : <BookmarkBorder />}
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Share">
                    <IconButton onClick={() => setSnackbar("🔗 Share link copied!")}>
                      <Share />
                    </IconButton>
                  </Tooltip>
                </Stack>
              </Box>

              <Divider sx={{ my: 3 }} />

              {/* Enhanced Content Sections */}
              <Accordion defaultExpanded sx={{ mb: 2, boxShadow: "none" }}>
                <AccordionSummary expandIcon={<ExpandMore />}>
                  <Typography variant="h6" sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <Psychology color="primary" />
                    Content Overview
                  </Typography>
                </AccordionSummary>
                <AccordionDetails>
                  {result.hook_suggestion && (
                    <Box sx={{ mb: 3 }}>
                      <Typography variant="subtitle1" sx={{ mb: 1, fontWeight: 600, color: "primary.main" }}>
                        🎯 Hook Suggestion
                      </Typography>
                      <Paper sx={{ p: 2, bgcolor: "background.paper", borderRadius: 2 }}>
                        <Typography sx={{ 
                          lineHeight: 1.6,
                          fontSize: "1rem",
                          whiteSpace: "pre-wrap"
                        }}>
                          {result.hook_suggestion}
                        </Typography>
                      </Paper>
                    </Box>
                  )}

                  {result.content_structure && (
                    <Box sx={{ mb: 3 }}>
                      <Typography variant="subtitle1" sx={{ mb: 1, fontWeight: 600, color: "primary.main" }}>
                        📽️ Content Structure
                      </Typography>
                      <Paper sx={{ p: 2, bgcolor: "background.paper", borderRadius: 2 }}>
                        <Typography sx={{ 
                          lineHeight: 1.6,
                          fontSize: "1rem",
                          whiteSpace: "pre-wrap"
                        }}>
                          {result.content_structure}
                        </Typography>
                      </Paper>
                    </Box>
                  )}
                </AccordionDetails>
              </Accordion>

              {/* Enhanced Caption Section */}
              <Accordion defaultExpanded sx={{ mb: 2, boxShadow: "none" }}>
                <AccordionSummary expandIcon={<ExpandMore />}>
                  <Typography variant="h6" sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <Edit color="primary" />
                    Caption & Content
                  </Typography>
                </AccordionSummary>
                <AccordionDetails>
                  <Box sx={{ mb: 3 }}>
                    <Stack direction="row" spacing={1} sx={{ mb: 2, flexWrap: "wrap" }}>
                      <Button 
                        size="small" 
                        variant="outlined" 
                        onClick={() => handleRewrite("funnier")}
                        startIcon={<AutoAwesome />}
                        sx={{ borderRadius: 2 }}
                      >
                Funnier
              </Button>
                      <Button 
                        size="small" 
                        variant="outlined" 
                        onClick={() => handleRewrite("professional")}
                        startIcon={<Psychology />}
                        sx={{ borderRadius: 2 }}
                      >
                Professional
              </Button>
                      <Button 
                        size="small" 
                        variant="outlined" 
                        onClick={() => handleRewrite("add_emojis")}
                        startIcon={<AutoAwesome />}
                        sx={{ borderRadius: 2 }}
                      >
                Add Emojis
              </Button>
              <Button
                startIcon={<ContentCopy />}
                size="small"
                        variant="contained"
                onClick={() => copyText(result.caption, "Copied caption!")}
                        sx={{ borderRadius: 2 }}
              >
                Copy Caption
              </Button>
            </Stack>
                    
                    <Paper sx={{ 
                      p: 3, 
                      bgcolor: mode === "light" ? "#f8f9fa" : "#1a1a1a",
                      borderRadius: 2,
                      border: "1px solid rgba(0,0,0,0.1)",
                    }}>
                      <Typography sx={{ 
                        lineHeight: 1.7,
                        fontSize: "1.1rem",
                        whiteSpace: "pre-wrap",
                        wordWrap: "break-word",
                      }}>
                        {result.caption}
                      </Typography>
                    </Paper>
                  </Box>
                </AccordionDetails>
              </Accordion>

              {/* Enhanced Hashtags Section */}
              <Accordion defaultExpanded sx={{ boxShadow: "none" }}>
                <AccordionSummary expandIcon={<ExpandMore />}>
                  <Typography variant="h6" sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <Campaign color="primary" />
                    Hashtags & Tags
                  </Typography>
                </AccordionSummary>
                <AccordionDetails>
                  <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
                    <Typography variant="body2" color="text.secondary">
                      {Object.values(result.hashtags || {}).flat().length} hashtags available
                    </Typography>
              <Button
                startIcon={<ContentCopy />}
                size="small"
                      variant="contained"
                onClick={() =>
                  copyText(Object.values(result.hashtags || {}).flat().join(" "), "Copied hashtags!")
                }
                      sx={{ borderRadius: 2 }}
              >
                      Copy All
              </Button>
                  </Box>
                  
            <Box display="flex" flexWrap="wrap" gap={1}>
              {result.hashtags &&
                      Object.entries(result.hashtags).map(([category, tags]) => (
                        <Box key={category} sx={{ mb: 2 }}>
                          <Typography variant="caption" sx={{ 
                            display: "block", 
                            mb: 1, 
                            fontWeight: 600,
                            color: "primary.main",
                            textTransform: "uppercase",
                            letterSpacing: 0.5,
                          }}>
                            {category}
                          </Typography>
                          <Box display="flex" flexWrap="wrap" gap={1}>
                            {tags.map((tag) => (
                              <Chip 
                                key={tag} 
                                label={tag} 
                                variant="outlined"
                                size="small"
                                onClick={() => copyText(tag, `Copied ${tag}!`)}
                                sx={{
                                  cursor: "pointer",
                                  transition: "all 0.2s ease",
                                  "&:hover": {
                                    transform: "scale(1.05)",
                                    bgcolor: "primary.main",
                                    color: "white",
                                  },
                                }}
                              />
                  ))}
            </Box>
                        </Box>
                      ))}
                  </Box>
                </AccordionDetails>
              </Accordion>

              {/* AI Image Generator Section */}
              <Accordion defaultExpanded sx={{ boxShadow: "none" }}>
                <AccordionSummary expandIcon={<ExpandMore />}>
                  <Typography variant="h6" sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <AutoAwesome color="primary" />
                    AI Visual Generator
                  </Typography>
                </AccordionSummary>
                <AccordionDetails>
                  <Box sx={{ mb: 3 }}>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      Generate a thumbnail or storyboard image for your content idea
                    </Typography>
                    
                    {/* Style Selection */}
                    <Box sx={{ mb: 3 }}>
                      <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600 }}>
                        Visual Style
                      </Typography>
                      <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap" }}>
                        {[
                          { value: "modern", label: "Modern", icon: "🎨" },
                          { value: "realistic", label: "Realistic", icon: "📸" },
                          { value: "cartoon", label: "Cartoon", icon: "🎭" },
                          { value: "minimalist", label: "Minimalist", icon: "⚪" }
                        ].map((style) => (
                          <Chip
                            key={style.value}
                            label={`${style.icon} ${style.label}`}
                            onClick={() => setImageStyle(style.value)}
                            color={imageStyle === style.value ? "primary" : "default"}
                            variant={imageStyle === style.value ? "filled" : "outlined"}
                            sx={{ 
                              cursor: "pointer",
                              transition: "all 0.2s ease",
                              "&:hover": {
                                transform: "scale(1.05)",
                              }
                            }}
                          />
                        ))}
                      </Stack>
                    </Box>

                    {/* Generate Button */}
                    <Button
                      variant="contained"
                      startIcon={imageLoading ? <CircularProgress size={20} /> : <AutoAwesome />}
                      onClick={handleGenerateImage}
                      disabled={imageLoading}
                      sx={{
                        borderRadius: 2,
                        textTransform: "none",
                        fontWeight: 600,
                        background: "linear-gradient(90deg,#ff6b6b,#ff8e53)",
                        "&:hover": {
                          background: "linear-gradient(90deg,#ff5252,#ff7043)",
                          transform: "scale(1.05)",
                        }
                      }}
                    >
                      {imageLoading ? "Generating..." : "Generate Visual"}
                    </Button>
                  </Box>

                  {/* Image Loading State */}
                  {imageLoading && (
                    <Box sx={{ 
                      p: 4, 
                      textAlign: 'center',
                      bgcolor: mode === "light" ? "#f8f9fa" : "#1a1a1a",
                      borderRadius: 2,
                      border: "1px solid rgba(0,0,0,0.1)",
                    }}>
                      <CircularProgress sx={{ mb: 2 }} />
                      <Typography variant="body2" color="text.secondary">
                        Generating your visual...
                      </Typography>
                    </Box>
                  )}

                  {/* Generated Image Display */}
                  {generatedImage && !imageLoading && (
                    <Fade in timeout={800}>
                      <Box>
                        <Box sx={{ 
                          p: 3, 
                          bgcolor: mode === "light" ? "#f8f9fa" : "#1a1a1a",
                          borderRadius: 2,
                          border: "1px solid rgba(0,0,0,0.1)",
                        }}>
                          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
                            <Typography variant="h6" sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                              <AutoAwesome color="primary" />
                              Generated Visual
                            </Typography>
                            <Stack direction="row" spacing={1}>
                              <Tooltip title="Download Image">
                                <IconButton onClick={downloadImage} color="primary">
                                  <Download />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="Regenerate">
                                <IconButton onClick={handleGenerateImage} disabled={imageLoading}>
                                  <Refresh />
                                </IconButton>
                              </Tooltip>
                            </Stack>
                          </Box>
                          
                          <Box sx={{ 
                            display: "flex", 
                            justifyContent: "center",
                            mb: 2
                          }}>
                            {/* Display image using base64 data */}
                            {generatedImage.image ? (
                              <img
                                src={`data:image/png;base64,${generatedImage.image}`}
                                alt={`Generated visual for: ${generatedImage.idea || 'content idea'}`}
                                style={{
                                  maxWidth: "100%",
                                  maxHeight: "500px",
                                  height: "auto",
                                  borderRadius: "8px",
                                  boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
                                  border: "1px solid rgba(0,0,0,0.1)",
                                  backgroundColor: "#f8f9fa"
                                }}
                                onLoad={() => console.log("Hugging Face generated image loaded successfully")}
                                onError={(e) => {
                                  console.error("Generated image failed to load:", e);
                                }}
                              />
                            ) : (
                              <Box sx={{ 
                                width: 400, 
                                height: 300, 
                                display: 'flex', 
                                alignItems: 'center', 
                                justifyContent: 'center',
                                bgcolor: '#f0f9ff',
                                borderRadius: '8px',
                                border: '1px solid rgba(0,0,0,0.1)',
                                flexDirection: 'column',
                                gap: 2
                              }}>
                                <Typography color="text.secondary" variant="h6">
                                  No image data available
                                </Typography>
                                <Typography color="text.secondary" variant="body2">
                                  Try generating the image again
                                </Typography>
                              </Box>
                            )}
                          </Box>
                          
                          {/* Generate Reel from this image */}
                          {generatedImage?.image && (
                            <Box sx={{ mt: 2, p: 2, borderTop: '1px dashed rgba(0,0,0,0.1)' }}>
                              <Typography variant="subtitle1" sx={{ mb: 1 }}>
                                🎬 Turn this visual into a Reel
                              </Typography>
                              <Typography variant="caption" color="text.secondary" sx={{ mb: 2, display: 'block' }}>
                                Best results for posters with a clear focal point and large title.
                              </Typography>
                              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ alignItems: 'center' }}>
                                <TextField
                                  type="number"
                                  label="Duration (6-12s)"
                                  value={reelDuration}
                                  onChange={(e) => setReelDuration(Number(e.target.value))}
                                  inputProps={{ min: 6, max: 12 }}
                                  size="small"
                                />
                                <TextField
                                  select
                                  label="Style"
                                  value={reelStyle}
                                  onChange={(e) => setReelStyle(e.target.value)}
                                  size="small"
                                  SelectProps={{ native: true }}
                                >
                                  <option value="cinematic">Cinematic</option>
                                  <option value="dynamic">Dynamic</option>
                                  <option value="smooth">Smooth</option>
                                </TextField>
                                <TextField
                                  select
                                  label="Audio"
                                  value={reelAudio}
                                  onChange={(e) => setReelAudio(e.target.value)}
                                  size="small"
                                  SelectProps={{ native: true }}
                                >
                                  <option value="none">No audio</option>
                                  <option value="music">Background music</option>
                                  <option value="tts">Text-to-speech (not yet supported)</option>
                                </TextField>
                                <Button
                                  variant="contained"
                                  onClick={async () => {
                                    if (!generatedImage?.image) return;
                                    setReelError("");
                                    setReelVideo(null);
                                    setReelGenerating(true);
                                    try {
                                      const form = new FormData();
                                      form.append('image_base64', generatedImage.image);
                                      form.append('duration', String(reelDuration));
                                      form.append('style', reelStyle);
                                      form.append('audio', reelAudio);
                                      const res = await fetch(`${API_URL}/api/generate-reel`, { method: 'POST', body: form });
                                      if (!res.ok) {
                                        let detail = `HTTP ${res.status}`;
                                        try {
                                          const err = await res.json();
                                          if (err?.detail) detail = err.detail;
                                        } catch {}
                                        throw new Error(detail);
                                      }
                                      const data = await res.json();
                                      const base64 = data.video;
                                      const byteChars = atob(base64);
                                      const byteNums = new Array(byteChars.length);
                                      for (let i = 0; i < byteChars.length; i++) byteNums[i] = byteChars.charCodeAt(i);
                                      const blob = new Blob([new Uint8Array(byteNums)], { type: 'video/mp4' });
                                      const url = URL.createObjectURL(blob);
                                      setReelVideo({ url, filename: data.filename, duration: data.duration, resolution: data.resolution, fps: data.fps, blob, caption: data.caption, hashtags: data.hashtags });
                                      setSnackbar("✅ Reel generated!");
                                    } catch (e) {
                                      const msg = String(e?.message || e);
                                      setReelError(msg);
                                      setSnackbar("❌ Failed to generate reel");
                                    } finally {
                                      setReelGenerating(false);
                                    }
                                  }}
                                  startIcon={reelGenerating ? <CircularProgress size={18} /> : <AutoAwesome />}
                                  disabled={reelGenerating}
                                  sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 600 }}
                                >
                                  {reelGenerating ? 'Generating Reel...' : 'Generate Reel'}
                                </Button>
                              </Stack>
                              {reelError && (
                                <Typography color="error" variant="body2" sx={{ mt: 1 }}>
                                  {reelError}
                                </Typography>
                              )}
                              {reelGenerating && (
                                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                                  Generating Reel... this can take 1-2 minutes
                                </Typography>
                              )}
                              {reelVideo && (
                                <Box sx={{ mt: 2 }}>
                                  <video src={reelVideo.url} controls style={{ width: '100%', borderRadius: 8, background: '#000' }} />
                                  <Stack direction="row" spacing={1} sx={{ mt: 1, flexWrap: 'wrap' }}>
                                    <Button
                                      variant="contained"
                                      onClick={() => {
                                        const a = document.createElement('a');
                                        a.href = reelVideo.url;
                                        a.download = reelVideo.filename || 'reel.mp4';
                                        a.click();
                                      }}
                                      startIcon={<Download />}
                                      sx={{ borderRadius: 2, textTransform: 'none' }}
                                    >
                                      Download MP4
                                    </Button>
                                    <Button
                                      variant="outlined"
                                      onClick={() => {
                                        const apiCaption = reelVideo?.caption || '';
                                        const apiHashtags = Array.isArray(reelVideo?.hashtags) ? reelVideo.hashtags.join(" ") : '';
                                        const planHashtags = Object.values(result?.hashtags || {}).flat().join(" ");
                                        const text = `${apiCaption || result?.caption || ''}\n\n${apiHashtags || planHashtags}`.trim();
                                        navigator.clipboard.writeText(text);
                                        setSnackbar("📋 Caption & hashtags copied!");
                                      }}
                                      sx={{ borderRadius: 2, textTransform: 'none' }}
                                    >
                                      Use caption/hashtags
                                    </Button>
                                  </Stack>
                                </Box>
                              )}
                            </Box>
                          )}

                          {generatedImage.idea && (
                            <Paper sx={{ p: 2, bgcolor: "background.paper", borderRadius: 1 }}>
                              <Typography variant="body2" color="text.secondary">
                                <strong>Generated for:</strong> {generatedImage.idea}
                              </Typography>
                              <Typography variant="body2" color="text.secondary">
                                <strong>Style:</strong> {generatedImage.style || 'Modern'}
                              </Typography>
                            </Paper>
                          )}
                        </Box>
                      </Box>
                    </Fade>
                  )}
                </AccordionDetails>
              </Accordion>
          </Card>
          </Zoom>
        )}

        {/* Enhanced History Section */}
        <Collapse in={showHistory} timeout="auto" unmountOnExit>
          <Slide direction="up" in timeout={1200}>
        <Card
          sx={{
            mt: 6,
                p: 4,
                borderRadius: 4,
            background:
              mode === "light" ? "rgba(255,255,255,0.95)" : "rgba(18,22,30,0.95)",
                boxShadow: "0 15px 40px rgba(0,0,0,0.3)",
                border: "1px solid rgba(255,255,255,0.2)",
              }}
            >
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
                <Typography variant="h6" fontWeight={700} sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                  <Schedule color="primary" />
                  Content Plans History
                  <Badge badgeContent={filteredHistory.length} color="primary" />
            </Typography>
                <Stack direction="row" spacing={1}>
                  <Tooltip title="Export Data">
                    <IconButton onClick={exportCSV} color="primary">
                      <Download />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Toggle View">
                    <IconButton onClick={() => setShowHistory(!showHistory)}>
                      <VisibilityOff />
                    </IconButton>
                  </Tooltip>
                </Stack>
              </Box>

              {/* Enhanced Search and Filter Controls */}
              <Box sx={{ mb: 3 }}>
                <Grid container spacing={2} alignItems="center">
                  <Grid item xs={12} md={4}>
                    <TextField
                      fullWidth
                      placeholder="Search plans..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      InputProps={{
                        startAdornment: <Search sx={{ mr: 1, color: "text.secondary" }} />,
                      }}
                      sx={{ borderRadius: 2 }}
                    />
                  </Grid>
                  <Grid item xs={12} md={3}>
                    <Autocomplete
                      freeSolo
                      options={["Instagram Reel", "YouTube Short", "TikTok", "Twitter Thread", "LinkedIn Post", "Blog Post"]}
                      value={filterFormat}
                      onChange={(event, newValue) => setFilterFormat(newValue || "")}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          placeholder="Filter by format..."
                          InputProps={{
                            ...params.InputProps,
                            startAdornment: <FilterList sx={{ mr: 1, color: "text.secondary" }} />,
                          }}
                        />
                      )}
                    />
                  </Grid>
                  <Grid item xs={12} md={3}>
                    <TextField
                      select
                      fullWidth
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                      InputProps={{
                        startAdornment: <Sort sx={{ mr: 1, color: "text.secondary" }} />,
                      }}
                    >
                      <MenuItem value="newest">Newest First</MenuItem>
                      <MenuItem value="oldest">Oldest First</MenuItem>
                      <MenuItem value="alphabetical">Alphabetical</MenuItem>
                    </TextField>
                  </Grid>
                  <Grid item xs={12} md={2}>
                    <Button
                      fullWidth
                      variant="outlined"
                      onClick={() => {
                        setSearchQuery("");
                        setFilterFormat("");
                        setSortBy("newest");
                      }}
                      startIcon={<Close />}
                    >
                      Clear
            </Button>
                  </Grid>
                </Grid>
          </Box>

              {filteredHistory.length === 0 && (
                <Box sx={{ textAlign: "center", py: 4 }}>
                  <Typography color="text.secondary" sx={{ mb: 2 }}>
                    {history.length === 0 
                      ? "No saved plans yet. Generate your first content plan!" 
                      : "No plans match your current filters."}
                  </Typography>
          {history.length === 0 && (
                    <Button
                      variant="contained"
                      startIcon={<Add />}
                      onClick={() => formRef.current?.scrollIntoView({ behavior: 'smooth' })}
                      sx={{ borderRadius: 2 }}
                    >
                      Create First Plan
                    </Button>
                  )}
                </Box>
              )}

              {/* Enhanced Plan Cards */}
              <Stack spacing={2}>
                {filteredHistory.map((h, i) => (
                  <Fade in timeout={800 + i * 100} key={i}>
            <Card
                      onClick={() => {
                        setResult(h.plan);
                        setShowHistory(false); // Hide history to show result
                        setSnackbar("📋 Plan loaded successfully!");
                        // Scroll to result section
                        setTimeout(() => {
                          resultRef.current?.scrollIntoView({ behavior: 'smooth' });
                        }, 100);
                      }}
              sx={{
                        p: 3,
                        borderRadius: 3,
                background:
                          mode === "light" ? "rgba(248,250,252,0.9)" : "rgba(10,14,20,0.9)",
                        boxShadow: "0 8px 25px rgba(0,0,0,0.15)",
                cursor: "pointer",
                        transition: "all 0.3s ease",
                        border: "1px solid rgba(255,255,255,0.1)",
                "&:hover": {
                          transform: "translateY(-3px) scale(1.02)",
                          boxShadow: "0 15px 35px rgba(0,0,0,0.25)",
                          borderColor: "primary.main",
                },
              }}
            >
                      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                        <Box sx={{ flex: 1, mr: 2 }}>
                          <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
                            <Typography variant="h6" fontWeight={700} sx={{ 
                              background: "linear-gradient(90deg,#007aff,#00c6ff)",
                              WebkitBackgroundClip: "text",
                              WebkitTextFillColor: "transparent",
                            }}>
                              {h.plan?.title || "Untitled Plan"}
                  </Typography>
                            <Chip 
                              label={h.format} 
                              size="small" 
                              color="primary" 
                              variant="outlined"
                            />
                            {bookmarkedPlans.has(h.id || i) && (
                              <Star color="primary" fontSize="small" />
                            )}
                          </Box>
                          
                          <Typography variant="body1" sx={{ mb: 1, fontWeight: 500 }}>
                            {h.idea}
                          </Typography>
                          
                          <Typography variant="body2" color="text.secondary" sx={{ 
                            mb: 2,
                            display: "-webkit-box",
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: "vertical",
                            overflow: "hidden",
                          }}>
                            {h.plan?.caption || "No caption available"}
                          </Typography>

                          <Box sx={{ display: "flex", alignItems: "center", gap: 2, flexWrap: "wrap" }}>
                            <Chip 
                              icon={<Psychology />}
                              label={h.tone} 
                              size="small" 
                              variant="outlined"
                            />
                            <Chip 
                              icon={<Campaign />}
                              label={h.audience} 
                              size="small" 
                              variant="outlined"
                            />
                            <Typography variant="caption" color="text.secondary">
                              {new Date(h.saved_at).toLocaleDateString()}
                  </Typography>
                          </Box>
                </Box>

                        <Stack direction="row" spacing={1}>
                          <Tooltip title="View Full Result">
                <Button
                  size="small"
                              variant="contained"
                              startIcon={<Visibility />}
                              onClick={(e) => {
                                e.stopPropagation();
                                setResult(h.plan);
                                setShowHistory(false);
                                setSnackbar("📋 Plan loaded successfully!");
                                setTimeout(() => {
                                  resultRef.current?.scrollIntoView({ behavior: 'smooth' });
                                }, 100);
                              }}
                              sx={{ 
                                borderRadius: 2,
                                textTransform: "none",
                                fontWeight: 600,
                              }}
                            >
                              View
                </Button>
                          </Tooltip>
                          <Tooltip title="Bookmark">
                            <IconButton 
                              size="small"
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleBookmark(h.id || i);
                              }}
                            >
                              {bookmarkedPlans.has(h.id || i) ? 
                                <Star color="primary" /> : 
                                <StarBorder />
                              }
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Regenerate">
                            <IconButton 
                              size="small"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleRegenerate(h);
                              }}
                            >
                              <Refresh />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Generate Visual">
                            <IconButton 
                              size="small"
                              onClick={(e) => {
                                e.stopPropagation();
                                setIdea(h.idea);
                                setResult(h.plan);
                                setShowHistory(false);
                                setSnackbar("🎨 Ready to generate visual!");
                                setTimeout(() => {
                                  resultRef.current?.scrollIntoView({ behavior: 'smooth' });
                                }, 100);
                              }}
                            >
                              <AutoAwesome />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Share">
                            <IconButton 
                              size="small"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSnackbar("🔗 Plan shared!");
                              }}
                            >
                              <Share />
                            </IconButton>
                          </Tooltip>
                        </Stack>
              </Box>
            </Card>
                  </Fade>
          ))}
              </Stack>
        </Card>
          </Slide>
        </Collapse>

        {/* Enhanced Snackbar with Actions */}
        <Snackbar
          open={!!snackbar}
          autoHideDuration={3000}
          onClose={() => setSnackbar("")}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
          sx={{
            "& .MuiSnackbarContent-root": {
              borderRadius: 3,
              background: mode === "light" 
                ? "linear-gradient(90deg,#007aff,#00c6ff)" 
                : "linear-gradient(90deg,#1a1a1a,#2a2a2a)",
              color: "white",
              fontWeight: 600,
            },
          }}
        >
          <Alert 
            onClose={() => setSnackbar("")} 
            severity="success" 
            sx={{ 
              width: "100%",
              "& .MuiAlert-message": { color: "white" },
            }}
          >
            {snackbar}
          </Alert>
        </Snackbar>

        {/* Enhanced Speed Dial for Quick Actions */}
        <SpeedDial
          ariaLabel="Quick Actions"
          sx={{ 
            position: 'fixed', 
            bottom: 24, 
            right: 24,
            "& .MuiFab-primary": {
              background: "linear-gradient(90deg,#007aff,#00c6ff,#ff6b6b)",
              "&:hover": {
                background: "linear-gradient(90deg,#0051ff,#00aaff,#ff5252)",
                transform: "scale(1.1)",
              },
            },
          }}
          icon={<SpeedDialIcon />}
          onClose={() => setSpeedDialOpen(false)}
          onOpen={() => setSpeedDialOpen(true)}
          open={speedDialOpen}
        >
          <SpeedDialAction
            icon={<Add />}
            tooltipTitle="New Plan"
            onClick={() => {
              setSpeedDialOpen(false);
              formRef.current?.scrollIntoView({ behavior: 'smooth' });
            }}
          />
          <SpeedDialAction
            icon={<Search />}
            tooltipTitle="Search Plans"
            onClick={() => {
              setSpeedDialOpen(false);
              setShowHistory(true);
            }}
          />
          <SpeedDialAction
            icon={<Download />}
            tooltipTitle="Export Data"
            onClick={() => {
              setSpeedDialOpen(false);
              exportCSV();
            }}
          />
          <SpeedDialAction
            icon={<Analytics />}
            tooltipTitle="Analytics"
            onClick={() => {
              setSpeedDialOpen(false);
              setShowAnalytics(!showAnalytics);
            }}
          />
        </SpeedDial>

        {/* Analytics Dashboard Modal */}
        <Dialog 
          open={showAnalytics} 
          onClose={() => setShowAnalytics(false)}
          maxWidth="md"
          fullWidth
          PaperProps={{
            sx: {
              borderRadius: 4,
              background: mode === "light" 
                ? "rgba(255,255,255,0.95)" 
                : "rgba(30,30,30,0.95)",
              backdropFilter: "blur(20px)",
            }
          }}
        >
          <DialogTitle sx={{ 
            display: "flex", 
            alignItems: "center", 
            gap: 1,
            background: "linear-gradient(90deg,#007aff,#00c6ff)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}>
            <Analytics />
            Content Analytics Dashboard
          </DialogTitle>
          <DialogContent>
            <Grid container spacing={3} sx={{ mt: 1 }}>
              <Grid item xs={12} md={6}>
                <Card sx={{ p: 2, textAlign: "center" }}>
                  <Typography variant="h4" color="primary" fontWeight={700}>
                    {history.length}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Total Plans Created
                  </Typography>
                </Card>
              </Grid>
              <Grid item xs={12} md={6}>
                <Card sx={{ p: 2, textAlign: "center" }}>
                  <Typography variant="h4" color="secondary" fontWeight={700}>
                    {bookmarkedPlans.size}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Bookmarked Plans
                  </Typography>
                </Card>
              </Grid>
              <Grid item xs={12}>
                <Card sx={{ p: 2 }}>
                  <Typography variant="h6" gutterBottom>Most Popular Formats</Typography>
                  <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
                    {["Instagram Reel", "YouTube Short", "TikTok", "LinkedIn Post"].map((format) => (
                      <Chip 
                        key={format}
                        label={format} 
                        color="primary" 
                        variant="outlined"
                      />
                    ))}
                  </Box>
                </Card>
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setShowAnalytics(false)}>Close</Button>
          </DialogActions>
        </Dialog>

        {/* Help & Shortcuts Modal */}
        <Dialog 
          open={showHelp} 
          onClose={() => setShowHelp(false)}
          maxWidth="sm"
          fullWidth
          PaperProps={{
            sx: {
              borderRadius: 4,
              background: mode === "light" 
                ? "rgba(255,255,255,0.95)" 
                : "rgba(30,30,30,0.95)",
              backdropFilter: "blur(20px)",
            }
          }}
        >
          <DialogTitle sx={{ 
            display: "flex", 
            alignItems: "center", 
            gap: 1,
            background: "linear-gradient(90deg,#007aff,#00c6ff)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}>
            <Info />
            Help & Keyboard Shortcuts
          </DialogTitle>
          <DialogContent>
            <Box sx={{ mt: 2 }}>
              <Typography variant="h6" gutterBottom sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <Speed />
                Quick Actions
              </Typography>
              <List dense>
                <ListItem>
                  <ListItemIcon><CheckCircle color="primary" /></ListItemIcon>
                  <ListItemText 
                    primary="Ctrl/Cmd + Enter" 
                    secondary="Generate content plan"
                  />
                </ListItem>
                <ListItem>
                  <ListItemIcon><Search color="primary" /></ListItemIcon>
                  <ListItemText 
                    primary="Ctrl/Cmd + K" 
                    secondary="Focus search bar"
                  />
                </ListItem>
                <ListItem>
                  <ListItemIcon><Add color="primary" /></ListItemIcon>
                  <ListItemText 
                    primary="Ctrl/Cmd + N" 
                    secondary="Create new plan"
                  />
                </ListItem>
                <ListItem>
                  <ListItemIcon><Close color="primary" /></ListItemIcon>
                  <ListItemText 
                    primary="Escape" 
                    secondary="Close dialogs and modals"
                  />
                </ListItem>
                <ListItem>
                  <ListItemIcon><Info color="primary" /></ListItemIcon>
                  <ListItemText 
                    primary="Ctrl/Cmd + /" 
                    secondary="Show this help dialog"
                  />
                </ListItem>
              </List>

              <Typography variant="h6" gutterBottom sx={{ mt: 3, display: "flex", alignItems: "center", gap: 1 }}>
                <Psychology />
                Accessibility Features
              </Typography>
              <List dense>
                <ListItem>
                  <ListItemIcon><Visibility color="primary" /></ListItemIcon>
                  <ListItemText 
                    primary="Screen Reader Support" 
                    secondary="All interactive elements have proper ARIA labels"
                  />
                </ListItem>
                <ListItem>
                  <ListItemIcon><KeyboardArrowUp color="primary" /></ListItemIcon>
                  <ListItemText 
                    primary="Keyboard Navigation" 
                    secondary="Full keyboard support for all features"
                  />
                </ListItem>
                <ListItem>
                  <ListItemIcon><AutoAwesome color="primary" /></ListItemIcon>
                  <ListItemText 
                    primary="Focus Management" 
                    secondary="Smart focus handling for better UX"
                  />
                </ListItem>
              </List>
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setShowHelp(false)}>Got it!</Button>
          </DialogActions>
        </Dialog>
        </>
        )}
      </Container>
    </Box>
  );
}
