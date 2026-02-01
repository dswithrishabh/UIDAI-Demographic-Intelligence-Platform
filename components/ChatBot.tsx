"use client"

import { useState, useRef, useEffect } from "react"
import { MessageCircle, Send, X } from "lucide-react"
import { cn } from "@/lib/utils"

const ACCURACY_RESPONSES = [
  "Age-wise Forecasting ki accuracy ~92–96% hai.",
  "Early Warning Model ~90–94% accuracy ke saath kaam karta hai.",
  "Life Event Prediction ~93–97% accuracy provide karta hai.",
]

function getResponse(userMessage: string): string {
  const msg = userMessage.toLowerCase().trim()

  // 1. ACCURACY - check FIRST (before purpose)
  if (
    /\baccuracy\b|kitni\s+aayi|kitni\s+hai|kitna\s+accurate|model\s+(ki\s+)?accuracy|precise|sahi\s+kitna|kitna\s+sahi|accuracy\s+kitni/i.test(msg) ||
    /accuracy\s+(kitni|kya|kitna)|accuracy\s+hai|kitna\s+accurate\s+hai|kitna\s+sahi\s+hai|model\s+kitna\s+sahi/i.test(msg)
  ) {
    const idx = Math.floor(Math.random() * ACCURACY_RESPONSES.length)
    return ACCURACY_RESPONSES[idx]
  }

  // 2. Project identity - who built it
  if (
    /kisne\s+banaya|kis\s+ne\s+banaya|who\s+built|creators|team\s+kaun|maker|developer\s+kaun/i.test(msg) ||
    /banaya\s+gaya\s+kisne|built\s+by|developed\s+by/i.test(msg)
  ) {
    return "Yeh project **Team 45** ke dwara develop kiya gaya hai."
  }

  // 3. Purpose / Problem / Use - more specific patterns
  if (
    /kyun\s+banaya|why\s+built|problem\s+kya|kya\s+problem|solve\s+kya|kis\s+problem/i.test(msg) ||
    /banaya\s+kyun|use\s+kya\s+hai|purpose\s+kya|kya\s+karta\s+hai|kya\s+hai\s+yeh\s+platform/i.test(msg) ||
    /is(ka|se)\s+use|kya\s+tha\s+problem|problem\s+statement|kyun\s+banaya\s+gaya/i.test(msg) ||
    /about\s+project|project\s+about|yeh\s+kyun/i.test(msg)
  ) {
    return `Isi problem ko solve karne ke liye UIDAI Demographic Intelligence Platform banaya gaya hai, jo AI ke through **Predict, Detect aur Protect** karta hai.

• India mein demographic data bahut large, complex aur dynamic hai  
• Manual analysis slow, error-prone aur reactive hota hai  
• Government ko future prediction, early risk detection aur life-event planning mein difficulty hoti hai`
  }

  // 4. Models
  if (
    /model|models|age.*forecast|early\s+warning|life\s+event|yeh\s+models\s+kya/i.test(msg) &&
    !/accuracy|kitni|kitna\s+accurate/i.test(msg)
  ) {
    return `Platform mein **3 AI Models** hain:

**1️⃣ Age-wise Forecasting Model**
• Next month ke age-group wise demographic trends predict karta hai  
• Population planning aur policy making mein help karta hai

**2️⃣ Demographic Early Warning Model**
• Risk patterns detect karta hai  
• Sudden demographic changes, anomalies aur alerts generate karta hai

**3️⃣ Life Event Prediction Model**
• Aadhaar-linked demographic patterns ke basis par life events ko classify aur predict karta hai  
• Government services ko proactive banata hai`
  }

  // Greeting / Hello
  if (/^(hi|hello|namaste|hey|hola)/i.test(msg) || /kaise\s+ho|kaisi\s+ho/i.test(msg)) {
    return "Namaskar! Main UIDAI Demographic Intelligence Platform ka AI Assistant hoon. Aapki kya help kar sakta hoon?"
  }

  // Thanks
  if (/thank|dhanyavad|shukriya|thanks/i.test(msg)) {
    return "Aapka swagat hai. Aur koi sawal ho toh pooch sakte hain."
  }

  return "Kripya apna question thoda aur clearly bataye, main aapki puri madad karunga."
}

