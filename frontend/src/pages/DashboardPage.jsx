import { useRef, useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import styles from './DashboardPage.module.css'
import { API_ENDPOINTS } from '../config'

// Real API inference: call backend to get predictions
async function callBackendAPI(canvas) {
  try {
    // Convert canvas to base64 image
    const dataURL = canvas.toDataURL('image/png')
    
    // Call backend API
    const response = await fetch(API_ENDPOINTS.PREDICT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ image: dataURL })
    })
    
    if (!response.ok) {
      throw new Error(`API error: ${response.status}`)
    }
    
    const data = await response.json()
    
    // Check if we got valid data
    if (data.error) {
      throw new Error(data.error)
    }
    
    return data  // { predicted, confidence, probs }
  } catch (error) {
    console.error('Inference error:', error)
    throw error
  }
}

const SIDEBAR_ITEMS = [
  { id: 'overview', label: 'Overview' },
  { id: 'draw', label: 'Draw' },
  { id: 'statistics', label: 'Statistics' },
  { id: 'model', label: 'Model Details' },
  { id: 'system', label: 'System Info' },
]

const STATS_ROWS = [
  { label: 'Architecture', value: 'Custom CNN' },
  { label: 'Conv Layers', value: '2 (32, 64 filters)' },
  { label: 'Pooling', value: 'MaxPool 2×2' },
  { label: 'Dense Layers', value: '1 (10 units)' },
  { label: 'Parameters', value: '34,826' },
  { label: 'Optimizer', value: 'Adam' },
  { label: 'Loss', value: 'Categorical Cross-entropy' },
  { label: 'Epochs', value: '30 (early stopped)' },
  { label: 'Batch Size', value: '128' },
]

const SYSTEM_ROWS = [
  { label: 'Framework', value: 'TensorFlow 2.x / Keras' },
  { label: 'Interface', value: 'Numique v1.0' },
  { label: 'Runtime', value: 'Browser (React + Vite)' },
  { label: 'Canvas Size', value: '280 × 280 px' },
  { label: 'Inference Mode', value: 'Server-side (Flask API)' },
  { label: 'Status', value: 'Operational' },
]

export default function DashboardPage() {
  const navigate = useNavigate()
  const [activeSection, setActiveSection] = useState('draw')
  const [isInferring, setIsInferring] = useState(false)
  const [result, setResult] = useState(null)
  const [isDrawing, setIsDrawing] = useState(false)
  const [hasStrokes, setHasStrokes] = useState(false)

  const canvasRef = useRef(null)
  const lastPos = useRef(null)

  // Setup canvas
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.lineWidth = 20
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.strokeStyle = '#000000'
  }, [])

  const getPos = (e, canvas) => {
    const rect = canvas.getBoundingClientRect()
    const scaleX = canvas.width / rect.width
    const scaleY = canvas.height / rect.height
    if (e.touches) {
      return {
        x: (e.touches[0].clientX - rect.left) * scaleX,
        y: (e.touches[0].clientY - rect.top) * scaleY,
      }
    }
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    }
  }

  const startDraw = useCallback((e) => {
    e.preventDefault()
    setIsDrawing(true)
    const pos = getPos(e, canvasRef.current)
    lastPos.current = pos
  }, [])

  const draw = useCallback((e) => {
    e.preventDefault()
    if (!isDrawing) return
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const pos = getPos(e, canvas)
    ctx.beginPath()
    ctx.moveTo(lastPos.current.x, lastPos.current.y)
    ctx.lineTo(pos.x, pos.y)
    ctx.stroke()
    lastPos.current = pos
    setHasStrokes(true)
  }, [isDrawing])

  const endDraw = useCallback(() => {
    setIsDrawing(false)
    lastPos.current = null
  }, [])

  const clearCanvas = () => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    setResult(null)
    setHasStrokes(false)
  }

  const runInference = async () => {
    if (!hasStrokes) return
    setIsInferring(true)
    setResult(null)
    
    try {
      const r = await callBackendAPI(canvasRef.current)
      setResult(r)
    } catch (error) {
      // Show error in result panel
      setResult({ 
        error: true, 
        message: 'Failed to connect to backend. Make sure the API server is running on port 5000.' 
      })
    } finally {
      setIsInferring(false)
    }
  }

  return (
    <div className={styles.root}>
      {/* Sidebar */}
      <aside className={styles.sidebar}>
        <div className={styles.sidebarBrand} onClick={() => navigate('/')}>
          <span className={styles.sidebarBrandText}>NUMIQUE</span>
        </div>
        <nav className={styles.sidebarNav}>
          {SIDEBAR_ITEMS.map(item => (
            <button
              key={item.id}
              className={`${styles.sidebarItem} ${activeSection === item.id ? styles.sidebarActive : ''}`}
              onClick={() => setActiveSection(item.id)}
            >
              <span className={styles.sidebarIndicator} />
              {item.label}
            </button>
          ))}
        </nav>
        <div className={styles.sidebarFooter}>
          <div className={styles.statusDot} />
          <span>System Ready</span>
        </div>
      </aside>

      {/* Main content */}
      <div className={styles.content}>
        {activeSection === 'overview' && <OverviewSection />}
        {activeSection === 'draw' && (
          <DrawSection
            canvasRef={canvasRef}
            isInferring={isInferring}
            result={result}
            hasStrokes={hasStrokes}
            onStart={startDraw}
            onDraw={draw}
            onEnd={endDraw}
            onClear={clearCanvas}
            onInfer={runInference}
          />
        )}
        {activeSection === 'statistics' && <StatsSection />}
        {activeSection === 'model' && <ModelSection />}
        {activeSection === 'system' && <SystemSection />}
      </div>
    </div>
  )
}

