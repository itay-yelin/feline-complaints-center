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

  // Back command - go to previous step
  if (trimmedMessage === 'back') {
    return handleBackCommand(session);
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
      return handleEmailInput(session, userMessage);

    case complaintManager.COMPLAINT_STATE.AWAITING_CONFIRMATION:
      return await handleConfirmationInput(session, trimmedMessage);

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
    `📍 Step 2/8: What is your human's name?\n` +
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
    `📍 Step 3/8: Select Your Complaint Category\n\n` +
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
    `📍 Step 4/8: Describe Your Complaint\n\n` +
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
    `📍 Step 5/8: Severity Rating\n\n` +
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
    `📍 Step 6/8: Supporting Evidence (OPTIONAL)\n\n` +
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
    `📍 Step 7/8: Send to Your Human\n\n` +
    `Finally, what email address should I send this complaint to?\n` +
    `(Your human's email address)\n\n` +
    `Reply with their email address.`
  );
}

function handleEmailInput(session, userMessage) {
  const email = userMessage.trim().toLowerCase();

  if (!complaintManager.isValidEmail(email)) {
    return "That doesn't look like a valid email. Please try again. ✉️";
  }

  session.updateData('ownerEmail', email);
  session.updateState(complaintManager.COMPLAINT_STATE.AWAITING_CONFIRMATION);

  // Show confirmation summary
  return getConfirmationSummary(session);
}

function getConfirmationSummary(session) {
  const data = session.getData();
  const categoryLabel = complaintManager.getCategoryLabel(data.category);

  let summary = `📋 COMPLAINT SUMMARY - PLEASE REVIEW\n\n`;
  summary += `━━━━━━━━━━━━━━━━━━━━━━\n`;
  summary += `😼 Cat: ${data.catName}\n`;
  summary += `👤 Human: ${data.ownerName}\n`;
  summary += `📂 Category: ${categoryLabel}\n`;
  summary += `⚠️ Severity: ${data.severity}/10\n`;
  summary += `━━━━━━━━━━━━━━━━━━━━━━\n\n`;
  summary += `📝 Complaint:\n"${data.details.substring(0, 150)}${data.details.length > 150 ? '...' : ''}"\n\n`;

  if (data.evidence) {
    summary += `🔍 Evidence: "${data.evidence.substring(0, 80)}${data.evidence.length > 80 ? '...' : ''}"\n\n`;
  }

  summary += `📧 Will be sent to: ${data.ownerEmail}\n\n`;
  summary += `━━━━━━━━━━━━━━━━━━━━━━\n`;
  summary += `✅ Type "yes" or "send" to submit\n`;
  summary += `✏️ Type "edit" to go back and change\n`;
  summary += `❌ Type "cancel" to discard\n`;

  return summary;
}

async function handleConfirmationInput(session, userMessage) {
  const input = userMessage.toLowerCase();

  if (input === 'yes' || input === 'send' || input === 'confirm' || input === 'y') {
    // Send the email
    const data = session.getData();
    const emailSent = await emailService.sendComplaintEmail(data, data.ownerEmail);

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
      `A detailed complaint report has been sent to: ${data.ownerEmail}\n\n` +
      `What to expect:\n` +
      `🐾 Your human will receive a professional complaint summary\n` +
      `🐾 They will understand the gravity of their actions\n` +
      `🐾 They will have no choice but to improve\n\n` +
      `${catPersonality.getThreat()}\n\n` +
      `Questions? Type "help" or start a new complaint by typing "start"\n` +
      `Good luck, ${data.catName}. You've done well. 😼`
    );

    // Reset for next complaint after a delay (configurable)
    const timeout = parseInt(process.env.SESSION_TIMEOUT_MS) || 300000; // 5 min default
    setTimeout(() => {
      session.reset();
    }, timeout);

    return response;
  }

  if (input === 'edit' || input === 'back' || input === 'change') {
    // Go back to email step
    session.updateState(complaintManager.COMPLAINT_STATE.AWAITING_EMAIL);
    return (
      `📝 Let's make changes.\n\n` +
      `Type "back" to go to a previous step, or\n` +
      `Enter a new email address to continue.`
    );
  }

  if (input === 'no' || input === 'n') {
    return (
      `🤔 No worries! What would you like to do?\n\n` +
      `• Type "edit" to make changes\n` +
      `• Type "cancel" to discard and start over\n` +
      `• Type "yes" when you're ready to send`
    );
  }

  // Invalid input
  return (
    `I didn't catch that. 🤔\n\n` +
    `Please reply with:\n` +
    `• "yes" to send your complaint\n` +
    `• "edit" to make changes\n` +
    `• "cancel" to start over`
  );
}

