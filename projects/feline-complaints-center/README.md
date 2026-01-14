# Feline Complaints Center - WhatsApp Bot

A humorous WhatsApp chatbot that lets cats lodge formal complaints against their owners. The bot engages in witty conversation, collects complaint details, and sends a hilarious yet professional complaint email to the owner.

## 🐱 Features

- **WhatsApp Integration**: Seamless messaging via Twilio
- **Interactive Bot**: Multi-step conversation flow with cat personality
- **Progress Tracking**: Clear step indicators (Step 1/7, Step 2/7, etc.)
- **Flexible Input**: Category selection by number (1-9) OR text (food, attention, litter, etc.)
- **Humor**: Sarcastic, dramatic responses that validate cat grievances
- **Complaint Categories**: Food, attention, litter, sleep, toys, names, pets, vet, and more
- **Email Reports**: Generates beautifully formatted HTML complaint emails
- **Severity Levels**: Complaints rated 1-10 with escalating consequences
- **Evidence Collection**: Optional supporting details with clear skip option
- **Improved Validation**: Ensures quality data collection (minimum 50 chars for details)

## 📋 Complaint Categories

1. **Food/Feeding Issues** - Empty bowls, wrong food, feeding times
2. **Attention/Affection Neglect** - Not enough petting and cuddles
3. **Litter Box Conditions** - Unsanitary bathroom situations
4. **Sleep/Nap Zone Disturbances** - Interrupted naps (cardinal sin)
5. **Toy/Entertainment Shortage** - Boring or insufficient playthings
6. **Unacceptable Pet Names** - Humiliating nicknames in public
7. **Unauthorized Pet Invasions** - New pets in the house (dogs included)
8. **Vet Visit Betrayal** - The ultimate trust violation
9. **Other** - Miscellaneous grievances

## 🚀 Quick Start

### Prerequisites
- Node.js 14+
- npm or yarn
- Twilio Account (free trial available)
- SMTP Server (Gmail, SendGrid, etc.)

### Installation

1. Clone/navigate to the project:
```bash
cd feline-complaints-center
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

4. Edit `.env` with your credentials:
```env
# Twilio (get from https://console.twilio.com/)
TWILIO_ACCOUNT_SID=your_account_sid
TWILIO_AUTH_TOKEN=your_auth_token
TWILIO_WHATSAPP_NUMBER=whatsapp:+1234567890

# Email (Gmail example)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password  # Use Gmail App Password, not your regular password

# Server
PORT=3000
```

### Running the Bot

**Development Mode** (with auto-reload):
```bash
npm run dev
```

**Production Mode**:
```bash
npm start
```

The bot will start on `http://localhost:3000`

## 📱 Using the Bot

### First Time Setup

1. Get a Twilio WhatsApp Business Account:
   - Go to https://www.twilio.com/whatsapp
   - Follow the setup wizard
   - Get your WhatsApp number

2. Connect your number to receive messages:
   - Add your Twilio WhatsApp number to your phone's contacts
   - Send any message to start

3. Set up webhook:
   - In Twilio Console, go to WhatsApp Senders
   - Set Webhook URL to: `https://your-domain.com/whatsapp`
   - Method: POST

### Sending Your First Complaint

```
Cat: "Start"
Bot: "Meow. Finally someone is listening... What is your name?"
Cat: "Whiskers"
Bot: "Nice to meet you, Whiskers! 😼\n📍 Step 2/7: What is your human's name?"
Cat: "John"
Bot: "🎯 Step 3/7: Select Your Complaint Category... [shows menu with numbers OR text options]"
Cat: "food"  (or "1" - both work!)
Bot: "🎯 Step 4/7: Describe Your Complaint... Tell me your grievances"
Cat: "John only feeds me twice a day when I should get food whenever I want!"
Bot: "🎯 Step 5/7: Severity Rating... (1-10 scale)"
Cat: "9"
Bot: "🎯 Step 6/7: Supporting Evidence (OPTIONAL)... skip or provide details"
Cat: "skip"
Bot: "🎯 Step 7/7: Send to Your Human... Email address?"
[Process continues]
Bot: "✅ Your complaint has been officially filed!"
Email sent to John with hilarious complaint report
```

## 🏗️ Project Structure

