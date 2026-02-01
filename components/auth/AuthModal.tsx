"use client"

import { useState } from "react"
import { signIn } from "next-auth/react"
import { useRouter } from "next/navigation"
import { X, Mail, Phone, Loader2, ArrowLeft } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { getIdentifierType, isValidEmail, isValidPhone, normalizePhone } from "@/lib/auth/validators"

interface AuthModalProps {
  isOpen: boolean
  onClose: () => void
  callbackUrl?: string
}

export function AuthModal({ isOpen, onClose, callbackUrl = "/" }: AuthModalProps) {
  const router = useRouter()
  const [step, setStep] = useState<"input" | "otp">("input")
  const [identifier, setIdentifier] = useState("")
  const [otp, setOtp] = useState(["", "", "", "", "", ""])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")

  const identifierType = getIdentifierType(identifier)
  const canSendOtp = identifier.trim().length > 0 && identifierType !== null

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!canSendOtp) return

    setLoading(true)
    setError("")
    setSuccess("")

    try {
      const res = await fetch("/api/auth/otp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier: identifier.trim() }),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || "Failed to send OTP")
      }

      setSuccess(data.message || "OTP sent successfully")
      setStep("otp")

      // Dev mode: auto-fill OTP if returned
      if (data.otp && typeof data.otp === "string") {
        const digits = data.otp.slice(0, 6).split("")
        setOtp((prev) => {
          const next = [...prev]
          digits.forEach((d: string, i: number) => { next[i] = d })
          return next
        })
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send OTP")
    } finally {
      setLoading(false)
    }
  }

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    const otpValue = otp.join("")
    if (otpValue.length !== 6) {
      setError("Please enter complete 6-digit OTP")
      return
    }

    setLoading(true)
    setError("")

    try {
      const result = await signIn("credentials", {
        identifier: identifierType === "phone" ? normalizePhone(identifier.trim()) : identifier.trim(),
        otp: otpValue,
        redirect: false,
      })

      if (result?.error) {
        throw new Error("Invalid or expired OTP. Please try again.")
      }

      if (result?.ok) {
        setSuccess("Signed in successfully!")
        onClose()
        router.push(callbackUrl)
        router.refresh()
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Verification failed")
    } finally {
      setLoading(false)
    }
  }

  const handleGoogleSignIn = () => {
    setLoading(true)
    setError("")
    signIn("google", { callbackUrl })
  }

  const handleOtpChange = (index: number, value: string) => {
    if (value.length > 1) return // paste handling
    const num = value.replace(/\D/g, "")
    if (num.length > 1) return

    const next = [...otp]
    next[index] = num
    setOtp(next)
    setError("")

    // Auto-focus next
    if (num && index < 5) {
      const nextInput = document.getElementById(`otp-${index + 1}`)
      nextInput?.focus()
    }
  }

  const handleOtpPaste = (e: React.ClipboardEvent) => {
    e.preventDefault()
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6)
    const arr = pasted.split("")
    const next = [...otp]
    arr.forEach((c, i) => { next[i] = c })
    setOtp(next)
    setError("")
    document.getElementById(`otp-${Math.min(pasted.length, 5)}`)?.focus()
  }

  const handleBack = () => {
    setStep("input")
    setOtp(["", "", "", "", "", ""])
    setError("")
    setSuccess("")
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />
      <div
        className={cn(
          "relative w-full max-w-md rounded-2xl border border-border shadow-2xl",
          "glass-card overflow-hidden bg-card"
        )}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-4 border-b border-border">
          <h2 className="text-lg font-bold text-foreground">
            {step === "input" ? "Sign In" : "Verify OTP"}
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-primary/10 text-muted-foreground hover:text-foreground transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          {error && (
            <div className="rounded-xl bg-destructive/15 border border-destructive/30 px-4 py-3 text-sm text-destructive">
              {error}
            </div>
          )}
          {success && (
            <div className="rounded-xl bg-emerald-500/15 border border-emerald-500/30 px-4 py-3 text-sm text-emerald-400">
              {success}
            </div>
          )}

          {step === "input" ? (
            <>
              <form onSubmit={handleSendOtp} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-muted-foreground mb-2">
                    Email or Phone Number
                  </label>
                  <div className="relative">
                    {identifierType === "email" && (
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                    )}
                    {identifierType === "phone" && (
                      <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                    )}
                    <input
                      type="text"
                      value={identifier}
                      onChange={(e) => {
                        setIdentifier(e.target.value)
                        setError("")
                      }}
                      placeholder="email@example.com or 9876543210"
                      className={cn(
                        "w-full rounded-xl border border-border bg-background/80 px-4 py-3 text-foreground",
                        "focus:border-primary focus:ring-1 focus:ring-primary/30 outline-none",
                        "placeholder:text-muted-foreground",
                        identifierType && "pl-12"
                      )}
                    />
                  </div>
                </div>

                <Button
                  type="submit"
                  disabled={!canSendOtp || loading}
                  className="w-full h-12 text-base"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin mr-2" />
                      Sending OTP...
                    </>
                  ) : (
                    "Send OTP"
                  )}
                </Button>
              </form>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-border" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-card px-2 text-muted-foreground">Or</span>
                </div>
              </div>

              <Button
                type="button"
                variant="outline"
                onClick={handleGoogleSignIn}
                disabled={loading}
                className="w-full h-12 text-base gap-2"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path
                    fill="currentColor"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="currentColor"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="currentColor"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="currentColor"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
                Continue with Google
              </Button>
            </>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-6">
              <div>
                <p className="text-sm text-muted-foreground mb-4">
                  Enter the 6-digit OTP sent to {identifierType === "email" ? identifier : "***" + identifier.slice(-4)}
                </p>
                <div className="flex gap-2 justify-center">
                  {otp.map((digit, i) => (
                    <input
                      key={i}
                      id={`otp-${i}`}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleOtpChange(i, e.target.value)}
                      onPaste={handleOtpPaste}
                      className={cn(
                        "w-12 h-14 text-center text-xl font-semibold rounded-xl border border-border",
                        "bg-background/80 text-foreground focus:border-primary focus:ring-1 focus:ring-primary/30 outline-none"
                      )}
                    />
                  ))}
                </div>
              </div>

              <div className="flex gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleBack}
                  disabled={loading}
                  className="flex-1"
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back
                </Button>
                <Button
                  type="submit"
                  disabled={otp.join("").length !== 6 || loading}
                  className="flex-1"
                >
                  {loading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    "Verify"
                  )}
                </Button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
