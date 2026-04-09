import { useState, useEffect } from 'react'
import { differenceInSeconds } from 'date-fns'
import './CountdownTimer.css'

export default function CountdownTimer({ endTime, compact = false }) {
  const calc = () => Math.max(0, differenceInSeconds(new Date(endTime), new Date()))
  const [secs, setSecs] = useState(calc)

  useEffect(() => {
    setSecs(calc())
    const iv = setInterval(() => {
      const s = calc()
      setSecs(s)
      if (s <= 0) clearInterval(iv)
    }, 1000)
    return () => clearInterval(iv)
  }, [endTime])

  const h = Math.floor(secs / 3600)
  const m = Math.floor((secs % 3600) / 60)
  const s = secs % 60
  const urgent = secs < 300   // < 5 min
  const critical = secs < 60  // < 1 min

  if (secs <= 0) {
    return compact
      ? <span className="timer-ended-compact">Ended</span>
      : <div className="timer-ended">⏹ Auction Ended</div>
  }

  if (compact) {
    return (
      <span className={`timer-compact ${urgent ? 'urgent' : ''} ${critical ? 'critical' : ''}`}>
        ⏱ {h > 0 ? `${h}h ${m}m` : m > 0 ? `${m}m ${s}s` : `${s}s`}
      </span>
    )
  }

  return (
    <div className={`timer ${urgent ? 'urgent' : ''} ${critical ? 'critical' : ''}`}>
      <div className="timer-label">
        {critical ? '🔥 Final Seconds!' : urgent ? '⚡ Ending Soon' : '⏱ Time Remaining'}
      </div>
      <div className="timer-digits">
        {h > 0 && (
          <>
            <div className="timer-unit">
              <span className="timer-num">{String(h).padStart(2,'0')}</span>
              <span className="timer-unit-label">hrs</span>
            </div>
            <span className="timer-colon">:</span>
          </>
        )}
        <div className="timer-unit">
          <span className="timer-num">{String(m).padStart(2,'0')}</span>
          <span className="timer-unit-label">min</span>
        </div>
        <span className="timer-colon">:</span>
        <div className="timer-unit">
          <span className="timer-num">{String(s).padStart(2,'0')}</span>
          <span className="timer-unit-label">sec</span>
        </div>
      </div>
    </div>
  )
}
