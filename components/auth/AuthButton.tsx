"use client"

import { useState } from "react"
import { useSession, signOut } from "next-auth/react"
import { LogIn, LogOut, User } from "lucide-react"
import { Button } from "@/components/ui/button"
import { AuthModal } from "./AuthModal"
import { cn } from "@/lib/utils"

interface AuthButtonProps {
  className?: string
  variant?: "default" | "outline" | "ghost"
}

export function AuthButton({ className, variant = "outline" }: AuthButtonProps) {
  const { data: session, status } = useSession()
  const [showAuthModal, setShowAuthModal] = useState(false)

  if (status === "loading") {
    return (
      <div className={cn("h-10 w-24 rounded-lg bg-muted animate-pulse", className)} />
    )
  }

  if (session?.user) {
    return (
      <div className={cn("flex items-center gap-2", className)}>
        <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-primary/10 border border-primary/20">
          {session.user.image ? (
            <img
              src={session.user.image}
              alt=""
              className="w-6 h-6 rounded-full"
            />
          ) : (
            <User className="w-5 h-5 text-primary" />
          )}
          <span className="text-sm font-medium text-foreground truncate max-w-24">
            {session.user.name || session.user.email || "User"}
          </span>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => signOut({ callbackUrl: "/" })}
          className="text-muted-foreground hover:text-foreground"
          aria-label="Sign out"
        >
          <LogOut className="w-5 h-5" />
        </Button>
      </div>
    )
  }

  return (
    <>
      <Button
        variant={variant}
        onClick={() => setShowAuthModal(true)}
        className={cn("gap-2", className)}
      >
        <LogIn className="w-4 h-4" />
        Sign In
      </Button>
      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        callbackUrl="/"
      />
    </>
  )
}
