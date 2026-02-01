"use client"

import { useState } from "react"
import { Sidebar } from "@/components/sidebar"
import { ModelCard } from "@/components/model-cards"
import { Brain, Shield, Cpu, Zap, Menu } from "lucide-react"
import { ChatBot } from "@/components/ChatBot"
import { AuthButton } from "@/components/auth/AuthButton"


const stats = [
  { label: "Predictions Made", value: "2.4M+", icon: Brain },
  { label: "Accuracy Rate", value: "97.8%", icon: Zap },
  { label: "Districts Covered", value: "740+", icon: Shield },
  { label: "Models Active", value: "3", icon: Cpu },
]

export default function Home() {
  const [selectedModel, setSelectedModel] = useState("age-forecast")
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false)
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false)

  return (
    <div className="min-h-screen">
      {/* Animated Background */}
      <div className="animated-bg" />

      {/* Sidebar */}
      <Sidebar
        selectedModel={selectedModel}
        onModelChange={setSelectedModel}
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
        isMobileOpen={isMobileSidebarOpen}
        onMobileClose={() => setIsMobileSidebarOpen(false)}
      />

      {/* Mobile hamburger button */}
      <button
        onClick={() => setIsMobileSidebarOpen(true)}
        className="lg:hidden fixed top-4 left-4 z-30 p-2 rounded-xl bg-primary/20 hover:bg-primary/30 border border-primary/30 text-primary transition-colors"
        aria-label="Open menu"
      >
        <Menu className="w-6 h-6" />
      </button>

      {/* Auth button - top right */}
      <div className="fixed top-4 right-4 z-30 lg:top-6 lg:right-8">
        <AuthButton />
      </div>

      {/* Main Content */}
      <main
        className={`
          min-h-screen transition-all duration-300
          pl-0 pt-14 lg:pt-0
          ${isSidebarCollapsed ? "lg:pl-20" : "lg:pl-72"}
        `}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
          {/* Hero Section */}
          <header className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-medium mb-6 fade-in-up">
              <Brain className="w-4 h-4" />
              AI Powered Governance
            </div>

            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mb-4 fade-in-up text-center">
              <span className="glow-text">UIDAI</span> Demographic
              <br />
              <span className="text-primary">Intelligence Platform</span>
            </h1>

            <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto fade-in-up" style={{ animationDelay: '100ms' }}>
              Predict • Detect • Protect
            </p>
          </header>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
            {stats.map((stat, index) => (
              <div
                key={stat.label}
                className="glass-card rounded-2xl p-5 border border-border hover:border-primary/30 transition-all duration-300 fade-in-up group"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                    <stat.icon className="w-5 h-5 text-primary" />
                  </div>
                </div>
                <p className="text-2xl md:text-3xl font-bold text-foreground">{stat.value}</p>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
              </div>
            ))}
          </div>

          {/* Model Content */}
          <ModelCard modelId={selectedModel} />

          {/* Footer */}
          <footer className="mt-16 pb-8 text-center">
            <div className="h-px bg-border mb-8" />
            <p className="text-muted-foreground">
              © 2026 UIDAI AI Hackathon | Built by{" "}
              <span className="text-primary font-semibold">Team 45</span>{" "}
              🚀
            </p>
          </footer>
        </div>
      </main>

      {/* AI Chatbot Assistant */}
      <ChatBot />
    </div>
  )
}
