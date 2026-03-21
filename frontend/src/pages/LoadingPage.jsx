import { useEffect, useState } from 'react'
import styles from './LoadingPage.module.css'

const LOG_LINES = [
  'Loading CNN architecture...',
  'Importing trained weights...',
  'Allocating tensor memory...',
  'Initializing inference engine...',
  'Calibrating softmax output layer...',
  'Verifying MNIST dataset integrity...',
  'Ready.',
]

export default function LoadingPage({ onComplete }) {
  const [visibleLines, setVisibleLines] = useState([])
  const [progress, setProgress] = useState(0)
  const [done, setDone] = useState(false)
  const [fading, setFading] = useState(false)

  useEffect(() => {
    let lineIndex = 0
    const totalLines = LOG_LINES.length

    const interval = setInterval(() => {
      if (lineIndex < totalLines) {
        setVisibleLines(prev => [...prev, LOG_LINES[lineIndex]])
        setProgress(Math.round(((lineIndex + 1) / totalLines) * 100))
        lineIndex++
      } else {
        clearInterval(interval)
        setTimeout(() => {
          setDone(true)
          setFading(true)
          setTimeout(onComplete, 600)
        }, 500)
      }
    }, 380)

    return () => clearInterval(interval)
  }, [onComplete])

  return (
    <div className={`${styles.root} ${fading ? styles.fadeOut : ''}`}>
      <div className={styles.inner}>
        <div className={styles.brand}>
          <span className={styles.brandName}>NUMIQUE</span>
          <span className={styles.brandVersion}>v1.0</span>
        </div>
        <div className={styles.divider} />
        <div className={styles.logContainer}>
          <p className={styles.initLabel}>System Initializing...</p>
          <div className={styles.logLines}>
            {visibleLines.map((line, i) => (
              <div
                key={i}
                className={`${styles.logLine} ${i === visibleLines.length - 1 && !done ? styles.logLineCurrent : ''}`}
                style={{ animationDelay: '0ms' }}
              >
                <span className={styles.prompt}>&gt;</span>
                <span className={line === 'Ready.' ? styles.logLineReady : ''}>{line}</span>
              </div>
            ))}
            {!done && <span className={styles.cursor} />}
          </div>
        </div>
        <div className={styles.progressWrap}>
          <div className={styles.progressBar} style={{ width: `${progress}%` }} />
        </div>
        <div className={styles.progressMeta}>
          <span className={styles.progressLabel}>{progress}%</span>
        </div>
      </div>
    </div>
  )
}
