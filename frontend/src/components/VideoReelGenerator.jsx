import React, { useState, useEffect, useRef } from 'react';

/**
 * 🎬 Video Reel Generator + Background Music (Offline)
 */
const VideoReelGenerator = () => {
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [duration, setDuration] = useState(8);
  const [style, setStyle] = useState('cinematic');
  const [hookText, setHookText] = useState('');
  const [idea, setIdea] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [progress, setProgress] = useState('');
  const [videoBase64, setVideoBase64] = useState(null);

  const videoRef = useRef(null);
  const audioRef = useRef(null);

  // 📤 Handle image selection
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      setError('Image file too large. Max size is 10MB.');
      return;
    }

    setSelectedImage(file);
    setError(null);

    const reader = new FileReader();
    reader.onloadend = () => setImagePreview(reader.result);
    reader.readAsDataURL(file);
  };

  // 🚀 Generate video reel
  const handleGenerateReel = async () => {
    if (!selectedImage) {
      setError('Please select an image first.');
      return;
    }

    setLoading(true);
    setError(null);
    setVideoBase64(null);
    setProgress('📤 Uploading image...');

    try {
      const formData = new FormData();
      formData.append('image', selectedImage);
      formData.append('duration', duration.toString());
      formData.append('style', style);
      if (hookText) formData.append('hook_text', hookText);
      if (idea) formData.append('idea', idea);

      setProgress('🎨 Generating video... please wait 60–120 seconds.');

      const response = await fetch('http://127.0.0.1:8000/api/generate-reel', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.detail || `HTTP ${response.status}`);
      }

      setProgress('🔄 Processing video...');

      const data = await response.json();
      if (!data.ok || !data.video) {
        throw new Error('No video returned by backend.');
      }

      // ✅ Create Base64 playable URL
      const videoSrc = `data:video/mp4;base64,${data.video}`;
      setVideoBase64(videoSrc);
      setProgress('');
    } catch (err) {
      console.error('⚠️ Video generation error:', err);
      setError(err.message);
      setProgress('');
    } finally {
      setLoading(false);
    }
  };

  // 🎵 Play background music with video
  useEffect(() => {
    if (videoBase64 && videoRef.current && audioRef.current) {
      const video = videoRef.current;
      const audio = audioRef.current;

      // Sync playback
      const syncPlayback = () => {
        audio.currentTime = 0;
        audio.play();
      };

      video.addEventListener('play', syncPlayback);
      video.addEventListener('ended', () => audio.pause());

      return () => {
        video.removeEventListener('play', syncPlayback);
        video.removeEventListener('ended', () => audio.pause());
      };
    }
  }, [videoBase64]);

  // 💾 Download
  const handleDownload = () => {
    if (!videoBase64) return;
    const link = document.createElement('a');
    link.href = videoBase64;
    link.download = 'generated_reel.mp4';
    link.click();
  };

  // ♻️ Reset
  const handleReset = () => {
    setSelectedImage(null);
    setImagePreview(null);
    setVideoBase64(null);
    setError(null);
    setProgress('');
    setHookText('');
    setIdea('');
    setDuration(8);
    setStyle('cinematic');
  };

  return (
    <div style={styles.container}>
      <h2 style={styles.title}>🎬 AI Video Reel Generator + Music</h2>
      <p style={styles.subtitle}>
        Upload an image → get an <b>AI-generated video</b> with <b>auto background music</b>.
      </p>

      <div style={styles.content}>
        {/* Inputs */}
        <div style={styles.inputSection}>
          <label style={styles.label}>Upload Image *</label>
          <input
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            disabled={loading}
            style={styles.fileInput}
          />
          {imagePreview && (
            <div style={styles.imagePreview}>
              <img src={imagePreview} alt="Preview" style={styles.previewImage} />
            </div>
          )}

          <label style={styles.label}>Duration: {duration}s</label>
          <input
            type="range"
            min="6"
            max="12"
            value={duration}
            onChange={(e) => setDuration(parseInt(e.target.value))}
            disabled={loading}
            style={styles.slider}
          />

          <label style={styles.label}>Style</label>
          <select
            value={style}
            onChange={(e) => setStyle(e.target.value)}
            disabled={loading}
            style={styles.select}
          >
            <option value="cinematic">🎥 Cinematic</option>
            <option value="dynamic">⚡ Dynamic</option>
            <option value="smooth">🌅 Smooth</option>
          </select>

          <label style={styles.label}>Hook Text (optional)</label>
          <input
            type="text"
            value={hookText}
            onChange={(e) => setHookText(e.target.value)}
            placeholder="e.g., Feel the vibes 🌊"
            style={styles.input}
            disabled={loading}
          />

          <button
            onClick={handleGenerateReel}
            disabled={loading || !selectedImage}
            style={{
              ...styles.button,
              ...(loading || !selectedImage ? styles.buttonDisabled : {}),
            }}
          >
            {loading ? '⏳ Generating...' : '🎞️ Generate Reel'}
          </button>

          {progress && <div style={styles.progressBox}>{progress}</div>}
          {error && <div style={styles.errorBox}>❌ {error}</div>}
        </div>

        {/* Output */}
        {videoBase64 && (
          <div style={styles.resultSection}>
            <h3 style={styles.resultTitle}>✅ Video Ready with Background Music!</h3>
            <video
              ref={videoRef}
              src={videoBase64}
              controls
              autoPlay
              loop
              style={styles.video}
            />
            <audio
              ref={audioRef}
              src="/bg-music.mp3"
              loop
              preload="auto"
              volume="0.6"
            />
            <div style={styles.actions}>
              <button onClick={handleDownload} style={styles.downloadButton}>💾 Download</button>
              <button onClick={handleReset} style={styles.resetButton}>🔄 Create New</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

/* 🎨 Styles */
const styles = {
  container: { maxWidth: '1200px', margin: '0 auto', padding: '20px', fontFamily: 'system-ui, sans-serif' },
  title: { fontSize: '2rem', textAlign: 'center', marginBottom: '0.5rem' },
  subtitle: { textAlign: 'center', color: '#666', marginBottom: '2rem' },
  content: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' },
  inputSection: { background: '#f8f9fa', padding: '1.5rem', borderRadius: '8px', border: '1px solid #dee2e6' },
  label: { fontWeight: '600', marginBottom: '0.3rem', display: 'block' },
  input: { width: '100%', padding: '0.5rem', border: '1px solid #ced4da', borderRadius: '4px' },
  select: { width: '100%', padding: '0.5rem', border: '1px solid #ced4da', borderRadius: '4px', backgroundColor: 'white' },
  slider: { width: '100%', marginBottom: '1rem' },
  fileInput: { display: 'block', width: '100%' },
  imagePreview: { marginTop: '1rem', borderRadius: '8px', overflow: 'hidden', border: '2px solid #dee2e6' },
  previewImage: { width: '100%', objectFit: 'contain', maxHeight: '300px' },
  button: { width: '100%', padding: '1rem', background: '#007bff', color: 'white', border: 'none', borderRadius: '6px', fontWeight: '600' },
  buttonDisabled: { background: '#6c757d' },
  progressBox: { marginTop: '1rem', padding: '0.8rem', background: '#e9f4ff', borderRadius: '6px', textAlign: 'center' },
  errorBox: { marginTop: '1rem', padding: '1rem', background: '#f8d7da', color: '#721c24', borderRadius: '6px' },
  resultSection: { background: 'white', padding: '1.5rem', borderRadius: '8px', border: '2px solid #28a745' },
  resultTitle: { margin: '0 0 1rem 0', color: '#28a745' },
  video: { width: '100%', maxHeight: '600px', borderRadius: '8px', background: '#000' },
  actions: { display: 'flex', gap: '1rem', marginTop: '1rem' },
  downloadButton: { flex: 1, background: '#28a745', color: '#fff', padding: '0.8rem', border: 'none', borderRadius: '6px' },
  resetButton: { flex: 1, background: '#6c757d', color: '#fff', padding: '0.8rem', border: 'none', borderRadius: '6px' },
};

export default VideoReelGenerator;
