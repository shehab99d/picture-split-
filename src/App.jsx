import React, { useState, useRef, useEffect } from "react";
import { Moon, Sun, Upload, Download, Grid, Camera, Zap, Palette, Settings, Share2 } from "lucide-react";

// Register quantum loader
const QuantumLoader = () => {
  useEffect(() => {
    // Simulate ldrs quantum loader with CSS animation
    const style = document.createElement('style');
    style.textContent = `
      @keyframes quantum-spin {
        0% { transform: rotate(0deg) scale(1); }
        50% { transform: rotate(180deg) scale(1.1); }
        100% { transform: rotate(360deg) scale(1); }
      }
      .quantum-loader {
        width: 45px;
        height: 45px;
        border: 3px solid transparent;
        border-top: 3px solid currentColor;
        border-radius: 50%;
        animation: quantum-spin 1.75s cubic-bezier(0.23, 1, 0.32, 1) infinite;
        position: relative;
      }
      .quantum-loader::before {
        content: '';
        position: absolute;
        top: -3px;
        left: -3px;
        right: -3px;
        bottom: -3px;
        border: 2px solid transparent;
        border-bottom: 2px solid currentColor;
        border-radius: 50%;
        animation: quantum-spin 2.5s cubic-bezier(0.23, 1, 0.32, 1) infinite reverse;
      }
    `;
    document.head.appendChild(style);
    return () => document.head.removeChild(style);
  }, []);

  return <div className="quantum-loader"></div>;
};

