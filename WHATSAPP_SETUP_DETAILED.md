# WhatsApp Meta Integration - Complete Detailed Setup

## ✅ You Created the App - What's Next?

**Assuming you completed these steps:**
1. ✅ Created Meta Business Account at business.facebook.com
2. ✅ Created WhatsApp app in Meta Apps dashboard
3. ✅ Registered your phone number (got SMS verification code)

**Current Status:** You have WhatsApp Business Account created

**Next:** Get API credentials and configure your backend

---

## 🎯 COMPLETE STEP-BY-STEP GUIDE

### **PHASE 1: Get Your API Credentials (20 minutes)**

#### Step 1.1: Access WhatsApp Dashboard
1. Go to **https://www.meta.com/en/developers**
2. Log in with your Meta account
3. Click your **app name** (e.g., "Movie Booking WhatsApp")
4. Select **"WhatsApp"** from the left sidebar
5. Click **"Getting Started"**

#### Step 1.2: Find Your Phone Number ID
1. In WhatsApp dashboard, go to **"API Setup"** (left sidebar)
2. Look for section: **"To start using the WhatsApp Business API"**
3. You should see a **"Display Phone Number ID"** button
4. Click it → Copy the long number

**Example:** `1584152844772519`

```
📌 SAVE THIS: WHATSAPP_PHONE_NUMBER_ID=1584152844772519
```

#### Step 1.3: Find Your Business Account ID
1. Still in API Setup page
2. Look for **"Business Phone Number ID"** section
3. Find the line that shows: **"Business Account ID: [long number]"**
4. Copy this number

**Example:** `190453063372260706`

```
📌 SAVE THIS: WHATSAPP_BUSINESS_ACCOUNT_ID=190453063372260706
```

#### Step 1.4: Generate Permanent API Token
1. In WhatsApp dashboard, go to **"Settings"** (left sidebar)
2. Click **"API Token"** (or "Generate Token")
3. You may see: **"Token expires in 24 hours"**
4. Click **"Generate Permanent Token"**
5. Meta will ask for:
   - Your app password / confirmation
   - Approval (email verification)
6. Copy the generated token (very long string starting with "EAA...")

**Example:** 
```
EAAqYamnDYwY8BO7M1TjJL0Q2nEJhZCc1GjVQ9pEz...
```

```
📌 SAVE THIS: WHATSAPP_API_TOKEN=EAAqYamnDYwY8BO7M1TjJL0Q2nEJhZCc1GjVQ9pEz...
```

#### Step 1.5: Verify Your Credentials
You should now have **exactly 3 items:**

```
1. WHATSAPP_PHONE_NUMBER_ID = [15 digit number]
2. WHATSAPP_BUSINESS_ACCOUNT_ID = [17 digit number]  
3. WHATSAPP_API_TOKEN = [Very long string starting with EAA...]
```

---

### **PHASE 2: Add Credentials to Backend (5 minutes)**

#### Step 2.1: Open .env File
```
📁 Location: server/.env
```

#### Step 2.2: Add WhatsApp Variables
Open the file and add/update these lines:

```env
# ========== WHATSAPP META BUSINESS API ==========
WHATSAPP_BUSINESS_ACCOUNT_ID=190453063372260706
WHATSAPP_PHONE_NUMBER_ID=1584152844772519
WHATSAPP_API_TOKEN=EAAqYamnDYwY8BO7M1TjJL0Q2nEJhZCc1GjVQ9pEz...

# Replace above with YOUR actual credentials from Step 1
```

**⚠️ IMPORTANT:**
- Replace the values with YOUR credentials (from Step 1.2, 1.3, 1.4)
- Do NOT use the examples - they won't work!
- Do NOT commit .env to GitHub
- Do NOT share these credentials

#### Step 2.3: Save the File
Save the .env file. Done!

---

### **PHASE 3: Check Backend Code (5 minutes)**

Your backend already has WhatsApp integration. Let me verify the code:

#### Step 3.1: Check WhatsApp Utils
```
📁 Location: server/src/utils/whatsapp.js
```

This file should have:
- `sendWhatsAppMessage()` function
- Uses your credentials from .env
- Sends messages via Meta API

#### Step 3.2: Check Routes
```
📁 Location: server/src/routes/bookings.js
```

Should have code like:
```javascript
// When booking confirmed, send WhatsApp
await sendWhatsAppMessage(user.mobile, `Your ticket for ${movie.title}...`);
```

