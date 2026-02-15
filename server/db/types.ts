export type ComponentType = "router" | "link" | "rack"
export type ComponentStatus = "up" | "down" | "degraded" | "maintenance"

export interface ComponentNode {
  id: string
  name: string
  type: ComponentType
  status: ComponentStatus
  ip?: string
  location?: string
  lossPercent?: number
  latencyMs?: number
  lastCheckAt?: string
}

export type IncidentType = "incident" | "maintenance"
export type IncidentStatus =
  | "investigating"
  | "identified"
  | "monitoring"
  | "resolved"
  | "scheduled"
  | "in_progress"
  | "completed"

export type IncidentSeverity = "minor" | "major" | "critical"

export interface IncidentNote {
  id: string
  text: string
  createdAt: string
}

export interface Incident {
  id: string
  title: string
  description?: string
  type: IncidentType
  severity: IncidentSeverity
  status: IncidentStatus
  createdAt: string
  updatedAt: string
  resolvedAt?: string
  componentIds?: string[]
  notes: IncidentNote[]
}

export type LogLevel = "info" | "warn" | "error"

export interface LogEntry {
  id: string
  level: LogLevel
  message: string
  createdAt: string
}

export type PingStatus = "up" | "down"

export interface PingCheck {
  id: string
  componentId: string
  ip: string
  status: PingStatus
  latencyMs: number
  lossPercent: number
  checkedAt: string
}

export interface StatusDb {
  components: ComponentNode[]
  incidents: Incident[]
  logs: LogEntry[]
  checks: PingCheck[]
  meta: {
    startedAt: string
  }
}
