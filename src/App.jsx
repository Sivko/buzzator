import { useState, useCallback, useRef, useEffect } from 'react'
import './App.css'

const INTENSITY_LEVELS = [
  { id: 'light', label: 'Лёгкая', emoji: '·' },
  { id: 'medium', label: 'Средняя', emoji: '··' },
  { id: 'heavy', label: 'Сильная', emoji: '···' },
  { id: 'rigid', label: 'Жёсткая', emoji: '▬' },
  { id: 'soft', label: 'Мягкая', emoji: '○' },
]

// API Telegram поддерживает только короткие импульсы (impact/notification).
// Для постоянной вибрации при удержании — Vibration API (navigator.vibrate).

function getHaptic() {
  return typeof window !== 'undefined' && window.Telegram?.WebApp?.HapticFeedback
    ? window.Telegram.WebApp.HapticFeedback
    : null
}

function App() {
  const [intensity, setIntensity] = useState('medium')
  const [isActive, setIsActive] = useState(false)
  const intensityRef = useRef(intensity)
  intensityRef.current = intensity

  // Короткий импульс через Telegram API (при тапе)
  const triggerTapHaptic = useCallback(() => {
    const haptic = getHaptic()
    const style = intensityRef.current
    if (haptic?.impactOccurred) {
      try {
        haptic.impactOccurred(style)
      } catch {
        haptic.notificationOccurred?.('warning')
      }
    } else if (navigator.vibrate) {
      const d = { light: 15, medium: 30, heavy: 50, rigid: 40, soft: 25 }
      navigator.vibrate(d[style] ?? 30)
    }
  }, [])

  // Постоянная вибрация при удержании — Vibration API (до 60 сек, останавливается при отпускании)
  const startContinuousVibration = useCallback(() => {
    if (!navigator.vibrate) return
    navigator.vibrate(60000) // 60 сек — остановим при отпускании через vibrate(0)
  }, [])

  const stopVibration = useCallback(() => {
    if (navigator.vibrate) {
      navigator.vibrate(0)
    }
  }, [])

  const handlePressStart = useCallback((e) => {
    e?.preventDefault?.()
    setIsActive(true)
    triggerTapHaptic()
    startContinuousVibration()
  }, [triggerTapHaptic, startContinuousVibration])

  const handlePressEnd = useCallback((e) => {
    e?.preventDefault?.()
    setIsActive(false)
    stopVibration()
  }, [stopVibration])

  const handleClick = useCallback((e) => {
    e?.preventDefault?.()
    triggerTapHaptic()
  }, [triggerTapHaptic])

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
                triggerTapHaptic()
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
