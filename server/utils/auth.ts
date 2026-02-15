import { createError, getCookie, setCookie, deleteCookie } from "h3"
import type { H3Event } from "h3"

const cookieName = "status_admin"

function getSecret(event: H3Event) {
  const config = useRuntimeConfig(event)
  return config.adminSecret || config.adminPassword
}

export function isAdmin(event: H3Event) {
  const secret = getSecret(event)
  const headerToken = event.node.req.headers["x-admin-token"]
  const cookieToken = getCookie(event, cookieName)
  return headerToken === secret || cookieToken === secret
}

export function requireAdmin(event: H3Event) {
  if (!isAdmin(event)) {
    throw createError({ statusCode: 401, statusMessage: "Unauthorized" })
  }
}

export function setAdminSession(event: H3Event) {
  const secret = getSecret(event)
  setCookie(event, cookieName, secret, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
  })
}

export function clearAdminSession(event: H3Event) {
  deleteCookie(event, cookieName, { path: "/" })
}
