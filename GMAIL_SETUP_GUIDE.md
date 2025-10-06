# Gmail SMTP Setup Guide for OTP Emails

## ✅ What's Been Configured

The email service has been updated to send real emails through Gmail's SMTP server. Now you need to configure your Gmail account.

## 📧 Step 1: Create a Gmail App Password

Google doesn't allow regular passwords for SMTP access. You need to create an "App Password":

### **Enable 2-Step Verification (Required)**
1. Go to https://myaccount.google.com/security
2. Under "Signing in to Google", click **2-Step Verification**
3. Follow the prompts to enable it (if not already enabled)

### **Generate App Password**
1. Go to https://myaccount.google.com/apppasswords
   - Or: Google Account → Security → 2-Step Verification → App passwords
2. Click **Select app** → Choose "Mail"
3. Click **Select device** → Choose "Other (Custom name)"
4. Enter a name: `CityBlogs`
5. Click **Generate**
6. **Copy the 16-character password** (example: `abcd efgh ijkl mnop`)
   - ⚠️ **IMPORTANT**: You won't be able to see this again!

## 🔧 Step 2: Update appsettings.json

1. Open: `c:\Users\window 10\Desktop\CityBlogs\CityBlogs\appsettings.json`

2. Update the `EmailSettings` section:

```json
"EmailSettings": {
  "SmtpServer": "smtp.gmail.com",
  "SmtpPort": "587",
  "SenderEmail": "your-actual-email@gmail.com",
  "SenderName": "CityBlogs",
  "Username": "your-actual-email@gmail.com",
  "Password": "your-16-char-app-password"
}
```

### **Example:**
```json
"EmailSettings": {
  "SmtpServer": "smtp.gmail.com",
  "SmtpPort": "587",
  "SenderEmail": "john.doe@gmail.com",
  "SenderName": "CityBlogs",
  "Username": "john.doe@gmail.com",
  "Password": "abcd efgh ijkl mnop"
}
```

## 🚀 Step 3: Test the Email

1. **Restart the backend server**:
   ```bash
   cd c:\Users\window 10\Desktop\CityBlogs\CityBlogs
   dotnet run
   ```

2. **Register a new user** with your REAL Gmail address

3. **Check your Gmail inbox** for the OTP email

4. **Enter the OTP** to verify

## ✅ Success Indicators

You'll know it's working when:
- ✓ Backend console shows: `✅ Email sent successfully to user@gmail.com`
- ✓ You receive an email in your Gmail inbox
- ✓ Email has subject "Verify your email" or "Your Login OTP"
- ✓ Email contains your 6-digit OTP

## 🐛 Troubleshooting

### "Failed to send email: Authentication failed"
**Solution:** 
- Make sure you're using the **App Password**, not your regular Gmail password
- Verify 2-Step Verification is enabled
- Regenerate the App Password

### "Failed to send email: Unable to connect"
**Solution:**
- Check your internet connection
- Verify port 587 is not blocked by firewall
- Try port 465 with SSL instead (update SmtpPort to "465")

### "Email not received"
**Solutions:**
- Check your Spam/Junk folder
- Make sure the sender email is correct
- Wait a few minutes (Gmail can be slow sometimes)
- Check backend console for error messages

### "Failed to send email: 5.7.8 Username and Password not accepted"
**Solution:**
- You're using your regular password instead of App Password
- Generate a new App Password and use that

## 🔒 Security Best Practices

### **Option 1: Environment Variables (Recommended for Production)**

Instead of storing the password in `appsettings.json`, use environment variables:

1. Remove the password from `appsettings.json`
2. Set environment variable:
   ```powershell
   $env:EmailSettings__Password="your-app-password"
   ```

3. The app will automatically read from environment variables

### **Option 2: User Secrets (Recommended for Development)**

```bash
cd c:\Users\window 10\Desktop\CityBlogs\CityBlogs
dotnet user-secrets init
dotnet user-secrets set "EmailSettings:Password" "your-app-password"
```

## 📧 Email Template

The OTP emails will look like this:

**Subject:** Verify your email / Your Login OTP

**Body:**
```
CityBlogs Authentication

Your OTP is 123456

This OTP will expire in 10 minutes.
```

## 🎯 Next Steps

Once Gmail is configured:
1. ✅ OTPs will be sent to real email addresses
2. ✅ Users can register with any Gmail address
3. ✅ Users will receive professional-looking OTP emails
4. ✅ Fallback to console logging if email fails

## 📝 Alternative Email Providers

If you want to use a different email provider:

### **Outlook/Hotmail**
```json
"SmtpServer": "smtp-mail.outlook.com",
"SmtpPort": "587"
```

### **Yahoo**
```json
"SmtpServer": "smtp.mail.yahoo.com",
"SmtpPort": "465"
```

### **SendGrid (Recommended for Production)**
```json
"SmtpServer": "smtp.sendgrid.net",
"SmtpPort": "587",
"Username": "apikey",
"Password": "your-sendgrid-api-key"
```

---

**Need Help?** The email service has fallback to console logging, so if email fails, you'll still see the OTP in the backend console for testing!
