/**
 * OTP Utilities - Secure 6-digit OTP generation and verification
 * - 5 minute validity
 * - One-time use only
 * - Bcrypt hashed storage
 */

import bcrypt from "bcryptjs"
import { randomInt } from "crypto"

const OTP_LENGTH = 6
const OTP_EXPIRY_MINUTES = 5
const BCRYPT_ROUNDS = 10

/** Generate secure 6-digit OTP */
export function generateOtp(): string {
  const min = Math.pow(10, OTP_LENGTH - 1) // 100000
  const max = Math.pow(10, OTP_LENGTH) - 1  // 999999
  return randomInt(min, max + 1).toString()
}

/** Hash OTP for secure storage */
export async function hashOtp(otp: string): Promise<string> {
  return bcrypt.hash(otp, BCRYPT_ROUNDS)
}

/** Verify OTP against hash */
export async function verifyOtp(plainOtp: string, hashedOtp: string): Promise<boolean> {
  return bcrypt.compare(plainOtp, hashedOtp)
}

/** Get expiry time (5 minutes from now) */
export function getOtpExpiry(): Date {
  const expiry = new Date()
  expiry.setMinutes(expiry.getMinutes() + OTP_EXPIRY_MINUTES)
  return expiry
}

export const OTP_CONFIG = {
  length: OTP_LENGTH,
  expiryMinutes: OTP_EXPIRY_MINUTES,
  maxAttempts: 5,
  rateLimitWindowMs: 60 * 1000, // 1 minute
  maxRequestsPerWindow: 3,
} as const
