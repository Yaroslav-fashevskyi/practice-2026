import { randomUUID } from "node:crypto"
import { pickRandom, randomBetween } from "./random"
import { updateDb } from "../db/storage"
import type { ComponentNode, PingStatus } from "../db/types"

const intervalMs = 8000
const checkCount = 4

let started = false

function isManualOnly(component: ComponentNode) {
  return component.type === "link" || component.type === "rack"
}

function simulateCheck(component: ComponentNode) {
  const failChance = component.type === "router" ? 0.12 : 0.08
  const isDown = Math.random() < failChance
  const status: PingStatus = isDown ? "down" : "up"
  const latencyMs = isDown ? randomBetween(60, 140) : randomBetween(2, 24)
  const lossPercent = isDown ? randomBetween(25, 80) : randomBetween(0, 5)

  return { status, latencyMs, lossPercent }
}

export function startSimulator() {
  if (started) return
  started = true

  const globalKey = "__status_simulator_interval__"
  const g = globalThis as typeof globalThis & { [key: string]: NodeJS.Timeout | undefined }
  if (g[globalKey]) return

  g[globalKey] = setInterval(async () => {
    await updateDb((db) => {
      const eligible = db.components.filter((component) => Boolean(component.ip))
      if (!eligible.length) return

      const now = new Date().toISOString()
      const sampled = pickRandom(eligible, checkCount)

      sampled.forEach((component) => {
        const { status, latencyMs, lossPercent } = simulateCheck(component)
        const previous = db.checks.find((check) => check.componentId === component.id)

        db.checks.unshift({
          id: randomUUID(),
          componentId: component.id,
          ip: component.ip || "",
          status,
          latencyMs,
          lossPercent,
          checkedAt: now,
        })

        component.lastCheckAt = now
        component.latencyMs = latencyMs
        component.lossPercent = lossPercent

        if (!isManualOnly(component)) {
          if (status === "down") {
            component.status = lossPercent > 60 ? "down" : "degraded"
          } else if (component.status !== "maintenance") {
            component.status = "up"
          }
        }

        if (previous && previous.status !== status) {
          db.logs.unshift({
            id: randomUUID(),
            level: status === "down" ? "warn" : "info",
            message: `${component.name} ping ${status === "down" ? "failed" : "recovered"}`,
            createdAt: now,
          })
        }
      })

      db.checks = db.checks.slice(0, 40)
      db.logs = db.logs.slice(0, 80)
    })
  }, intervalMs)
}
