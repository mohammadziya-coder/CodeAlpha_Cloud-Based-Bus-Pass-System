// ============================================
// QR Code Generator Utility
// ============================================

const QRCode = require('qrcode');

/**
 * Generates a QR code data URL from pass information.
 * The QR code contains a JSON payload with verification data.
 * 
 * @param {Object} passData - Pass data to encode
 * @returns {string} Base64 data URL of the QR code
 */
const generateQRCode = async (passData) => {
  try {
    const qrPayload = JSON.stringify({
      passId: passData.passId,
      userId: passData.userId,
      passType: passData.passType,
      routeId: passData.routeId,
      validFrom: passData.startDate,
      validUntil: passData.expiryDate,
      generatedAt: new Date().toISOString()
    });

    const qrDataUrl = await QRCode.toDataURL(qrPayload, {
      width: 300,
      margin: 2,
      color: {
        dark: '#1a1a2e',
        light: '#ffffff'
      },
      errorCorrectionLevel: 'H'
    });

    return qrDataUrl;
  } catch (error) {
    console.error('QR Code generation error:', error);
    throw new Error('Failed to generate QR code');
  }
};

module.exports = generateQRCode;
