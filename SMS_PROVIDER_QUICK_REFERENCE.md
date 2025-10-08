# SMS Provider Quick Reference 📱

## Quick Decision Guide

**Choose MSG91 if:**
- ✅ You need to send SMS to Indian phone numbers (+91)
- ✅ You want cheaper rates (₹0.20 vs ₹0.60 per SMS)
- ✅ You're targeting Indian users
- ✅ You want 100 free SMS to start

**Choose Twilio if:**
- ✅ You need to send SMS to US/international numbers
- ✅ You need global SMS coverage
- ✅ You prefer a more established provider

---

## Quick Setup

### 1️⃣ Using MSG91 (for India 🇮🇳)

**File:** `appsettings.json`
```json
{
  "SmsProvider": "Msg91",
  "Msg91Settings": {
    "AuthKey": "YOUR_MSG91_AUTH_KEY",
    "SenderId": "TXTIND",
    "Route": "4"
  }
}
```

**Get Auth Key:** https://control.msg91.com/ → API → Copy Auth Key

**Full Guide:** `MSG91_SMS_SETUP_GUIDE.md`

---

### 2️⃣ Using Twilio (for International)

**File:** `appsettings.json`
```json
{
  "SmsProvider": "Twilio",
  "TwilioSettings": {
    "AccountSid": "ACxxxxxxxxxxxxxx",
    "AuthToken": "your-auth-token",
    "PhoneNumber": "+1234567890"
  }
}
```

**Get Credentials:** https://console.twilio.com/

**Full Guide:** `TWILIO_SMS_SETUP_GUIDE.md`

---

## Switching Providers

Just change the `"SmsProvider"` value and restart:

```json
"SmsProvider": "Msg91"    // For Indian numbers
"SmsProvider": "Twilio"   // For international
```

Then restart backend:
```bash
cd c:\Users\window 10\Desktop\CityBlogs\CityBlogs
dotnet run
```

---

## Verification

After starting, check console for:
```
🔔 SMS Provider: MSG91 (Supports Indian numbers)
```
or
```
🔔 SMS Provider: Twilio
```

---

## Cost Comparison

| Feature | MSG91 | Twilio |
|---------|-------|--------|
| India SMS | ₹0.20 | ₹0.60 |
| USA SMS | ₹1.50 | ₹0.60 |
| Free Credits | 100 SMS | $15 (~500 SMS) |
| Monthly Fee | ₹0 | ₹0 |
| Best For | 🇮🇳 India | 🌍 International |

---

## Testing

### Test with Indian Number:
1. Set `"SmsProvider": "Msg91"`
2. Register with `+919876543210`
3. Receive OTP via MSG91

### Test with US Number:
1. Set `"SmsProvider": "Twilio"`
2. Register with `+15551234567`
3. Receive OTP via Twilio

---

## Troubleshooting

### MSG91 Issues:
- Check Auth Key is correct
- Use `"SenderId": "TXTIND"` for testing
- Verify you have credits: https://control.msg91.com/

### Twilio Issues:
- Verify Account SID starts with `AC`
- Check Auth Token is correct
- Trial accounts need verified numbers

---

## Current Configuration

Your current setup:
- **Provider:** MSG91 (configured in appsettings.json)
- **Status:** Ready to use
- **Next Step:** Get your MSG91 Auth Key and update configuration

---

## Quick Links

- **MSG91 Dashboard:** https://control.msg91.com/
- **MSG91 Docs:** https://docs.msg91.com/
- **Twilio Console:** https://console.twilio.com/
- **Twilio Docs:** https://www.twilio.com/docs/

---

## Need Help?

1. For MSG91 setup: See `MSG91_SMS_SETUP_GUIDE.md`
2. For Twilio setup: See `TWILIO_SMS_SETUP_GUIDE.md`
3. For code details: Check `Services/` folder in project
