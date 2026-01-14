// bot.js - Main bot conversation logic

const catPersonality = require('./catPersonality');
const complaintManager = require('./complaintManager');
const emailService = require('./emailService');

async function handleMessage(phoneNumber, userMessage) {
  const session = complaintManager.getOrCreateSession(phoneNumber);
  const state = session.getState();
  const trimmedMessage = userMessage.trim().toLowerCase();

  // Global commands - available at any step
  if (trimmedMessage === 'help') {
    return getHelpMessage();
  }

  if (trimmedMessage === 'cancel' || trimmedMessage === 'restart') {
    session.reset();
    return (
      `🚫 Complaint cancelled.\n\n` +
      `${catPersonality.getGreeting()}\n\n` +
      `Ready to start fresh? Just tell me your name to begin a new complaint. 😼`
    );
  }

  if (trimmedMessage === 'status') {
    return getStatusMessage(session);
  }

  let response = '';

  switch (state) {
    case complaintManager.COMPLAINT_STATE.AWAITING_NAME:
      return handleCatNameInput(session, userMessage);

    case complaintManager.COMPLAINT_STATE.AWAITING_OWNER_NAME:
      return handleOwnerNameInput(session, userMessage);

    case complaintManager.COMPLAINT_STATE.AWAITING_CATEGORY:
      return handleCategoryInput(session, trimmedMessage);

    case complaintManager.COMPLAINT_STATE.AWAITING_DETAILS:
      return handleDetailsInput(session, userMessage);

    case complaintManager.COMPLAINT_STATE.AWAITING_SEVERITY:
      return handleSeverityInput(session, trimmedMessage);

    case complaintManager.COMPLAINT_STATE.AWAITING_EVIDENCE:
      return handleEvidenceInput(session, userMessage);

    case complaintManager.COMPLAINT_STATE.AWAITING_EMAIL:
      return await handleEmailInput(session, trimmedMessage);

    default:
      return "🤔 Something went wrong. Let me reset... Type 'start' to begin a new complaint.";
  }
}

function handleCatNameInput(session, userMessage) {
  if (userMessage.trim().length === 0) {
    return "Your name, please? Even mysterious cats need identification. 😼";
  }

  const catName = userMessage.trim();
  session.updateData('catName', catName);
  session.updateState(complaintManager.COMPLAINT_STATE.AWAITING_OWNER_NAME);

  return (
    `Nice to meet you, ${catName}! 😼\n\n` +
    `📍 Step 2/7: What is your human's name?\n` +
    `(The one I'll be sending this complaint to)\n\n` +
    `Reply with their name.`
  );
}

function handleOwnerNameInput(session, userMessage) {
  if (userMessage.trim().length === 0) {
    return "I need your human's name to proceed. What do they go by? 🤔";
  }

  const ownerName = userMessage.trim();
  session.updateData('ownerName', ownerName);
  session.updateState(complaintManager.COMPLAINT_STATE.AWAITING_CATEGORY);

  return (
    `${catPersonality.getGreeting()}\n\n` +
    `So, ${ownerName}... has some explaining to do. 😤\n\n` +
    `📍 Step 3/7: Select Your Complaint Category\n\n` +
    `${complaintManager.formatCategoryMenu()}`
  );
}

function handleCategoryInput(session, userMessage) {
  const category = complaintManager.parseCategory(userMessage);

  if (!category) {
    return `${catPersonality.getErrorMessage()}\n\n${complaintManager.formatCategoryMenu()}`;
  }

  session.updateData('category', category);
  session.updateState(complaintManager.COMPLAINT_STATE.AWAITING_DETAILS);

  return (
    `${catPersonality.getCategoryResponse(category)}\n\n` +
    `${catPersonality.getEmpathy()}\n\n` +
    `📍 Step 4/7: Describe Your Complaint\n\n` +
    `Now, please describe your complaint in detail. Be specific! What exactly is your human doing wrong?\n\n` +
    `(Send your full complaint description)`
  );
}

function handleDetailsInput(session, userMessage) {
  if (userMessage.trim().length < 50) {
    return (
      `I need more details! 📝\n\n` +
      `Tell me:\n` +
      `• When does this happen?\n` +
      `• How often?\n` +
      `• What specifically bothers you?\n\n` +
      `(At least 50 characters please - give me the juicy details!)`
    );
  }

  const details = userMessage.trim();
  session.updateData('details', details);
  session.updateState(complaintManager.COMPLAINT_STATE.AWAITING_SEVERITY);

  return (
    `Absolutely terrible. I'm taking notes. 📋\n\n` +
    `📍 Step 5/7: Severity Rating\n\n` +
    `On a scale of 1-10, how severe is this complaint?\n` +
    `1️⃣-3️⃣ Mild | 4️⃣-6️⃣ Moderate | 7️⃣-8️⃣ Serious | 9️⃣-🔟 CATASTROPHE\n\n` +
    `Reply with a number between 1 and 10.`
  );
}

