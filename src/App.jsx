import { useState, useCallback, useRef, useEffect } from 'react'
import './App.css'

const INTENSITY_LEVELS = [
  { id: 'light', label: 'Лёгкая', emoji: '·' },
  { id: 'medium', label: 'Средняя', emoji: '··' },
  { id: 'heavy', label: 'Сильная', emoji: '···' },
  { id: 'rigid', label: 'Жёсткая', emoji: '▬' },
  { id: 'soft', label: 'Мягкая', emoji: '○' },
]

function App() {
  const [intensity, setIntensity] = useState('medium')
  const [isActive, setIsActive] = useState(false)
  const intervalRef = useRef(null)

  const getHapticFeedback = useCallback(() => {
    if (typeof window !== 'undefined' && window.Telegram?.WebApp?.HapticFeedback) {
      return window.Telegram.WebApp.HapticFeedback
    }
    return null
  }, [])

  const triggerVibration = useCallback(() => {
    const haptic = getHapticFeedback()
    if (haptic?.impactOccurred) {
      haptic.impactOccurred(intensity)
    } else {
      // Fallback: Web Vibration API (works in browser, not in Telegram)
      if (navigator.vibrate) {
        const durations = { light: 10, medium: 30, heavy: 50, rigid: 40, soft: 20 }
        navigator.vibrate(durations[intensity] || 30)
      }
    }
  }, [intensity, getHapticFeedback])

  const handlePressStart = useCallback(() => {
    setIsActive(true)
    triggerVibration()
    // Повторная вибрация при удержании (каждые 150мс)
    intervalRef.current = setInterval(triggerVibration, 150)
  }, [triggerVibration])

  const handlePressEnd = useCallback(() => {
    setIsActive(false)
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
  }, [])

  const handleClick = useCallback(() => {
    triggerVibration()
  }, [triggerVibration])

  // Инициализация Telegram WebApp
  useEffect(() => {
    if (window.Telegram?.WebApp) {
      window.Telegram.WebApp.ready()
      window.Telegram.WebApp.expand()
    }
  }, [])

  const haptic = getHapticFeedback()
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
