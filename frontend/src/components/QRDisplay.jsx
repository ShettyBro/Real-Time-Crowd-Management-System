import { QRCodeSVG } from 'qrcode.react'

export default function QRDisplay({ code, size = 200 }) {
  if (!code) return (
    <div style={{ textAlign:'center', padding:24, color:'var(--text-muted)' }}>
      QR code not assigned yet
    </div>
  )
  return (
    <div className="qr-display-box">
      <QRCodeSVG
        value={code}
        size={size}
        bgColor="#ffffff"
        fgColor="#1e293b"
        level="H"
        style={{ margin: '0 auto' }}
      />
      <div className="qr-code-string">{code}</div>
      <p style={{ color:'var(--text-muted)', fontSize:'0.8rem', marginTop:10 }}>
        Show this at the gate for entry
      </p>
    </div>
  )
}
