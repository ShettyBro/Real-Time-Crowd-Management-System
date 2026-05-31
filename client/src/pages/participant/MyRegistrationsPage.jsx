import { useState, useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { registrations as registrationsApi, certificates as certsApi } from '../../services/api'
import QRDisplay from '../../components/QRDisplay'
import { Loader2, QrCode, Download, Award, XCircle, CheckCircle2, Clock } from 'lucide-react'

const STATUS_BADGE = {
  PENDING: 'bg-yellow-100 text-yellow-700',
  APPROVED: 'bg-green-100 text-green-700',
  REJECTED: 'bg-red-100 text-red-700',
}

function QRModal({ registration, onClose }) {
  const [qrData, setQrData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    registrationsApi.getQR(registration.id)
      .then(res => setQrData(res.data))
      .catch(err => setError(err.response?.data?.message || 'QR generation failed'))
      .finally(() => setLoading(false))
  }, [registration.id])

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="card p-6 w-full max-w-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-semibold">QR Pass</h3>
            <p className="text-xs text-gray-400">{registration.fest?.name}</p>
          </div>
          <button onClick={onClose}><XCircle className="w-5 h-5 text-gray-400" /></button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
          </div>
        ) : error ? (
          <p className="text-red-500 text-sm text-center">{error}</p>
        ) : (
          <div className="flex flex-col items-center gap-4">
            <QRDisplay qrValue={qrData?.registration?.qrCode} label={`Registration #${qrData?.registration?.id}`} size={220} />

            <div className="w-full bg-gray-50 rounded-xl p-3 text-xs text-gray-600 space-y-1">
              <p><strong>Events:</strong> {registration.registrationSubEvents?.map(rse => rse.subEvent?.title).join(', ')}</p>
              {registration.foodPackage && <p><strong>Food:</strong> {registration.foodPackage.name}</p>}
              <p><strong>Amount:</strong> ₹{registration.totalAmount}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default function MyRegistrationsPage() {
  const [qrModal, setQrModal] = useState(null)
  const [downloadingCert, setDownloadingCert] = useState(null)

  const { data: regData, isLoading: regLoading } = useQuery({
    queryKey: ['my-registrations'],
    queryFn: () => registrationsApi.getMy().then(r => r.data.registrations),
  })

  const { data: certsData, isLoading: certsLoading } = useQuery({
    queryKey: ['my-certificates'],
    queryFn: () => certsApi.getMy().then(r => r.data.certificates),
  })

  const handleDownloadCert = async (cert) => {
    setDownloadingCert(cert.id)
    try {
      const url = certsApi.downloadUrl(cert.id)
      // Use fetch with auth header
      const token = localStorage.getItem('token')
      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` }
      })
      const blob = await res.blob()
      const objectUrl = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = objectUrl
      a.download = `certificate-${cert.certificateId}.pdf`
      a.click()
      URL.revokeObjectURL(objectUrl)
    } catch {
      alert('Failed to download certificate')
    } finally {
      setDownloadingCert(null)
    }
  }

  if (regLoading) return (
    <div className="flex items-center justify-center py-20">
      <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
    </div>
  )

  return (
    <div className="space-y-6">
      {qrModal && <QRModal registration={qrModal} onClose={() => setQrModal(null)} />}

      <div>
        <h1 className="page-title">My Registrations</h1>
        <p className="text-sm text-gray-500">All your fest registrations and QR passes</p>
      </div>

      {/* Registrations */}
      {!regData || regData.length === 0 ? (
        <div className="card p-10 text-center">
          <QrCode className="w-12 h-12 text-gray-200 mx-auto mb-3" />
          <p className="text-gray-500">No registrations yet.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {regData.map(reg => (
            <div key={reg.id} className="card p-5">
              <div className="flex flex-wrap items-start gap-4 justify-between mb-4">
                <div>
                  <h2 className="font-bold text-gray-900 text-lg">{reg.fest?.name}</h2>
                  <p className="text-xs text-gray-400 mt-0.5">{reg.fest?.department}</p>
                </div>
                <span className={`badge ${STATUS_BADGE[reg.status]}`}>{reg.status}</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm mb-4">
                <div>
                  <p className="text-xs text-gray-400 font-medium mb-1">Sub-Events</p>
                  <div className="flex flex-wrap gap-1">
                    {reg.registrationSubEvents?.map(rse => (
                      <span key={rse.id} className="badge bg-primary-100 text-primary-700">{rse.subEvent?.title}</span>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-xs text-gray-400 font-medium mb-1">Food Package</p>
                  <p className="text-gray-700">{reg.foodPackage?.name || 'None'}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400 font-medium mb-1">Amount Paid</p>
                  <p className="font-semibold text-gray-900">₹{reg.totalAmount}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400 font-medium mb-1">UTR Number</p>
                  <p className="font-mono text-xs text-gray-600">{reg.payment?.utrNumber || '—'}</p>
                </div>
              </div>

              {reg.status === 'APPROVED' && (
                <button
                  onClick={() => setQrModal(reg)}
                  className="btn-primary text-sm"
                >
                  <QrCode className="w-4 h-4" />View QR Pass
                </button>
              )}
              {reg.status === 'PENDING' && (
                <div className="flex items-center gap-2 text-yellow-600 text-sm">
                  <Clock className="w-4 h-4" />Awaiting approval from Registration Manager
                </div>
              )}
              {reg.status === 'REJECTED' && (
                <div className="flex items-center gap-2 text-red-500 text-sm">
                  <XCircle className="w-4 h-4" />This registration was rejected
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Certificates section */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <Award className="w-5 h-5 text-primary-600" />
          <h2 className="section-title">My Certificates</h2>
        </div>
        {certsLoading ? (
          <div className="flex items-center gap-2 text-gray-400 text-sm">
            <Loader2 className="w-4 h-4 animate-spin" />Loading certificates...
          </div>
        ) : !certsData || certsData.length === 0 ? (
          <div className="card p-6 text-center text-gray-400 text-sm">
            <Award className="w-8 h-8 text-gray-200 mx-auto mb-2" />
            <p>No certificates yet. Certificates are generated when you attend sub-events.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {certsData.map(cert => (
              <div key={cert.id} className="card p-4 flex items-center gap-3">
                <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Award className="w-5 h-5 text-primary-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-900 truncate">{cert.subEventTitle}</p>
                  <p className="text-xs text-gray-500">{cert.festName}</p>
                  <p className="text-xs text-gray-400">{new Date(cert.subEventDate).toLocaleDateString('en-IN')}</p>
                </div>
                <button
                  onClick={() => handleDownloadCert(cert)}
                  disabled={downloadingCert === cert.id}
                  className="btn-secondary text-xs px-2 py-1.5 flex-shrink-0"
                >
                  {downloadingCert === cert.id ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Download className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
