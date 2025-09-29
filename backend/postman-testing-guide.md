# 🧪 FoodConnect Authentication API - Postman Testing Guide

## 📋 Overview
This guide covers testing all authentication endpoints for the FoodConnect application. The system uses **simplified authentication** where users can log in immediately after registration (no email verification required) and **OTP-based password reset**.

## 🔧 Setup Instructions

### 1. Environment Setup in Postman
Create a new environment in Postman with these variables:

```
BASE_URL: http://localhost:5000
JWT_TOKEN: (will be populated automatically)
TEST_EMAIL: your-email@example.com
TEST_PASSWORD: testpassword123
USER_ID: (will be populated automatically)
OTP_CODE: (will be populated manually during testing)
```

### 2. Server Setup
Make sure your backend server is running:
```bash
cd "E:\Food Connect\backend"
npm run dev
```

---

## 🧪 Test Scenarios

### 1. 👤 **User Registration (Donor)**

**Endpoint:** `POST {{BASE_URL}}/auth/register`

**Headers:**
```
Content-Type: application/json
```

**Body (JSON):**
```json
{
  "name": "John Doe",
  "email": "{{TEST_EMAIL}}",
  "password": "{{TEST_PASSWORD}}",
  "role": "donor"
}
```

**Expected Response (201):**
```json
{
  "success": true,
  "message": "User registered successfully and logged in.",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "66f8a1b2c3d4e5f6a7b8c9d0",
    "name": "John Doe",
    "email": "test@example.com",
    "role": "donor",
    "createdAt": "2024-12-19T10:30:00.000Z",
    "updatedAt": "2024-12-19T10:30:00.000Z"
  }
}
```

**Post-Test Script (Save Token):**
```javascript
if (pm.response.code === 201) {
    const response = pm.response.json();
    pm.environment.set("JWT_TOKEN", response.token);
    pm.environment.set("USER_ID", response.user.id);
    console.log("✅ Registration successful, token saved");
}
```

---

### 2. 🏢 **User Registration (NGO)**

**Endpoint:** `POST {{BASE_URL}}/auth/register`

**Body (JSON):**
```json
{
  "name": "Jane Smith",
  "email": "ngo@example.com",
  "password": "{{TEST_PASSWORD}}",
  "role": "ngo",
  "organizationName": "Food Relief Foundation"
}
```

**Expected Response (201):**
```json
{
  "success": true,
  "message": "User registered successfully and logged in.",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "66f8a1b2c3d4e5f6a7b8c9d1",
    "name": "Jane Smith",
    "email": "ngo@example.com",
    "role": "ngo",
    "organizationName": "Food Relief Foundation",
    "createdAt": "2024-12-19T10:35:00.000Z",
    "updatedAt": "2024-12-19T10:35:00.000Z"
  }
}
```

---

### 3. 🔐 **User Login**

**Endpoint:** `POST {{BASE_URL}}/auth/login`

**Body (JSON):**
```json
{
  "email": "{{TEST_EMAIL}}",
  "password": "{{TEST_PASSWORD}}"
}
```

**Expected Response (200):**
```json
{
  "success": true,
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "66f8a1b2c3d4e5f6a7b8c9d0",
    "name": "John Doe",
    "email": "test@example.com",
    "role": "donor",
    "createdAt": "2024-12-19T10:30:00.000Z",
    "updatedAt": "2024-12-19T10:30:00.000Z"
  }
}
```

---

### 4. 👤 **Get User Profile** (Protected Route)

**Endpoint:** `GET {{BASE_URL}}/auth/profile`

**Headers:**
```
Authorization: Bearer {{JWT_TOKEN}}
```

**Expected Response (200):**
```json
{
  "success": true,
  "user": {
    "id": "66f8a1b2c3d4e5f6a7b8c9d0",
    "name": "John Doe",
    "email": "test@example.com",
    "role": "donor",
    "createdAt": "2024-12-19T10:30:00.000Z",
    "updatedAt": "2024-12-19T10:30:00.000Z"
  }
}
```

