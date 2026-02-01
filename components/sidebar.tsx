"use client"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { useState } from "react"
import { ContactForm } from "@/components/ContactForm"
import { Feedback } from "@/components/Feedback"


import { 
  Brain, 
  TrendingUp, 
  AlertTriangle,       
  Target, 
  Globe,
  MessageSquare, 
  Rocket,
  ChevronLeft,
  ChevronRight,
  X,
  Info
} from "lucide-react"



interface SidebarProps {
  selectedModel: string
  onModelChange: (model: string) => void
  isCollapsed: boolean
  onToggleCollapse: () => void
  isMobileOpen?: boolean
  onMobileClose?: () => void
}

const models = [
  {
    id: "age-forecast",
    name: "Age-wise Forecasting",
    icon: TrendingUp,
    description: "Predict next month demographics"
  },
  {
    id: "early-warning",
    name: "Demographic Early Warning",
    icon: AlertTriangle,
    description: "Detect risk patterns"
  },
  {
    id: "life-event",
    name: "Life Event Prediction",
    icon: Target,
    description: "Classify life events"
  }
]

export function Sidebar({ selectedModel, onModelChange, isCollapsed, onToggleCollapse, isMobileOpen = false, onMobileClose }: SidebarProps) {

  const [openContact, setOpenContact] = useState(false)
  const [openFeedback, setOpenFeedback] = useState(false)
  const [openAbout, setOpenAbout] = useState(false)

  return (
    <>
      {/* Mobile backdrop overlay */}
      <div 
        className={cn(
          "fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden transition-opacity duration-300",
          isMobileOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        )}
        onClick={onMobileClose}
        aria-hidden="true"
      />
      <aside 
        className={cn(
          "fixed left-0 top-0 h-full glass-card border-r border-border z-50 transition-all duration-300 flex flex-col",
          "lg:translate-x-0",
          (isMobileOpen || !isCollapsed) ? "w-72" : "w-20",
          isMobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
      {openFeedback && (
        <Feedback onClose={() => setOpenFeedback(false)} />
      )}

      {/* About Modal */}
      {openAbout && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4"
          onClick={() => setOpenAbout(false)}
        >
          <div 
            className="glass-card rounded-2xl border border-border shadow-2xl max-w-lg w-full max-h-[85vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center">
                    <Info className="w-5 h-5 text-primary" />
                  </div>
                  <h3 className="text-lg font-bold text-foreground">About This Platform</h3>
                </div>
                <button
                  onClick={() => setOpenAbout(false)}
                  className="p-2 rounded-lg hover:bg-primary/10 text-muted-foreground hover:text-foreground transition-colors"
                  aria-label="Close"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="space-y-4 text-sm text-muted-foreground leading-relaxed">
                <p>
                  The UIDAI Demographic Intelligence Platform, developed by Team 45 during the UIDAI AI Hackathon 2026, reimagines how India&apos;s demographic data can be harnessed for governance. Built to address real-world challenges faced by administrators and policymakers, the platform shifts demographic analysis from reactive hindsight to proactive foresight: rather than responding to patterns after they emerge, it leverages AI to anticipate shifts in age structure, migration, and life events before they become critical. By combining predictive age-wise forecasting with early risk and anomaly detection, it empowers planners to act before demographic pressures strain public services, infrastructure, and social protection systems.
                </p>
                <p>
                  The platform rests on the principle that effective public policy must be grounded in timely, forward-looking intelligence rather than lagging indicators. Its capabilities—predictive demographic forecasting, AI-driven early warning of anomalies, and life event intelligence derived from demographic patterns—are delivered through a secure, scalable architecture aligned with public-sector requirements. Together, these enable evidence-based planning, resource allocation, and social protection so that decisions are informed by what is likely to happen next, not only what has already occurred.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="relative flex-shrink-0">
              <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center">
                <Brain className="w-6 h-6 text-primary" />
              </div>
              <div className="absolute -inset-1 bg-primary/20 rounded-xl blur-lg pulse-ring" />
            </div>
            {(!isCollapsed || isMobileOpen) && (
              <div className="fade-in-up min-w-0">
                <h2 className="font-bold text-foreground">Model Control</h2>
                <p className="text-xs text-muted-foreground">AI Panel</p>
              </div>
            )}
          </div>
          <button
            onClick={onMobileClose}
            className="lg:hidden p-2 rounded-lg hover:bg-primary/10 text-muted-foreground hover:text-foreground transition-colors flex-shrink-0"
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Toggle Button - hidden on mobile */}
      <button
        onClick={onToggleCollapse}
        className="absolute -right-3 top-20 w-6 h-6 rounded-full bg-primary flex items-center justify-center text-primary-foreground hover:scale-110 transition-transform hidden lg:flex"
      >
        {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
      </button>

      {/* Model Selection */}
      <div className="flex-1 p-4 space-y-2 overflow-y-auto">
        {(!isCollapsed || isMobileOpen) && (
          <p className="text-xs text-muted-foreground uppercase tracking-wider mb-4">Select Model</p>
        )}
        {models.map((model, index) => (
          <button
            key={model.id}
            onClick={() => {
              onModelChange(model.id)
              onMobileClose?.()
            }}
            className={cn(
              "w-full rounded-xl p-3 text-left transition-all duration-300 group",
              "hover:bg-primary/10 hover:border-primary/30",
              "border border-transparent",
              selectedModel === model.id 
                ? "bg-primary/15 border-primary/40 glow-cyan" 
                : "bg-secondary/30"
            )}
            style={{ animationDelay: `${index * 100}ms` }}
          >
            <div className="flex items-center gap-3">
              <div className={cn(
                "w-10 h-10 rounded-lg flex items-center justify-center transition-colors",
                selectedModel === model.id 
                  ? "bg-primary text-primary-foreground" 
                  : "bg-muted text-muted-foreground group-hover:bg-primary/20 group-hover:text-primary"
              )}>
                <model.icon className="w-5 h-5" />
              </div>
              {(!isCollapsed || isMobileOpen) && (
                <div className="min-w-0 flex-1">
                  <p className={cn(
                    "font-medium truncate transition-colors",
                    selectedModel === model.id ? "text-primary" : "text-foreground"
                  )}>
                    {model.name}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">
                    {model.description}
                  </p>
                </div>
              )}
            </div>
          </button>
        ))}
      </div>

      {/* Footer Actions */}
      <div className="p-4 border-t border-border space-y-2">
        <Button
          onClick={() => {
            setOpenAbout(true)
            onMobileClose?.()
          }}
          variant="outline"
          className={cn(
            "w-full justify-start gap-3 border-border hover:border-primary/50 hover:bg-primary/5 bg-transparent",
            isCollapsed && !isMobileOpen && "justify-center"
          )}
        >
          <Info className="w-5 h-5 text-primary flex-shrink-0" />
          {(!isCollapsed || isMobileOpen) && <span className="text-sm">About</span>}
        </Button>
        <a
          href="https://uidai.gov.in/"
          target="_blank"
          rel="noopener noreferrer"
          className={cn(
            "flex items-center gap-3 p-3 rounded-xl bg-secondary/30 hover:bg-secondary/50 transition-colors",
            isCollapsed && !isMobileOpen && "justify-center"
          )}
        >
          <Globe className="w-5 h-5 text-primary" />
          {(!isCollapsed || isMobileOpen) && <span className="text-sm">UIDAI Official</span>}
        </a>
        
        {(!isCollapsed || isMobileOpen) && (
          <>
           <Button
  onClick={() => setOpenFeedback(true)}
  variant="outline"
  className="w-full justify-start gap-3 border-border hover:border-primary/50 hover:bg-primary/5 bg-transparent"
>
  <MessageSquare className="w-4 h-4" />
  Feedback
</Button>

           <Button
  onClick={() => setOpenContact(true)}
  className="w-full justify-start gap-3 bg-primary hover:bg-primary/90 text-primary-foreground"
>
  <Rocket className="w-4 h-4" />
  Contact Us
</Button>
            {openContact && <ContactForm onClose={() => setOpenContact(false)} />}
          </>
        )}
      </div>
    </aside>
    </>
  )
}