#### Step 3.3: Check if whatsapp.js Uses Your Credentials

Open `server/src/utils/whatsapp.js` and verify it has:

```javascript
const WHATSAPP_BUSINESS_ACCOUNT_ID = process.env.WHATSAPP_BUSINESS_ACCOUNT_ID;
const WHATSAPP_PHONE_NUMBER_ID = process.env.WHATSAPP_PHONE_NUMBER_ID;
const WHATSAPP_API_TOKEN = process.env.WHATSAPP_API_TOKEN;
```

If not, add these lines at the top of the file.

---

### **PHASE 4: Restart Server (2 minutes)**

#### Step 4.1: Stop Current Server
If running in terminal:
- Press `Ctrl + C` to stop
- Or kill the process

#### Step 4.2: Restart Server
```bash
cd server
npm run dev
```

Wait for message:
```
✅ MongoDB connected: localhost
✅ API running on http://localhost:5000
✅ [Email] transport: SMTP...
```

#### Step 4.3: Verify Credentials Loaded
Check the terminal doesn't show errors about WhatsApp credentials.

---

### **PHASE 5: Test WhatsApp Integration (15 minutes)**

#### TEST 1: Send WhatsApp OTP During Registration

**What to do:**
1. Go to http://localhost:5173/register
2. Fill in details:
   - Name: "Test User"
   - Email: "test@example.com"
   - **Mobile: YOUR actual mobile number** (e.g., 9876543210)
3. Click "Next" → Choose OTP method: **"SMS" or "WhatsApp"**
4. Click "Send OTP"

**What should happen:**
- ✅ You receive OTP on WhatsApp/SMS within 10 seconds
- ✅ Message like: "Your OTP is 123456. Valid for 10 minutes."
- ✅ Enter OTP to complete registration

**If it doesn't work:**
- Check terminal for errors
- Verify mobile number format (10 digits for India)
- Check WHATSAPP_API_TOKEN in .env is correct

---

#### TEST 2: Send Booking Confirmation via WhatsApp

**Prerequisites:**
- Already registered and logged in
- Have at least one movie showing

**What to do:**
1. Browse to any movie
2. Click "Book seats"
3. Select seats (e.g., 5 seats)
4. Click "Proceed to Payment"
5. On Payment page:
   - Select Razorpay OR Card/UPI
   - Click "Pay Now"
6. Use test card: **4111 1111 1111 1111**
   - Expiry: Any future date (e.g., 12/28)
   - CVV: Any 3 digits (e.g., 123)
7. Complete payment

**What should happen:**
- ✅ Payment succeeds
- ✅ Booking confirmed page shows
- ✅ WhatsApp message arrives with:
  - Booking ID
  - Movie name
  - Theatre & timing
  - Your seats
  - QR code (if configured)

**Expected message format:**
```
🎬 CINEBOOK - BOOKING CONFIRMATION

Booking ID: BK123456789
Movie: Avengers
Theatre: PVR Pune
Time: 7:00 PM - 10:00 PM
Seats: A1, A2, A3, A4, A5
Total: ₹750

[QR Code Image]

Show this code at theatre entrance. Valid for 30 days.
```

**If it doesn't work:**
- Check terminal logs for error messages
- Verify phone number in booking matches WhatsApp number
- Check WHATSAPP_API_TOKEN is valid (not expired)

---

#### TEST 3: Send Ticket via WhatsApp Document

**Prerequisites:**
- Completed a booking (from TEST 2)
- Already on ticket confirmation page

**What to do:**
1. After booking confirmation
2. You should see: "Ticket sent via WhatsApp ✅"
3. Check your WhatsApp

**What should happen:**
- ✅ WhatsApp message with PDF attachment
- ✅ PDF contains full ticket with QR code
- ✅ Printable format

**If PDF not attached:**
- It may still send text message (fallback)
- PDF generation might need configuration

---

### **PHASE 6: Advanced Configuration (Optional - 10 minutes)**

#### Optional 6.1: Customize WhatsApp Messages

Edit `server/src/utils/whatsapp.js`:

**For OTP messages:**
```javascript
// Find this section and customize:
const otpMessage = `🔐 Your CineBook OTP is: ${otp}. Valid for 10 minutes.`;
```

**For booking confirmations:**
```javascript
// Find this section and customize:
const confirmationMessage = `🎬 Booking confirmed! Ticket ID: ${bookingId}`;
```

#### Optional 6.2: Enable WhatsApp Template Messages (Advanced)

