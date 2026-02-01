/**
 * OTP Storage - Prisma when DB available, in-memory fallback for dev
 */

interface OtpRecord {
  id: string
  identifier: string
  type: string
  hash: string
  expiresAt: Date
  used: boolean
}

const memoryStore = new Map<string, OtpRecord>()
let idCounter = 0

function generateId() {
  return `mem-${++idCounter}-${Date.now()}`
}

async function createWithPrisma(
  identifier: string,
  type: string,
  hash: string,
  expiresAt: Date
): Promise<OtpRecord> {
  const { prisma } = await import("@/lib/prisma")
  const record = await prisma.otp.create({
    data: { identifier, type, hash, expiresAt },
  })
  return {
    id: record.id,
    identifier: record.identifier,
    type: record.type,
    hash: record.hash,
    expiresAt: record.expiresAt,
    used: record.used,
  }
}

async function createWithMemory(
  identifier: string,
  type: string,
  hash: string,
  expiresAt: Date
): Promise<OtpRecord> {
  const id = generateId()
  const record: OtpRecord = {
    id,
    identifier,
    type,
    hash,
    expiresAt,
    used: false,
  }
  memoryStore.set(id, record)
  return record
}

export async function createOtp(
  identifier: string,
  type: string,
  hash: string,
  expiresAt: Date
): Promise<OtpRecord> {
  if (process.env.DATABASE_URL) {
    try {
      return await createWithPrisma(identifier, type, hash, expiresAt)
    } catch (e) {
      console.warn("[OTP] Prisma failed, using memory store:", (e as Error).message)
    }
  }
  return createWithMemory(identifier, type, hash, expiresAt)
}

export async function invalidatePreviousOtps(
  identifier: string,
  type: string
): Promise<void> {
  if (process.env.DATABASE_URL) {
    try {
      const { prisma } = await import("@/lib/prisma")
      await prisma.otp.updateMany({
        where: { identifier, type, used: false },
        data: { used: true },
      })
      return
    } catch {
      // fall through to memory
    }
  }
  for (const v of memoryStore.values()) {
    if (v.identifier === identifier && v.type === type && !v.used) {
      v.used = true
    }
  }
}

export async function findValidOtp(identifier: string): Promise<OtpRecord | null> {
  const now = new Date()

  if (process.env.DATABASE_URL) {
    try {
      const { prisma } = await import("@/lib/prisma")
      const record = await prisma.otp.findFirst({
        where: {
          identifier,
          used: false,
          expiresAt: { gt: now },
        },
        orderBy: { createdAt: "desc" },
      })
      if (record) {
        return {
          id: record.id,
          identifier: record.identifier,
          type: record.type,
          hash: record.hash,
          expiresAt: record.expiresAt,
          used: record.used,
        }
      }
      return null
    } catch {
      // fall through
    }
  }

  const candidates = [...memoryStore.values()].filter(
    (r) =>
      r.identifier === identifier &&
      !r.used &&
      r.expiresAt > now &&
      r.id.startsWith("mem-")
  )
  return candidates.sort((a, b) => b.expiresAt.getTime() - a.expiresAt.getTime())[0] ?? null
}

export async function markOtpUsed(id: string): Promise<void> {
  if (process.env.DATABASE_URL) {
    try {
      const { prisma } = await import("@/lib/prisma")
      await prisma.otp.update({ where: { id }, data: { used: true } })
      return
    } catch {
      // fall through
    }
  }
  const r = memoryStore.get(id)
  if (r) r.used = true
}
