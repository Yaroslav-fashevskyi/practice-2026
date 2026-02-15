import { randomUUID } from "node:crypto"
import { requireAdmin } from "../../../../utils/auth"
import { updateDb } from "../../../../db/storage"

export default defineEventHandler(async (event) => {
  requireAdmin(event)
  const id = getRouterParam(event, "id")

  if (!id) {
    throw createError({ statusCode: 400, statusMessage: "Invalid request" })
  }

  const now = new Date().toISOString()

  await updateDb((db) => {
    const incident = db.incidents.find((item) => item.id === id)
    if (!incident) {
      throw createError({ statusCode: 404, statusMessage: "Incident not found" })
    }

    incident.status = incident.type === "maintenance" ? "completed" : "resolved"
    incident.resolvedAt = now
    incident.updatedAt = now

    db.logs.unshift({
      id: randomUUID(),
      level: "info",
      message: `${incident.type === "maintenance" ? "Maintenance" : "Incident"} resolved: ${incident.title}`,
      createdAt: now,
    })
    db.logs = db.logs.slice(0, 80)
  })

  return { ok: true }
})