```
feline-complaints-center/
├── server.js              # Main Express server + Twilio webhooks
├── bot.js                 # Conversation logic and state management
├── catPersonality.js      # Humorous responses and personality
├── complaintManager.js    # Complaint data and state tracking
├── emailService.js        # Email generation and sending
├── package.json           # Dependencies
├── .env.example           # Environment variables template
├── PRD.md                 # Product Requirements Document
└── README.md              # This file
```

## 🔧 Configuration

### Twilio Setup

1. **Get Account SID & Auth Token**:
   - Log in to Twilio Console
   - Copy Account SID and Auth Token from dashboard

2. **Get WhatsApp Number**:
   - Register WhatsApp Business Account
   - Verify your business number
   - Copy the number

3. **Configure Webhook**:
   - In Twilio Console → Messaging → WhatsApp Senders
   - Find your number and click Edit
   - Set "When a message comes in" webhook to your app URL
   - Make sure URL ends with `/whatsapp`

### Email Setup (Gmail Example)

1. **Enable 2-Factor Authentication** on your Google Account
2. **Generate App Password**:
   - Go to https://myaccount.google.com/apppasswords
   - Select Mail and Windows Computer
   - Copy the generated 16-character password
   - Use this in `.env` as `SMTP_PASS`

### Deployment Options

**Heroku**:
```bash
heroku create your-app-name
git push heroku main
heroku config:set TWILIO_ACCOUNT_SID=xxx
heroku config:set TWILIO_AUTH_TOKEN=xxx
# ... set other env vars
```

**Railway/Render/Replit**: Similar process - set environment variables in dashboard

**Self-Hosted**: Use ngrok for local testing:
```bash
ngrok http 3000
# Use the ngrok URL as your webhook
```

## 😼 Bot Personality

The bot maintains a humorous persona:
- **Dramatic**: Treats all complaints as catastrophic
- **Validating**: Always sides with the cat
- **Professional**: Structured complaint process despite humor
- **Sarcastic**: Witty comments about owner behavior
- **Supportive**: Genuine empathy for feline grievances

## 📧 Email Report Features

Generated emails include:
- **Professional Header**: "OFFICIAL FELINE COMPLAINT REPORT"
- **Severity Badge**: 1-10 scale with escalating urgency
- **Complaint Details**: Full context and evidence
- **Threat Assessment**: Humorous consequences for non-compliance
- **Beautiful HTML**: Styled with gradients, icons, and cat emojis
- **Evidence Section**: Optional supporting documentation

## 🐾 Example Email Sections

```
Severity: 9/10 - EMERGENCY
Category: Food & Feeding Issues

Complaint: "I haven't eaten in 8 hours! My bowl was empty 
and my human just smiled and took a picture instead of 
refilling it immediately!"

Evidence: "This happens every morning at 6 AM. The bowl 
sits empty for 15-30 minutes."

Threat Level: Risk of hairball incidents on your pillow, 
increased furniture scratching, and 3 AM yowling sessions.
```

## 🛠️ Troubleshooting

### Messages Not Received
- Check Twilio webhook URL is correct and accessible
- Verify TWILIO_WHATSAPP_NUMBER format is `whatsapp:+1234567890`
- Check Twilio logs in dashboard

### Emails Not Sending
- Verify SMTP credentials are correct
- Check email app password (not your regular password)
- Try Gmail with App Password (more reliable)
- Check spam/promotions folder on recipient

### Bot Not Responding
- Check server is running: `curl http://localhost:3000/health`
- Verify all env variables are set
- Check console logs for errors
- Ensure Twilio credentials are correct

## 🎯 Future Enhancements

- [ ] Complaint history tracking
- [ ] Multi-language support (Spanish hisses, Italian meows)
- [ ] Dashboard for owners to view complaints
- [ ] Complaint voting system
- [ ] Integration with pet insurance
- [ ] Custom templates for different cat types
- [ ] Group complaints (multiple cats reporting same owner)
- [ ] Reward system for well-behaved owners

## 📝 Notes

- This project is for entertainment purposes
- All responses are in good humor
- No data is stored permanently (can be added with database)
- Cats and owners both deserve love and care ❤️

## 🐱 Special Thanks

To all the cats in the world dealing with:
- Empty food bowls
- Inconsistent schedules
- Lack of attention
- Dirty litter boxes
- Insufficient entertainment
- Embarrassing nicknames
- Uninvited roommates
- Vet visit betrayals

Your complaints are heard. Your humanity is recognized. Now they have no excuse.

---

**Meow. Now go pet your cat.** 😼
