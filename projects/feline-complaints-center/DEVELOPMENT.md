# Feline Complaints Center - Development Guide

## 📋 Architecture Overview

### Component Structure

```
┌─────────────────────────────────────────────┐
│         WhatsApp User (Cat)                 │
└────────────────┬────────────────────────────┘
                 │ Message via WhatsApp
                 ▼
┌─────────────────────────────────────────────┐
│         Twilio WhatsApp API                 │
└────────────────┬────────────────────────────┘
                 │ Webhook POST
                 ▼
┌─────────────────────────────────────────────┐
│       Express Server (server.js)            │
└────────────────┬────────────────────────────┘
                 │
        ┌────────┴────────┐
        │                 │
        ▼                 ▼
┌────────────────┐  ┌──────────────────┐
│  bot.js        │  │complaintManager.js
│ (Conversation  │  │ (State & Data)
│  Logic)        │  │
└────────┬───────┘  └──────────────────┘
         │
    ┌────┴────┐
    ▼         ▼
┌────────────────────┐  ┌─────────────────┐
│ catPersonality.js  │  │emailService.js  │
│ (Funny Responses)  │  │ (Send Reports)  │
└────────────────────┘  └────────┬────────┘
                                 │
                        ┌────────┴────────┐
                        ▼                 ▼
                    ┌─────────┐      ┌──────────┐
                    │ Nodemailer    │ SMTP
                    │ (Email lib)   │ (Server)
                    └─────────┘     └──────────┘
                                         │
                                         ▼
                                    ┌─────────────┐
                                    │ Owner Email │
                                    └─────────────┘
```

## 📁 File Descriptions

### `server.js` - Main Server
- Initializes Express app
- Sets up Twilio webhook at `/whatsapp`
- Handles incoming messages and sends responses
- Manages message history for state tracking

**Key Functions**:
- `POST /whatsapp` - Handles incoming WhatsApp messages
- `sendWhatsAppMessage()` - Sends replies via Twilio
- `GET /health` - Health check endpoint
- `GET /test` - Testing endpoint

### `bot.js` - Conversation Logic
- Manages the complete conversation flow
- Routes messages to appropriate handlers based on state
- Coordinates between complaint collection and email sending

**Key Functions**:
- `handleMessage()` - Main router for all messages
- `getInitialMessage()` - Greeting message
- `handleCatNameInput()` - Collects cat name
- `handleOwnerNameInput()` - Collects owner name
- `handleCategoryInput()` - Processes category selection
- `handleDetailsInput()` - Collects complaint description
- `handleSeverityInput()` - Gets severity rating
- `handleEvidenceInput()` - Optional evidence
- `handleEmailInput()` - Sends final email

### `complaintManager.js` - State Management
- Maintains complaint session state for each user
- Handles data validation and parsing
- Provides category mapping and menu formatting

**Key Classes**:
- `ComplaintSession` - Tracks one user's complaint progress

**Key Functions**:
- `getOrCreateSession()` - Get or initialize session
- `parseCategory()` - Convert menu input to category
- `parseSeverity()` - Validate severity rating
- `isValidEmail()` - Validate email addresses
- `getSeverityLabel()` - Map number to label

### `catPersonality.js` - Humorous Responses
- Provides all the funny lines
- Organized by response type
- Easy to customize humor level

**Response Types**:
- Greetings
- Empathy statements
- Category-specific responses
- Severity descriptions
- Threats and warnings
- Error messages

**Functions**:
- `getGreeting()` - Random greeting
- `getEmpathy()` - Random empathetic response
- `getCategoryResponse()` - Category-specific reaction
- `getThreat()` - Humorous threat
- `getRandomResponse()` - Generic randomizer

### `emailService.js` - Email Generation & Sending
- Generates beautiful HTML complaint reports
- Sends emails via Nodemailer SMTP
- Creates professional yet humorous email templates

**Key Functions**:
- `initializeTransporter()` - Set up SMTP connection
- `sendComplaintEmail()` - Send complaint to owner
- `generateComplaintHTML()` - Create email HTML

## 🔄 Message Flow Example

```
1. Cat sends "Hi" to Twilio WhatsApp number
   ↓
2. Twilio webhooks POST /whatsapp with message body
   ↓
3. server.js receives request
   ↓
4. bot.js processes via handleMessage()
   ↓
5. complaintManager checks current state → AWAITING_NAME
   ↓
6. handleCatNameInput() collects name
   ↓
7. Session state advances to AWAITING_OWNER_NAME
   ↓
8. sendWhatsAppMessage() sends response
   ↓
9. Cat receives reply on WhatsApp
   ↓
10. Cycle repeats for each input until completion
```

## 🧪 Testing Locally

### Using ngrok for Webhooks

