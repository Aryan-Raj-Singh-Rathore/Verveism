# Quick Test Guide - Error Messages 🧪

## 🎯 How to Test Error Messages

### Prerequisites:
1. Backend running: `dotnet run` in CityBlogs folder
2. Frontend running: `npm start` in frontend folder
3. Browser console open (F12) to see logs

---

## ✅ Authentication Tests

### Test 1: Duplicate Username
1. Register a user: `testuser1`
2. Try to register again with same username
3. **Expected**: "This username is already taken. Please choose a different username."

### Test 2: Duplicate Email
1. Register with email: `test@example.com`
2. Try to register again with same email
3. **Expected**: "This email is already registered. Please use a different email or try logging in."

### Test 3: Wrong Username (Login)
1. Go to login page
2. Enter non-existent username
3. **Expected**: "No account found with this username. Please check your username or register for a new account."

### Test 4: Wrong Password
1. Go to login page
2. Enter correct username, wrong password
3. **Expected**: "Incorrect password. Please try again or reset your password."

### Test 5: Invalid OTP
1. Complete login (username/password correct)
2. Enter wrong OTP code
3. **Expected**: "Invalid OTP code. Please check the code and try again."

### Test 6: Expired OTP
1. Complete login
2. Wait 11 minutes (OTP expires in 10 min)
3. Enter the old OTP
4. **Expected**: "This OTP has expired. Please request a new one."

---

## 📝 Blog Operations Tests

### Test 7: Access Deleted Blog
1. Note a blog ID (e.g., 5)
2. Admin deletes the blog
3. Try to access `/blog/5`
4. **Expected**: "Blog not found. It may have been deleted or the ID is incorrect."

### Test 8: Like Without Login
1. Logout
2. Try to click the Like button on any blog
3. **Expected**: "Please login to like posts"

### Test 9: Double Like
1. Login
2. Like a blog post
3. Try to like it again
4. **Expected**: "You have already liked this post."

### Test 10: Comment Without Login
1. Logout
2. Try to post a comment
3. **Expected**: "You must be logged in to post a comment."

---

## ⭐ Review Tests

### Test 11: Duplicate Review
1. Login
2. Review a blog (rate and comment)
3. Try to review the same blog again
4. **Expected**: "You have already reviewed this blog. You can edit your existing review instead."

### Test 12: Invalid Rating
1. Try to submit review with 0 stars (if possible)
2. **Expected**: "Rating must be between 1 and 5 stars."

---

## 🏙️ City/Content Tests

### Test 13: Non-existent City
1. Search for a city that doesn't exist: "Atlantis"
2. **Expected**: "City not found. Please try a different city name." or custom message

### Test 14: Failed Data Load
1. Stop backend server
2. Try to load home page
3. **Expected**: "Failed to load blogs. Please refresh the page."

---

## 🔖 Wishlist Tests

### Test 15: Wishlist Without Login
1. Logout
2. Try to add to wishlist
3. **Expected**: "Please login to add to wishlist"

---

## 👨‍💼 Admin Tests

### Test 16: Create Duplicate City
1. Login as admin
2. Try to create a city that already exists
3. **Expected**: Backend validation error with clear message

### Test 17: Delete Blog
1. Login as admin
2. Delete a blog
3. **Expected**: "Blog deleted successfully" (success case)
4. Try to delete same blog again
5. **Expected**: "Blog not found. It may have already been deleted."

---

## 🎨 Visual Indicators

### Success Messages (Green):
- ✅ "Registration successful! Please check your email for OTP."
- ✅ "Login successful!"
- ✅ "Comment posted!"
- ✅ "Blog created successfully"

### Error Messages (Red):
- ❌ All error scenarios listed above

### Toast Display:
- Appears at top-right of screen
- Auto-dismisses after 4-5 seconds
- Can be manually dismissed with X button

---

## 🐛 Common Issues & Solutions

### Issue: No error message shown
**Check:**
1. Is toast notification library imported?
2. Is backend returning `{ message: "..." }` format?
3. Is frontend extracting `error.response?.data?.message`?

### Issue: Shows "undefined" or "[object Object]"
**Fix:**
1. Backend must return: `new { message = "Error text" }`
2. Frontend must extract: `error.response?.data?.message`

### Issue: Generic error shown
**Reason:**
- Backend API is down or returning 500 error
- Fallback message is being used
- This is expected behavior!

---

## 📊 Quick Test Matrix

| Feature | Test Case | Expected Message |
|---------|-----------|-----------------|
| Register | Duplicate username | "This username is already taken..." |
| Register | Duplicate email | "This email is already registered..." |
| Login | Wrong username | "No account found with this username..." |
| Login | Wrong password | "Incorrect password..." |
| OTP | Invalid code | "Invalid OTP code..." |
| OTP | Expired code | "This OTP has expired..." |
| Like | Already liked | "You have already liked this post." |
| Review | Duplicate | "You have already reviewed this blog..." |
| Comment | Not logged in | "You must be logged in to post a comment." |
| Blog | Not found | "Blog not found. It may have been deleted..." |

---

## 🚀 Quick Start Testing

### 1. Create Test User:
```
Username: testuser123
Email: testuser123@example.com
Password: password123
```

### 2. Try to register again with same credentials:
- ✅ Should see username/email error

### 3. Login with wrong password:
- ✅ Should see password error

### 4. Login correctly and enter wrong OTP:
- ✅ Should see OTP error

### 5. Access blog, try to like twice:
- ✅ Should see duplicate like error

---

## ✅ Success Criteria

All tests pass when:
1. ✅ Every error shows a clear message
2. ✅ Message is specific to the error
3. ✅ Message suggests what to do next
4. ✅ Toast notification appears
5. ✅ No technical jargon shown
6. ✅ No "undefined" or "[object Object]"

---

## 📱 Test on Both Frontends

Remember to test on:
1. **Main Frontend** (localhost:3000)
2. **Details Frontend** (localhost:3001 or other port)

Both should show identical error messages!

---

## 🎯 Priority Test Scenarios

**Must Test (High Priority):**
1. ✅ Register with existing username
2. ✅ Register with existing email
3. ✅ Login with wrong password
4. ✅ Invalid OTP entry
5. ✅ Like without login

**Should Test (Medium Priority):**
6. ✅ Double like
7. ✅ Duplicate review
8. ✅ Comment without login
9. ✅ Access deleted blog

**Nice to Test (Low Priority):**
10. ✅ Expired OTP
11. ✅ City not found
12. ✅ Failed data load

---

**Happy Testing! 🎉**

If all messages are clear and helpful, the implementation is successful! ✅
