# WhatsApp Meta Integration - Credentials Checklist

## 🎯 Your Task: Get 3 Credentials and Add to .env

This document helps you systematically collect credentials and configure your backend.

---

## ✅ CHECKLIST: Collect Your Credentials

### CREDENTIAL #1: WHATSAPP_PHONE_NUMBER_ID

**Where to find it:**
1. Open: https://developers.facebook.com/apps
2. Find your app: "Movie Booking WhatsApp" (or your app name)
3. Left sidebar → Click "WhatsApp"
4. Click "Getting Started"
5. Look for: **"Display Phone Number ID"** button or section
6. Copy the number

**What it looks like:**
```
1584152844772519
```

**Verification:**
- [ ] Should be 15-16 digits
- [ ] All numbers (no letters)
- [ ] Example: 1584152844772519

**Your value:**
```
WHATSAPP_PHONE_NUMBER_ID = ___________________
```

---

### CREDENTIAL #2: WHATSAPP_BUSINESS_ACCOUNT_ID

**Where to find it:**
1. Same location as above
2. In the **"Getting Started"** section
3. Look for: **"Business Account ID"** (similar section)
4. Copy the number

**What it looks like:**
```
190453063372260706
```

**Verification:**
- [ ] Should be 17-18 digits
- [ ] All numbers (no letters)
- [ ] Example: 190453063372260706

**Your value:**
```
WHATSAPP_BUSINESS_ACCOUNT_ID = ___________________
```

---

### CREDENTIAL #3: WHATSAPP_API_TOKEN

**Where to find it:**
1. In WhatsApp section
2. Click: **"Settings"** (or look for "API Token")
3. Find: **"Generate Token"** or **"Display Token"** button
4. Click it
5. Meta may ask for password confirmation
6. Copy the ENTIRE generated token (very long!)

**What it looks like:**
```
EAABsbCS1iHgBAXQdmvZCfKFvLZACqnMvMKUhyWXhEZbB1W0TKWpyh5tZBe...
```

**Verification:**
- [ ] Very long (200+ characters)
- [ ] Starts with "EAA"
- [ ] Contains alphanumeric characters
- [ ] Example begins with: EAABsbCS1iHgBA...

**Your value:**
```
WHATSAPP_API_TOKEN = ___________________
```

**⚠️ IMPORTANT:**
- This is like a password - keep it secret!
- Don't share it
- Don't post it online
- Don't commit to GitHub

---

## 📝 Step 2: Update .env File

### File Location
```
📁 Path: d:\webteam pvt lmt\movie booking system\server\.env
```

### How to Edit

**Option A: Using Visual Studio Code**
1. Open VS Code
2. File > Open Folder
3. Select: `d:\webteam pvt lmt\movie booking system\server`
4. Find `.env` file in left panel
5. Click to open
6. Edit it

**Option B: Using Notepad**
1. Open Notepad (Windows)
2. File > Open
3. Navigate to: `d:\webteam pvt lmt\movie booking system\server`
4. Find `.env` file
5. Right-click > Open with > Notepad
6. Edit it

---

### Edit Instructions

**Find the WhatsApp section** (or create it):

```env
# If this section doesn't exist, add it:

# ========== WHATSAPP (META BUSINESS API) ==========
WHATSAPP_BUSINESS_ACCOUNT_ID=your-credential-here
WHATSAPP_PHONE_NUMBER_ID=your-credential-here
WHATSAPP_API_TOKEN=your-credential-here
```

**Replace the values:**

```env
# BEFORE (placeholder):
WHATSAPP_BUSINESS_ACCOUNT_ID=your-credential-here

# AFTER (your actual credential):
WHATSAPP_BUSINESS_ACCOUNT_ID=190453063372260706
```

**Complete Example:**

```env
# ========== WHATSAPP (META BUSINESS API) ==========
WHATSAPP_BUSINESS_ACCOUNT_ID=190453063372260706
WHATSAPP_PHONE_NUMBER_ID=1584152844772519
WHATSAPP_API_TOKEN=EAABsbCS1iHgBAXQdmvZCfKFvLZACqnMvMKUhyWXhEZbB1W0TKWpyh5tZBe...
```

### Save the File

Ctrl+S (or File > Save)

---

## ✅ Verification Checklist

After adding credentials to .env:

**In .env File:**
- [ ] WHATSAPP_BUSINESS_ACCOUNT_ID = [15-16 digits]
- [ ] WHATSAPP_PHONE_NUMBER_ID = [15-16 digits]
- [ ] WHATSAPP_API_TOKEN = [very long string starting with EAA...]
- [ ] File saved (Ctrl+S)
- [ ] No extra spaces or quotes around values
- [ ] No `export` keyword at start of line

**Before Restarting Server:**
- [ ] All 3 values are filled in (not empty)
- [ ] .env file is in correct location: `server/.env`
- [ ] No syntax errors in .env file
- [ ] Variable names are EXACTLY as shown (case-sensitive):
  - `WHATSAPP_BUSINESS_ACCOUNT_ID` ✅
  - `whatsapp_business_account_id` ❌ (wrong case)

---

## 🔄 Step 3: Restart Server

### Stop Current Server

**If running in Terminal:**
```bash
Press Ctrl + C
```

**If running in background:**
```bash
# Find and kill the process
taskkill /IM node.exe /F
```

