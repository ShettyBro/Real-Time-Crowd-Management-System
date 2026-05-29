const QRCode = require('qrcode');

/**
 * Generate a base64 PNG data URL for a given QR code string.
 */
async function generateQRImage(code) {
  try {
    const dataUrl = await QRCode.toDataURL(code, {
      width: 300,
      margin: 2,
      color: { dark: '#1e293b', light: '#ffffff' },
    });
    return dataUrl;
  } catch (err) {
    console.error('QR image generation error:', err);
    return null;
  }
}

module.exports = { generateQRImage };
