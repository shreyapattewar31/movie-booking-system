# WhatsApp Meta Integration - Visual Quick Guide

## 🎯 Your Current Status

```
✅ Meta Business Account - CREATED
✅ WhatsApp Business Account - CREATED  
✅ Phone Number - VERIFIED with SMS code
❓ API Credentials - TO GET (Step 1)
❓ Backend .env - TO UPDATE (Step 2)
❓ Testing - TO RUN (Step 3)
```

---

## 🚀 3-Step Process

```
┌──────────────────┐
│ STEP 1: GET CREDS│
│ (20 minutes)     │
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│ STEP 2: UPDATE   │
│ .env FILE        │
│ (5 minutes)      │
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│ STEP 3: TEST     │
│ IN APP           │
│ (10 minutes)     │
└────────┬─────────┘
         │
         ▼
   🎉 DONE!
```

---

## 📍 STEP 1: GET API CREDENTIALS (20 minutes)

### Where to Find Credentials

Go to: **https://developers.facebook.com/apps**

```
Meta Developer Dashboard
├─ Your Apps
│  └─ Movie Booking WhatsApp (or your app name)
│     └─ WhatsApp
│        ├─ Getting Started
│        │  └─ [Shows PHONE_NUMBER_ID and BUSINESS_ACCOUNT_ID]
│        │
│        └─ Settings → API Token
│           └─ [Shows API_TOKEN button]
```

### Credential #1: PHONE_NUMBER_ID

**Location in Dashboard:**
```
WhatsApp > Getting Started
         > "Display Phone Number ID" button
                        ↓
                    Copy the number
```

**What it looks like:** 
```
1584152844772519
```

**Add to your notes:**
```
WHATSAPP_PHONE_NUMBER_ID = 1584152844772519
```

---

### Credential #2: BUSINESS_ACCOUNT_ID

**Location in Dashboard:**
```
WhatsApp > Getting Started
         > Look for section with "Business Account ID"
                        ↓
                    Copy the number
```

**What it looks like:**
```
190453063372260706
```

**Add to your notes:**
```
WHATSAPP_BUSINESS_ACCOUNT_ID = 190453063372260706
```

---

### Credential #3: API_TOKEN

**Location in Dashboard:**
```
WhatsApp > Settings > API Token
        > Click "Generate Token" or similar
                        ↓
        Copy the ENTIRE string (very long!)
```

**What it looks like:**
```
EAAqYamnDYwY8BO7M1TjJL0Q2nEJhZCc1GjVQ9pEz...
```

**⚠️ IMPORTANT:**
- It's a VERY LONG string (200+ characters)
- Starts with "EAA"
- Copy ALL of it!
- Don't share it!

**Add to your notes:**
```
WHATSAPP_API_TOKEN = EAAqYamnDYwY8BO7M1TjJL0Q2nEJhZCc1GjVQ9pEz...
```

---

## 📝 STEP 2: UPDATE .env FILE (5 minutes)

### Open the file

```
📁 File Location: 
   d:\webteam pvt lmt\movie booking system\server\.env
```

### Add These Lines

Add or update these exact lines (use YOUR credentials from Step 1):

```env
# WhatsApp Meta Business API
WHATSAPP_BUSINESS_ACCOUNT_ID=190453063372260706
WHATSAPP_PHONE_NUMBER_ID=1584152844772519
WHATSAPP_API_TOKEN=EAAqYamnDYwY8BO7M1TjJL0Q2nEJhZCc1GjVQ9pEz...
```

### How it should look in file

