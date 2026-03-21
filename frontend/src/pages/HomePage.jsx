import { useNavigate } from 'react-router-dom'
import TopBar from '../components/TopBar'
import styles from './HomePage.module.css'

const DATASET_INFO = [
  { label: 'Dataset', value: 'MNIST' },
  { label: 'Training Samples', value: '60,000' },
  { label: 'Testing Samples', value: '10,000' },
  { label: 'Image Size', value: '28 × 28 grayscale' },
  { label: 'Classes', value: '10 (digits 0–9)' },
]

const MODEL_INFO = [
  { label: 'Type', value: 'Convolutional Neural Network' },
  { label: 'Activation', value: 'ReLU' },
  { label: 'Output Layer', value: 'Softmax (10 classes)' },
  { label: 'Regularization', value: 'Dropout enabled' },
  { label: 'Test Accuracy', value: '98.98%' },
]

const PROCESS_STEPS = [
  { num: '01', title: 'User draws digit', desc: 'Freehand input captured on 280×280 HTML canvas.' },
  { num: '02', title: 'Resize & normalize', desc: 'Canvas downsampled to 28×28 and pixel values normalized to [0, 1].' },
  { num: '03', title: 'Feature extraction', desc: 'Convolutional layers extract spatial features via learned filters.' },
  { num: '04', title: 'Dense classification', desc: 'Fully-connected layers map feature maps to class logits.' },
  { num: '05', title: 'Softmax distribution', desc: 'Output probabilities across all 10 digit classes.' },
]

const METRICS = [
  { label: 'Training Accuracy', value: '99.84%', pct: 99.84 },
  { label: 'Testing Accuracy', value: '98.98%', pct: 98.98 },
  { label: 'Validation Loss', value: '0.0421', pct: 85 },
  { label: 'Inference Latency', value: '< 12 ms', pct: 97 },
]

export default function HomePage() {
  const navigate = useNavigate()

  return (
    <div className={styles.root}>
      <TopBar />
      <main className={styles.main}>
        {/* Hero */}
        <section className={styles.hero}>
          <div className={styles.heroTag}>
            <span className={styles.tagDot} />
            MNIST · Deep Learning · v1.0
          </div>
          <h1 className={styles.heroTitle}>
            Handwritten Digit Recognition<br />
            using Convolutional Neural Networks
          </h1>
          <p className={styles.heroSub}>
            Interactive deep learning system trained on the MNIST dataset for real-time
            handwritten digit classification. Achieves 98.98% test accuracy.
          </p>
          <div className={styles.heroActions}>
            <button className={styles.btnPrimary} onClick={() => navigate('/demo')}>
              Launch Interactive Demo
            </button>
            <button className={styles.btnOutline} onClick={() => navigate('/architecture')}>
              View Model Architecture
            </button>
          </div>
        </section>

        {/* Dataset + Model grid */}
        <section className={styles.infoGrid}>
          <div className={styles.infoPanel}>
            <div className={styles.panelHeader}>
              <span className={styles.panelLabel}>DATASET INFORMATION</span>
            </div>
            <table className={styles.infoTable}>
              <tbody>
                {DATASET_INFO.map(r => (
                  <tr key={r.label}>
                    <td className={styles.tdKey}>{r.label}</td>
                    <td className={styles.tdVal}>{r.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className={styles.infoPanel}>
            <div className={styles.panelHeader}>
              <span className={styles.panelLabel}>MODEL OVERVIEW</span>
            </div>
            <table className={styles.infoTable}>
              <tbody>
                {MODEL_INFO.map(r => (
                  <tr key={r.label}>
                    <td className={styles.tdKey}>{r.label}</td>
                    <td className={styles.tdVal}>{r.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Process flow */}
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Inference Pipeline</h2>
          <div className={styles.processFlow}>
            {PROCESS_STEPS.map((step, i) => (
              <div key={step.num} className={styles.processStep}>
                <div className={styles.stepLeft}>
                  <div className={styles.stepNum}>{step.num}</div>
                  {i < PROCESS_STEPS.length - 1 && <div className={styles.stepConnector} />}
                </div>
                <div className={styles.stepContent}>
                  <div className={styles.stepTitle}>{step.title}</div>
                  <div className={styles.stepDesc}>{step.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Performance metrics */}
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Performance Metrics</h2>
          <div className={styles.metricsGrid}>
            {METRICS.map(m => (
              <div key={m.label} className={styles.metricCard}>
                <div className={styles.metricLabel}>{m.label}</div>
                <div className={styles.metricValue}>{m.value}</div>
                <div className={styles.metricBarTrack}>
                  <div
                    className={styles.metricBarFill}
                    style={{ width: `${m.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <footer className={styles.footer}>
          <span>NUMIQUE</span>
          <span className={styles.footerDot}>·</span>
          <span>Research Interface</span>
          <span className={styles.footerDot}>·</span>
          <span>MNIST Deep Learning System</span>
        </footer>
      </main>
    </div>
  )
}