### Restart Server

```bash
# Navigate to server folder
cd "d:\webteam pvt lmt\movie booking system\server"

# Start dev server
npm run dev
```

### Expected Output

You should see:
```
✅ MongoDB connected: localhost
✅ [Email] transport: SMTP...
✅ API running on http://localhost:5000
```

**If you see error about WhatsApp:**
```
❌ "[WhatsApp] Configuration missing"
```

Then:
1. Check .env file (verify all 3 credentials are there)
2. Check file is saved
3. Restart server again

---

## 🧪 Step 4: Test WhatsApp

### Quick Test

**URL:** http://localhost:5173/register

**Do this:**
1. Enter name: "Test"
2. Enter email: "test@example.com"
3. Enter mobile: **YOUR 10-DIGIT PHONE NUMBER** (e.g., 9876543210)
4. Click "Next"
5. Choose: "SMS" or "WhatsApp"
6. Click "Send OTP"

**Result:**
- ✅ Check your WhatsApp/SMS within 10 seconds
- ✅ You should receive OTP code
- ✅ Enter it to complete registration

**If not working:**
- Check terminal for error messages
- Verify phone number format (10 digits, no +91)
- Check WHATSAPP_API_TOKEN hasn't expired

---

## 🔐 Security Notes

### DO ✅
- [ ] Keep .env file private (don't commit to GitHub)
- [ ] Keep WHATSAPP_API_TOKEN secret (like a password)
- [ ] Regenerate token if compromised
- [ ] Use different tokens for dev and prod
- [ ] Review credentials quarterly

### DON'T ❌
- [ ] Share .env file on Slack/email
- [ ] Post API token on forums/Stack Overflow
- [ ] Commit .env to GitHub
- [ ] Use same token across projects
- [ ] Hardcode credentials in source code

---

## 📱 Troubleshooting

### "WHATSAPP_API_TOKEN is invalid"

**Solution:**
1. Go to Meta dashboard
2. Generate a NEW token
3. Update .env with new token
4. Restart server
5. Test again

---

### "Message not delivered"

**Check:**
1. Is phone number 10 digits? (e.g., 9876543210)
2. Is it NOT +919876543210? ❌
3. Is server running (check terminal)?
4. Are all 3 credentials in .env?

**Fix:**
1. Use correct 10-digit format
2. Verify .env has all credentials
3. Restart server
4. Try again

---

### "Token expires in 24 hours"

**Solution:**
1. This is normal
2. When token expires, generate new one
3. Update .env
4. Restart server
5. No action needed unless messages fail

---

## 📊 Progress Tracker

Track your progress through the setup:

```
[ ] 1. Collected WHATSAPP_PHONE_NUMBER_ID from Meta dashboard
[ ] 2. Collected WHATSAPP_BUSINESS_ACCOUNT_ID from Meta dashboard
[ ] 3. Collected WHATSAPP_API_TOKEN from Meta dashboard
[ ] 4. Opened server/.env file
[ ] 5. Added/updated all 3 credentials in .env
[ ] 6. Saved .env file
[ ] 7. Stopped current server (Ctrl+C)
[ ] 8. Restarted server with npm run dev
[ ] 9. Saw "API running on http://localhost:5000" message
[ ] 10. Tested WhatsApp OTP send
[ ] 11. Received OTP on phone
[ ] 12. All working! 🎉
```

---

## 🎓 Key Takeaways

1. **3 Credentials Needed:**
   - WHATSAPP_PHONE_NUMBER_ID (from Meta)
   - WHATSAPP_BUSINESS_ACCOUNT_ID (from Meta)
   - WHATSAPP_API_TOKEN (from Meta)

2. **Add to .env:**
   - Open `server/.env`
   - Paste credentials
   - Save file

3. **Restart Server:**
   - Ctrl+C to stop
   - `npm run dev` to start
   - Wait for confirmation message

4. **Test:**
   - Go to register page
   - Use your phone number
   - Choose WhatsApp OTP
   - Should arrive in seconds

5. **Keep Secret:**
   - WHATSAPP_API_TOKEN is like a password
   - Don't share it
   - Regenerate if exposed

---

## 📞 Still Need Help?

**Reference Documents:**
- `WHATSAPP_SETUP_DETAILED.md` - Complete step-by-step
- `WHATSAPP_QUICK_VISUAL_GUIDE.md` - Visual walkthrough
- `WHATSAPP_META_SETUP_GUIDE.md` - Meta dashboard guide

**Common Issues:**
1. Can't find credentials → Check exact location in guide
2. Token invalid → Generate new one from Meta
3. Message not sent → Check terminal error logs
4. Phone number wrong format → Use 10 digits only

---

## ✨ You're Almost Done!

The hardest part is done:
✅ You created Meta Business Account
✅ You created WhatsApp Business Account
✅ You verified phone number

Now just:
1. Copy 3 credentials from Meta dashboard
2. Paste in .env file
3. Restart server
4. Test

**Time:** ~20-30 minutes

**Difficulty:** Easy (mostly copy-paste)

**Result:** WhatsApp messaging for your app! 🎉

---

**Next:** Follow WHATSAPP_SETUP_DETAILED.md for complete walkthrough.

**Questions?** Check specific guide for your issue.

**Status:** Ready to integrate WhatsApp! ✅
