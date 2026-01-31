"use client"

import { useState } from "react"
import emailjs from "emailjs-com"
import { Button } from "@/components/ui/button"
import { X } from "lucide-react"

interface ContactFormProps {
  onClose: () => void
}

export function ContactForm({ onClose }: ContactFormProps) {
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  const sendEmail = (e: any) => {
    e.preventDefault()
    setLoading(true)

    emailjs
      .sendForm(
        "service_3z3dx3s",
        "template_oytqmxo",
        e.target,
        "VEHQeuLShqgYMANx2"
      )
      .then(
        () => {
          setSuccess(true)
          setLoading(false)
        },
        () => {
          alert("Failed to send message")
          setLoading(false)
        }
      )
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[100] p-4">
      <div className="bg-background p-4 sm:p-6 rounded-2xl w-full max-w-[400px] relative shadow-xl max-h-[90vh] overflow-y-auto">
        
        <button
          onClick={onClose}
          className="absolute right-3 top-3"
        >
          <X className="w-5 h-5" />
        </button>

        <h2 className="text-xl font-bold mb-4">Contact Us</h2>

        {success ? (
          <p className="text-green-500">Message Sent Successfully 🎉</p>
        ) : (
          <form onSubmit={sendEmail} className="space-y-3">
            <input
              name="user_name"
              placeholder="Your Name"
              required
              className="w-full border p-2 rounded-lg"
            />
            <input
              name="user_email"
              type="email"
              placeholder="Your Email"
              required
              className="w-full border p-2 rounded-lg"
            />
            <textarea
              name="message"
              placeholder="Message"
              required
              className="w-full border p-2 rounded-lg"
            />

            <Button className="w-full">
              {loading ? "Sending..." : "Send Message"}
            </Button>
          </form>
        )}
      </div>
    </div>
  )
}
