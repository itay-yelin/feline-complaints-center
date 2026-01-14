# Feline Complaints Center - Setup Instructions

## Quick Start (5 minutes)

### Step 1: Install Node Dependencies
```bash
npm install
```

### Step 2: Set Up Environment Variables
```bash
# Copy the template
cp .env.example .env

# Edit .env with your credentials (see detailed instructions below)
# For Windows: notepad .env
# For Mac/Linux: nano .env
```

### Step 3: Get Twilio Credentials
1. Sign up for free at https://www.twilio.com
2. Go to https://console.twilio.com
3. Copy your **Account SID** and **Auth Token**
4. Sign up for WhatsApp at https://www.twilio.com/whatsapp
5. Get your WhatsApp number (format: `whatsapp:+1234567890`)

### Step 4: Set Up Email Service
Using **Gmail** (easiest):
1. Go to https://myaccount.google.com/apppasswords
2. Enable 2FA first if you haven't
3. Generate an App Password for "Mail" on "Windows Computer"
4. Copy the 16-character password to `.env`

Using **SendGrid**:
1. Sign up at https://sendgrid.com
2. Create an API key
3. Use smtp.sendgrid.net as host, apikey as username

### Step 5: Run the Bot
```bash
npm start
```

## 📱 Configuring Twilio Webhook

1. Log in to Twilio Console
2. Go to **Messaging** → **Senders** → **WhatsApp**
3. Click your WhatsApp number to edit
4. Find **When a message comes in** webhook
5. Set URL to: `https://your-domain.com/whatsapp` (POST)
6. Save

**For local testing**, use **ngrok**:
```bash
npx ngrok http 3000
# Use the HTTPS URL provided as your webhook
```

## ✅ Testing

### Health Check
```bash
curl http://localhost:3000/health
```

### Test WhatsApp Integration
1. Add your Twilio WhatsApp number to your phone
2. Send any message
3. Bot should respond with greeting

### Test Category Selection
1. When bot asks for category, try both:
   - Type a number: `1`, `2`, `3`, etc.
   - Type text: `food`, `attention`, `litter`, etc.
2. Both should work and produce the same result

### Test Email
1. Go through a complete complaint flow
2. Note the progress indicators (Step 1/7, Step 2/7, etc.)
3. When asked for optional evidence, try typing "skip"
4. Provide your email at the end
5. Check your email inbox (check spam folder too!)

## 🔧 Environment Variables Explained

### Twilio
```env
TWILIO_ACCOUNT_SID=ACxxxxx           # From Twilio Console
TWILIO_AUTH_TOKEN=your_token         # From Twilio Console
TWILIO_WHATSAPP_NUMBER=whatsapp:+1234567890  # Your WhatsApp number
```

### Email (Gmail Example)
```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=xxxx xxxx xxxx xxxx        # 16-char app password (not your password!)
SMTP_FROM=your_email@gmail.com       # Sender email
```

### Email (SendGrid)
```env
SMTP_HOST=smtp.sendgrid.net
SMTP_PORT=587
SMTP_USER=apikey                     # Literal "apikey"
SMTP_PASS=SG.xxxxxxxxxxxxx           # Your SendGrid API key
SMTP_FROM=noreply@yourapp.com
```

### Server
```env
PORT=3000                            # Server port
NODE_ENV=development                 # development or production
```

## 🐛 Troubleshooting

### "Connection refused" when sending email
- Verify SMTP_HOST is correct
- Check SMTP_USER and SMTP_PASS
- For Gmail: Use App Password, not your regular password
- Check if 2FA is enabled in Gmail

### Bot not responding to WhatsApp
- Verify webhook URL is correct in Twilio
- Check URL is accessible (not localhost!)
- Verify POST method is set
- Check Twilio Console logs for errors
- Test with curl: `curl -X POST http://localhost:3000/whatsapp -d "From=test&Body=hello"`

### Email not received
- Check spam/promotions folder
- Verify email address was typed correctly
- Check SMTP credentials
- Try sending a test with Nodemailer directly
- Check server console for errors

### "Cannot find module" errors
- Run `npm install` again
- Delete `node_modules` and reinstall: `rm -rf node_modules && npm install`
- Check node version: `node --version` (should be 14+)

## 🚀 Deploying to the Cloud

### Heroku (Recommended for beginners)

1. Install Heroku CLI: https://devcenter.heroku.com/articles/heroku-cli
2. Create account at https://www.heroku.com
3. Deploy:
```bash
heroku login
heroku create your-app-name
heroku config:set TWILIO_ACCOUNT_SID=xxxxx
heroku config:set TWILIO_AUTH_TOKEN=xxxxx
heroku config:set TWILIO_WHATSAPP_NUMBER=whatsapp:+xxxxx
heroku config:set SMTP_HOST=smtp.gmail.com
heroku config:set SMTP_PORT=587
heroku config:set SMTP_USER=your@email.com
heroku config:set SMTP_PASS=xxxx\ xxxx\ xxxx\ xxxx
heroku config:set SMTP_FROM=your@email.com
git push heroku main
```

4. Webhook URL: `https://your-app-name.herokuapp.com/whatsapp`

### Railway.app

1. Sign up at https://railway.app
2. Connect GitHub repo
3. Add environment variables in Railway dashboard
4. Deployment auto-deploys on push
5. Use the provided domain as webhook URL

### Docker Deployment

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 3000
CMD ["npm", "start"]
```

Build and run:
```bash
docker build -t feline-complaints .
docker run -p 3000:3000 --env-file .env feline-complaints
```

## 📊 Testing Checklist

- [ ] `npm install` completes without errors
- [ ] `.env` file created and populated
- [ ] `npm start` server runs without errors
- [ ] `curl http://localhost:3000/health` returns 200
- [ ] Twilio credentials work (no auth errors in logs)
- [ ] WhatsApp number is valid and verified
- [ ] SMTP credentials work (test by sending email manually)
- [ ] Webhook URL configured in Twilio
- [ ] Test message receives bot response
- [ ] Complete complaint flow works end-to-end
- [ ] Email arrives in inbox
- [ ] Email formatting looks good

## 🎯 First Complaint Workflow

1. **Start bot**: `npm start`
2. **Add number**: Save Twilio WhatsApp number to phone contacts
3. **Send message**: Text "start" to the number
4. **Follow prompts**: Answer each question from the bot
5. **Check email**: Owner receives complaint within seconds
6. **Repeat**: Send another complaint to test different categories

## 🆘 Getting Help

- **Twilio Issues**: https://support.twilio.com
- **Email Issues**: Check your SMTP provider's documentation
- **Code Issues**: Check error messages in server console
- **GitHub**: Search similar issues or create new one

## 🎓 Next Steps

After setup is complete:
1. Test all complaint categories
2. Customize bot personality in `catPersonality.js`
3. Customize email template in `emailService.js`
4. Add database (MongoDB/PostgreSQL) for complaint history
5. Add dashboard for viewing complaints
6. Deploy to production
7. Share with friends and their cats!

---

**Need help?** Check DEVELOPMENT.md for detailed architecture info.
