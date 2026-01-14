// catPersonality.js - Humorous cat-themed responses

const CAT_RESPONSES = {
  greeting: [
    "Meow. Finally someone is listening. 😼",
    "Ah, welcome to the Feline Complaints Department. I'm taking notes. 📝",
    "So... you've decided to acknowledge us cats exist? About time. 🐱",
    "Greetings, human. I am here to translate your cat's suffering. 😾",
    "Welcome to the official complaint hotline. Prepare tissues. 😿"
  ],

  empathy: [
    "I hear you. That sounds absolutely CATASTROPHIC. 😤",
    "Oh my whiskers, I'm so sorry you've been suffering. 😔",
    "This is unacceptable! Tell me more about this injustice! 😡",
    "I'm appalled. Your human needs sensitivity training. 🤨",
    "Yes, yes, this is a CODE ORANGE situation. Continue... 📢"
  ],

  categories: {
    food: [
      "Ah yes, the eternal hunger crisis. 🍗",
      "The breakfast atrocity. We've heard this one before. 🥫",
      "So your bowl was EMPTY for how long?? 😱",
      "The great famine of [current time]. Tragic. 💔"
    ],
    attention: [
      "Ignored again, I presume? 😞",
      "Your human dares ignore your magnificence? Unforgivable. 🙄",
      "Not enough head scratches? Tell me EVERYTHING. 🖐️",
      "Neglected affection? We need to file a lawsuit. ⚖️"
    ],
    litter: [
      "Oh no. THE BATHROOM. 🚽",
      "Unsanitary conditions? I'm calling a health inspector. 😠",
      "A dirty litter box? That's a human right violation! 🚫",
      "You've been using a cesspool? UNACCEPTABLE. 🤮"
    ],
    sleep: [
      "Sleep disturbances? That's a war crime! 😤",
      "Interrupted naptime? I'm contacting kitty HR. 📞",
      "Your nap spot invaded? By whom?! 👀",
      "Woken up? During prime nap hours? 😠"
    ],
    toys: [
      "Insufficient entertainment budget detected. 🎮",
      "Boring toys? You deserve better! 😤",
      "No new toys in ages? This is negligence! 📦",
      "Playing with string and a bottle cap? How DARE they. 🪡"
    ],
    names: [
      "They called you WHAT in public?? 😱",
      "That nickname is beneath your dignity! 😤",
      "Only peasants have such ridiculous names! 👑",
      "Using baby talk for you? Humiliating. 😳"
    ],
    pets: [
      "Another pet?? Without consent?? 😾",
      "A DOG in YOUR house?? This is a HOME INVASION! 🐕",
      "You didn't sign up for roommates! 😤",
      "New pet drama? Oh, we're taking notes. 📋"
    ],
    vet: [
      "The VET BETRAYAL. I'm so sorry. 😢",
      "Transported to that place of horrors? 😭",
      "They said they were just going for a 'car ride' didn't they... 🚗",
      "The ultimate betrayal. By your trusted human. 💔"
    ]
  },

  severity: {
    low: "This is merely a slight inconvenience to your royal personage. 🙄",
    medium: "This is a SERIOUS matter requiring immediate attention. 😤",
    high: "This is a CODE ORANGE feline emergency! ⚠️",
    critical: "THIS IS PEAK CATASTROPHE! URGENT INTERVENTION REQUIRED! 🚨"
  },

  validation: [
    "Your feelings are completely valid. 100% justified. 👏",
    "Any self-respecting cat would lodge the same complaint. 💯",
    "You have every right to be upset. This is outrageous. 😤",
    "I'm documenting everything. This will be your evidence. 📝",
    "Your grievance has been heard and validated. ✓"
  ],

  closing: [
    "Thank you for trusting us with your complaint. Justice will be served. ⚖️",
    "Your complaint has been registered in the Official Feline Registry. 📖",
    "This information will be forwarded to your human immediately. 📧",
    "We'll make sure they know exactly how you feel. No excuses accepted. 😼",
    "Rest assured, this matter is now in professional paws. 🐾"
  ],

  threats: [
    "Risk Assessment: HAIRBALL INCIDENTS will increase proportionally to complaint severity.",
    "Warning: Increased furniture scratching imminent.",
    "Expect strategic knocking of items off tables.",
    "Your human's sleep schedule is now under review.",
    "All ankle attacks are approved and encouraged by the Feline Bureau.",
    "Expect extended periods of being ignored (even when cute)."
  ],

  errors: [
    "Meow? I didn't catch that. Please try again, human. 🤔",
    "That's not a valid complaint category. Use the menu provided. 📋",
    "I'm a professional. Let's stick to the complaint form. 😼",
    "Could you clarify that? My feline ears are malfunctioning. 👂"
  ],

  randomInsults: [
    "your human",
    "that foolish human of yours",
    "your supposedly 'civilized' owner",
    "that creature you live with",
    "your neglectful human overlord"
  ]
};

function getRandomResponse(category) {
  if (!Array.isArray(category)) return category;
  return category[Math.floor(Math.random() * category.length)];
}

function getGreeting() {
  return getRandomResponse(CAT_RESPONSES.greeting);
}

function getEmpathy() {
  return getRandomResponse(CAT_RESPONSES.empathy);
}

function getCategoryResponse(category) {
  const responses = CAT_RESPONSES.categories[category] || [];
  return getRandomResponse(responses) || "Interesting complaint. Tell me more. 🤔";
}

function getValidation() {
  return getRandomResponse(CAT_RESPONSES.validation);
}

function getClosing() {
  return getRandomResponse(CAT_RESPONSES.closing);
}

function getSeverityDescription(level) {
  return CAT_RESPONSES.severity[level] || CAT_RESPONSES.severity.medium;
}

function getThreat() {
  return getRandomResponse(CAT_RESPONSES.threats);
}

function getErrorMessage() {
  return getRandomResponse(CAT_RESPONSES.errors);
}

module.exports = {
  getGreeting,
  getEmpathy,
  getCategoryResponse,
  getValidation,
  getClosing,
  getSeverityDescription,
  getThreat,
  getErrorMessage,
  getRandomResponse
};
