/**
 * src/utils/pdfGenerator.js
 * Generates PDF certificates for participants using jsPDF.
 * Returns a Buffer of the PDF bytes suitable for HTTP response.
 */

const { jsPDF } = require('jspdf');

/**
 * Generates a Certificate of Participation PDF.
 * @param {Object} data
 * @param {string} data.participantName  - Full name of the participant
 * @param {string} data.subEventTitle    - Title of the sub-event
 * @param {string} data.festName         - Name of the fest
 * @param {string} data.date             - Date string (formatted)
 * @param {string} data.certificateId    - Unique certificate identifier
 * @returns {Promise<Buffer>} PDF as a Node.js Buffer
 */
const generateCertificate = async (data) => {
  const { participantName, subEventTitle, festName, date, certificateId } = data;

  // A4 landscape: 297mm x 210mm
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();   // 297
  const pageHeight = doc.internal.pageSize.getHeight(); // 210
  const margin = 15;

  // ── Background ───────────────────────────────────────────────────
  doc.setFillColor(250, 248, 245);
  doc.rect(0, 0, pageWidth, pageHeight, 'F');

  // ── Outer Border (double border effect) ──────────────────────────
  doc.setDrawColor(180, 140, 60);
  doc.setLineWidth(3);
  doc.rect(margin, margin, pageWidth - margin * 2, pageHeight - margin * 2);

  doc.setDrawColor(210, 170, 80);
  doc.setLineWidth(1);
  doc.rect(margin + 4, margin + 4, pageWidth - (margin + 4) * 2, pageHeight - (margin + 4) * 2);

  // ── Corner Decorations ───────────────────────────────────────────
  const cornerSize = 8;
  const corners = [
    [margin + 2, margin + 2],
    [pageWidth - margin - 2 - cornerSize, margin + 2],
    [margin + 2, pageHeight - margin - 2 - cornerSize],
    [pageWidth - margin - 2 - cornerSize, pageHeight - margin - 2 - cornerSize],
  ];
  doc.setFillColor(180, 140, 60);
  corners.forEach(([x, y]) => {
    doc.rect(x, y, cornerSize, cornerSize, 'F');
  });

  // ── Header: CERTIFICATE OF PARTICIPATION ─────────────────────────
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(26);
  doc.setTextColor(100, 60, 10);
  doc.text('CERTIFICATE OF PARTICIPATION', pageWidth / 2, 42, { align: 'center' });

  // Decorative line under title
  doc.setDrawColor(180, 140, 60);
  doc.setLineWidth(0.8);
  doc.line(60, 47, pageWidth - 60, 47);

  // ── Body text ────────────────────────────────────────────────────
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(13);
  doc.setTextColor(60, 60, 60);
  doc.text('This is to certify that', pageWidth / 2, 65, { align: 'center' });

  // ── Participant Name ──────────────────────────────────────────────
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.setTextColor(20, 80, 140);
  doc.text(participantName, pageWidth / 2, 80, { align: 'center' });

  // Underline participant name
  const nameWidth = doc.getTextWidth(participantName);
  const nameX = pageWidth / 2 - nameWidth / 2;
  doc.setDrawColor(20, 80, 140);
  doc.setLineWidth(0.5);
  doc.line(nameX, 82, nameX + nameWidth, 82);

  // ── Has participated text ─────────────────────────────────────────
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(13);
  doc.setTextColor(60, 60, 60);
  doc.text('has successfully participated in', pageWidth / 2, 95, { align: 'center' });

  // ── Sub-event Name ────────────────────────────────────────────────
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17);
  doc.setTextColor(40, 40, 40);
  doc.text(`"${subEventTitle}"`, pageWidth / 2, 108, { align: 'center' });

  // ── Organized as part of ──────────────────────────────────────────
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(13);
  doc.setTextColor(60, 60, 60);
  doc.text('organised as part of', pageWidth / 2, 122, { align: 'center' });

  // ── Fest Name ─────────────────────────────────────────────────────
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17);
  doc.setTextColor(100, 60, 10);
  doc.text(festName, pageWidth / 2, 135, { align: 'center' });

  // ── Date ──────────────────────────────────────────────────────────
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(12);
  doc.setTextColor(80, 80, 80);
  doc.text(`Date: ${date}`, pageWidth / 2, 152, { align: 'center' });

  // ── Signature placeholder lines ───────────────────────────────────
  doc.setDrawColor(100, 100, 100);
  doc.setLineWidth(0.5);
  doc.line(50, 175, 120, 175);
  doc.line(pageWidth - 120, 175, pageWidth - 50, 175);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(100, 100, 100);
  doc.text('Event Coordinator', 85, 180, { align: 'center' });
  doc.text('Fest Director', pageWidth - 85, 180, { align: 'center' });

  // ── Certificate ID ────────────────────────────────────────────────
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(8);
  doc.setTextColor(150, 150, 150);
  doc.text(`Certificate ID: ${certificateId}`, pageWidth / 2, pageHeight - margin - 6, { align: 'center' });

  // ── Convert to Buffer ─────────────────────────────────────────────
  const arrayBuffer = doc.output('arraybuffer');
  return Buffer.from(arrayBuffer);
};

module.exports = { generateCertificate };
