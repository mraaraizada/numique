import { useNavigate, useLocation } from 'react-router-dom'
import styles from './TopBar.module.css'

const NAV_ITEMS = [
  { label: 'Documentation', path: '/architecture' },
  { label: 'Architecture', path: '/architecture' },
  { label: 'Live Demo', path: '/demo' },
]

export default function TopBar() {
  const navigate = useNavigate()
  const location = useLocation()

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <div className={styles.brand} onClick={() => navigate('/')}>
          <span className={styles.brandText}>NUMIQUE</span>
          <span className={styles.brandBadge}>MNIST</span>
        </div>
        <nav className={styles.nav}>
          {NAV_ITEMS.map(item => (
            <button
              key={item.label}
              className={`${styles.navItem} ${location.pathname === item.path ? styles.navActive : ''}`}
              onClick={() => navigate(item.path)}
            >
              {item.label}
            </button>
          ))}
        </nav>
      </div>
      <div className={styles.rule} />
    </header>
  )
}