function handleSeverityInput(session, userMessage) {
  const severity = complaintManager.parseSeverity(userMessage);

  if (severity === null) {
    return "I need a number between 1 and 10. Please try again. 🤔";
  }

  session.updateData('severity', severity);
  const severityLabel = complaintManager.getSeverityLabel(severity);
  session.updateState(complaintManager.COMPLAINT_STATE.AWAITING_EVIDENCE);

  return (
    `${catPersonality.getSeverityDescription(severityLabel)}\n\n` +
    `Severity Level: ${severity}/10 - Noted! 📊\n\n` +
    `📍 Step 6/7: Supporting Evidence (OPTIONAL)\n\n` +
    `➕ Do you have evidence or supporting details?\n` +
    `(Timestamps, specific incidents, proof of suffering)\n\n` +
    `📝 Type your evidence or\n` +
    `⏭️ Reply "skip" to move forward.`
  );
}

function handleEvidenceInput(session, userMessage) {
  if (userMessage.toLowerCase() !== 'skip') {
    if (userMessage.trim().length > 0) {
      session.updateData('evidence', userMessage.trim());
    }
  }

  session.updateState(complaintManager.COMPLAINT_STATE.AWAITING_EMAIL);

  return (
    `${catPersonality.getValidation()}\n\n` +
    `📍 Step 7/7: Send to Your Human\n\n` +
    `Finally, what email address should I send this complaint to?\n` +
    `(Your human's email address)\n\n` +
    `Reply with their email address.`
  );
}

async function handleEmailInput(session, userMessage) {
  const email = userMessage.trim().toLowerCase();

  if (!complaintManager.isValidEmail(email)) {
    return "That doesn't look like a valid email. Please try again. ✉️";
  }

  session.updateData('ownerEmail', email);
  const complaintData = session.getData();

  // Send the email
  const emailSent = await emailService.sendComplaintEmail(complaintData, email);

  if (!emailSent) {
    return (
      `⚠️ Oops! There was an error sending your complaint email.\n\n` +
      `But don't worry, we received your complaint and have documented it.\n` +
      `Please try again later or contact support.\n\n` +
      `${catPersonality.getThreat()}`
    );
  }

  session.updateState(complaintManager.COMPLAINT_STATE.COMPLETED);

  const response = (
    `✅ YOUR COMPLAINT HAS BEEN OFFICIALLY FILED! 📧\n\n` +
    `${catPersonality.getClosing()}\n\n` +
    `A detailed complaint report has been sent to: ${email}\n\n` +
    `What to expect:\n` +
    `🐾 Your human will receive a professional complaint summary\n` +
    `🐾 They will understand the gravity of their actions\n` +
    `🐾 They will have no choice but to improve\n\n` +
    `${catPersonality.getThreat()}\n\n` +
    `Questions? Type "help" or start a new complaint by typing "start"\n` +
    `Good luck, ${complaintData.catName}. You've done well. 😼`
  );

  // Reset for next complaint after a delay
  setTimeout(() => {
    session.reset();
  }, 30000); // Reset after 30 seconds

  return response;
}

function getInitialMessage() {
  return (
    `${catPersonality.getGreeting()}\n\n` +
    `Welcome to the Feline Complaints Center 🐱\n` +
    `I'm here to document your grievances and ensure your human knows EXACTLY how you feel.\n\n` +
    `Let's begin. What is your name? 😼`
  );
}

function getHelpMessage() {
  return (
    `🐱 FELINE COMPLAINTS CENTER - HELP\n\n` +
    `📋 Available Commands:\n` +
    `• "start" - Begin a new complaint\n` +
    `• "cancel" - Cancel current complaint\n` +
    `• "restart" - Start over from the beginning\n` +
    `• "status" - See your current progress\n` +
    `• "help" - Show this message\n\n` +
    `📍 How It Works:\n` +
    `1. Tell us your name\n` +
    `2. Tell us your human's name\n` +
    `3. Select a complaint category\n` +
    `4. Describe your grievance\n` +
    `5. Rate the severity (1-10)\n` +
    `6. Add evidence (optional)\n` +
    `7. Provide your human's email\n\n` +
    `Your complaint will be sent as an official report! 📧\n\n` +
    `Type "cancel" at any time to start over. 😼`
  );
}

function getStatusMessage(session) {
  const data = session.getData();
  const state = session.getState();

  const stateStepMap = {
    'awaiting_name': 1,
    'awaiting_owner_name': 2,
    'awaiting_category': 3,
    'awaiting_details': 4,
    'awaiting_severity': 5,
    'awaiting_evidence': 6,
    'awaiting_email': 7,
    'completed': 7
  };

  const currentStep = stateStepMap[state] || 1;

  let status = `📊 YOUR COMPLAINT STATUS\n\n`;
  status += `📍 Current Step: ${currentStep}/7\n\n`;
  status += `✅ Completed Fields:\n`;

  if (data.catName) status += `• Cat Name: ${data.catName}\n`;
  if (data.ownerName) status += `• Human Name: ${data.ownerName}\n`;
  if (data.category) status += `• Category: ${data.category}\n`;
  if (data.details) status += `• Details: ${data.details.substring(0, 50)}...\n`;
  if (data.severity) status += `• Severity: ${data.severity}/10\n`;
  if (data.evidence) status += `• Evidence: Provided\n`;
  if (data.ownerEmail) status += `• Email: ${data.ownerEmail}\n`;

  status += `\nType "cancel" to start over or continue where you left off. 😼`;

  return status;
}

module.exports = {
  handleMessage,
  getInitialMessage,
  getHelpMessage,
  getStatusMessage
};
