/**
 * Email OTP sender using Nodemailer (SMTP)
 * Configure SMTP in .env.local
 */

import nodemailer from "nodemailer"

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT || "587", 10),
  secure: process.env.SMTP_SECURE === "true",
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
})

export async function sendOtpEmail(email: string, otp: string): Promise<void> {
  const appName = process.env.NEXT_PUBLIC_APP_NAME || "UIDAI Platform"
  
  await transporter.sendMail({
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to: email,
    subject: `Your OTP for ${appName}`,
    html: `
      <div style="font-family: sans-serif; max-width: 400px; margin: 0 auto;">
        <h2 style="color: #06b6d4;">Verification Code</h2>
        <p>Your OTP for signing in to ${appName} is:</p>
        <p style="font-size: 24px; font-weight: bold; letter-spacing: 4px; color: #0a0a0f;">${otp}</p>
        <p style="color: #666; font-size: 14px;">This OTP is valid for 5 minutes. Do not share it with anyone.</p>
        <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;" />
        <p style="color: #999; font-size: 12px;">If you didn't request this, please ignore this email.</p>
      </div>
    `,
    text: `Your OTP for ${appName} is ${otp}. Valid for 5 minutes. Do not share.`,
  })
}
