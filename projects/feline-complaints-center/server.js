// server.js - Express server with Twilio WhatsApp integration

require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const twilio = require('twilio');
const bot = require('./bot');
const emailService = require('./emailService');

const app = express();

// Middleware
app.use(bodyParser.urlencoded({ extended: false }));
app.use(express.json());

// Initialize email service
emailService.initializeTransporter();

// Twilio webhook signature validation middleware
const validateTwilioRequest = (req, res, next) => {
  // Skip validation in development if disabled
  if (process.env.SKIP_TWILIO_VALIDATION === 'true') {
    console.log('⚠️  Twilio validation skipped (development mode)');
    return next();
  }

  const twilioSignature = req.headers['x-twilio-signature'];

  if (!twilioSignature) {
    console.error('❌ Missing Twilio signature header');
    return res.status(403).send('Forbidden: Missing signature');
  }

  // Build the full URL that Twilio signed
  const protocol = req.headers['x-forwarded-proto'] || req.protocol;
  const host = req.headers['host'];
  const url = `${protocol}://${host}${req.originalUrl}`;

  const isValid = twilio.validateRequest(
    process.env.TWILIO_AUTH_TOKEN,
    twilioSignature,
    url,
    req.body
  );

  if (!isValid) {
    console.error('❌ Invalid Twilio signature');
    return res.status(403).send('Forbidden: Invalid signature');
  }

  console.log('✅ Twilio signature validated');
  next();
};

// Store for tracking message state
const messageHistory = new Map();

// Route to handle incoming WhatsApp messages
app.post('/whatsapp', validateTwilioRequest, async (req, res) => {
  try {
    const incomingMessage = req.body.Body;
    const senderNumber = req.body.From;

    console.log(`Message from ${senderNumber}: ${incomingMessage}`);

    // Get bot response
    let botResponse;

    if (incomingMessage.toLowerCase() === 'start' || !messageHistory.has(senderNumber)) {
      botResponse = bot.getInitialMessage();
      messageHistory.set(senderNumber, true);
    } else {
      botResponse = await bot.handleMessage(senderNumber, incomingMessage);
    }

    // Send response via Twilio
    await sendWhatsAppMessage(senderNumber, botResponse);

    res.status(200).send(); // Acknowledge receipt
  } catch (error) {
    console.error('Error processing message:', error);
    res.status(500).send('Error processing message');
  }
});

async function sendWhatsAppMessage(toNumber, messageBody) {
  try {
    const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);

    const message = await client.messages.create({
      from: process.env.TWILIO_WHATSAPP_NUMBER,
      to: toNumber,
      body: messageBody
    });

    console.log(`Message sent: ${message.sid}`);
    return message;
  } catch (error) {
    console.error('Error sending WhatsApp message:', error);
    throw error;
  }
}

// Health check route
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK', service: 'Feline Complaints Center' });
});

// Route for manual testing (if needed)
app.get('/test', (req, res) => {
  res.status(200).json({
    message: 'Feline Complaints Center is running',
    endpoints: {
      whatsapp: 'POST /whatsapp',
      health: 'GET /health'
    },
    instructions: 'Add this number to your WhatsApp and send a message to start!'
  });
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🐱 Feline Complaints Center running on port ${PORT}`);
  console.log(`Twilio WhatsApp Number: ${process.env.TWILIO_WHATSAPP_NUMBER}`);
  console.log(`Email will be sent from: ${process.env.SMTP_FROM || process.env.SMTP_USER}`);
});

module.exports = app;
