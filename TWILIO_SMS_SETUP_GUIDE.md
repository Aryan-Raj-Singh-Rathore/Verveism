# Twilio SMS Setup Guide for Phone OTP

> **🇮🇳 For Indian Phone Numbers:** Twilio has limitations with Indian numbers. 
> Use **MSG91** instead! See `MSG91_SMS_SETUP_GUIDE.md` for setup instructions.
> MSG91 is specifically designed for India and costs only ₹0.20 per SMS with 100 free credits!

## ✅ What's Been Implemented

- Phone number field in registration form
- SMS verification option (alongside email)
- User can choose Email or SMS verification method
- Same choice available at login
- Twilio SMS service integrated

## 📱 Step 1: Create Twilio Account

1. Go to https://www.twilio.com/try-twilio
2. Sign up for a **FREE** account
3. Verify your email and phone number
4. You'll get:
   - **$15.50 in free credit**
   - A **Twilio phone number**
   - Account SID and Auth Token

## 🔑 Step 2: Get Your Twilio Credentials

### **Find Your Account SID and Auth Token:**
1. Go to https://console.twilio.com/
2. Look at the top of the dashboard
3. You'll see:
   - **Account SID**: Something like `ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx`
   - **Auth Token**: Click "Show" to reveal it

### **Get a Phone Number:**
1. In Twilio Console, go to **Phone Numbers** → **Manage** → **Buy a number**
2. Or click "Get a Trial Number" (FREE)
3. Choose a country and get a number (format: `+1234567890`)

## 🔧 Step 3: Update appsettings.json

Open: `c:\Users\window 10\Desktop\CityBlogs\CityBlogs\appsettings.json`

Update the `TwilioSettings` section:

```json
"TwilioSettings": {
  "AccountSid": "ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
  "AuthToken": "your_auth_token_here",
  "PhoneNumber": "+1234567890"
}
```

### **Example:**
```json
"TwilioSettings": {
  "AccountSid": "AC1234567890abcdef1234567890abcdef",
  "AuthToken": "1234567890abcdef1234567890abcdef",
  "PhoneNumber": "+15551234567"
}
```

## 📦 Step 4: Install Twilio Package

```bash
cd c:\Users\window 10\Desktop\CityBlogs\CityBlogs
dotnet add package Twilio
```

## 🚀 Step 5: Test the SMS Feature

1. **Restart backend server**:
   ```bash
   dotnet run
   ```

2. **Register a new user**:
   - Go to http://localhost:3000/register
   - Fill in username, email, password
   - **Select "SMS" verification method**
   - **Enter your phone number** in format: `+[country code][number]`
     - Example for US: `+15551234567`
     - Example for India: `+919876543210`
   
3. **Check your phone** for SMS with OTP

4. **Enter the OTP** to verify

## ✅ Success Indicators

You'll know it's working when:
- ✓ Backend console shows: `✅ SMS sent successfully to +1234567890. SID: SMxxx...`
- ✓ You receive an SMS on your phone
- ✓ SMS says: "Your CityBlogs verification OTP is: 123456. Valid for 10 minutes."
- ✓ OTP verification completes successfully

## 🔄 How It Works

### **Registration Flow:**
1. User fills form and selects **Email** or **SMS**
2. If SMS selected, phone number field appears
3. User enters phone number (with country code)
4. Backend generates 6-digit OTP
5. OTP sent via Twilio SMS
6. User receives SMS and enters OTP
7. Email/Phone verified, account activated

### **Login Flow:**
1. User enters username/password
2. User selects **Email** or **SMS** for OTP
3. Backend generates OTP
4. OTP sent to user's email or phone (based on choice)
5. User enters OTP
6. User logged in with JWT token

## 🐛 Troubleshooting

### "Failed to send SMS: Authentication failed"
**Solution:**
- Verify Account SID is correct (starts with `AC`)
- Verify Auth Token is correct
- Make sure there are no extra spaces in credentials

### "Failed to send SMS: Phone number not verified"
**Solution (Trial Account):**
- Twilio trial accounts can only send to **verified** phone numbers
- Go to https://console.twilio.com/us1/develop/phone-numbers/manage/verified
- Click "Add a new Caller ID" and verify your phone number

### "Invalid phone number format"
**Solution:**
- Phone numbers MUST include country code with +
- Format: `+[country code][number]`
- Examples:
  - US: `+15551234567`
  - UK: `+441234567890`
  - India: `+919876543210`

### "SMS not received"
**Solutions:**
- Check Twilio Console → Monitor → Logs → Messaging
- Verify phone number is correct
- Check if phone has signal
- Trial accounts have limitations

### "Trial account limitations"
**Trial Account Can:**
- ✓ Send SMS to verified numbers only
- ✓ Use trial credit ($15.50)
- ✓ Get one free phone number

**To Remove Limitations:**
- Upgrade to paid account (no commitment)
- Just add payment method to Twilio account

## 💰 Cost Information

### **Trial Account (FREE):**
- $15.50 free credit
- Can send ~500 SMS messages
- Perfect for testing

### **Paid Account:**
- **SMS Cost**: ~$0.0075 per SMS (less than 1 cent!)
- **Phone Number**: ~$1.15/month
- **No monthly minimums**
- Pay only for what you use

### **Example Costs:**
- 100 OTP SMS/month: $0.75
- 1000 OTP SMS/month: $7.50
- Very affordable for production!

## 🔒 Security Best Practices

### **Option 1: Environment Variables (Recommended)**

```powershell
$env:TwilioSettings__AccountSid="ACxxxxx"
$env:TwilioSettings__AuthToken="your-token"
$env:TwilioSettings__PhoneNumber="+1234567890"
```

### **Option 2: User Secrets (Development)**

```bash
cd c:\Users\window 10\Desktop\CityBlogs\CityBlogs
dotnet user-secrets set "TwilioSettings:AccountSid" "ACxxxxx"
dotnet user-secrets set "TwilioSettings:AuthToken" "your-token"
dotnet user-secrets set "TwilioSettings:PhoneNumber" "+1234567890"
```

## 🌍 Country Codes Reference

| Country | Code | Example |
|---------|------|---------|
| USA | +1 | +15551234567 |
| UK | +44 | +441234567890 |
| India | +91 | +919876543210 |
| Canada | +1 | +14161234567 |
| Australia | +61 | +61412345678 |
| Germany | +49 | +491234567890 |
| France | +33 | +33612345678 |

## 📧 Fallback to Email

If SMS fails:
- System automatically falls back to console logging (for development)
- In production, user will see error message
- They can re-register with Email verification instead

## 🎯 Next Steps

1. ✅ Get Twilio account and credentials
2. ✅ Update `appsettings.json` with your credentials
3. ✅ Install Twilio package: `dotnet add package Twilio`
4. ✅ Restart backend
5. ✅ Test registration with SMS verification
6. ✅ Test login with SMS OTP

## 📝 Alternative SMS Providers

If you want to use a different provider:

### **Nexmo/Vonage**
- Similar to Twilio
- Competitive pricing
- Good international coverage

### **AWS SNS (Simple Notification Service)**
- Part of AWS
- Pay-as-you-go
- Good for high volume

### **Firebase Cloud Messaging**
- Free tier available
- Good for mobile apps
- Integrated with Firebase

---

**Need Help?** The SMS service has fallback to console logging, so if SMS fails during development, you'll still see the OTP in the backend console for testing!