For production, use WhatsApp templates instead of free messages:

1. In WhatsApp dashboard → **"Message Templates"**
2. Create template:
   - Name: "booking_confirmation"
   - Content: "Your booking {{1}} is confirmed for {{2}} at {{3}}"
3. Get approved by Meta (24-48 hours)
4. Use template in code:
```javascript
const templateParams = [bookingId, movieName, theatreName];
// Send using template instead of plain message
```

---

### **PHASE 7: Production Deployment (5 minutes - Later)**

When you deploy to production:

#### Step 7.1: Update .env on Production Server
```env
# On your deployed server (e.g., Render, AWS)
WHATSAPP_BUSINESS_ACCOUNT_ID=your-prod-id
WHATSAPP_PHONE_NUMBER_ID=your-prod-phone-id
WHATSAPP_API_TOKEN=your-prod-token
```

#### Step 7.2: Test on Production
1. Register with your phone number
2. Complete a booking
3. Verify WhatsApp message received

---

## 🐛 Troubleshooting

### Problem: "WhatsApp API Token is invalid"

**Solution:**
1. Check if token expired (tokens expire after some time)
2. Go to Meta dashboard → Generate new token
3. Update .env
4. Restart server

### Problem: "Invalid Phone Number"

**Solution:**
1. Ensure phone number is 10 digits (for India): 9876543210
2. NOT with country code (+91)
3. NOT with leading zero (0)
4. NOT with spaces or dashes

### Problem: "Message not delivered"

**Solution:**
1. Verify recipient has WhatsApp installed
2. Check API token is valid
3. Ensure WHATSAPP_PHONE_NUMBER_ID is correct
4. Check terminal logs for exact error

### Problem: "Account not registered for WhatsApp API"

**Solution:**
1. Go to Meta dashboard
2. Complete WhatsApp Business Account setup
3. Verify your phone number via SMS
4. Wait 1-2 hours for approval
5. Try again

### Problem: "ECONNREFUSED - Connection refused"

**Solution:**
1. Ensure internet is working
2. Meta API servers might be down (check status)
3. Try again after 5 minutes

---

## ✅ Verification Checklist

Before moving to production, verify:

- [ ] .env has all 3 WhatsApp credentials
- [ ] Server restarted with new credentials
- [ ] No errors in terminal about WhatsApp
- [ ] TEST 1: OTP via WhatsApp works
- [ ] TEST 2: Booking confirmation via WhatsApp works
- [ ] TEST 3: Ticket PDF sent (or text message fallback)
- [ ] All 3 messages received with correct info
- [ ] No sensitive data in messages

---

## 📱 Testing with Multiple Numbers

To test with different phone numbers:

1. Register with new number each time
2. Keep track of which number got which OTP
3. Use Notepad to track:
   ```
   Test 1: 9876543210 - OTP 123456
   Test 2: 9876543211 - OTP 654321
   etc.
   ```

---

## 🎯 Next: Production

Once testing is complete:

1. ✅ All WhatsApp tests pass
2. ✅ Credentials secure in .env
3. ✅ Ready to deploy

**Deployment Instructions:** See SYSTEM_ARCHITECTURE.md → Deployment section

---

## 📞 Support

If stuck:

1. Check terminal error messages (most helpful)
2. Review TEST 1, 2, 3 step by step
3. Verify all 3 credentials in .env
4. Check WHATSAPP_API_TOKEN hasn't expired
5. Refer to Meta documentation: https://developers.facebook.com/docs/whatsapp

---

## 🎓 Key Concepts

**WHATSAPP_BUSINESS_ACCOUNT_ID**
- Identifies your business
- Like a business account number

**WHATSAPP_PHONE_NUMBER_ID**
- Identifies which WhatsApp number to send from
- One business account can have multiple numbers

**WHATSAPP_API_TOKEN**
- Password to access the API
- Treat like credit card number - keep secret!
- Valid for limited time, may need renewal

---

## 📝 Quick Reference

```bash
# To check if WhatsApp is working:
curl http://localhost:5000/api/bookings  # Lists bookings (see which have WhatsApp sent)

# To restart server:
cd server
npm run dev

# To update .env:
# Edit server/.env
# Add or update WHATSAPP_* variables
# Restart server
```

---

**Status:** You're now ready to test WhatsApp integration!

**Next Step:** Follow PHASE 5 (Testing) to verify everything works.

**Questions?** Check the TEST sections - they guide you through real scenarios.
