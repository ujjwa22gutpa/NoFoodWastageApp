# 🚀 QUICK POSTMAN SETUP GUIDE

## 📋 Step 1: Start the Server
```bash
cd "e:\Food Connect\backend"
node index.js
```
**✅ Verify:** You should see:
- 🚀 Server running on http://localhost:5000
- ✅ MongoDB connected successfully

## 📋 Step 2: Import Postman Collection
1. Open Postman
2. Click **Import** button
3. Select **File** tab
4. Browse and select: `Food-Connect-Email-Verification.postman_collection.json`
5. Click **Import**

## 📋 Step 3: Set Environment Variable
1. In Postman, create new environment or use existing
2. Add variable:
   - **Variable:** `baseUrl`
   - **Value:** `http://localhost:5000/api`

## 🧪 Step 4: Run Tests in Order

### ✅ TEST 1: Register User
- **Method:** POST
- **URL:** `{{baseUrl}}/auth/register`
- **Body:** 
```json
{
  "name": "Postman Test User",
  "email": "postmantest@example.com", 
  "password": "testpass123",
  "role": "donor"
}
```
- **Expected:** Status 201, `"verified": false`

### ❌ TEST 2: Login (Unverified)
- **Method:** POST  
- **URL:** `{{baseUrl}}/auth/login`
- **Body:**
```json
{
  "email": "postmantest@example.com",
  "password": "testpass123",
  "role": "donor"
}
```
- **Expected:** Status 401, `"requiresVerification": true`

### ✅ TEST 3: Verify Email
- **Method:** GET
- **URL:** `{{baseUrl}}/auth/verify-email?token=dev-mode-verification-token&email=postmantest@example.com`
- **Expected:** Status 200, `"verified": true`

### ✅ TEST 4: Login (Verified)
- **Method:** POST
- **URL:** `{{baseUrl}}/auth/login`  
- **Body:** Same as Test 2
- **Expected:** Status 200, JWT token returned

### ✅ TEST 5: Resend Verification
- **Method:** POST
- **URL:** `{{baseUrl}}/auth/resend-verification`
- **Body:**
```json
{
  "email": "postmantest@example.com"
}
```
- **Expected:** Status 400, "Email is already verified"

## 🎯 SUCCESS INDICATORS

**✅ All Tests Should Show:**
- Correct HTTP status codes
- Proper JSON responses
- Clear success/error messages
- User verification state changes
- JWT token after verification

## 🔧 Development Mode Notes

- **Special Token:** `dev-mode-verification-token` works for any email
- **Console Logs:** Check server console for detailed verification logs
- **Email Service:** Uses development fallback (no real emails sent)

## 🚨 Troubleshooting

**Server Issues:**
- Ensure MongoDB is running
- Check port 5000 is available
- Restart server if needed

**Test Failures:**
- Verify JSON formatting
- Check Content-Type headers
- Ensure environment variable is set

## 🎉 Expected Results

**Phase 2 Email Verification Working:**
- ✅ Registration creates unverified accounts
- ✅ Login blocks unverified users
- ✅ Email verification activates accounts  
- ✅ Verified users can login successfully
- ✅ All error cases handled properly

**Ready to test? Start with TEST 1 and follow the sequence!**