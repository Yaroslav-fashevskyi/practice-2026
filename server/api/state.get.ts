import { getDb } from "../db/storage"
import type { ComponentStatus, Incident } from "../db/types"

function isIncidentActive(incident: Incident) {
  return !["resolved", "completed"].includes(incident.status)
}

function deriveOverallStatus(components: { status: ComponentStatus }[]) {
  if (components.some((component) => component.status === "down")) return "major_outage"
  if (components.some((component) => component.status === "degraded")) return "degraded"
  if (components.some((component) => component.status === "maintenance")) return "maintenance"
  return "operational"
}

export default defineEventHandler(async () => {
  const db = await getDb()
  const activeIncidents = db.incidents.filter(isIncidentActive)
  const maintenanceActive = activeIncidents.some((incident) => incident.type === "maintenance")
  const overallStatus = deriveOverallStatus(db.components)
  const uptimeSeconds = Math.max(
    0,
    Math.floor((Date.now() - new Date(db.meta.startedAt).getTime()) / 1000),
  )

  return {
    components: db.components,
    incidents: db.incidents,
    logs: db.logs,
    checks: db.checks,
    summary: {
      overallStatus,
      activeIncidents: activeIncidents.length,
      maintenanceActive,
      notifications: db.logs.length,
      uptimeSeconds,
    },
  }
})
