/**
 * SMS OTP sender - Twilio (international) or Fast2SMS (India)
 * Set SMS_PROVIDER=twilio or fast2sms in .env.local
 */

const SMS_PROVIDER = process.env.SMS_PROVIDER || "twilio"

export async function sendOtpSms(phone: string, otp: string): Promise<void> {
  const normalized = phone.replace(/^\+/, "") // Remove + for API
  
  if (SMS_PROVIDER === "fast2sms") {
    await sendViaFast2SMS(normalized, otp)
  } else {
    await sendViaTwilio(normalized, otp)
  }
}

async function sendViaTwilio(phone: string, otp: string): Promise<void> {
  const twilio = require("twilio")
  const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN)
  const from = process.env.TWILIO_PHONE_NUMBER
  
  const appName = process.env.NEXT_PUBLIC_APP_NAME || "UIDAI"
  
  await client.messages.create({
    body: `Your ${appName} OTP is ${otp}. Valid for 5 minutes. Do not share.`,
    from: from,
    to: phone.startsWith("+") ? phone : `+${phone}`,
  })
}

async function sendViaFast2SMS(phone: string, otp: string): Promise<void> {
  const appName = process.env.NEXT_PUBLIC_APP_NAME || "UIDAI"
  const message = encodeURIComponent(
    `Your ${appName} OTP is ${otp}. Valid for 5 min. - UIDAI`
  )
  
  const response = await fetch(
    `https://www.fast2sms.com/dev/bulkV2?authorization=${process.env.FAST2SMS_API_KEY}&route=otp&variables_values=${otp}&numbers=${phone}`,
    { method: "GET" }
  )
  
  if (!response.ok) {
    const err = await response.json().catch(() => ({}))
    throw new Error(err.message || "Failed to send SMS")
  }
}
