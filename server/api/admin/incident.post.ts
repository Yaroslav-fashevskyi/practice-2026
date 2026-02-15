import { randomUUID } from "node:crypto"
import { requireAdmin } from "../../utils/auth"
import { updateDb } from "../../db/storage"
import type { Incident, IncidentSeverity, IncidentStatus, IncidentType } from "../../db/types"

interface IncidentPayload {
  title?: string
  description?: string
  type?: IncidentType
  severity?: IncidentSeverity
  status?: IncidentStatus
  componentIds?: string[]
}

export default defineEventHandler(async (event) => {
  requireAdmin(event)
  const body = await readBody<IncidentPayload>(event)

  if (!body?.title) {
    throw createError({ statusCode: 400, statusMessage: "Title is required" })
  }

  const now = new Date().toISOString()
  const type: IncidentType = body.type ?? "incident"
  const status: IncidentStatus =
    body.status ?? (type === "maintenance" ? "scheduled" : "investigating")

  const incident: Incident = {
    id: randomUUID(),
    title: body.title,
    description: body.description,
    type,
    severity: body.severity ?? "minor",
    status,
    createdAt: now,
    updatedAt: now,
    componentIds: body.componentIds ?? [],
    notes: [],
  }

  await updateDb((db) => {
    db.incidents.unshift(incident)
    db.logs.unshift({
      id: randomUUID(),
      level: type === "maintenance" ? "info" : "warn",
      message: `${type === "maintenance" ? "Maintenance" : "Incident"} created: ${incident.title}`,
      createdAt: now,
    })
    db.logs = db.logs.slice(0, 80)
  })

  return { ok: true, incident }
})
