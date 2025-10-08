# MSG91 SMS Setup Guide for Indian Phone Numbers 🇮🇳

## 🎯 Why MSG91?

Twilio doesn't support Indian phone numbers easily due to regulatory requirements. **MSG91** is a popular Indian SMS provider that:
- ✅ **Works perfectly with Indian phone numbers**
- ✅ **Free trial with 100 SMS credits**
- ✅ **Very affordable pricing (₹0.20-0.25 per SMS)**
- ✅ **No monthly fees**
- ✅ **Easy DLT compliance for Indian regulations**

---

## ✅ What's Been Implemented

- MSG91 SMS service integrated
- Automatic provider selection (MSG91 or Twilio)
- Same phone verification flow as before
- Fallback to console logging if SMS fails
- Support for Indian phone numbers (+91)

---

## 📱 Step 1: Create MSG91 Account (FREE)

1. Go to https://msg91.com/
2. Click **"Sign Up Free"** or **"Start Free Trial"**
3. Fill in your details:
   - Name
   - Email
   - Phone number (Indian number)
   - Company name
4. Verify your email and phone number
5. You'll get:
   - **100 FREE SMS credits** (worth ₹20)
   - **Auth Key** for API access

---

## 🔑 Step 2: Get Your MSG91 Auth Key

1. Login to https://control.msg91.com/
2. Go to **API** section in the left sidebar
3. Copy your **Auth Key** (looks like: `123456A7bCdEfGhIjK8lMnOp`)
4. Keep this safe - you'll need it for configuration

### Optional: Get Sender ID (Recommended)

1. Go to **Configuration** → **Sender ID** in MSG91 dashboard
2. Click **"Add Sender ID"**
3. Enter a 6-character name (e.g., `CITBGS` for CityBlogs)
4. Submit for approval (takes 2-3 days)
5. **For testing**: You can use default Sender ID: `TC`

---

## 🔧 Step 3: Update appsettings.json

Your `appsettings.json` already has the MSG91 configuration added. Just update the values:

### Location:
`c:\Users\window 10\Desktop\CityBlogs\CityBlogs\appsettings.json`

### Update these values:

```json
{
  "SmsProvider": "Msg91",
  "Msg91Settings": {
    "AuthKey": "YOUR_MSG91_AUTH_KEY_HERE",
    "SenderId": "CITBGS",
    "Route": "4",
    "TemplateId": "your-template-id-optional"
  }
}
```

### Configuration Explained:

- **AuthKey**: Your MSG91 Auth Key (from Step 2)
- **SenderId**: Your approved sender ID (use `TXTIND` for testing)
- **Route**: 
  - `4` = Transactional (fastest, for OTPs) - **Recommended**
  - `1` = Promotional
- **TemplateId**: Optional (only needed if using DLT templates)

### Example Configuration:

```json
{
  "SmsProvider": "Msg91",
  "Msg91Settings": {
    "AuthKey": "123456A7bCdEfGhIjK8lMnOp",
    "SenderId": "TXTIND",
    "Route": "4"
  }
}
```

---

## 🚀 Step 4: Test the SMS Feature

1. **Make sure you updated appsettings.json** with your MSG91 Auth Key

2. **Restart backend server**:
   ```bash
   cd c:\Users\window 10\Desktop\CityBlogs\CityBlogs
   dotnet run
   ```

3. **Look for this message** in console:
   ```
   🔔 SMS Provider: MSG91 (Supports Indian numbers)
   ```

4. **Register a new user**:
   - Go to http://localhost:3000/register
   - Fill in username, email, password
   - **Select "SMS" verification method**
   - **Enter Indian phone number**: `+919876543210` (with +91)
   
5. **Check your phone** for SMS with OTP

6. **Enter the OTP** to verify

---

## ✅ Success Indicators

You'll know it's working when:
- ✓ Console shows: `🔔 SMS Provider: MSG91 (Supports Indian numbers)`
- ✓ Console shows: `✅ SMS sent successfully via MSG91 to +919876543210`
- ✓ You receive an SMS on your Indian phone
- ✓ SMS says: "Your CityBlogs verification OTP is: 123456. Valid for 10 minutes."
- ✓ OTP verification completes successfully

---

## 🔄 Switching Between Providers

To switch between MSG91 and Twilio, just change the `SmsProvider` in `appsettings.json`:

### Use MSG91 (for Indian numbers):
```json
{
  "SmsProvider": "Msg91"
}
```

### Use Twilio (for other countries):
```json
{
  "SmsProvider": "Twilio"
}
```

The system will automatically use the correct provider when you restart!

---

## 🐛 Troubleshooting

### "Failed to send SMS: Authentication failed"
**Solution:**
- Verify your MSG91 Auth Key is correct
- Make sure there are no extra spaces
- Check if Auth Key is active in MSG91 dashboard

### "Invalid sender ID"
**Solution:**
- Use `TXTIND` as SenderId for testing
- Or wait for your custom Sender ID to be approved
- Change in appsettings.json: `"SenderId": "TXTIND"`

