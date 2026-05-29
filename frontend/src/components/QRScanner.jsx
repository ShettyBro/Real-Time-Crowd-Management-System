import { useRef, useEffect, useState } from 'react'
import { Html5Qrcode } from 'html5-qrcode'

let scannerCount = 0

export default function QRScanner({ onScan, onError }) {
  const [scanning, setScanning] = useState(false)
  const [error, setError]       = useState('')
  const scannerRef  = useRef(null)
  const divIdRef    = useRef(`qr-reader-${++scannerCount}`)
  const mountedRef  = useRef(true)

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
      doStop()
    }
  }, [])

  const doStop = async () => {
    try {
      if (scannerRef.current) {
        await scannerRef.current.stop()
        scannerRef.current.clear()
        scannerRef.current = null
      }
    } catch (_) {}
    if (mountedRef.current) setScanning(false)
  }

  const startScan = async () => {
    setError('')
    try {
      const scanner = new Html5Qrcode(divIdRef.current)
      scannerRef.current = scanner
      await scanner.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 250, height: 250 } },
        (text) => { if (mountedRef.current) onScan?.(text) },
        () => {}
      )
      if (mountedRef.current) setScanning(true)
    } catch (err) {
      const msg = 'Camera unavailable: ' + (err.message || err)
      setError(msg)
      onError?.(msg)
    }
  }

  return (
    <div>
      {error && <div className="alert alert-danger" style={{ marginBottom: 12 }}>⚠️ {error}</div>}

      <div id={divIdRef.current} className="scanner-box"
        style={{ minHeight: scanning ? 300 : 0, transition: 'min-height 0.3s' }} />

      <div style={{ marginTop: 14, display: 'flex', gap: 10 }}>
        {!scanning ? (
          <button className="btn btn-primary btn-full btn-lg" onClick={startScan}>
            📷 Start Camera Scanner
          </button>
        ) : (
          <button className="btn btn-ghost btn-full" onClick={doStop}>
            ⏹ Stop Scanner
          </button>
        )}
      </div>
      {scanning && (
        <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.82rem', marginTop: 10 }}>
          Point camera at a QR code · Auto-detects
        </p>
      )}
    </div>
  )
}
