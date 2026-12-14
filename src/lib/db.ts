import { PrismaClient } from "../../generated/client/client"
import { PrismaNeon } from "@prisma/adapter-neon"

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient }

const connectionString = process.env.DATABASE_URL
if (!connectionString) throw new Error("DATABASE_URL is required")
export const db = globalForPrisma.prisma ?? new PrismaClient({
  adapter: new PrismaNeon({ connectionString }),
})

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db