### "SMS not received"
**Solutions:**
- Check MSG91 Dashboard → **Reports** → **View Details**
- Verify phone number format: `+919876543210`
- Ensure you have SMS credits remaining
- Check if number is in DND (Do Not Disturb) registry

### "Out of credits"
**Solutions:**
- Check balance in MSG91 dashboard
- Recharge your account (as low as ₹100 for 400+ SMS)
- Free trial gives 100 SMS - enough for testing!

### "DLT registration required"
**Note:** For production use in India, you need DLT registration:
- Only applies when sending to real users
- Not needed for testing with your own number
- MSG91 helps with DLT registration in their dashboard

---

## 💰 Cost Information

### **Free Trial:**
- 100 FREE SMS credits
- Perfect for testing
- No credit card required

### **Paid Plans (Very Affordable):**
- **Transactional SMS**: ₹0.20 - ₹0.25 per SMS (less than 1 cent!)
- **No monthly fees**
- **No minimums**
- Pay only for what you use

### **Example Costs:**
- ₹100 recharge = 400-500 SMS
- 100 OTP SMS/month = ₹20-25
- 1000 OTP SMS/month = ₹200-250
- **Very cheap for Indian market!**

### **Comparison:**
| Provider | Cost per SMS | Indian Support | Free Credits |
|----------|-------------|----------------|--------------|
| MSG91 | ₹0.20-0.25 | ✅ Excellent | 100 SMS |
| Twilio | $0.0075 (₹0.60) | ❌ Limited | $15 |

---

## 🔒 Security Best Practices

### **Option 1: Environment Variables (Recommended)**

```powershell
$env:SmsProvider="Msg91"
$env:Msg91Settings__AuthKey="your-auth-key"
$env:Msg91Settings__SenderId="TXTIND"
$env:Msg91Settings__Route="4"
```

### **Option 2: User Secrets (Development)**

```bash
cd c:\Users\window 10\Desktop\CityBlogs\CityBlogs
dotnet user-secrets set "SmsProvider" "Msg91"
dotnet user-secrets set "Msg91Settings:AuthKey" "your-auth-key"
dotnet user-secrets set "Msg91Settings:SenderId" "TXTIND"
dotnet user-secrets set "Msg91Settings:Route" "4"
```

---

## 📞 Phone Number Formats

MSG91 accepts phone numbers in multiple formats:

### **Recommended Format:**
```
+919876543210
```

### **Also Accepts:**
```
919876543210
9876543210
+91 9876543210
+91-9876543210
```

The service automatically cleans and formats the number!

---

## 🌍 Other Countries Support

MSG91 also supports SMS to other countries, but it's optimized for India:

| Country | Support | Recommended Provider |
|---------|---------|---------------------|
| India 🇮🇳 | ✅ Excellent | MSG91 |
| USA 🇺🇸 | ⚠️ Available | Twilio (better) |
| UK 🇬🇧 | ⚠️ Available | Twilio (better) |
| Other | ⚠️ Available | Check MSG91 pricing |

**Tip:** Use MSG91 for Indian users, Twilio for international users!

---

## 📧 Fallback Options

If SMS fails or you run out of credits:
- System automatically falls back to console logging (development)
- OTP will be printed in backend console
- Users can switch to **Email verification** instead
- No errors or crashes!

---

## 🎯 Next Steps

1. ✅ Create MSG91 account: https://msg91.com/
2. ✅ Get your Auth Key from dashboard
3. ✅ Update `appsettings.json` with Auth Key
4. ✅ Set `SmsProvider` to `"Msg91"`
5. ✅ Restart backend: `dotnet run`
6. ✅ Test with your Indian phone number
7. ✅ Verify OTP works
8. 🎉 Ready for production!

---

## 📝 Alternative: Using Both Providers

You can keep both Twilio and MSG91 configured and switch based on country:

### Future Enhancement (Optional):
- Detect phone number country code
- Use MSG91 for +91 (India)
- Use Twilio for other countries
- Automatic fallback if one fails

This is already supported - just configure both in `appsettings.json`!

---

## 🆘 Need Help?

### MSG91 Support:
- Email: support@msg91.com
- Chat: Available in dashboard
- Docs: https://docs.msg91.com/

### Common Issues:
- **Credits exhausted**: Recharge for ₹100 (400+ SMS)
- **Sender ID not approved**: Use `TXTIND` for testing
- **DLT issues**: Only for production, not for testing
- **Number format**: System auto-formats, but use +91 prefix

---

## ✨ Benefits of This Implementation

1. ✅ **Indian Number Support**: Full support for +91 numbers
2. ✅ **Cost Effective**: ₹0.20 per SMS vs Twilio's ₹0.60
3. ✅ **Easy to Use**: Simple setup, no complex configuration
4. ✅ **Flexible**: Switch between providers easily
5. ✅ **Reliable**: Automatic fallback to console if SMS fails
6. ✅ **No Breaking Changes**: Same API, same user flow

---

**Your CityBlogs app now supports Indian phone numbers! 🎉**

**For Testing:**
Use your own Indian mobile number and verify it works before going to production!
