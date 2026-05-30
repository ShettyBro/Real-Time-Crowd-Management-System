/**
 * src/controllers/certificate.controller.js
 * Handles listing and downloading participation certificates as PDFs.
 */

const prisma = require('../config/db');
const { generateCertificate } = require('../utils/pdfGenerator');

// ─── getMyCertificates ────────────────────────────────────────────────────────

const getMyCertificates = async (req, res) => {
  try {
    // Get all registrations for current user, then get certificates from them
    const registrations = await prisma.registration.findMany({
      where: { participantId: req.user.id },
      select: { id: true },
    });

    const registrationIds = registrations.map((r) => r.id);

    const certificates = await prisma.certificate.findMany({
      where: { registrationId: { in: registrationIds } },
      orderBy: { generatedAt: 'desc' },
      include: {
        subEvent: {
          include: { fest: { select: { id: true, name: true } } },
        },
        registration: {
          include: { fest: { select: { id: true, name: true } } },
        },
      },
    });

    const formattedCertificates = certificates.map((cert) => ({
      id: cert.id,
      certificateId: cert.certificateId,
      generatedAt: cert.generatedAt,
      subEventTitle: cert.subEvent.title,
      subEventDate: cert.subEvent.date,
      festName: cert.registration.fest.name,
      downloadUrl: `/api/certificates/${cert.id}/download`,
    }));

    return res.status(200).json({ certificates: formattedCertificates });
  } catch (err) {
    throw err;
  }
};

// ─── downloadCertificate ──────────────────────────────────────────────────────

const downloadCertificate = async (req, res) => {
  const { id } = req.params;

  try {
    const certificate = await prisma.certificate.findUnique({
      where: { id: parseInt(id) },
      include: {
        registration: {
          include: {
            participant: { select: { id: true, name: true } },
            fest: { select: { id: true, name: true } },
          },
        },
        subEvent: { select: { id: true, title: true, date: true } },
      },
    });

    if (!certificate) {
      return res.status(404).json({ error: 'Not Found', message: 'Certificate not found' });
    }

    // Validate certificate belongs to the current user's registration
    if (certificate.registration.participantId !== req.user.id) {
      return res.status(403).json({ error: 'Forbidden', message: 'Access denied to this certificate' });
    }

    // Format date for display
    const subEventDate = new Date(certificate.subEvent.date);
    const formattedDate = subEventDate.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });

    // Generate PDF
    const pdfBuffer = await generateCertificate({
      participantName: certificate.registration.participant.name,
      subEventTitle: certificate.subEvent.title,
      festName: certificate.registration.fest.name,
      date: formattedDate,
      certificateId: certificate.certificateId,
    });

    // Set response headers and send PDF
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="certificate-${certificate.certificateId}.pdf"`
    );
    res.setHeader('Content-Length', pdfBuffer.length);

    return res.end(pdfBuffer);
  } catch (err) {
    throw err;
  }
};

module.exports = { getMyCertificates, downloadCertificate };
