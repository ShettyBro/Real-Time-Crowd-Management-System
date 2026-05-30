/**
 * src/utils/qrGenerator.js
 * Utilities for generating QR codes and unique QR identifier strings.
 */

const QRCode = require('qrcode');
const crypto = require('crypto');

/**
 * Generates a QR code as a base64 PNG data URL from any serializable object.
 * @param {Object} data - Any object to encode into the QR code.
 * @returns {Promise<string>} Base64 PNG data URL (data:image/png;base64,...)
 */
const generateQRCode = async (data) => {
  const jsonString = typeof data === 'string' ? data : JSON.stringify(data);
  const dataUrl = await QRCode.toDataURL(jsonString, {
    errorCorrectionLevel: 'H',
    type: 'image/png',
    quality: 0.92,
    margin: 1,
    color: {
      dark: '#000000',
      light: '#FFFFFF',
    },
    width: 300,
  });
  return dataUrl;
};

/**
 * Generates a unique QR identifier string for a registration.
 * Format: QR-{participantId}-{registrationId}-{random 8-char hex}
 * @param {number} participantId
 * @param {number} registrationId
 * @returns {string} Unique QR string
 */
const generateQRString = (participantId, registrationId) => {
  const randomHex = crypto.randomBytes(4).toString('hex');
  return `QR-${participantId}-${registrationId}-${randomHex}`;
};

module.exports = { generateQRCode, generateQRString };