```env
# ========== DATABASE ==========
MONGODB_URI=mongodb://localhost:27017/cinebook

# ========== AUTHENTICATION ==========
JWT_SECRET=your-jwt-secret-key-here
BCRYPT_ROUNDS=10

# ========== EMAIL (GMAIL) ==========
GMAIL_USER=your-email@gmail.com
GMAIL_PASS=your-app-password

# ========== SMS (FAST2SMS) ==========
FAST2SMS_API_KEY=bPIElGnutXQ1Z2E63rBbzOkFXf9qxW1IbDS0Vjjn6l1HYTlx6AFbpFXPOXQMYTInhpBDhaN4OibB2mWC

# ========== WHATSAPP (META BUSINESS API) ✨ NEW
WHATSAPP_BUSINESS_ACCOUNT_ID=190453063372260706
WHATSAPP_PHONE_NUMBER_ID=1584152844772519
WHATSAPP_API_TOKEN=EAAqYamnDYwY8BO7M1TjJL0Q2nEJhZCc1GjVQ9pEz...

# ========== RAZORPAY ==========
RAZORPAY_KEY_ID=rzp_test_UApRG89MDTGHhS
RAZORPAY_KEY_SECRET=F9GIdiYwRyfc6WFzaWrZmuLS

# ========== PORTS & ENV ==========
PORT=5000
NODE_ENV=development
```

### Save the File

Ctrl+S (or File > Save)

---

## 🔄 STEP 3: RESTART SERVER (2 minutes)

### Stop Current Server

If running in terminal:
```bash
Press Ctrl + C
```

Or if using background process:
```bash
# Kill the node process
taskkill /PID [process_id] /F
```

### Restart Server

Open terminal in `server` folder:

```bash
cd "d:\webteam pvt lmt\movie booking system\server"
npm run dev
```

### Wait for This Message

```
✅ MongoDB connected: localhost
✅ [Email] transport: SMTP...
✅ API running on http://localhost:5000
```

✅ **If you see these messages without errors → WhatsApp is loaded!**

---

## 🧪 STEP 4: TEST IT (10 minutes)

### TEST A: Send WhatsApp OTP

**Go to:** http://localhost:5173/register

**Do this:**
1. Enter name: "Test User"
2. Enter email: "test@example.com"
3. Enter mobile: **YOUR PHONE NUMBER** (10 digits, e.g., 9876543210)
4. Click "Next"
5. Choose: "SMS" or "WhatsApp" (try both)
6. Click "Send OTP"

**Expected:**
- ✅ OTP message arrives on WhatsApp within 10 seconds
- ✅ Message like: "Your OTP is 123456"

**Troubleshoot if not working:**
```
❌ No message → Check phone number format (10 digits)
❌ No message → Check WHATSAPP_API_TOKEN is correct
❌ No message → Check terminal for error messages
❌ Error message → Google the error (Meta API docs)
```

---

### TEST B: Send Booking Confirmation

**Prerequisites:**
- Completed TEST A (registered)
- Logged in to system

**Go to:** http://localhost:5173/

**Do this:**
1. Click on any movie
2. Click "Book seats" on any show
3. Select 5 seats
4. Click "Proceed to Payment"
5. Select Razorpay
6. Click "Pay Now"
7. Use test card:
   ```
   Card Number: 4111 1111 1111 1111
   Expiry: 12/28 (or any future date)
   CVV: 123
   ```
8. Complete payment

**Expected:**
- ✅ Payment successful
- ✅ Ticket page shows
- ✅ WhatsApp message arrives with booking details:
   ```
   🎬 CINEBOOK - BOOKING CONFIRMED
   
   Movie: [Movie Name]
   Theatre: [Theatre Name]
   Time: [Show Time]
   Seats: [Seat Numbers]
   Total: ₹[Price]
   ```

**Troubleshoot if not working:**
```
❌ Payment fails → Use correct test card numbers
❌ No WhatsApp → Check mobile number saved in profile
❌ No WhatsApp → Check terminal error logs
❌ Partial text → Token might have expired
```

---

## 📊 How It Works (Behind the Scenes)

```
Your App                    Meta WhatsApp API          Your Phone
─────────────────────────────────────────────────────────────────

1. User books ticket
        │
        ▼
2. System calls: sendWhatsApp(9876543210, "Booking confirmed...")
        │
        ▼
3. App sends HTTP POST request to Meta servers:
   {
     "messaging_product": "whatsapp",
     "to": "919876543210",
     "type": "text",
     "text": { "body": "Your booking..." },
     "Authorization": "Bearer EAAqYamnDYwY8BO7M1TjJL0Q2nEJhZCc1GjVQ9pEz..."
   }
        │
        ▼
4. Meta checks:
   ✓ Token is valid?
   ✓ Phone number ID correct?
   ✓ Recipient is WhatsApp user?
   ✓ Message format correct?
        │
        ▼
5. Meta sends message to WhatsApp servers
        │
        ▼
6. Message delivered to your phone ✅
   "🎬 CINEBOOK - BOOKING CONFIRMED..."
```

