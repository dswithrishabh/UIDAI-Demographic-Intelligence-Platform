# UIDAI Auth System - Architecture & Setup Guide

## Overview

Production-ready authentication with:
- **Email OTP** (Nodemailer/SMTP)
- **Phone OTP** (Twilio or Fast2SMS)
- **Google OAuth 2.0**
- **JWT sessions** via NextAuth.js v5
- **PostgreSQL** + Prisma
- **Rate limiting** and brute-force protection

---

## Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                         FRONTEND (Next.js)                           │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────────┐   │
│  │ AuthModal    │  │ SignIn Page  │  │ AuthButton (Session UI)   │   │
│  │ (Modal)      │  │ /auth/signin │  │ Sign In / User Menu       │   │
│  └──────┬───────┘  └──────┬───────┘  └────────────┬─────────────┘   │
└─────────┼─────────────────┼───────────────────────┼─────────────────┘
          │                 │                       │
          ▼                 ▼                       ▼
┌─────────────────────────────────────────────────────────────────────┐
│                         API ROUTES                                   │
│  POST /api/auth/otp/send    → Generate OTP, store hash, send         │
│  POST /api/auth/[...nextauth] → NextAuth handlers (signIn, session)  │
└─────────────────────────────────────────────────────────────────────┘
          │
          ▼
┌─────────────────────────────────────────────────────────────────────┐
│                         AUTH LAYER                                   │
│  lib/auth/otp.ts     → Generate, hash, verify OTP                    │
│  lib/auth/email.ts   → Send OTP via Nodemailer                       │
│  lib/auth/sms.ts     → Send OTP via Twilio/Fast2SMS                  │
│  lib/auth/validators.ts → Email/phone format validation              │
│  lib/auth/rate-limit.ts → In-memory rate limiting                    │
└─────────────────────────────────────────────────────────────────────┘
          │
          ▼
┌─────────────────────────────────────────────────────────────────────┐
│                         DATABASE (Prisma + PostgreSQL)               │
│  User, Account, Session, VerificationToken (NextAuth)                │
│  Otp (custom: hashed OTP, 5 min expiry, one-time use)                │
└─────────────────────────────────────────────────────────────────────┘
```

---

## Database Schema

```prisma
model User {
  id            String    @id @default(cuid())
  name          String?
  email         String?   @unique
  emailVerified DateTime?
  image         String?
  phone         String?   @unique
  phoneVerified DateTime?
  createdAt     DateTime
  updatedAt     DateTime
  accounts      Account[]
  sessions      Session[]
  otps          Otp[]
}

model Otp {
  id         String   @id
  identifier String   // email or normalized phone
  type       String   // "email" | "phone"
  hash       String   // bcrypt hashed
  expiresAt  DateTime
  used       Boolean  @default(false)
  createdAt  DateTime
}
```

---

## OTP Flow

1. **User enters email/phone** → Frontend validates format
2. **POST /api/auth/otp/send**:
   - Rate limit check (3 req/min per identifier)
   - Validate email/phone
   - Invalidate previous unused OTPs
   - Generate 6-digit OTP (crypto.randomInt)
   - Hash with bcrypt, store in DB
   - Send via Email (Nodemailer) or SMS (Twilio/Fast2SMS)
3. **User enters OTP** → `signIn("credentials", { identifier, otp })`
4. **NextAuth Credentials provider**:
   - Find valid OTP (not used, not expired)
   - Verify with bcrypt.compare
   - Mark OTP as used
   - Find or create User
   - Return JWT session

---

## Security

| Feature | Implementation |
|---------|----------------|
| OTP hashing | bcrypt (10 rounds) |
| OTP expiry | 5 minutes |
| One-time use | `used: true` after verify |
| Rate limiting | 3 OTP requests per min per identifier |
| Brute force | OTP invalidated after use; rate limit per IP |
| Email validation | Regex + format check |
| Phone validation | Indian 10-digit format |

---

## Setup Steps

### 1. Install Dependencies

```bash
npm install
```

### 2. Environment Variables

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

Fill in:
- `DATABASE_URL` - PostgreSQL connection string
- `AUTH_SECRET` - Run: `openssl rand -base64 32`
- `SMTP_*` - For email OTP (e.g. Gmail App Password)
- `TWILIO_*` or `FAST2SMS_API_KEY` - For SMS OTP
- `GOOGLE_CLIENT_ID` & `GOOGLE_CLIENT_SECRET` - For Google Sign-In (optional)

### 3. Database Setup

```bash
npx prisma generate
npx prisma db push
```

For production migrations:
```bash
npx prisma migrate dev --name init
```

### 4. Run Development Server

```bash
npm run dev
```

---

## API Reference

### POST /api/auth/otp/send

**Request:**
```json
{ "identifier": "user@example.com" }
// or
{ "identifier": "9876543210" }
```

**Success (200):**
```json
{
  "success": true,
  "message": "OTP sent to your email",
  "identifier": "user@example.com"
}
```

**Errors:**
- 400: Invalid email/phone format
- 429: Rate limit exceeded
- 500: Send failure (SMTP/SMS error)

---

## File Structure

```
app/
  api/auth/
    [...nextauth]/route.ts   # NextAuth handlers
    otp/send/route.ts        # OTP send API
  auth/signin/page.tsx       # Sign-in page
auth.ts                      # NextAuth config
lib/
  auth/
    otp.ts                   # OTP utils
    email.ts                 # Nodemailer
    sms.ts                   # Twilio/Fast2SMS
    validators.ts            # Email/phone validation
    rate-limit.ts            # Rate limiter
  prisma.ts                  # Prisma client
components/
  auth/
    AuthModal.tsx            # Modal auth UI
    AuthButton.tsx           # Sign In / User button
prisma/
  schema.prisma              # DB schema
```

---

## Vercel Deployment

1. Add env vars in Vercel Dashboard
2. Use Vercel Postgres or external PostgreSQL
3. Ensure `NEXTAUTH_URL` = your production URL
4. For email: Use SendGrid, Resend, or SMTP provider
5. For SMS: Twilio or Fast2SMS (India)