function DrawSection({ canvasRef, isInferring, result, hasStrokes, onStart, onDraw, onEnd, onClear, onInfer }) {
  return (
    <div className={styles.drawLayout}>
      {/* Center: Canvas */}
      <div className={styles.centerPanel}>
        <div className={styles.panelHeader}>
          <span className={styles.panelTitle}>Interactive Digit Input</span>
          <span className={styles.panelHint}>Draw a single digit (0–9)</span>
        </div>
        <div className={styles.canvasWrap}>
          <canvas
            ref={canvasRef}
            width={280}
            height={280}
            className={styles.canvas}
            onMouseDown={onStart}
            onMouseMove={onDraw}
            onMouseUp={onEnd}
            onMouseLeave={onEnd}
            onTouchStart={onStart}
            onTouchMove={onDraw}
            onTouchEnd={onEnd}
          />
          {isInferring && (
            <div className={styles.inferOverlay}>
              <div className={styles.inferSpinner} />
              <span>Running inference...</span>
            </div>
          )}
        </div>
        <div className={styles.canvasActions}>
          <button className={styles.btnClear} onClick={onClear}>Clear</button>
          <button
            className={`${styles.btnRun} ${!hasStrokes ? styles.btnRunDisabled : ''}`}
            onClick={onInfer}
            disabled={!hasStrokes || isInferring}
          >
            {isInferring ? 'Processing...' : 'Run Inference'}
          </button>
        </div>
      </div>

      {/* Right: Results */}
      <div className={styles.rightPanel}>
        <div className={styles.panelHeader}>
          <span className={styles.panelTitle}>Prediction Output</span>
        </div>
        {!result && !isInferring && (
          <div className={styles.emptyState}>
            <div className={styles.emptyIcon}>◈</div>
            <p>Draw a digit and run inference to see predictions.</p>
          </div>
        )}
        {isInferring && (
          <div className={styles.emptyState}>
            <div className={styles.inferSpinnerSm} />
            <p>Analyzing input...</p>
          </div>
        )}
        {result && !isInferring && !result.error && (
          <div className={styles.resultContent} key={result.predicted}>
            <div className={styles.predictedNum}>{result.predicted}</div>
            <div className={styles.confidenceRow}>
              <span className={styles.confidenceLabel}>Confidence</span>
              <span className={styles.confidenceVal}>{result.confidence}%</span>
            </div>
            <div className={styles.confBarTrack}>
              <div className={styles.confBarFill} style={{ width: `${result.confidence}%` }} />
            </div>

            <div className={styles.probHeader}>Softmax Distribution</div>
            <div className={styles.probBars}>
              {result.probs.map((p, i) => (
                <div key={i} className={styles.probRow}>
                  <span className={`${styles.probDigit} ${i === result.predicted ? styles.probDigitActive : ''}`}>{i}</span>
                  <div className={styles.probBarTrack}>
                    <div
                      className={`${styles.probBarFill} ${i === result.predicted ? styles.probBarFillActive : ''}`}
                      style={{ width: `${(p * 100).toFixed(1)}%` }}
                    />
                  </div>
                  <span className={styles.probVal}>{(p * 100).toFixed(1)}%</span>
                </div>
              ))}
            </div>

            <div className={styles.softmaxTable}>
              <div className={styles.softmaxHead}>
                <span>Class</span><span>Probability</span>
              </div>
              {result.probs.map((p, i) => (
                <div key={i} className={`${styles.softmaxRow} ${i === result.predicted ? styles.softmaxRowActive : ''}`}>
                  <span>Digit {i}</span>
                  <span className="mono">{p.toFixed(4)}</span>
                </div>
              ))}
            </div>
          </div>
        )}
        {result && !isInferring && result.error && (
          <div className={styles.emptyState}>
            <div className={styles.emptyIcon} style={{ color: '#e05c5c' }}>⚠</div>
            <p style={{ color: '#e05c5c' }}>{result.message}</p>
          </div>
        )}
      </div>
    </div>
  )
}

