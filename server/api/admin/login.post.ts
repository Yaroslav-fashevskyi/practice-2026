import { setAdminSession } from "../../utils/auth"

export default defineEventHandler(async (event) => {
  const body = await readBody<{ password?: string }>(event)
  const config = useRuntimeConfig(event)
  const expected = config.adminPassword || "admin"

  if (!body?.password || body.password !== expected) {
    throw createError({ statusCode: 401, statusMessage: "Invalid credentials" })
  }

  setAdminSession(event)
  return { ok: true }
})
