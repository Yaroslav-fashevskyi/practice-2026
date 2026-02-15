import { randomUUID } from "node:crypto"
import { requireAdmin } from "../../../../utils/auth"
import { updateDb } from "../../../../db/storage"
import type { ComponentStatus } from "../../../../db/types"

export default defineEventHandler(async (event) => {
  requireAdmin(event)
  const id = getRouterParam(event, "id")
  const body = await readBody<{ status?: ComponentStatus }>(event)

  if (!id || !body?.status) {
    throw createError({ statusCode: 400, statusMessage: "Invalid request" })
  }

  const now = new Date().toISOString()

  await updateDb((db) => {
    const component = db.components.find((item) => item.id === id)
    if (!component) {
      throw createError({ statusCode: 404, statusMessage: "Component not found" })
    }

    component.status = body.status
    component.lastCheckAt = now

    db.logs.unshift({
      id: randomUUID(),
      level: body.status === "down" ? "warn" : "info",
      message: `Component status updated: ${component.name} → ${body.status}`,
      createdAt: now,
    })
    db.logs = db.logs.slice(0, 80)
  })

  return { ok: true }
})
