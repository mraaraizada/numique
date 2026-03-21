import { useNavigate } from 'react-router-dom'
import TopBar from '../components/TopBar'
import styles from './ArchitecturePage.module.css'

const LAYERS = [
  {
    index: '00',
    type: 'INPUT',
    name: 'Input Layer',
    shape: '28 × 28 × 1',
    params: '—',
    desc: 'Grayscale digit image. Pixel values normalized to [0.0, 1.0].',
    color: '#00d4ff',
  },
  {
    index: '01',
    type: 'CONV2D',
    name: 'Convolutional Block 1',
    shape: '26 × 26 × 32',
    params: '320',
    desc: '32 filters of size 3×3, stride 1, valid padding. ReLU activation.',
    color: '#7c5cff',
  },
  {
    index: '02',
    type: 'MAXPOOL',
    name: 'MaxPool 2D',
    shape: '13 × 13 × 32',
    params: '—',
    desc: 'Non-overlapping 2×2 windows. Reduces spatial dimensions by 50%.',
    color: '#4a8bff',
  },
  {
    index: '03',
    type: 'CONV2D',
    name: 'Convolutional Block 2',
    shape: '11 × 11 × 64',
    params: '18,496',
    desc: '64 filters of size 3×3, stride 1. ReLU activation. Deeper feature extraction.',
    color: '#7c5cff',
  },
  {
    index: '04',
    type: 'MAXPOOL',
    name: 'MaxPool 2D',
    shape: '5 × 5 × 64',
    params: '—',
    desc: 'Further spatial downsampling. Output: 1,600-dim feature vector after flatten.',
    color: '#4a8bff',
  },
  {
    index: '05',
    type: 'FLATTEN',
    name: 'Flatten',
    shape: '1,600',
    params: '—',
    desc: 'Reshape 3D feature maps into a 1D vector for dense layers.',
    color: '#8fa3bf',
  },
  {
    index: '06',
    type: 'DENSE',
    name: 'Dense Layer',
    shape: '128',
    params: '204,928',
    desc: 'Fully connected layer. ReLU activation. Primary classification feature space.',
    color: '#00d4ff',
  },
  {
    index: '07',
    type: 'DROPOUT',
    name: 'Dropout',
    shape: '128',
    params: '—',
    desc: 'Regularization: randomly zeros 50% of units during training. Reduces overfitting.',
    color: '#e05c5c',
  },
  {
    index: '08',
    type: 'OUTPUT',
    name: 'Output Layer',
    shape: '10',
    params: '1,290',
    desc: 'Softmax activation. Outputs probability distribution over 10 digit classes (0–9).',
    color: '#00d4ff',
  },
]

const TRAINING_CONFIG = [
  { key: 'Optimizer', value: 'Adam' },
  { key: 'Learning Rate', value: '0.001' },
  { key: 'Loss Function', value: 'Categorical Cross-entropy' },
  { key: 'Batch Size', value: '128' },
  { key: 'Epochs', value: '15' },
  { key: 'Total Parameters', value: '431,080' },
  { key: 'Trainable Params', value: '431,080' },
  { key: 'Non-trainable', value: '0' },
]

export default function ArchitecturePage() {
  const navigate = useNavigate()

  return (
    <div className={styles.root}>
      <TopBar />
      <main className={styles.main}>
        <div className={styles.pageHead}>
          <div className={styles.breadcrumb}>
            <span onClick={() => navigate('/')} className={styles.breadLink}>Overview</span>
            <span className={styles.breadSep}>/</span>
            <span>Architecture</span>
          </div>
          <h1 className={styles.pageTitle}>Model Architecture</h1>
          <p className={styles.pageSub}>
            Convolutional Neural Network topology trained on MNIST. 
            Achieves 98.98% test accuracy with 431,080 parameters.
          </p>
        </div>

        <div className={styles.grid}>
          {/* Layer table */}
          <section className={styles.layerSection}>
            <div className={styles.sectionHead}>LAYER TOPOLOGY</div>
            <div className={styles.layerList}>
              <div className={styles.layerHeaderRow}>
                <span>#</span>
                <span>Type</span>
                <span>Name</span>
                <span>Output Shape</span>
                <span>Parameters</span>
                <span>Description</span>
              </div>
              {LAYERS.map(l => (
                <div key={l.index} className={styles.layerRow}>
                  <span className={styles.layerIdx}>{l.index}</span>
                  <span className={styles.layerType} style={{ color: l.color, borderColor: `${l.color}40` }}>
                    {l.type}
                  </span>
                  <span className={styles.layerName}>{l.name}</span>
                  <span className={styles.layerShape}>{l.shape}</span>
                  <span className={styles.layerParams}>{l.params}</span>
                  <span className={styles.layerDesc}>{l.desc}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Training config + diagram */}
          <div className={styles.sideColumn}>
            <section className={styles.configCard}>
              <div className={styles.sectionHead}>TRAINING CONFIGURATION</div>
              {TRAINING_CONFIG.map(r => (
                <div key={r.key} className={styles.configRow}>
                  <span className={styles.configKey}>{r.key}</span>
                  <span className={styles.configVal}>{r.value}</span>
                </div>
              ))}
            </section>

            <section className={styles.diagramCard}>
              <div className={styles.sectionHead}>ARCHITECTURE DIAGRAM</div>
              <div className={styles.diagram}>
                {LAYERS.map((l, i) => (
                  <div key={l.index} className={styles.diagramItem}>
                    <div
                      className={styles.diagramBlock}
                      style={{ borderColor: `${l.color}50`, background: `${l.color}0d` }}
                    >
                      <span className={styles.diagramType} style={{ color: l.color }}>{l.type}</span>
                      <span className={styles.diagramShape}>{l.shape}</span>
                    </div>
                    {i < LAYERS.length - 1 && <div className={styles.diagramArrow} />}
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>

        <footer className={styles.footer}>
          <span>NUMIQUE</span>
          <span>·</span>
          <span>Architecture Reference</span>
        </footer>
      </main>
    </div>
  )
}
