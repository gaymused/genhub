import { PrismaClient } from "../../generated/client/client"
import { PrismaNeon } from "@prisma/adapter-neon"
import { AsyncLocalStorage } from "node:async_hooks"

const requestClients = new AsyncLocalStorage<PrismaClient>()

export function withDatabaseRequest<T>(callback: () => T): T {
  const connectionString = process.env.DATABASE_URL
  if (!connectionString) throw new Error("DATABASE_URL is required")
  const client = new PrismaClient({ adapter: new PrismaNeon({ connectionString }) })
  return requestClients.run(client, callback)
}

// NextAuth's adapter holds this reference globally; resolve the actual client
// for each request so that its Neon I/O cannot leak into a later invocation.
export const db = new Proxy({} as PrismaClient, {
  get(_target, property) {
    const client = requestClients.getStore()
    if (!client) throw new Error("Database accessed outside a request")
    const value = Reflect.get(client, property, client)
    return typeof value === "function" ? value.bind(client) : value
  },
})
