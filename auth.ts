/**
 * NextAuth.js v5 (Auth.js) Configuration
 * - JWT sessions
 * - Google OAuth
 * - Credentials (OTP) provider
 */

import NextAuth from "next-auth"
import Google from "next-auth/providers/google"
import Credentials from "next-auth/providers/credentials"
import { PrismaAdapter } from "@auth/prisma-adapter"
import { prisma } from "@/lib/prisma"

const googleProvider = process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
  ? Google({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      allowDangerousEmailAccountLinking: true,
    })
  : null

export const { handlers, signIn, signOut, auth } = NextAuth({
  adapter: process.env.DATABASE_URL ? PrismaAdapter(prisma) : undefined,
  secret: process.env.AUTH_SECRET || (process.env.NODE_ENV === "development" ? "dev-secret-change-in-production" : undefined),
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  pages: {
    signIn: "/auth/signin",
  },
  providers: [
    ...(googleProvider ? [googleProvider] : []),
    Credentials({
      name: "otp",
      credentials: {
        identifier: { label: "Email or Phone", type: "text" },
        otp: { label: "OTP", type: "text" },
      },
      async authorize(credentials) {
        if (!credentials?.identifier || !credentials?.otp) return null

        const identifier = String(credentials.identifier).trim()
        const otp = String(credentials.otp).trim()

        const { findValidOtp, markOtpUsed } = await import("@/lib/auth/otp-store")
        const bcrypt = await import("bcryptjs")

        const otpRecord = await findValidOtp(identifier)
        if (!otpRecord || !(await bcrypt.default.compare(otp, otpRecord.hash))) {
          return null
        }

        await markOtpUsed(otpRecord.id)

        // Create/find user - use Prisma only if DB available
        if (!process.env.DATABASE_URL) {
          return {
            id: `dev-${identifier}`,
            email: identifier.includes("@") ? identifier : undefined,
            name: null,
            image: null,
          }
        }

        const type = otpRecord.type
        const where = type === "email" ? { email: identifier } : { phone: identifier }
        let user = await prisma.user.findFirst({ where })

        if (!user) {
          user = await prisma.user.create({
            data: {
              ...(type === "email" ? { email: identifier, emailVerified: new Date() } : { phone: identifier, phoneVerified: new Date() }),
            },
          })
        }

        return {
          id: user.id,
          email: user.email ?? undefined,
          name: user.name ?? undefined,
          image: user.image ?? undefined,
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id
        token.email = user.email
        token.name = user.name
        token.picture = user.image
      }
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string
      }
      return session
    },
  },
  events: {
    async createUser({ user }) {
      // Optional: send welcome email or other onboarding
    },
  },
})

declare module "next-auth" {
  interface Session {
    user: {
      id: string
      email?: string | null
      name?: string | null
      image?: string | null
    }
  }
}