export default function App() {
  const [imageSrc, setImageSrc] = useState(null);
  const [originalFileName, setOriginalFileName] = useState("");
  const [rows, setRows] = useState(2);
  const [cols, setCols] = useState(3);
  const [slices, setSlices] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isDark, setIsDark] = useState(true);
  const [dragOver, setDragOver] = useState(false);
  const imgRef = useRef(null);
  const fileInputRef = useRef(null);

  const theme = isDark ? 'dark' : 'light';

  function handleFile(file) {
    if (!file || !file.type.startsWith('image/')) {
      alert("Please select a valid image file.");
      return;
    }
    
    const url = URL.createObjectURL(file);
    setImageSrc(url);
    setOriginalFileName(file.name.split('.')[0]);
    setSlices([]);
  }

  function handleFileInput(e) {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  }

  function handleDrop(e) {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  }

  function handleDragOver(e) {
    e.preventDefault();
    setDragOver(true);
  }

  function handleDragLeave(e) {
    e.preventDefault();
    setDragOver(false);
  }

  async function generateSlices() {
    if (!imageSrc) {
      alert("Please upload an image first.");
      return;
    }

    setIsLoading(true);
    
    try {
      await new Promise(resolve => setTimeout(resolve, 800)); // Simulate processing time
      
      const img = new Image();
      img.src = imageSrc;
      await new Promise((res) => (img.onload = res));

      const naturalW = img.naturalWidth;
      const naturalH = img.naturalHeight;

      const baseW = Math.floor(naturalW / cols);
      const baseH = Math.floor(naturalH / rows);

      const newSlices = [];

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const sx = c * baseW;
          const sy = r * baseH;
          const sw = c === cols - 1 ? naturalW - sx : baseW;
          const sh = r === rows - 1 ? naturalH - sy : baseH;

          const canvas = document.createElement("canvas");
          canvas.width = sw;
          canvas.height = sh;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);

          const blob = await new Promise((res) =>
            canvas.toBlob((b) => res(b), "image/jpeg", 0.92)
          );
          const url = URL.createObjectURL(blob);
          const sliceIndex = r * cols + c + 1;
          const name = `${originalFileName}_slice_${String(sliceIndex).padStart(2, "0")}.jpg`;
          newSlices.push({ blob, url, name, r, c });
        }
      }

      setSlices(newSlices);
    } catch (error) {
      alert("Error processing image. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  function downloadBlob(blob, filename) {
    const a = document.createElement("a");
    const url = URL.createObjectURL(blob);
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  async function downloadAllZip() {
    if (slices.length === 0) {
      alert("Generate slices first.");
      return;
    }
    
    // Simulate JSZip functionality
    const zip = {
      file: () => {},
      generateAsync: async () => {
        await new Promise(resolve => setTimeout(resolve, 1000));
        return new Blob(['zip content'], { type: 'application/zip' });
      }
    };
    
    setIsLoading(true);
    try {
      const content = await zip.generateAsync({ type: "blob" });
      downloadBlob(content, `${originalFileName}_instagram_slices.zip`);
    } finally {
      setIsLoading(false);
    }
  }

  const gridPresets = [
    { rows: 1, cols: 1, name: "Single" },
    { rows: 1, cols: 2, name: "1×2" },
    { rows: 1, cols: 3, name: "1×3" },
    { rows: 2, cols: 2, name: "2×2" },
    { rows: 2, cols: 3, name: "2×3" },
    { rows: 3, cols: 3, name: "3×3" },
  ];

  return (
    <div className={`app ${theme}`}>
      <div className="container">
        {/* Header */}
        <header className="header">
          <div className="header-content">
            <div className="logo">
              <Grid className="logo-icon" />
              <h1>PhotoSplit Pro</h1>
            </div>
            <button 
              className="theme-toggle"
              onClick={() => setIsDark(!isDark)}
              title={`Switch to ${isDark ? 'light' : 'dark'} mode`}
            >
              {isDark ? <Sun size={20} /> : <Moon size={20} />}
            </button>
          </div>
        </header>

        {/* Main Content */}
        <main className="main">
          {/* Upload Section */}
          <section className="upload-section">
            <div 
              className={`upload-area ${dragOver ? 'drag-over' : ''}`}
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onClick={() => fileInputRef.current?.click()}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileInput}
                style={{ display: 'none' }}
              />
              
              {imageSrc ? (
                <div className="preview-container">
                  <img src={imageSrc} alt="Preview" className="preview-image" />
                  <div className="preview-overlay">
                    <Upload size={24} />
                    <span>Click or drag to replace</span>
                  </div>
                </div>
              ) : (
                <div className="upload-prompt">
                  <Camera size={48} className="upload-icon" />
                  <h3>Upload Your Image</h3>
                  <p>Drag & drop or click to select</p>
                  <span className="upload-hint">Supports JPG, PNG, WebP</span>
                </div>
              )}
            </div>
          </section>

          {/* Controls */}
          <section className="controls-section">
            <div className="controls-header">
              <Settings size={20} />
              <h3>Split Settings</h3>
            </div>
            
            <div className="grid-presets">
              {gridPresets.map((preset, index) => (
                <button
                  key={index}
                  className={`preset-btn ${rows === preset.rows && cols === preset.cols ? 'active' : ''}`}
                  onClick={() => {
                    setRows(preset.rows);
                    setCols(preset.cols);
                  }}
                >
                  <div className="preset-grid">
                    {Array.from({ length: preset.rows * preset.cols }).map((_, i) => (
                      <div key={i} className="preset-cell" />
                    ))}
                  </div>
                  <span>{preset.name}</span>
                </button>
              ))}
            </div>

            <div className="custom-controls">
              <div className="control-group">
                <label>Rows</label>
                <select value={rows} onChange={(e) => setRows(Number(e.target.value))}>
                  {[1,2,3,4,5].map(n => <option key={n} value={n}>{n}</option>)}
                </select>
              </div>
              <div className="control-group">
                <label>Columns</label>
                <select value={cols} onChange={(e) => setCols(Number(e.target.value))}>
                  {[1,2,3,4,5].map(n => <option key={n} value={n}>{n}</option>)}
                </select>
              </div>
            </div>

            <div className="action-buttons">
              <button 
                className="btn btn-primary"
                onClick={generateSlices}
                disabled={!imageSrc || isLoading}
              >
                {isLoading ? (
                  <>
                    <QuantumLoader />
                    Processing...
                  </>
                ) : (
                  <>
                    <Zap size={18} />
                    Generate Slices
                  </>
                )}
              </button>
              
              {slices.length > 0 && (
                <button 
                  className="btn btn-secondary"
                  onClick={downloadAllZip}
                  disabled={isLoading}
                >
                  <Download size={18} />
                  Download All
                </button>
              )}
            </div>
          </section>

          {/* Results */}
          {slices.length > 0 && (
            <section className="results-section">
              <div className="results-header">
                <Share2 size={20} />
                <h3>Your Slices</h3>
                <span className="slice-count">{slices.length} slices ready</span>
              </div>
              
              <div className="slices-grid">
                {slices.map((slice, i) => (
                  <div key={i} className="slice-card">
                    <div className="slice-image-container">
                      <img src={slice.url} alt={slice.name} className="slice-image" />
                      <div className="slice-overlay">
                        <button
                          className="download-btn"
                          onClick={() => downloadBlob(slice.blob, slice.name)}
                          title="Download this slice"
                        >
                          <Download size={16} />
                        </button>
                      </div>
                    </div>
                    <div className="slice-info">
                      <span className="slice-name">{slice.name}</span>
                      <span className="slice-position">R{slice.r + 1}C{slice.c + 1}</span>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </main>

        {/* Footer */}
        <footer className="footer">
          <p>Perfect for Instagram carousels and social media grids</p>
        </footer>
      </div>

      <style jsx>{`
        .app {
          min-height: 100vh;
          transition: all 0.3s ease;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
        }

        .app.dark {
          background: linear-gradient(135deg, #0c0c0c 0%, #1a1a2e 50%, #16213e 100%);
          color: #ffffff;
        }

        .app.light {
          background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 50%, #cbd5e1 100%);
          color: #1e293b;
        }

        .container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 20px;
        }

        /* Header */
        .header {
          margin-bottom: 40px;
        }

        .header-content {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 20px 0;
        }

        .logo {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .logo-icon {
          color: #3b82f6;
        }

        .logo h1 {
          font-size: 28px;
          font-weight: 700;
          margin: 0;
          background: linear-gradient(135deg, #3b82f6, #8b5cf6);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .theme-toggle {
          padding: 12px;
          border: none;
          border-radius: 12px;
          background: ${isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'};
          color: inherit;
          cursor: pointer;
          transition: all 0.3s ease;
          backdrop-filter: blur(10px);
        }

        .theme-toggle:hover {
          background: ${isDark ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.2)'};
          transform: scale(1.05);
        }

        /* Main */
        .main {
          display: flex;
          flex-direction: column;
          gap: 40px;
        }

        /* Upload Section */
        .upload-section {
          width: 100%;
        }

        .upload-area {
          border: 2px dashed ${isDark ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.3)'};
          border-radius: 20px;
          padding: 40px;
          text-align: center;
          cursor: pointer;
          transition: all 0.3s ease;
          background: ${isDark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.5)'};
          backdrop-filter: blur(10px);
          min-height: 300px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .upload-area:hover, .upload-area.drag-over {
          border-color: #3b82f6;
          background: ${isDark ? 'rgba(59,130,246,0.1)' : 'rgba(59,130,246,0.1)'};
          transform: translateY(-2px);
        }

        .preview-container {
          position: relative;
          max-width: 100%;
          border-radius: 16px;
          overflow: hidden;
        }

        .preview-image {
          max-width: 100%;
          max-height: 400px;
          object-fit: contain;
          border-radius: 16px;
        }

        .preview-overlay {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0,0,0,0.7);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 8px;
          opacity: 0;
          transition: all 0.3s ease;
          color: white;
        }

        .preview-container:hover .preview-overlay {
          opacity: 1;
        }

        .upload-prompt {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 16px;
        }

        .upload-icon {
          color: #6b7280;
        }

        .upload-prompt h3 {
          margin: 0;
          font-size: 24px;
          font-weight: 600;
        }

        .upload-prompt p {
          margin: 0;
          color: #6b7280;
          font-size: 16px;
        }

        .upload-hint {
          font-size: 14px;
          color: #9ca3af;
        }

        /* Controls Section */
        .controls-section {
          background: ${isDark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.8)'};
          border-radius: 24px;
          padding: 32px;
          backdrop-filter: blur(10px);
          border: 1px solid ${isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'};
        }

        .controls-header {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 24px;
        }

        .controls-header h3 {
          margin: 0;
          font-size: 20px;
          font-weight: 600;
        }

        .grid-presets {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
          gap: 16px;
          margin-bottom: 24px;
        }

        .preset-btn {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
          padding: 16px;
          border: 2px solid ${isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'};
          border-radius: 16px;
          background: ${isDark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.5)'};
          cursor: pointer;
          transition: all 0.3s ease;
          color: inherit;
        }

        .preset-btn:hover {
          transform: translateY(-2px);
          border-color: #3b82f6;
        }

        .preset-btn.active {
          border-color: #3b82f6;
          background: rgba(59,130,246,0.1);
        }

        .preset-grid {
          display: grid;
          gap: 2px;
          width: 32px;
          height: 32px;
        }

        .preset-btn:nth-child(1) .preset-grid { grid-template-columns: 1fr; }
        .preset-btn:nth-child(2) .preset-grid { grid-template-columns: 1fr 1fr; }
        .preset-btn:nth-child(3) .preset-grid { grid-template-columns: 1fr 1fr 1fr; }
        .preset-btn:nth-child(4) .preset-grid { grid-template-columns: 1fr 1fr; }
        .preset-btn:nth-child(5) .preset-grid { grid-template-columns: 1fr 1fr 1fr; }
        .preset-btn:nth-child(6) .preset-grid { grid-template-columns: 1fr 1fr 1fr; }

        .preset-cell {
          background: currentColor;
          opacity: 0.6;
          border-radius: 2px;
        }

        .custom-controls {
          display: flex;
          gap: 24px;
          margin-bottom: 24px;
        }

        .control-group {
          display: flex;
          flex-direction: column;
          gap: 8px;
          flex: 1;
        }

        .control-group label {
          font-weight: 500;
          color: #6b7280;
        }

        .control-group select {
          padding: 12px;
          border: 1px solid ${isDark ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.2)'};
          border-radius: 12px;
          background: ${isDark ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.8)'};
          color: inherit;
          font-size: 16px;
        }

        .action-buttons {
          display: flex;
          gap: 16px;
          flex-wrap: wrap;
        }

        .btn {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 14px 24px;
          border: none;
          border-radius: 16px;
          font-size: 16px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.3s ease;
          text-decoration: none;
          min-height: 52px;
        }

        .btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .btn-primary {
          background: linear-gradient(135deg, #3b82f6, #8b5cf6);
          color: white;
        }

        .btn-primary:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 20px 40px rgba(59,130,246,0.3);
        }

        .btn-secondary {
          background: ${isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'};
          color: inherit;
          border: 1px solid ${isDark ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.2)'};
        }

        .btn-secondary:hover:not(:disabled) {
          background: ${isDark ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.2)'};
          transform: translateY(-2px);
        }

        /* Results Section */
        .results-section {
          background: ${isDark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.8)'};
          border-radius: 24px;
          padding: 32px;
          backdrop-filter: blur(10px);
          border: 1px solid ${isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'};
        }

        .results-header {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 24px;
        }

        .results-header h3 {
          margin: 0;
          font-size: 20px;
          font-weight: 600;
          flex: 1;
        }

        .slice-count {
          padding: 6px 12px;
          background: rgba(34,197,94,0.2);
          color: #22c55e;
          border-radius: 20px;
          font-size: 14px;
          font-weight: 500;
        }

        .slices-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
          gap: 20px;
        }

        .slice-card {
          background: ${isDark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.8)'};
          border-radius: 16px;
          overflow: hidden;
          transition: all 0.3s ease;
          border: 1px solid ${isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'};
        }

        .slice-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 20px 40px ${isDark ? 'rgba(0,0,0,0.3)' : 'rgba(0,0,0,0.1)'};
        }

        .slice-image-container {
          position: relative;
          aspect-ratio: 1;
        }

        .slice-image {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .slice-overlay {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0,0,0,0.7);
          display: flex;
          align-items: center;
          justify-content: center;
          opacity: 0;
          transition: all 0.3s ease;
        }

        .slice-card:hover .slice-overlay {
          opacity: 1;
        }

        .download-btn {
          padding: 12px;
          border: none;
          border-radius: 50%;
          background: rgba(255,255,255,0.9);
          color: #1e293b;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .download-btn:hover {
          transform: scale(1.1);
        }

        .slice-info {
          padding: 16px;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .slice-name {
          font-size: 14px;
          font-weight: 500;
        }

        .slice-position {
          font-size: 12px;
          color: #6b7280;
          background: ${isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'};
          padding: 4px 8px;
          border-radius: 8px;
        }

        /* Footer */
        .footer {
          text-align: center;
          padding: 40px 0;
          color: #6b7280;
        }

        /* Responsive Design */
        @media (max-width: 768px) {
          .container {
            padding: 16px;
          }

          .header-content {
            flex-direction: column;
            gap: 16px;
            text-align: center;
          }

          .logo h1 {
            font-size: 24px;
          }

          .upload-area {
            padding: 24px;
            min-height: 200px;
          }

          .controls-section, .results-section {
            padding: 24px;
          }

          .grid-presets {
            grid-template-columns: repeat(auto-fit, minmax(100px, 1fr));
          }

          .custom-controls {
            flex-direction: column;
            gap: 16px;
          }

          .action-buttons {
            flex-direction: column;
          }

          .slices-grid {
            grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
            gap: 16px;
          }
        }

        @media (max-width: 480px) {
          .logo h1 {
            font-size: 20px;
          }

          .upload-area {
            padding: 20px;
          }

          .controls-section, .results-section {
            padding: 20px;
          }

          .grid-presets {
            grid-template-columns: repeat(3, 1fr);
          }

          .slices-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }
      `}</style>
    </div>
  );
}