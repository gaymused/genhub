import handler from "vinext/server/fetch-handler"
import { withDatabaseRequest } from "./lib/db"

export default {
  fetch(
    request: Request,
    env: Parameters<typeof handler.fetch>[1],
    ctx: Parameters<typeof handler.fetch>[2],
  ) {
    return withDatabaseRequest(() => handler.fetch(request, env, ctx))
  },
}