---

## 🔧 Useful Commands

### Check if WhatsApp is working

```bash
# In browser console (F12 Developer Tools):
# This will show if WhatsApp messages are being sent

# Or check terminal output for lines like:
# "[WhatsApp] Message sent to 919876543210: BK123..."
```

### Restart server if needed

```bash
cd server
npm run dev
```

### Check .env is loaded correctly

If you see errors like:
```
"WhatsApp not configured (WHATSAPP_API_TOKEN missing)"
```

Then:
1. Make sure .env file is in `server/` folder
2. Restart server
3. Check spelling of environment variables

---

## ✅ Verification Checklist

Before considering it "done":

- [ ] I have WHATSAPP_PHONE_NUMBER_ID (from Meta dashboard)
- [ ] I have WHATSAPP_BUSINESS_ACCOUNT_ID (from Meta dashboard)
- [ ] I have WHATSAPP_API_TOKEN (from Meta dashboard)
- [ ] I added all 3 to server/.env file
- [ ] I restarted the server
- [ ] TEST A: Received OTP via WhatsApp
- [ ] TEST B: Received booking confirmation via WhatsApp
- [ ] No errors in terminal

---

## 📱 Real Example Messages You'll Receive

### OTP Message
```
🔐 Your CineBook OTP is: 123456. Valid for 10 minutes.
```

### Booking Confirmation
```
🎬 CINEBOOK - BOOKING CONFIRMED!

Movie: Avengers: Endgame
Theatre: PVR Cinemas - Pune
Date: 15 Jan 2024
Time: 7:00 PM - 10:00 PM
Seats: A1, A2, A3, A4, A5

Total: ₹750
Booking ID: BK1704969600123

Show this confirmation at theatre entrance.
```

### Ticket Message (with PDF)
```
🎫 Your Cinema Ticket

[PDF Attachment: ticket.pdf]

Download PDF to print or screenshot at theatre.
```

---

## ⚠️ Important Notes

1. **Phone Number Format**
   - Must be 10 digits (India)
   - Examples: 9876543210 ✅
   - NOT: 09876543210 ❌
   - NOT: +919876543210 ❌
   - NOT: 91 9876543210 ❌

2. **API Token Expiry**
   - Tokens last ~24 hours by default
   - If messages stop working → Generate new token
   - Add to .env → Restart server

3. **Keep Credentials Secret**
   - Never commit .env to GitHub
   - Never share WHATSAPP_API_TOKEN
   - Treat like passwords

4. **Rate Limiting**
   - Don't send 1000s of messages at once
   - Meta limits to ~100 messages/minute
   - For production, use message templates

---

## 🎓 Key Concepts

| Term | Meaning |
|------|---------|
| **PHONE_NUMBER_ID** | Which WhatsApp number to send FROM |
| **BUSINESS_ACCOUNT_ID** | Your business identifier |
| **API_TOKEN** | Password to access Meta API |
| **E.164 Format** | Phone number format: 919876543210 |
| **Template Message** | Pre-approved message format (for production) |

---

## 🚀 Next: Production

Once testing is done:

1. Keep the same credentials (they work for both dev + prod)
2. Deploy server to production (Render, AWS, etc.)
3. Update .env on production server with same credentials
4. Test on production
5. Deploy complete! 🎉

---

## 📞 Still Have Questions?

1. **"Token invalid"** → Generate new one from Meta dashboard
2. **"Message not sent"** → Check .env file, restart server
3. **"Number format wrong"** → Use 10-digit format without +91
4. **"API down"** → Check https://developers.facebook.com/status

---

**Status:** You now have a complete WhatsApp integration!

**Next Step:** Follow STEP 1-4 above to get started.

**Time Estimate:** 45 minutes total (20+5+2+10+8 buffer)

**Difficulty:** Easy - mostly copy-paste credentials! 🎉
