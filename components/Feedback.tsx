"use client"

import { useState } from "react"
import emailjs from "emailjs-com"
import { Button } from "@/components/ui/button"
import { X } from "lucide-react"

interface FeedbackProps {
  onClose: () => void
}

export function Feedback({ onClose }: FeedbackProps) {
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  const sendFeedback = (e: any) => {
    e.preventDefault()
    setLoading(true)

    emailjs
      .sendForm(
        "service_3z3dx3s",
        "template_p51sm3e",
        e.target,
        "VEHQeuLShqgYMANx2"
      )
      .then(
        () => {
          setSuccess(true)
          setLoading(false)
        },
        () => {
          alert("Failed to send feedback")
          setLoading(false)
        }
      )
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[100] p-4">
      <div className="bg-background p-4 sm:p-6 rounded-2xl w-full max-w-[420px] relative shadow-xl max-h-[90vh] overflow-y-auto">

        <button onClick={onClose} className="absolute right-3 top-3">
          <X className="w-5 h-5" />
        </button>

        <h2 className="text-xl font-bold mb-4">Give Feedback</h2>

        {success ? (
          <p className="text-green-500">Feedback Sent Successfully 🎉</p>
        ) : (
          <form onSubmit={sendFeedback} className="space-y-3">
            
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

            <select
              name="rating"
              required
              className="w-full border p-2 rounded-lg"
            >
              <option value="">Rating</option>
              <option value="5">⭐⭐⭐⭐⭐ Excellent</option>
              <option value="4">⭐⭐⭐⭐ Good</option>
              <option value="3">⭐⭐⭐ Average</option>
              <option value="2">⭐⭐ Poor</option>
              <option value="1">⭐ Bad</option>
            </select>

            <textarea
              name="feedback_message"
              placeholder="Write your feedback..."
              required
              className="w-full border p-2 rounded-lg"
            />

            <Button className="w-full">
              {loading ? "Sending..." : "Submit Feedback"}
            </Button>

          </form>
        )}
      </div>
    </div>
  )
}