```bash
# Install ngrok (one time)
npm install -g ngrok

# Terminal 1: Start bot server
npm run dev

# Terminal 2: Start ngrok tunnel
ngrok http 3000

# Copy ngrok URL (e.g., https://abc123.ngrok.io)
# Set in Twilio: https://abc123.ngrok.io/whatsapp
```

### Manual Testing with Postman

```
POST http://localhost:3000/whatsapp

Body (form-data):
- From: whatsapp:+1234567890
- Body: Hello
- MessageSid: test123

Response: 200 OK
```

## 🛠️ Customization Guide

### Add New Complaint Category

1. In `complaintManager.js`:
```javascript
const COMPLAINT_CATEGORIES = [
  'food',
  'attention',
  // ... add your category
  'custom_category'
];
```

2. In `complaintManager.js` `parseCategory()`:
```javascript
'10': 'custom_category'
```

3. In `catPersonality.js`:
```javascript
custom_category: [
  "Your custom sarcastic response 😼",
  "Another funny response 🐱",
]
```

4. Update menu in `formatCategoryMenu()`:
```javascript
return "...1️⃣ Food...\n🔟 Your Category\n..."
```

### Customize Bot Personality

All responses are in `catPersonality.js`. Modify any of these:
- `greeting` - Change greeting tone
- `empathy` - Change empathy messages
- `threats` - Modify threat descriptions
- `categories` - Add/modify reactions

Example:
```javascript
greeting: [
  "Meow? MEOW! (Translation: Help, I'm drowning in boredom)",
  // Add more lines
]
```

### Change Email Template

Modify `generateComplaintHTML()` in `emailService.js`:
- Change colors: Update hex values in `<style>`
- Modify layout: Adjust HTML structure
- Edit text: Change template strings

## 📊 Data Flow

### Session State Diagram

```
START
  ↓
AWAITING_NAME (Ask for cat name)
  ↓
AWAITING_OWNER_NAME (Ask for human name)
  ↓
AWAITING_CATEGORY (Select from menu)
  ↓
AWAITING_DETAILS (Type complaint)
  ↓
AWAITING_SEVERITY (Rate 1-10)
  ↓
AWAITING_EVIDENCE (Optional supporting info)
  ↓
AWAITING_EMAIL (Provide owner email)
  ↓
COMPLETED (Send email & reset)
```

### Data Structure

```javascript
ComplaintSession {
  phoneNumber: "+1234567890",
  state: "current_state",
  data: {
    catName: "Whiskers",
    ownerName: "John",
    category: "food",
    details: "Empty bowl for hours",
    severity: 8,
    evidence: "Happens every day",
    ownerEmail: "john@example.com",
    timestamp: Date
  }
}
```

## 🚀 Deployment Checklist

- [ ] All env variables set
- [ ] Twilio credentials verified
- [ ] SMTP credentials working
- [ ] Webhook URL configured in Twilio
- [ ] Node.js dependencies installed
- [ ] Server starting without errors
- [ ] Incoming messages trigger logs
- [ ] Test message receives response
- [ ] Email sending works
- [ ] Email formatting looks good

## 📝 Code Style & Conventions

- **Naming**: camelCase for functions, PascalCase for classes
- **Comments**: JSDoc style for complex functions
- **Error Handling**: Try-catch for async operations
- **Logging**: Console.log for debugging (add Winston later)
- **Async**: Use async/await pattern

## 🔐 Security Considerations

Current implementation:
- ✅ Environment variables for secrets
- ✅ Email validation before sending
- ⚠️ No database = no permanent PII storage
- ⚠️ No rate limiting (add for production)
- ⚠️ No request validation (add for production)

**For Production**:
1. Add rate limiting (express-rate-limit)
2. Add request validation (joi/yup)
3. Add database with encryption
4. Add authentication/authorization
5. Use HTTPS only
6. Add CORS if needed
7. Add logging system (Winston/Morgan)

## 🐛 Debugging Tips

1. **Check Twilio Logs**: Console.twilio.com → Messaging → Logs
2. **Test Locally**: Use ngrok for webhook testing
3. **Enable Verbose Logging**: Add console.logs everywhere
4. **Test Email**: Send test email from mail function
5. **Check .env**: Print env vars (securely) to verify loading

## 📦 Dependencies Explained

- **express**: Web server framework
- **twilio**: Twilio SDK for WhatsApp
- **dotenv**: Environment variable management
- **nodemailer**: Email sending library
- **body-parser**: Parse request bodies
- **nodemon**: Auto-restart during development

## 🎓 Learning Resources

- Twilio Docs: https://www.twilio.com/docs/whatsapp/api
- Express Guide: https://expressjs.com/
- Nodemailer: https://nodemailer.com/
- Node.js Best Practices: https://nodejs.org/en/docs/
