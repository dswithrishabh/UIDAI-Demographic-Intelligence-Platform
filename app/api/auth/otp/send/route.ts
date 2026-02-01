/**
 * OTP Send API
 * - Validates email/phone
 * - Rate limits requests
 * - Generates secure OTP
 * - Sends via Email (SMTP) or SMS (Twilio/Fast2SMS)
 * - Dev: If DB/SMTP/SMS not configured, returns OTP in response for testing
 */

import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { generateOtp, hashOtp, getOtpExpiry } from "@/lib/auth/otp"
import { getIdentifierType, normalizePhone, isValidEmail, isValidPhone } from "@/lib/auth/validators"
import { checkRateLimit } from "@/lib/auth/rate-limit"
import { createOtp, invalidatePreviousOtps } from "@/lib/auth/otp-store"
import { sendOtpEmail } from "@/lib/auth/email"
import { sendOtpSms } from "@/lib/auth/sms"

const isDev = process.env.NODE_ENV !== "production"

const schema = z.object({
  identifier: z.string().min(1, "Email or phone required"),
})

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const parsed = schema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message || "Invalid input" },
        { status: 400 }
      )
    }

    const { identifier } = parsed.data
    const trimmed = identifier.trim()

    // Validate format
    const type = getIdentifierType(trimmed)
    if (!type) {
      return NextResponse.json(
        { error: "Please enter a valid email address or phone number" },
        { status: 400 }
      )
    }

    if (type === "email" && !isValidEmail(trimmed)) {
      return NextResponse.json({ error: "Invalid email format" }, { status: 400 })
    }
    if (type === "phone" && !isValidPhone(trimmed)) {
      return NextResponse.json({ error: "Invalid phone format. Use 10-digit Indian number" }, { status: 400 })
    }

    const normalizedIdentifier = type === "phone" ? normalizePhone(trimmed) : trimmed

    // Rate limiting - use IP + identifier
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0] || req.headers.get("x-real-ip") || "unknown"
    const rateKey = `otp:${ip}:${normalizedIdentifier}`
    const rateLimit = checkRateLimit(rateKey)

    if (!rateLimit.allowed) {
      return NextResponse.json(
        { error: `Too many requests. Try again in ${rateLimit.retryAfter} seconds.` },
        { status: 429 }
      )
    }

    await invalidatePreviousOtps(normalizedIdentifier, type)

    const otp = generateOtp()
    const hash = await hashOtp(otp)
    const expiresAt = getOtpExpiry()

    await createOtp(normalizedIdentifier, type, hash, expiresAt)

    let sendSuccess = false
    const hasEmailConfig = !!(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS)
    const hasSmsConfig = type === "email" || !!(process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && process.env.TWILIO_PHONE_NUMBER) || (process.env.SMS_PROVIDER === "fast2sms" && process.env.FAST2SMS_API_KEY)

    if (type === "email" ? hasEmailConfig : hasSmsConfig) {
      try {
        if (type === "email") {
          await sendOtpEmail(normalizedIdentifier, otp)
          sendSuccess = true
        } else {
          const phoneForSms = normalizedIdentifier.startsWith("91") ? normalizedIdentifier : `91${normalizedIdentifier}`
          await sendOtpSms(phoneForSms, otp)
          sendSuccess = true
        }
      } catch (sendError) {
        console.error("[OTP Send]", sendError)
        if (!isDev) {
          return NextResponse.json(
            { error: "Failed to send OTP. Please check SMTP/SMS configuration." },
            { status: 500 }
          )
        }
      }
    } else if (isDev) {
      console.log("[OTP Dev] SMTP/SMS not configured. OTP:", otp)
    }

    const response: Record<string, unknown> = {
      success: true,
      message: sendSuccess
        ? (type === "email" ? "OTP sent to your email" : "OTP sent to your phone")
        : "Development mode: OTP generated (SMTP/SMS not configured)",
      identifier: type === "email" ? normalizedIdentifier : "***" + normalizedIdentifier.slice(-4),
    }

    // Dev fallback: return OTP so user can test without email/SMS
    if (isDev && !sendSuccess) {
      response.otp = otp
      response.devMode = true
    }

    return NextResponse.json(response)
  } catch (error) {
    console.error("[OTP Send Error]", error)
    return NextResponse.json(
      { error: "Failed to send OTP. Please try again." },
      { status: 500 }
    )
  }
}
