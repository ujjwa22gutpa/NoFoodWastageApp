/**
 * POSTMAN TESTING GUIDE - PHASE 2 EMAIL VERIFICATION SYSTEM
 * =========================================================
 * 
 * Complete step-by-step guide to test all email verification features
 * in Postman with exact request details and expected responses.
 */

# 🚀 POSTMAN TESTING GUIDE - EMAIL VERIFICATION SYSTEM

## 📋 PREREQUISITES
- Server running on: http://localhost:5000
- Postman installed and ready
- MongoDB connected

## 🧪 COMPLETE TEST FLOW (Execute in Order)

### ✅ TEST 1: USER REGISTRATION WITH EMAIL VERIFICATION

**Request Details:**
```
Method: POST
URL: http://localhost:5000/api/auth/register
Headers: 
  Content-Type: application/json

Body (raw JSON):
{
  "name": "Postman Test User",
  "email": "postmantest@example.com", 
  "password": "testpass123",
  "role": "donor"
}
```

**Expected Response (Status: 201):**
```json
{
  "success": true,
  "message": "User registered successfully. Please check your email for verification link.",
  "user": {
    "id": "...",
    "name": "Postman Test User",
    "email": "postmantest@example.com",
    "role": "donor",
    "verified": false,
    "createdAt": "...",
    "updatedAt": "..."
  }
}
```

**✅ Success Indicators:**
- Status code: 201
- "verified": false in response
- Success message mentions email verification
- Console shows: "📧 Verification email sent" or "🔧 DEV MODE: Email verification token"

---

### ❌ TEST 2: LOGIN ATTEMPT (UNVERIFIED USER - Should Fail)

**Request Details:**
```
Method: POST
URL: http://localhost:5000/api/auth/login
Headers:
  Content-Type: application/json

Body (raw JSON):
{
  "email": "postmantest@example.com",
  "password": "testpass123",
  "role": "donor"
}
```

**Expected Response (Status: 401):**
```json
{
  "success": false,
  "message": "Please verify your email address before logging in. Check your inbox for the verification link.",
  "requiresVerification": true,
  "email": "postmantest@example.com"
}
```

**✅ Success Indicators:**
- Status code: 401 (Unauthorized)
- "requiresVerification": true
- Clear verification message
- Login is properly blocked

---

### ✅ TEST 3: EMAIL VERIFICATION (DEVELOPMENT MODE)

**Request Details:**
```
Method: GET
URL: http://localhost:5000/api/auth/verify-email?token=dev-mode-verification-token&email=postmantest@example.com
Headers: (none required)
```

**Expected Response (Status: 200):**
```json
{
  "success": true,
  "message": "Email verified successfully! You can now log in to your account.",
  "user": {
    "id": "...",
    "name": "Postman Test User", 
    "email": "postmantest@example.com",
    "role": "donor",
    "verified": true,
    "verifiedAt": "..."
  }
}
```

**✅ Success Indicators:**
- Status code: 200
- "verified": true in response
- Success message confirms verification
- "verifiedAt" timestamp present

---

### ✅ TEST 4: LOGIN ATTEMPT (VERIFIED USER - Should Succeed)

**Request Details:**
```
Method: POST
URL: http://localhost:5000/api/auth/login
Headers:
  Content-Type: application/json

Body (raw JSON):
{
  "email": "postmantest@example.com",
  "password": "testpass123",
  "role": "donor"
}
```

**Expected Response (Status: 200):**
```json
{
  "success": true,
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "...",
    "name": "Postman Test User",
    "email": "postmantest@example.com", 
    "role": "donor",
    "createdAt": "...",
    "updatedAt": "..."
  }
}
```

**✅ Success Indicators:**
- Status code: 200
- JWT token present
- User object returned
- Login successful message

---

### ✅ TEST 5: RESEND VERIFICATION EMAIL

**Request Details:**
```
Method: POST
URL: http://localhost:5000/api/auth/resend-verification
Headers:
  Content-Type: application/json

Body (raw JSON):
{
  "email": "postmantest@example.com"
}
```

**Expected Response (Status: 200 or 400):**
```json
// If user already verified (Status: 400):
{
  "success": false,
  "message": "Email is already verified"
}

// If user not verified (Status: 200):
{
  "success": true,
  "message": "Verification email sent successfully. Please check your inbox."
}
```

**✅ Success Indicators:**
- Appropriate status code based on verification status
- Clear message about email status
- Proper handling of already verified users

---

## 🔧 ADDITIONAL TESTS (Error Handling)

### TEST 6: Invalid Email Verification Token
```
Method: GET
URL: http://localhost:5000/api/auth/verify-email?token=invalid-token
Expected: Status 400, "Invalid or expired verification token"
```

### TEST 7: Missing Verification Token
```
Method: GET  
URL: http://localhost:5000/api/auth/verify-email
Expected: Status 400, "Verification token is required"
```

### TEST 8: Resend for Non-existent Email
```
Method: POST
URL: http://localhost:5000/api/auth/resend-verification
Body: {"email": "nonexistent@example.com"}
Expected: Status 404, "User not found"
```

### TEST 9: Register Duplicate Email
```
Method: POST
URL: http://localhost:5000/api/auth/register  
Body: Same email as Test 1
Expected: Status 409, "User with this email already exists"
```

---

## 📊 TESTING CHECKLIST

**Phase 2 Email Verification Features:**
- [ ] ✅ Registration creates unverified account
- [ ] ✅ Login blocks unverified users  
- [ ] ✅ Email verification works (dev mode)
- [ ] ✅ Login succeeds after verification
- [ ] ✅ Resend verification works
- [ ] ✅ Error handling for invalid tokens
- [ ] ✅ Error handling for missing parameters
- [ ] ✅ Duplicate email prevention
- [ ] ✅ Proper status codes returned
- [ ] ✅ Clear error/success messages

**Security Validations:**
- [ ] ✅ Unverified users cannot login
- [ ] ✅ Invalid tokens rejected
- [ ] ✅ Expired tokens handled
- [ ] ✅ Email validation enforced
- [ ] ✅ JWT tokens issued only after verification

---

## 🚨 TROUBLESHOOTING

**If Server Not Responding:**
1. Check server is running: `cd "e:\Food Connect\backend" && node index.js`
2. Verify port 5000 is free: `netstat -ano | findstr :5000`
3. Check MongoDB connection in server logs

**If Tests Fail:**
1. Verify request URLs match exactly
2. Check Content-Type headers
3. Ensure JSON body is properly formatted
4. Check server console for detailed error logs

**Development Mode Notes:**
- Token `dev-mode-verification-token` works for any email
- Real email sending requires proper SMTP configuration
- Console shows detailed logs for debugging

---

## 🎯 SUCCESS CRITERIA

**All tests should pass with:**
- ✅ Correct HTTP status codes
- ✅ Proper JSON response format
- ✅ Expected success/error messages
- ✅ Correct user verification state changes
- ✅ JWT token generation after verification
- ✅ Proper error handling for edge cases

**🎉 If all tests pass, Phase 2 Email Verification is working perfectly!**