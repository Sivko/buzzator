import { useState, useCallback, useRef, useEffect } from 'react'
import './App.css'

const INTENSITY_LEVELS = [
  { id: 'light', label: 'Лёгкая', emoji: '·' },
  { id: 'medium', label: 'Средняя', emoji: '··' },
  { id: 'heavy', label: 'Сильная', emoji: '···' },
  { id: 'rigid', label: 'Жёсткая', emoji: '▬' },
  { id: 'soft', label: 'Мягкая', emoji: '○' },
  { id: 'notification', label: 'Усиленная', emoji: '⚠' },
]

// Прямой доступ к HapticFeedback — важно вызывать синхронно в обработчике жеста
function getHaptic() {
  return typeof window !== 'undefined' && window.Telegram?.WebApp?.HapticFeedback
    ? window.Telegram.WebApp.HapticFeedback
    : null
}

function App() {
  const [intensity, setIntensity] = useState('medium')
  const [isActive, setIsActive] = useState(false)
  const intervalRef = useRef(null)
  const intensityRef = useRef(intensity)
  intensityRef.current = intensity

  const triggerVibration = useCallback(() => {
    const haptic = getHaptic()
    const style = intensityRef.current
    if (haptic) {
      try {
        if (style === 'notification') {
          haptic.notificationOccurred?.('warning')
        } else {
          haptic.impactOccurred(style)
        }
      } catch (e) {
        haptic.notificationOccurred?.('warning')
      }
    } else if (navigator.vibrate) {
      const durations = { light: 10, medium: 30, heavy: 50, rigid: 40, soft: 20, notification: 100 }
      navigator.vibrate(durations[style] || 30)
    }
  }, [])

  const handlePressStart = useCallback((e) => {
    e?.preventDefault?.()
    setIsActive(true)
    triggerVibration()
    // Интервал 400мс — слишком частые вызовы могут блокироваться на Android
    intervalRef.current = setInterval(triggerVibration, 400)
  }, [triggerVibration])

  const handlePressEnd = useCallback((e) => {
    e?.preventDefault?.()
    setIsActive(false)
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
  }, [])

  const handleClick = useCallback((e) => {
    e?.preventDefault?.()
    triggerVibration()
  }, [triggerVibration])

  // Инициализация Telegram WebApp
  useEffect(() => {
    if (window.Telegram?.WebApp) {
      window.Telegram.WebApp.ready()
      window.Telegram.WebApp.expand()
    }
  }, [])

  const haptic = getHaptic()
  const isSupported = !!haptic || !!navigator.vibrate

  return (
    <div className="app">
      <header className="header">
        <h1 className="title">Жужжатор</h1>
        <p className="subtitle">Нажми и удерживай для вибрации</p>
      </header>

      <main className="main">
        <button
          className={`buzz-button ${isActive ? 'active' : ''}`}
          onTouchStart={handlePressStart}
          onTouchEnd={handlePressEnd}
          onTouchCancel={handlePressEnd}
          onMouseDown={handlePressStart}
          onMouseUp={handlePressEnd}
          onMouseLeave={handlePressEnd}
          onClick={handleClick}
          disabled={!isSupported}
          aria-label="Включить вибрацию"
        >
          <span className="buzz-icon">{isActive ? '⚡' : '🔔'}</span>
        </button>

        {!isSupported && (
          <p className="hint">Вибрация доступна в Telegram</p>
        )}
        {isSupported && (
          <p className="hint hint-small">
            На Android: Настройки → Звук → Вибрация при касании
          </p>
        )}
      </main>

      <section className="intensity-section">
        <h2 className="intensity-title">Интенсивность</h2>
        <div className="intensity-buttons">
          {INTENSITY_LEVELS.map((level) => (
            <button
              key={level.id}
              className={`intensity-btn ${intensity === level.id ? 'selected' : ''}`}
              onClick={() => {
                setIntensity(level.id)
                if (haptic?.selectionChanged) haptic.selectionChanged()
                triggerVibration()
              }}
            >
              <span className="intensity-emoji">{level.emoji}</span>
              <span className="intensity-label">{level.label}</span>
            </button>
          ))}
        </div>
      </section>
    </div>
  )
}

export default App
