import { useEffect, useRef, useState } from 'react'
import { Camera, CameraOff, QrCode } from 'lucide-react'

export default function QRScanner({ onScan, onError }) {
  const scannerRef = useRef(null)
  const html5QrCodeRef = useRef(null)
  const [isScanning, setIsScanning] = useState(false)
  const [isStarting, setIsStarting] = useState(false)
  const [cameraError, setCameraError] = useState(null)

  const startScanner = async () => {
    if (isStarting || isScanning) return
    setIsStarting(true)
    setCameraError(null)

    try {
      const { Html5Qrcode } = await import('html5-qrcode')

      if (!html5QrCodeRef.current) {
        html5QrCodeRef.current = new Html5Qrcode('qr-reader-container')
      }

      await html5QrCodeRef.current.start(
        { facingMode: 'environment' },
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
          aspectRatio: 1.0,
        },
        (decodedText) => {
          onScan && onScan(decodedText)
        },
        () => {
          // Ignore per-frame errors
        }
      )
      setIsScanning(true)
    } catch (err) {
      const msg = err?.message || 'Camera access denied'
      setCameraError(msg)
      onError && onError(msg)
    } finally {
      setIsStarting(false)
    }
  }

  const stopScanner = async () => {
    if (!html5QrCodeRef.current) return
    try {
      if (html5QrCodeRef.current.isScanning) {
        await html5QrCodeRef.current.stop()
      }
      setIsScanning(false)
    } catch {
      // Ignore stop errors
    }
  }

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopScanner()
    }
  }, [])

  return (
    <div className="flex flex-col items-center gap-4 w-full">
      {/* Scanner box */}
      <div className="w-full max-w-sm">
        <div
          id="qr-reader-container"
          ref={scannerRef}
          className={`w-full rounded-2xl overflow-hidden border-2 ${
            isScanning ? 'border-primary-500' : 'border-gray-200'
          } bg-gray-900`}
          style={{ minHeight: '300px' }}
        />

        {!isScanning && (
          <div className="flex flex-col items-center justify-center h-64 bg-gray-900 rounded-2xl -mt-64 relative z-10">
            <QrCode className="w-16 h-16 text-gray-500 mb-3" />
            <p className="text-gray-400 text-sm">
              {isStarting ? 'Starting camera...' : 'Camera inactive'}
            </p>
          </div>
        )}
      </div>

      {/* Status */}
      {isScanning && (
        <div className="flex items-center gap-2 text-sm text-primary-600 font-medium">
          <span className="w-2 h-2 bg-green-500 rounded-full live-dot" />
          Scanning — Point at a QR code
        </div>
      )}

      {cameraError && (
        <div className="w-full max-w-sm bg-red-50 border border-red-200 rounded-lg px-4 py-3">
          <p className="text-red-600 text-sm font-medium">Camera Error</p>
          <p className="text-red-500 text-xs mt-1">{cameraError}</p>
        </div>
      )}

      {/* Toggle button */}
      <button
        onClick={isScanning ? stopScanner : startScanner}
        disabled={isStarting}
        className={`w-full max-w-sm py-3 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-all ${
          isScanning
            ? 'bg-red-50 text-red-600 border border-red-200 hover:bg-red-100'
            : 'bg-primary-600 text-white hover:bg-primary-700'
        } disabled:opacity-50`}
      >
        {isScanning ? (
          <>
            <CameraOff className="w-4 h-4" />
            Stop Scanner
          </>
        ) : (
          <>
            <Camera className="w-4 h-4" />
            {isStarting ? 'Starting...' : 'Start Scanner'}
          </>
        )}
      </button>
    </div>
  )
}