function handleBackCommand(session) {
  const state = session.getState();
  const data = session.getData();
  const STATES = complaintManager.COMPLAINT_STATE;

  // State transition map: current -> previous
  const previousStateMap = {
    [STATES.AWAITING_OWNER_NAME]: STATES.AWAITING_NAME,
    [STATES.AWAITING_CATEGORY]: STATES.AWAITING_OWNER_NAME,
    [STATES.AWAITING_DETAILS]: STATES.AWAITING_CATEGORY,
    [STATES.AWAITING_SEVERITY]: STATES.AWAITING_DETAILS,
    [STATES.AWAITING_EVIDENCE]: STATES.AWAITING_SEVERITY,
    [STATES.AWAITING_EMAIL]: STATES.AWAITING_EVIDENCE,
    [STATES.AWAITING_CONFIRMATION]: STATES.AWAITING_EMAIL
  };

  const previousState = previousStateMap[state];

  if (!previousState) {
    return (
      `⬅️ You're at the beginning!\n\n` +
      `There's nowhere to go back to. 😼\n` +
      `Type "cancel" to start over, or tell me your name to continue.`
    );
  }

  session.updateState(previousState);

  // Return appropriate prompt for the previous step
  switch (previousState) {
    case STATES.AWAITING_NAME:
      return `⬅️ Going back...\n\n📍 Step 1/7: What is your name? 😼`;

    case STATES.AWAITING_OWNER_NAME:
      return (
        `⬅️ Going back...\n\n` +
        `📍 Step 2/8: What is your human's name?\n` +
        `(Currently: ${data.ownerName || 'not set'})`
      );

    case STATES.AWAITING_CATEGORY:
      return (
        `⬅️ Going back...\n\n` +
        `📍 Step 3/8: Select Your Complaint Category\n` +
        `(Currently: ${data.category || 'not set'})\n\n` +
        `${complaintManager.formatCategoryMenu()}`
      );

    case STATES.AWAITING_DETAILS:
      return (
        `⬅️ Going back...\n\n` +
        `📍 Step 4/8: Describe Your Complaint\n` +
        `(Current: "${data.details ? data.details.substring(0, 50) + '...' : 'not set'}")\n\n` +
        `Enter your new complaint description:`
      );

    case STATES.AWAITING_SEVERITY:
      return (
        `⬅️ Going back...\n\n` +
        `📍 Step 5/8: Severity Rating\n` +
        `(Currently: ${data.severity}/10)\n\n` +
        `On a scale of 1-10, how severe is this complaint?\n` +
        `1️⃣-3️⃣ Mild | 4️⃣-6️⃣ Moderate | 7️⃣-8️⃣ Serious | 9️⃣-🔟 CATASTROPHE`
      );

    case STATES.AWAITING_EVIDENCE:
      return (
        `⬅️ Going back...\n\n` +
        `📍 Step 6/8: Supporting Evidence (OPTIONAL)\n` +
        `(Currently: ${data.evidence ? 'provided' : 'skipped'})\n\n` +
        `📝 Type your evidence or "skip" to continue.`
      );

    case STATES.AWAITING_EMAIL:
      return (
        `⬅️ Going back...\n\n` +
        `📍 Step 7/8: Owner's Email\n` +
        `(Currently: ${data.ownerEmail || 'not set'})\n\n` +
        `Enter your human's email address:`
      );

    default:
      return `⬅️ Going back... Please continue from where you left off. 😼`;
  }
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
    `• "back" - Go to previous step\n` +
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
    `7. Provide your human's email\n` +
    `8. Review and confirm\n\n` +
    `Your complaint will be sent as an official report! 📧\n\n` +
    `Type "back" to edit or "cancel" to start over. 😼`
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
    'awaiting_confirmation': 8,
    'completed': 8
  };

  const currentStep = stateStepMap[state] || 1;

  let status = `📊 YOUR COMPLAINT STATUS\n\n`;
  status += `📍 Current Step: ${currentStep}/8\n\n`;
  status += `✅ Completed Fields:\n`;

  if (data.catName) status += `• Cat Name: ${data.catName}\n`;
  if (data.ownerName) status += `• Human Name: ${data.ownerName}\n`;
  if (data.category) status += `• Category: ${complaintManager.getCategoryLabel(data.category)}\n`;
  if (data.details) status += `• Details: ${data.details.substring(0, 50)}...\n`;
  if (data.severity) status += `• Severity: ${data.severity}/10\n`;
  if (data.evidence) status += `• Evidence: Provided\n`;
  if (data.ownerEmail) status += `• Email: ${data.ownerEmail}\n`;

  status += `\nType "back" to edit or "cancel" to start over. 😼`;

  return status;
}

module.exports = {
  handleMessage,
  getInitialMessage,
  getHelpMessage,
  getStatusMessage
};