---

### 5. 🔄 **Refresh Token** (Protected Route)

**Endpoint:** `POST {{BASE_URL}}/auth/refresh`

**Headers:**
```
Authorization: Bearer {{JWT_TOKEN}}
```

**Expected Response (200):**
```json
{
  "success": true,
  "message": "Token refreshed successfully",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

---

### 6. 📧 **Request Password Reset OTP**

**Endpoint:** `POST {{BASE_URL}}/auth/request-password-reset-otp`

**Body (JSON):**
```json
{
  "email": "{{TEST_EMAIL}}"
}
```

**Expected Response (200):**
```json
{
  "success": true,
  "message": "If your email is registered with us, you will receive a password reset OTP shortly.",
  "expiryMinutes": 10
}
```

**🔍 Check Console Logs:** In development mode, the OTP will be logged to the server console:
```
✅ Password reset OTP sent to: test@example.com
🔑 OTP: 123456 (expires: 2024-12-19T10:40:00.000Z)
```

**📝 Manual Step:** Copy the OTP from console logs and set it in Postman environment:
```
OTP_CODE: 123456
```

---

### 7. ⏰ **Check OTP Status**

**Endpoint:** `POST {{BASE_URL}}/auth/check-otp-status`

**Body (JSON):**
```json
{
  "email": "{{TEST_EMAIL}}"
}
```

**Expected Response (200) - Active OTP:**
```json
{
  "success": true,
  "hasActiveOTP": true,
  "timeRemaining": {
    "totalSeconds": 420,
    "minutes": 7,
    "seconds": 0,
    "formattedTime": "7m 0s",
    "expired": false
  },
  "expiresAt": "2024-12-19T10:40:00.000Z",
  "message": "OTP is valid for 7m 0s more"
}
```

**Expected Response (200) - No OTP:**
```json
{
  "success": true,
  "hasActiveOTP": false,
  "message": "No active OTP found"
}
```

---

### 8. 🔑 **Reset Password with OTP**

**Endpoint:** `POST {{BASE_URL}}/auth/reset-password-otp`

**Body (JSON):**
```json
{
  "email": "{{TEST_EMAIL}}",
  "otp": "{{OTP_CODE}}",
  "newPassword": "newpassword123"
}
```

**Expected Response (200):**
```json
{
  "success": true,
  "message": "Password reset successful! You are now logged in.",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "66f8a1b2c3d4e5f6a7b8c9d0",
    "name": "John Doe",
    "email": "test@example.com",
    "role": "donor",
    "createdAt": "2024-12-19T10:30:00.000Z",
    "updatedAt": "2024-12-19T10:45:00.000Z"
  }
}
```

**Post-Test Script (Update Password):**
```javascript
if (pm.response.code === 200) {
    pm.environment.set("TEST_PASSWORD", "newpassword123");
    const response = pm.response.json();
    pm.environment.set("JWT_TOKEN", response.token);
    console.log("✅ Password reset successful, new token saved");
}
```

---

### 9. 🚪 **User Logout**

**Endpoint:** `POST {{BASE_URL}}/auth/logout`

**Headers:**
```
Authorization: Bearer {{JWT_TOKEN}}
```

**Expected Response (200):**
```json
{
  "success": true,
  "message": "Logged out successfully",
  "data": {
    "user": "John Doe",
    "timestamp": "2024-12-19T10:50:00.000Z"
  }
}
```

---

## 🚨 Error Testing Scenarios

### 1. **Registration Errors**

#### Missing Required Fields
```json
{
  "email": "test@example.com",
  "password": "123456"
  // Missing name and role
}
```
**Expected:** `400 Bad Request`

#### Invalid Role
```json
{
  "name": "Test User",
  "email": "test@example.com", 
  "password": "123456",
  "role": "invalid_role"
}
```
**Expected:** `400 Bad Request`

#### NGO Missing Organization Name
```json
{
  "name": "Test NGO",
  "email": "ngo@example.com",
  "password": "123456",
  "role": "ngo"
  // Missing organizationName
}
```
**Expected:** `400 Bad Request`

#### Duplicate Email
Register the same email twice.
**Expected:** `409 Conflict`

### 2. **Login Errors**

#### Invalid Credentials
```json
{
  "email": "{{TEST_EMAIL}}",
  "password": "wrongpassword"
}
```
**Expected:** `401 Unauthorized`

#### Non-existent Email
```json
{
  "email": "nonexistent@example.com",
  "password": "{{TEST_PASSWORD}}"
}
```
**Expected:** `401 Unauthorized`

### 3. **OTP Errors**

#### Invalid OTP Format
```json
{
  "email": "{{TEST_EMAIL}}",
  "otp": "12345", // Only 5 digits instead of 6
  "newPassword": "newpassword123"
}
```
**Expected:** `400 Bad Request`

#### Expired OTP
Wait 10+ minutes after requesting OTP, then try to use it.
**Expected:** `400 Bad Request` with errorCode: "EXPIRED_OTP"

#### Wrong OTP
```json
{
  "email": "{{TEST_EMAIL}}",
  "otp": "999999", // Wrong OTP
  "newPassword": "newpassword123"
}
```
**Expected:** `400 Bad Request` with errorCode: "INVALID_OTP"

### 4. **Protected Route Errors**

#### Missing Token
Test profile endpoint without Authorization header.
**Expected:** `401 Unauthorized`

#### Invalid Token
```
Authorization: Bearer invalid_token_here
```
**Expected:** `401 Unauthorized`

---

## 📊 Testing Checklist

### ✅ Registration Flow
- [ ] Donor registration with valid data
- [ ] NGO registration with valid data  
- [ ] Registration with missing fields
- [ ] Registration with invalid role
- [ ] NGO registration without organization name
- [ ] Duplicate email registration
- [ ] Immediate login after registration (no verification needed)

### ✅ Login Flow
- [ ] Valid login credentials
- [ ] Invalid password
- [ ] Non-existent email
- [ ] Role verification (optional field)

### ✅ Protected Routes
- [ ] Profile access with valid token
- [ ] Profile access without token
- [ ] Profile access with invalid token
- [ ] Token refresh functionality

### ✅ OTP Password Reset Flow
- [ ] Request OTP for existing email
- [ ] Request OTP for non-existent email (security: same response)
- [ ] Check OTP status with active OTP
- [ ] Check OTP status without OTP
- [ ] Reset password with valid OTP
- [ ] Reset password with expired OTP
- [ ] Reset password with invalid OTP
- [ ] Reset password with wrong format OTP
- [ ] Automatic login after successful reset

### ✅ Security Features
- [ ] Password hashing (never returned in responses)
- [ ] JWT token generation and validation
- [ ] Email enumeration protection
- [ ] OTP expiry enforcement
- [ ] Rate limiting (if implemented)

---

## 💡 Testing Tips

1. **Environment Variables**: Use Postman environments to easily switch between test data
2. **Console Monitoring**: Keep an eye on server console logs for OTP codes in development
3. **Token Management**: Use Post-Test Scripts to automatically save JWT tokens
4. **Sequential Testing**: Test registration → login → protected routes → logout in sequence
5. **Error Validation**: Always test both success and error scenarios
6. **Timing**: Test OTP expiry by waiting 10+ minutes between request and usage

## 🔄 Complete Test Workflow

1. **Start Fresh**: Register a new user
2. **Verify Immediate Access**: Confirm user is logged in immediately (no verification)
3. **Test Protected Routes**: Access profile with the token
4. **Test Password Reset**: Use OTP flow to reset password
5. **Verify New Credentials**: Login with new password
6. **Clean Logout**: Test logout functionality

This comprehensive testing approach ensures your authentication system is robust and user-friendly! 🚀