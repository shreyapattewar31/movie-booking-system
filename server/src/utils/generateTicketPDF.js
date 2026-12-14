/**
 * PDF Ticket Generator
 * Generates a professional movie ticket PDF with QR code
 *
 * Returns a Buffer (PDF bytes) ready to send via email or WhatsApp
 */

import PDFDocument from 'pdfkit';
import QRCode from 'qrcode';

/**
 * Generate a ticket PDF buffer
 * @param {Object} booking - Booking document with populated show/user/movie
 * @returns {Promise<Buffer>} PDF buffer
 */
export const generateTicketPDF = async (booking) => {
  return new Promise(async (resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: 'A4',
        margin: 40,
        bufferPages: true,
      });

      let buffers = [];
      doc.on('data', (chunk) => buffers.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(buffers)));
      doc.on('error', reject);

      const siteName = process.env.SITE_NAME || 'Movie Booking System';
      const movieTitle = booking.movieTitle || booking.show?.movie?.title || 'Movie';
      const theatreName = booking.theatreName || booking.show?.theatre?.name || 'Theatre';
      const city = booking.city || booking.show?.theatre?.city || '';
      const showDate = booking.showDate || booking.show?.date || '';
      const showTime = booking.showTime || booking.show?.time || '';
      const screen = booking.screen || booking.show?.screen || '';
      const seats = Array.isArray(booking.seats) ? booking.seats.join(', ') : '';
      const ticketCode = booking.ticketCode || String(booking._id);
      const totalAmount = booking.totalAmount || 0;
      const userName = booking.user?.name || 'Guest';
      const userEmail = booking.user?.email || '';
      const pb = booking.priceBreakdown || {};

      // Colors
      const primaryColor = '#E50914'; // Netflix red-inspired
      const darkGray = '#333333';
      const lightGray = '#F5F5F5';
      const accentColor = '#1f77d4'; // Blue accent

      // Header background
      doc
        .rect(0, 0, doc.page.width, 100)
        .fill(primaryColor);

      // Site name & title
      doc
        .fillColor('white')
        .fontSize(28)
        .font('Helvetica-Bold')
        .text(siteName, 40, 20);

      doc
        .fillColor('white')
        .fontSize(14)
        .font('Helvetica')
        .text('Your Movie Ticket', 40, 60);

      // Movie title (prominent)
      doc
        .fillColor(darkGray)
        .fontSize(32)
        .font('Helvetica-Bold')
        .text(movieTitle, { align: 'center', y: 130 });

      // Ticket code (prominent)
      doc
        .fillColor(primaryColor)
        .fontSize(18)
        .font('Helvetica-Bold')
        .text(`Code: ${ticketCode}`, { align: 'center', y: 170 });

      // Divider line
      doc
        .strokeColor(lightGray)
        .lineWidth(1)
        .lineTo(40, 220)
        .lineTo(doc.page.width - 40, 220)
        .stroke();

      // 2-column layout for show details
      const col1X = 40;
      const col2X = doc.page.width / 2 + 20;
      let currentY = 240;

      const detailSpacing = 50;

      // Movie Details Box
      doc
        .fillColor(lightGray)
        .rect(col1X, currentY - 10, (doc.page.width - 80) / 2 - 10, 180)
        .fill();

      doc
        .fillColor(accentColor)
        .fontSize(10)
        .font('Helvetica-Bold')
        .text('SHOW DETAILS', col1X + 15, currentY + 10);

      doc
        .fillColor(darkGray)
        .fontSize(11)
        .font('Helvetica-Bold')
        .text('Date & Time', col1X + 15, currentY + 35);

      doc
        .fillColor(darkGray)
        .fontSize(13)
        .font('Helvetica')
        .text(`${showDate} @ ${showTime}`, col1X + 15, currentY + 50);

      doc
        .fillColor(darkGray)
        .fontSize(11)
        .font('Helvetica-Bold')
        .text('Theatre', col1X + 15, currentY + 85);

      doc
        .fillColor(darkGray)
        .fontSize(13)
        .font('Helvetica')
        .text(`${theatreName}${city ? ', ' + city : ''}`, col1X + 15, currentY + 100);

      doc
        .fillColor(darkGray)
        .fontSize(11)
        .font('Helvetica-Bold')
        .text('Screen', col1X + 15, currentY + 135);

      doc
        .fillColor(darkGray)
        .fontSize(13)
        .font('Helvetica')
        .text(screen || 'N/A', col1X + 15, currentY + 150);

      // Seat Details Box
      doc
        .fillColor(lightGray)
        .rect(col2X, currentY - 10, (doc.page.width - 80) / 2 - 10, 180)
        .fill();

      doc
        .fillColor(accentColor)
        .fontSize(10)
        .font('Helvetica-Bold')
        .text('SEAT DETAILS', col2X + 15, currentY + 10);

      doc
        .fillColor(darkGray)
        .fontSize(11)
        .font('Helvetica-Bold')
        .text('Seats', col2X + 15, currentY + 35);

      doc
        .fillColor(primaryColor)
        .fontSize(14)
        .font('Helvetica-Bold')
        .text(seats, col2X + 15, currentY + 50);

      doc
        .fillColor(darkGray)
        .fontSize(11)
        .font('Helvetica-Bold')
        .text('Amount', col2X + 15, currentY + 90);

      doc
        .fillColor(primaryColor)
        .fontSize(14)
        .font('Helvetica-Bold')
        .text(`₹${totalAmount}`, col2X + 15, currentY + 105);

      doc
        .fillColor(darkGray)
        .fontSize(9)
        .font('Helvetica')
        .text('(includes taxes & fees)', col2X + 15, currentY + 125);

      currentY += 200;

      // Divider
      doc
        .strokeColor(lightGray)
        .lineWidth(1)
        .lineTo(40, currentY)
        .lineTo(doc.page.width - 40, currentY)
        .stroke();

      currentY += 20;

      // Add-ons if present
      if (Array.isArray(pb.addons) && pb.addons.some((a) => a.qty > 0)) {
        doc
          .fillColor(accentColor)
          .fontSize(11)
          .font('Helvetica-Bold')
          .text('F&B ADD-ONS', 40, currentY);

        currentY += 20;
        for (const addon of pb.addons) {
          if (addon.qty > 0) {
            doc
              .fillColor(darkGray)
              .fontSize(10)
              .font('Helvetica')
              .text(`${addon.qty}× ${addon.name} @ ₹${addon.unitPrice}/ea`, 40, currentY);
            currentY += 18;
          }
        }
        currentY += 10;
      }

      // Promo if applied
      if (pb.promoCode && pb.promoDiscount > 0) {
        doc
          .fillColor(darkGray)
          .fontSize(10)
          .font('Helvetica')
          .text(`Promo Code: ${pb.promoCode}`, 40, currentY);

        doc
          .fillColor(primaryColor)
          .fontSize(10)
          .font('Helvetica-Bold')
          .text(`Discount: -₹${pb.promoDiscount}`, 40, currentY + 18);

        currentY += 50;
      }

      // Divider
      doc
        .strokeColor(lightGray)
        .lineWidth(1)
        .lineTo(40, currentY)
        .lineTo(doc.page.width - 40, currentY)
        .stroke();

      currentY += 20;

      // User info
      doc
        .fillColor(darkGray)
        .fontSize(10)
        .font('Helvetica-Bold')
        .text('BOOKING DETAILS', 40, currentY);

      currentY += 20;

      doc
        .fillColor(darkGray)
        .fontSize(10)
        .font('Helvetica')
        .text(`Name: ${userName}`, 40, currentY);

      doc
        .fillColor(darkGray)
        .fontSize(10)
        .font('Helvetica')
        .text(`Email: ${userEmail}`, 40, currentY + 18);

      currentY += 50;

      // QR Code (right side)
      // Generate QR code with ticket code and booking ID
      const qrData = `${ticketCode}`;
      let qrImage;
      try {
        qrImage = await QRCode.toDataURL(qrData);
      } catch (err) {
        console.warn('QR code generation failed:', err.message);
        qrImage = null;
      }

      if (qrImage) {
        const qrX = doc.page.width - 120;
        const qrY = currentY - 30;
        doc.image(qrImage, qrX, qrY, { width: 100, height: 100 });
      }

      // Important info box
      doc
        .fillColor(primaryColor)
        .rect(40, currentY + 30, doc.page.width - 80, 60)
        .fill();

      doc
        .fillColor('white')
        .fontSize(10)
        .font('Helvetica-Bold')
        .text('IMPORTANT', 50, currentY + 45);

      doc
        .fillColor('white')
        .fontSize(9)
        .font('Helvetica')
        .text(
          'Show this ticket (code or QR) at the theatre entrance. Arrive 15-20 minutes before showtime. Ticket is non-transferable.',
          50,
          currentY + 65,
          { width: doc.page.width - 100 }
        );

      currentY += 110;

      // Footer
      doc
        .strokeColor(lightGray)
        .lineWidth(1)
        .lineTo(40, currentY)
        .lineTo(doc.page.width - 40, currentY)
        .stroke();

      currentY += 15;

      doc
        .fillColor(lightGray)
        .fontSize(8)
        .font('Helvetica')
        .text(`Booking ID: ${booking._id}`, 40, currentY);

      doc
        .fillColor(lightGray)
        .fontSize(8)
        .font('Helvetica')
        .text(`Generated on: ${new Date().toLocaleString()}`, doc.page.width / 2, currentY);

      doc
        .fillColor(lightGray)
        .fontSize(8)
        .font('Helvetica')
        .text(`${siteName} © 2024`, doc.page.width - 150, currentY);

      currentY += 25;

      // End of page message
      doc
        .fillColor(primaryColor)
        .fontSize(12)
        .font('Helvetica-Bold')
        .text('Enjoy Your Movie! 🍿🎬', { align: 'center', y: currentY });

      doc.end();
    } catch (err) {
      reject(err);
    }
  });
};