export function ChatBot() {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState<{ role: "user" | "assistant"; content: string }[]>([])
  const [input, setInput] = useState("")
  const [isFirstOpen, setIsFirstOpen] = useState(true)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleOpen = () => {
    if (!isOpen) {
      setIsOpen(true)
      if (isFirstOpen) {
        setIsFirstOpen(false)
        setMessages([
          {
            role: "assistant",
            content:
              "Har Har Mahadev 🙏\n\nMain UIDAI Demographic Intelligence Platform ka AI Assistant hoon.\nAapki kya help kar sakta hoon?",
          },
        ])
      }
    }
  }

  const handleSend = (e?: React.FormEvent) => {
    e?.preventDefault()
    const text = input.trim()
    if (!text) return

    setMessages((prev) => [...prev, { role: "user", content: text }])
    setInput("")

    const response = getResponse(text)
    setTimeout(() => {
      setMessages((prev) => [...prev, { role: "assistant", content: response }])
    }, 400)
  }

  return (
    <>
      {/* Chat Toggle Button - Emerald/green to stand out from cyan UI */}
      <button
        onClick={handleOpen}
        className={cn(
          "fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full flex items-center justify-center shadow-lg transition-all duration-300",
          "bg-emerald-500 hover:bg-emerald-400 text-white hover:scale-110",
          "border-2 border-emerald-400/50 shadow-emerald-500/30",
          isOpen ? "opacity-0 pointer-events-none scale-90" : "opacity-100"
        )}
        aria-label="Open chat"
      >
        <MessageCircle className="w-7 h-7" />
      </button>

      {/* Chat Window */}
      <div
        className={cn(
          "fixed bottom-6 right-6 z-50 w-full max-w-md h-[480px] sm:h-[520px] max-h-[85vh] flex flex-col",
          "rounded-2xl border-2 border-emerald-500/40 shadow-2xl overflow-hidden transition-all duration-300",
          "bg-slate-900/95 backdrop-blur-xl",
          isOpen ? "opacity-100 translate-y-0 scale-100 shadow-emerald-500/20" : "opacity-0 pointer-events-none translate-y-4 scale-95"
        )}
      >
        {/* Header - Emerald theme for visibility */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-emerald-500/30 bg-emerald-950/40">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/30 flex items-center justify-center border border-emerald-400/30">
              <MessageCircle className="w-4 h-4 text-emerald-400" />
            </div>
            <div>
              <h3 className="font-semibold text-foreground text-sm">UIDAI AI Assistant</h3>
              <p className="text-xs text-muted-foreground">Online • Har waqt madad ke liye</p>
            </div>
          </div>
          <button
            onClick={() => setIsOpen(false)}
            className="p-2 rounded-lg hover:bg-emerald-500/20 text-muted-foreground hover:text-emerald-400 transition-colors"
            aria-label="Minimize chat"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((msg, i) => (
            <div
              key={i}
              className={cn(
                "flex",
                msg.role === "user" ? "justify-end" : "justify-start"
              )}
            >
              <div
                className={cn(
                  "max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed",
                  msg.role === "user"
                    ? "bg-slate-700 text-white rounded-br-md"
                    : "bg-emerald-950/60 text-foreground border border-emerald-500/30 rounded-bl-md"
                )}
              >
                <div className="whitespace-pre-wrap [&>strong]:font-semibold [&>strong]:text-emerald-400">
                  {msg.content.split(/\*\*(.*?)\*\*/g).map((part, j) =>
                    j % 2 === 1 ? <strong key={j}>{part}</strong> : part
                  )}
                </div>
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <form onSubmit={handleSend} className="p-4 border-t border-emerald-500/20 bg-emerald-950/30">
          <div className="flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Apna sawal likhein..."
              className="flex-1 px-4 py-2.5 rounded-xl bg-slate-800/80 border border-emerald-500/30 focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400/30 outline-none text-foreground placeholder:text-muted-foreground text-sm"
            />
            <button
              type="submit"
              disabled={!input.trim()}
              className="p-2.5 rounded-xl bg-emerald-500 text-white hover:bg-emerald-400 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              aria-label="Send message"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
        </form>
      </div>

    </>
  )
}