function StatsSection() {
  return (
    <div className={styles.singlePanel}>
      <div className={styles.panelHeader}>
        <span className={styles.panelTitle}>Training Statistics</span>
      </div>
      <div className={styles.statsGrid}>
        {[
          { label: 'Train Accuracy', value: '99.67%', pct: 99.67, color: 'cyan' },
          { label: 'Test Accuracy', value: '99.17%', pct: 99.17, color: 'cyan' },
          { label: 'Train Loss', value: '0.0112', pct: 93, color: 'violet' },
          { label: 'Validation Loss', value: '0.0289', pct: 89, color: 'violet' },
          { label: 'Total Parameters', value: '34,826', pct: 100, color: 'cyan' },
          { label: 'Trainable Params', value: '34,826', pct: 100, color: 'cyan' },
        ].map(m => (
          <div key={m.label} className={styles.statCard}>
            <div className={styles.statLabel}>{m.label}</div>
            <div className={styles.statValue}>{m.value}</div>
            <div className={styles.statBarTrack}>
              <div
                className={`${styles.statBarFill} ${m.color === 'violet' ? styles.statBarViolet : ''}`}
                style={{ width: `${m.pct}%` }}
              />
            </div>
          </div>
        ))}
      </div>
      <div className={styles.epochTable}>
        <div className={styles.softmaxHead}>
          <span>Epoch</span>
          <span>Train Acc</span>
          <span>Val Acc</span>
          <span>Train Loss</span>
          <span>Val Loss</span>
        </div>
        {[
          [1, '95.23%', '97.45%', '0.1523', '0.0821'],
          [3, '98.12%', '98.67%', '0.0612', '0.0445'],
          [5, '98.89%', '98.98%', '0.0356', '0.0367'],
          [8, '99.34%', '99.08%', '0.0201', '0.0312'],
          [10, '99.52%', '99.12%', '0.0145', '0.0298'],
          [12, '99.61%', '99.15%', '0.0123', '0.0291'],
          [14, '99.67%', '99.17%', '0.0112', '0.0289'],
        ].map(row => (
          <div key={row[0]} className={styles.epochRow}>
            {row.map((cell, i) => <span key={i} className="mono">{cell}</span>)}
          </div>
        ))}
      </div>
    </div>
  )
}

