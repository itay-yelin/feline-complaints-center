// complaintManager.js - Manages complaint state and data collection

const complaints = new Map();

const COMPLAINT_CATEGORIES = [
  'food',
  'attention',
  'litter',
  'sleep',
  'toys',
  'names',
  'pets',
  'vet',
  'other'
];

const COMPLAINT_STATE = {
  START: 'start',
  AWAITING_NAME: 'awaiting_name',
  AWAITING_OWNER_NAME: 'awaiting_owner_name',
  AWAITING_CATEGORY: 'awaiting_category',
  AWAITING_DETAILS: 'awaiting_details',
  AWAITING_SEVERITY: 'awaiting_severity',
  AWAITING_EVIDENCE: 'awaiting_evidence',
  AWAITING_EMAIL: 'awaiting_email',
  AWAITING_CONFIRMATION: 'awaiting_confirmation',
  COMPLETED: 'completed'
};

class ComplaintSession {
  constructor(phoneNumber) {
    this.phoneNumber = phoneNumber;
    this.state = COMPLAINT_STATE.AWAITING_NAME;
    this.data = {
      catName: null,
      ownerName: null,
      category: null,
      details: null,
      severity: 5,
      evidence: null,
      ownerEmail: null,
      timestamp: new Date()
    };
  }

  updateState(newState) {
    this.state = newState;
  }

  updateData(field, value) {
    this.data[field] = value;
  }

  getData() {
    return this.data;
  }

  getState() {
    return this.state;
  }

  isComplete() {
    return (
      this.data.catName &&
      this.data.ownerName &&
      this.data.category &&
      this.data.details &&
      this.data.ownerEmail
    );
  }

  reset() {
    this.state = COMPLAINT_STATE.AWAITING_NAME;
    this.data = {
      catName: null,
      ownerName: null,
      category: null,
      details: null,
      severity: 5,
      evidence: null,
      ownerEmail: null,
      timestamp: new Date()
    };
  }
}

function getOrCreateSession(phoneNumber) {
  if (!complaints.has(phoneNumber)) {
    complaints.set(phoneNumber, new ComplaintSession(phoneNumber));
  }
  return complaints.get(phoneNumber);
}

function getSession(phoneNumber) {
  return complaints.get(phoneNumber);
}

function deleteSession(phoneNumber) {
  complaints.delete(phoneNumber);
}

function formatCategoryMenu() {
  return (
    "Please select a complaint category:\n\n" +
    "1️⃣ Food/Feeding (reply '1' or 'food')\n" +
    "2️⃣ Attention/Affection (reply '2' or 'attention')\n" +
    "3️⃣ Litter Box (reply '3' or 'litter')\n" +
    "4️⃣ Sleep/Nap Zone (reply '4' or 'sleep')\n" +
    "5️⃣ Toys/Entertainment (reply '5' or 'toys')\n" +
    "6️⃣ Pet Names (reply '6' or 'names')\n" +
    "7️⃣ Pet Invasions (reply '7' or 'pets')\n" +
    "8️⃣ Vet Betrayal (reply '8' or 'vet')\n" +
    "9️⃣ Other (reply '9' or 'other')\n\n" +
    "Reply with NUMBER or CATEGORY NAME"
  );
}

function parseCategory(input) {
  const categoryMap = {
    '1': 'food', 'food': 'food',
    '2': 'attention', 'attention': 'attention',
    '3': 'litter', 'litter': 'litter',
    '4': 'sleep', 'sleep': 'sleep',
    '5': 'toys', 'toys': 'toys',
    '6': 'names', 'names': 'names',
    '7': 'pets', 'pets': 'pets',
    '8': 'vet', 'vet': 'vet',
    '9': 'other', 'other': 'other'
  };
  return categoryMap[input.trim().toLowerCase()];
}

function parseSeverity(input) {
  const severity = parseInt(input.trim());
  if (severity >= 1 && severity <= 10) {
    return severity;
  }
  return null;
}

function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

function getSeverityLabel(severity) {
  if (severity <= 3) return 'low';
  if (severity <= 6) return 'medium';
  if (severity <= 8) return 'high';
  return 'critical';
}

function getCategoryLabel(category) {
  const labels = {
    food: '🍗 Food/Feeding',
    attention: '❤️ Attention/Affection',
    litter: '🚽 Litter Box',
    sleep: '😴 Sleep/Nap Zone',
    toys: '🎾 Toys/Entertainment',
    names: '📛 Pet Names',
    pets: '🐕 Pet Invasions',
    vet: '💉 Vet Betrayal',
    other: '❓ Other'
  };
  return labels[category] || category;
}

module.exports = {
  getOrCreateSession,
  getSession,
  deleteSession,
  formatCategoryMenu,
  parseCategory,
  parseSeverity,
  isValidEmail,
  getSeverityLabel,
  getCategoryLabel,
  COMPLAINT_STATE,
  COMPLAINT_CATEGORIES
};
