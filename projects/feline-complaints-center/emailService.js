// emailService.js - Sends complaint summaries to owners

const nodemailer = require('nodemailer');

let transporter = null;

/**
 * Escapes HTML special characters to prevent XSS attacks
 * @param {string} text - The text to escape
 * @returns {string} - HTML-escaped text
 */
function escapeHtml(text) {
  if (!text) return '';
  const htmlEscapeMap = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;',
    '/': '&#x2F;',
    '`': '&#x60;',
    '=': '&#x3D;'
  };
  return String(text).replace(/[&<>"'`=/]/g, char => htmlEscapeMap[char]);
}

function initializeTransporter() {
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: process.env.SMTP_PORT,
    secure: process.env.SMTP_PORT === '465',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  });
}

function generateComplaintHTML(complaint) {
  // Sanitize all user-provided content to prevent XSS
  const sanitized = {
    catName: escapeHtml(complaint.catName),
    ownerName: escapeHtml(complaint.ownerName),
    details: escapeHtml(complaint.details),
    evidence: escapeHtml(complaint.evidence),
    category: escapeHtml(complaint.category)
  };

  const severityLabels = {
    1: '😼 Mild Inconvenience',
    2: '😼 Minor Irritation',
    3: '😾 Moderate Complaint',
    4: '😤 Significant Issue',
    5: '😠 Serious Problem',
    6: '😡 Major Concern',
    7: '😤 Severe Problem',
    8: '🤬 Critical Issue',
    9: '🚨 EMERGENCY',
    10: '🚨🚨 CODE RED FELINE CRISIS 🚨🚨'
  };

  const categoryCaptions = {
    food: '🍗 Food & Feeding Issues',
    attention: '❤️ Attention & Affection Neglect',
    litter: '🚽 Litter Box Conditions',
    sleep: '😴 Sleep & Nap Zone Disturbances',
    toys: '🎾 Toy & Entertainment Shortage',
    names: '📛 Unacceptable Pet Names',
    pets: '🐕 Unauthorized Pet Invasions',
    vet: '💉 Vet Visit Betrayal',
    other: '❓ Other'
  };

  const timestamp = new Date(complaint.timestamp).toLocaleString();
  const severityLabel = severityLabels[complaint.severity] || '😼 Unknown Severity';
  const categoryCaption = categoryCaptions[complaint.category] || 'Other';

  // Use sanitized values for user-provided content in HTML
  const catName = sanitized.catName;
  const ownerName = sanitized.ownerName;
  const details = sanitized.details;
  const evidence = sanitized.evidence;

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body {
          font-family: 'Arial', sans-serif;
          line-height: 1.6;
          color: #333;
          background: linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%);
          margin: 0;
          padding: 20px;
        }
        .container {
          max-width: 600px;
          margin: 0 auto;
          background: white;
          border-radius: 10px;
          box-shadow: 0 4px 6px rgba(0,0,0,0.1);
          overflow: hidden;
        }
        .header {
          background: linear-gradient(135deg, #ff9a56 0%, #ff6b6b 100%);
          color: white;
          padding: 30px;
          text-align: center;
        }
        .header h1 {
          margin: 0;
          font-size: 28px;
        }
        .header p {
          margin: 10px 0 0 0;
          font-size: 14px;
          opacity: 0.9;
        }
        .content {
          padding: 30px;
        }
        .complaint-title {
          background: #f8f9fa;
          padding: 15px;
          border-left: 4px solid #ff9a56;
          margin-bottom: 20px;
          border-radius: 5px;
        }
        .complaint-title h2 {
          margin: 0 0 5px 0;
          color: #333;
        }
        .complaint-title p {
          margin: 5px 0;
          color: #666;
          font-size: 14px;
        }
        .complaint-meta {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 15px;
          margin-bottom: 20px;
        }
        .meta-item {
          background: #f0f0f0;
          padding: 12px;
          border-radius: 5px;
        }
        .meta-label {
          font-weight: bold;
          color: #666;
          font-size: 12px;
          text-transform: uppercase;
        }
        .meta-value {
          font-size: 18px;
          margin-top: 5px;
          color: #333;
        }
        .section {
          margin-bottom: 25px;
        }
        .section-title {
          font-size: 16px;
          font-weight: bold;
          color: #ff9a56;
          margin-bottom: 10px;
          border-bottom: 2px solid #ffe0cc;
          padding-bottom: 8px;
        }
        .section-content {
          background: #fafafa;
          padding: 15px;
          border-radius: 5px;
          line-height: 1.8;
        }
        .severity-badge {
          display: inline-block;
          background: #fff3cd;
          border: 2px solid #ffc107;
          padding: 10px 15px;
          border-radius: 20px;
          font-weight: bold;
          margin-bottom: 15px;
        }
        .quote {
          border-left: 4px solid #ff9a56;
          padding-left: 15px;
          margin: 15px 0;
          font-style: italic;
          color: #555;
        }
        .threat-level {
          background: #ffe0e0;
          border: 2px solid #ff6b6b;
          padding: 15px;
          border-radius: 5px;
          margin-top: 20px;
        }
        .threat-level-title {
          font-weight: bold;
          color: #ff0000;
          margin-bottom: 10px;
        }
        .footer {
          background: #f8f9fa;
          padding: 20px 30px;
          text-align: center;
          border-top: 1px solid #e0e0e0;
          color: #666;
          font-size: 12px;
        }
        .paw-print {
          font-size: 20px;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🐱 OFFICIAL FELINE COMPLAINT REPORT</h1>
          <p>Submitted via the Feline Complaints Center</p>
        </div>
        
        <div class="content">
          <div class="complaint-title">
            <h2>📋 Complaint Summary</h2>
            <p><strong>Status:</strong> OFFICIALLY FILED & DOCUMENTED</p>
            <p><strong>Received:</strong> ${timestamp}</p>
          </div>

          <div class="severity-badge">
            ${severityLabel} | Severity Level: ${complaint.severity}/10
          </div>

          <div class="complaint-meta">
            <div class="meta-item">
              <div class="meta-label">😼 Feline Complainant</div>
              <div class="meta-value">${catName}</div>
            </div>
            <div class="meta-item">
              <div class="meta-label">👤 Human Defendant</div>
              <div class="meta-value">${ownerName}</div>
            </div>
            <div class="meta-item">
              <div class="meta-label">📂 Category</div>
              <div class="meta-value">${categoryCaption}</div>
            </div>
            <div class="meta-item">
              <div class="meta-label">⏰ Filed</div>
              <div class="meta-value">${new Date(complaint.timestamp).toLocaleDateString()}</div>
            </div>
          </div>

          <div class="section">
            <div class="section-title">📝 Detailed Complaint</div>
            <div class="section-content">
              ${details}
            </div>
          </div>

          ${evidence ? `
            <div class="section">
              <div class="section-title">🔍 Evidence & Supporting Details</div>
              <div class="section-content">
                ${evidence}
              </div>
            </div>
          ` : ''}

          <div class="section">
            <div class="section-title">✅ Validation & Escalation</div>
            <div class="section-content">
              <div class="quote">
                "All complaints have been thoroughly reviewed and validated by our Feline Grievance Committee. We find the complainant's concerns to be 100% justified and completely reasonable."
              </div>
              <p><strong>Recommendation:</strong> Immediate remedial action required.</p>
            </div>
          </div>

          <div class="threat-level">
            <div class="threat-level-title">⚠️ PREDICTED CONSEQUENCES FOR NON-COMPLIANCE:</div>
            <ul>
              <li>📍 Strategic placement of hairballs on your pillow</li>
              <li>📍 Increased furniture scratching incidents</li>
              <li>📍 Knocking items off tables (especially valuable ones)</li>
              <li>📍 Extended periods of being ignored</li>
              <li>📍 Midnight zoomies and yowling</li>
              <li>📍 Ankle attacks during your commute to the bathroom</li>
              <li>📍 Sitting directly on your keyboard during important work</li>
            </ul>
            <p><strong>This is not a threat. This is a promise.</strong> 😤</p>
          </div>

          <div class="section">
            <div class="section-title">💬 A Word From Your Feline</div>
            <div class="section-content quote">
              "I love you, hooman. But we need to talk about your life choices. Starting with ignoring me."
            </div>
          </div>
        </div>

        <div class="footer">
          <div class="paw-print">🐾 🐾 🐾</div>
          <p style="margin: 10px 0;">
            <strong>Feline Complaints Center™</strong><br>
            "Your Cat's Voice, Our Professional Concern"
          </p>
          <p style="margin: 10px 0; color: #999;">
            This is an automated complaint report. No cats were harmed in the making of this email.<br>
            Please do not abuse the complaint system. Your cat knows where you sleep.
          </p>
          <p style="margin: 10px 0; font-size: 10px;">
            Report generated at ${timestamp}
          </p>
        </div>
      </div>
    </body>
    </html>
  `;

  return html;
}

async function sendComplaintEmail(complaint, recipientEmail) {
  if (!transporter) {
    initializeTransporter();
  }

  try {
    // Sanitize cat name for email subject (no HTML but prevent header injection)
    const safeCatName = String(complaint.catName).replace(/[\r\n]/g, '');
    const safeCategory = String(complaint.category).replace(/[\r\n]/g, '').toUpperCase();

    const mailOptions = {
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to: recipientEmail,
      subject: `🐱 OFFICIAL COMPLAINT from ${safeCatName}: ${safeCategory} ISSUE`,
      html: generateComplaintHTML(complaint)
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Email sent:', info.response);
    return true;
  } catch (error) {
    console.error('Error sending email:', error);
    return false;
  }
}

module.exports = {
  sendComplaintEmail,
  initializeTransporter
};
