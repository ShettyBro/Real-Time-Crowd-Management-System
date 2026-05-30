import { useEffect, useRef, useState } from 'react'
import QRCode from 'qrcode'
import { Download, QrCode } from 'lucide-react'

export default function QRDisplay({ qrValue, size = 200, label }) {
  const canvasRef = useRef(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!qrValue || !canvasRef.current) return
    QRCode.toCanvas(canvasRef.current, qrValue, {
      width: size,
      margin: 2,
      color: { dark: '#1e1b4b', light: '#ffffff' },
      errorCorrectionLevel: 'H',
    }).catch((err) => setError(err.message))
  }, [qrValue, size])

  const handleDownload = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    const url = canvas.toDataURL('image/png')
    const a = document.createElement('a')
    a.href = url
    a.download = `qr-pass-${Date.now()}.png`
    a.click()
  }

  if (!qrValue) {
    return (
      <div className="flex flex-col items-center justify-center p-8 bg-gray-50 rounded-xl border-2 border-dashed border-gray-200">
        <QrCode className="w-12 h-12 text-gray-300 mb-2" />
        <p className="text-gray-400 text-sm">No QR code available</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="p-4 bg-white rounded-2xl shadow-md border border-gray-100">
        <canvas ref={canvasRef} className="rounded-lg" />
      </div>
      {error && <p className="text-red-500 text-xs">{error}</p>}
      {label && (
        <p className="text-xs text-gray-500 font-mono bg-gray-100 px-3 py-1 rounded-full max-w-xs truncate">
          {label}
        </p>
      )}
      <button onClick={handleDownload} className="btn-secondary text-sm">
        <Download className="w-4 h-4" />
        Download QR
      </button>
    </div>
  )
}