function ModelSection() {
  const layers = [
    { name: 'Input', detail: '28 × 28 × 1 (grayscale)', type: 'input' },
    { name: 'Conv2D', detail: '32 filters, 3×3 kernel, ReLU', type: 'conv' },
    { name: 'MaxPool2D', detail: '2×2 pool size', type: 'pool' },
    { name: 'Conv2D', detail: '64 filters, 3×3 kernel, ReLU', type: 'conv' },
    { name: 'MaxPool2D', detail: '2×2 pool size', type: 'pool' },
    { name: 'Flatten', detail: '1600 units', type: 'flat' },
    { name: 'Dropout', detail: 'rate = 0.25', type: 'drop' },
    { name: 'Dense', detail: '10 units, Softmax', type: 'output' },
  ]

  const typeColor = { input: '#00d4ff', conv: '#7c5cff', pool: '#4a8bff', flat: '#8fa3bf', dense: '#00d4ff', drop: '#e05c5c', output: '#00d4ff' }

  return (
    <div className={styles.singlePanel}>
      <div className={styles.panelHeader}>
        <span className={styles.panelTitle}>Model Architecture</span>
        <span className={styles.panelHint}>34,826 trainable parameters</span>
      </div>
      <div className={styles.layerList}>
        {layers.map((l, i) => (
          <div key={i} className={styles.layerRow}>
            <div className={styles.layerIndex}>{String(i).padStart(2, '0')}</div>
            <div className={styles.layerBadge} style={{ borderColor: typeColor[l.type], color: typeColor[l.type] }}>
              {l.type.toUpperCase()}
            </div>
            <div className={styles.layerName}>{l.name}</div>
            <div className={styles.layerDetail}>{l.detail}</div>
          </div>
        ))}
      </div>
      <div className={styles.modelMeta}>
        {STATS_ROWS.map(r => (
          <div key={r.label} className={styles.metaRow}>
            <span className={styles.metaKey}>{r.label}</span>
            <span className={styles.metaVal}>{r.value}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function OverviewSection() {
  return (
    <div className={styles.singlePanel}>
      <div className={styles.panelHeader}>
        <span className={styles.panelTitle}>Project Overview</span>
        <span className={styles.panelHint}>Handwritten Digit Recognition System</span>
      </div>
      
      <div className={styles.modelMeta}>
        <div className={styles.metaRow}>
          <span className={styles.metaKey}>Project Name</span>
          <span className={styles.metaVal}>Numique - Digit Recognition</span>
        </div>
        <div className={styles.metaRow}>
          <span className={styles.metaKey}>Model Type</span>
          <span className={styles.metaVal}>Convolutional Neural Network (CNN)</span>
        </div>
        <div className={styles.metaRow}>
          <span className={styles.metaKey}>Dataset</span>
          <span className={styles.metaVal}>MNIST (70,000 images)</span>
        </div>
        <div className={styles.metaRow}>
          <span className={styles.metaKey}>Test Accuracy</span>
          <span className={`${styles.metaVal} ${styles.metaValGreen}`}>99.17%</span>
        </div>
        <div className={styles.metaRow}>
          <span className={styles.metaKey}>Input Size</span>
          <span className={styles.metaVal}>28 × 28 pixels (grayscale)</span>
        </div>
        <div className={styles.metaRow}>
          <span className={styles.metaKey}>Output Classes</span>
          <span className={styles.metaVal}>10 digits (0-9)</span>
        </div>
      </div>

      <div className={styles.sysNote}>
        <span className={styles.sysNoteIcon}>ℹ</span>
        This system uses a trained CNN model to recognize handwritten digits in real-time. Draw any digit (0-9) on the canvas and the model will predict what you drew with confidence scores.
      </div>

      <div style={{ marginTop: '2rem', padding: '1.5rem', background: 'rgba(0, 212, 255, 0.05)', borderRadius: '8px', border: '1px solid rgba(0, 212, 255, 0.2)' }}>
        <h3 style={{ color: '#00d4ff', marginBottom: '1rem', fontSize: '1.1rem' }}>How to Use:</h3>
        <ol style={{ color: '#8fa3bf', lineHeight: '1.8', paddingLeft: '1.5rem' }}>
          <li>Click on "Draw" in the sidebar</li>
          <li>Draw a digit (0-9) on the canvas using your mouse or touch</li>
          <li>Click "Run Inference" to get the prediction</li>
          <li>View the predicted digit with confidence scores</li>
          <li>Click "Clear" to draw another digit</li>
        </ol>
      </div>
    </div>
  )
}

function SystemSection() {
  return (
    <div className={styles.singlePanel}>
      <div className={styles.panelHeader}>
        <span className={styles.panelTitle}>System Information</span>
      </div>
      <div className={styles.modelMeta}>
        {SYSTEM_ROWS.map(r => (
          <div key={r.label} className={styles.metaRow}>
            <span className={styles.metaKey}>{r.label}</span>
            <span className={`${styles.metaVal} ${r.label === 'Status' ? styles.metaValGreen : ''}`}>{r.value}</span>
          </div>
        ))}
      </div>
      <div className={styles.sysNote}>
        <span className={styles.sysNoteIcon}>ℹ</span>
        This interface connects to a Flask backend API running on port 5000. The trained TensorFlow model processes digit predictions server-side.
      </div>
    </div>
  )
}
