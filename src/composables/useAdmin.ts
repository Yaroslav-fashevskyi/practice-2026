interface AdminState {
  ready: boolean
  loggedIn: boolean
}

export const useAdmin = () => {
  const admin = useState<AdminState>("admin-state", () => ({
    ready: false,
    loggedIn: false,
  }))

  const refresh = async () => {
    try {
      const res = await $fetch<{ ok: boolean }>("/api/admin/me")
      admin.value.loggedIn = res.ok
    } catch {
      admin.value.loggedIn = false
    } finally {
      admin.value.ready = true
    }
  }

  const login = async (password: string) => {
    await $fetch("/api/admin/login", {
      method: "POST",
      body: { password },
    })
    await refresh()
  }

  const logout = async () => {
    await $fetch("/api/admin/logout", { method: "POST" })
    await refresh()
  }

  return { admin, refresh, login, logout }
}
