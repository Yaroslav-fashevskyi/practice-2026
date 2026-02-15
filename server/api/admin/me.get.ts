import { isAdmin } from "../../utils/auth"

export default defineEventHandler((event) => {
  return { ok: isAdmin(event) }
})
